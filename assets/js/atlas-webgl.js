import * as THREE from './vendor/three.module.min.js';

/**
 * A genuine WebGL drawing of an affine chart of Bl_0(R²).
 * Ux has coordinates (u, x), y = ux, embedded as (u, y, x).
 * The comparison plane is {world X = 3.2}; blow-down forgets u.
 * Uy uses (s, y), x = sy, embedded as (s, y, x).
 * The two saddles are charts, not a claimed global embedding of Bl(RP²).
 */
export function createBlowupRenderer(host, onCameraChange = () => {}) {
  // The scene fills a solid paper background; keep the canvas opaque so the
  // browser does not need to composite a transparent WebGL drawing buffer.
  const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  canvas.className = 'webgl-surface';
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:1;pointer-events:auto;touch-action:pan-y;';
  canvas.setAttribute('aria-label', 'Interactive three-dimensional blow-up. Drag or use arrow keys to orbit.');
  canvas.setAttribute('role', 'img');
  canvas.tabIndex = 0;
  host.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, .1, 100);
  const lights = new THREE.Group();
  scene.add(lights);
  lights.add(new THREE.HemisphereLight(0xffffff, 0xaab2c9, 2.1));
  const key = new THREE.DirectionalLight(0xfffaf1, 3.1);
  key.position.set(-3, 6, 5); lights.add(key);
  const rim = new THREE.DirectionalLight(0xb6cbff, 2.0);
  rim.position.set(4, 2, -5); lights.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, .7);
  fill.position.set(-5, -3, -2); lights.add(fill);

  const surfaceMaterial = new THREE.MeshPhysicalMaterial({
    roughness: .39, metalness: .045,
    clearcoat: .4, clearcoatRoughness: .35,
    side: THREE.DoubleSide, transparent: true, opacity: .92,
    depthWrite: true, polygonOffset: true, polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  });
  const gridMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: .34, depthWrite: false });
  const edgeMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: .62, depthWrite: false });
  const curveMaterial = new THREE.MeshStandardMaterial({ roughness: .32, metalness: .15 });
  const exceptionalMaterial = new THREE.MeshStandardMaterial({ roughness: .2, metalness: .2 });
  const pointMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false });
  const planeMaterial = new THREE.MeshStandardMaterial({ roughness: .95, transparent: true, opacity: .78, side: THREE.DoubleSide });
  const baseCurveMaterial = new THREE.MeshStandardMaterial({ roughness: .5, transparent: true, opacity: .68 });

  let width = 0, height = 0, progress = 0, chart = 'x', sample = null;
  let orbitYaw = 0, orbitPitch = 0, orbitDistance = 1;
  let drag = null, disposed = false, geometryDirty = true;
  const callbacks = [];
  const smooth = v => v * v * (3 - 2 * v);
  const mix = THREE.MathUtils.lerp;
  const clamp = THREE.MathUtils.clamp;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const node = V(3.2, 0, 0);
  const UMAX = 1.72, XMIN = -1.42, XMAX = 1.82;

  function rawSurface(u, transverse) {
    return chart === 'x' ? V(u, u * transverse, transverse) : V(u, transverse, u * transverse);
  }
  function displaced(u, transverse) { return rawSurface(u, transverse); }
  const nu = 86, nv = 48;
  const positions = new Float32Array((nu + 1) * (nv + 1) * 3);
  const indices = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const surfaceGeometry = new THREE.BufferGeometry();
  surfaceGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  surfaceGeometry.setIndex(indices);
  const surface = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
  surface.renderOrder = 1;
  surface.frustumCulled = false;
  scene.add(surface);

  const gridSamples = [];
  // Straight fibers are the dominant visual feature, as in the classical drawing.
  for (let i = 0; i <= 16; i++) {
    const u = -UMAX + 2 * UMAX * i / 16;
    gridSamples.push([[u, XMIN], [u, XMAX]]);
  }
  for (let j = 0; j <= 8; j++) {
    const v = XMIN + (XMAX - XMIN) * j / 8;
    for (let i = 0; i < 48; i++) gridSamples.push([[-UMAX + 2 * UMAX * i / 48, v], [-UMAX + 2 * UMAX * (i + 1) / 48, v]]);
  }
  const gridPositions = new Float32Array(gridSamples.length * 6);
  const gridGeometry = new THREE.BufferGeometry();
  gridGeometry.setAttribute('position', new THREE.BufferAttribute(gridPositions, 3));
  const grid = new THREE.LineSegments(gridGeometry, gridMaterial);
  grid.renderOrder = 2; grid.frustumCulled = false; scene.add(grid);
  const edgeSamples = [];
  for (let i = 0; i < 80; i++) {
    const a = -UMAX + 2 * UMAX * i / 80, b = -UMAX + 2 * UMAX * (i + 1) / 80;
    edgeSamples.push([[a,XMIN],[b,XMIN]], [[a,XMAX],[b,XMAX]]);
  }
  edgeSamples.push([[-UMAX,XMIN],[-UMAX,XMAX]],[[UMAX,XMIN],[UMAX,XMAX]]);
  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edgeSamples.length * 6), 3));
  const edge = new THREE.LineSegments(edgeGeometry, edgeMaterial); edge.renderOrder = 2; edge.frustumCulled = false; scene.add(edge);

  // A reusable tubular curve, updated in place during the reveal.
  function tube(maxSegments, radius, material) {
    const sides = 8, count = (maxSegments + 1) * (sides + 1);
    const geometry = new THREE.BufferGeometry();
    const coords = new Float32Array(count * 3), normals = new Float32Array(count * 3), ix = [];
    geometry.setAttribute('position', new THREE.BufferAttribute(coords, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    for (let i = 0; i < maxSegments; i++) for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j, b = a + sides + 1;
      ix.push(a, b, a + 1, b, b + 1, a + 1);
    }
    geometry.setIndex(ix);
    const mesh = new THREE.Mesh(geometry, material); mesh.frustumCulled = false; scene.add(mesh);
    function update(points) {
      if (points.length < 2) { mesh.visible = false; return; }
      mesh.visible = true;
      const tangent = new THREE.Vector3(), normal = new THREE.Vector3(), binormal = new THREE.Vector3();
      for (let i = 0; i <= maxSegments; i++) {
        const index = Math.min(points.length - 1, Math.round(i / maxSegments * (points.length - 1)));
        const point = points[index], prev = points[Math.max(0, index - 1)], next = points[Math.min(points.length - 1, index + 1)];
        tangent.subVectors(next, prev).normalize();
        if (tangent.lengthSq() < .1) tangent.set(1,0,0);
        normal.crossVectors(tangent, Math.abs(tangent.y) > .9 ? V(0,0,1) : V(0,1,0)).normalize();
        binormal.crossVectors(tangent, normal).normalize();
        for (let j = 0; j <= sides; j++) {
          const angle = j / sides * Math.PI * 2, nx = normal.x * Math.cos(angle) + binormal.x * Math.sin(angle), ny = normal.y * Math.cos(angle) + binormal.y * Math.sin(angle), nz = normal.z * Math.cos(angle) + binormal.z * Math.sin(angle);
          const k = (i * (sides + 1) + j) * 3;
          coords[k] = point.x + radius * nx; coords[k+1] = point.y + radius * ny; coords[k+2] = point.z + radius * nz;
          normals[k] = nx; normals[k+1] = ny; normals[k+2] = nz;
        }
      }
      geometry.attributes.position.needsUpdate = true; geometry.attributes.normal.needsUpdate = true;
    }
    return { mesh, update };
  }
  const liftedCurve = tube(280, .008, curveMaterial);
  const liftedCurveOther = tube(160, .008, curveMaterial);
  liftedCurveOther.mesh.visible = false;
  const exceptional = tube(80, .007, exceptionalMaterial);
  const baseCurve = tube(220, .006, baseCurveMaterial);
  const basePoints = [];
  for (let i = 0; i <= 220; i++) {
    const t = -1.47 + i / 220 * 2.94, x = t * t - 1, y = t * x;
    basePoints.push(V(3.19, y, x));
  }
  baseCurve.update(basePoints);

  const planeGeometry = new THREE.PlaneGeometry(3.8, 4.8);
  const basePlane = new THREE.Mesh(planeGeometry, planeMaterial);
  basePlane.rotation.y = Math.PI / 2;
  basePlane.position.set(3.23, 0, .15); scene.add(basePlane);
  const baseGridData = [];
  for (let i = 0; i <= 12; i++) {
    const z = -1.75 + i * 3.8 / 12;
    baseGridData.push(3.21, -2.4, z, 3.21, 2.4, z);
  }
  for (let i = 0; i <= 10; i++) {
    const y = -2.4 + i * 4.8 / 10;
    baseGridData.push(3.21, y, -1.75, 3.21, y, 2.05);
  }
  const baseGridGeometry = new THREE.BufferGeometry();
  baseGridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(baseGridData, 3));
  const baseGridMaterial = new THREE.LineBasicMaterial({ transparent: true, opacity: .43 });
  const baseGrid = new THREE.LineSegments(baseGridGeometry, baseGridMaterial);scene.add(baseGrid);

  // Small unlit discs read as annotations, not shiny beads.
  function marker(radius){
    const mesh=new THREE.Mesh(new THREE.CircleGeometry(radius,32),pointMaterial);
    mesh.renderOrder=5;scene.add(mesh);return mesh;
  }
  const branchMarkers=[marker(.010),marker(.010)];
  const nodeMarker=marker(.010);nodeMarker.position.copy(node);
  const sampleMarker=marker(.018);sampleMarker.visible=false;
  const flatMarkers=[...branchMarkers,nodeMarker,sampleMarker];
  const guideGeometry = new THREE.BufferGeometry();guideGeometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(4*3),3));
  const guideMaterial = new THREE.LineDashedMaterial({transparent:true,opacity:.45,dashSize:.06,gapSize:.045});
  const guides = new THREE.LineSegments(guideGeometry,guideMaterial);guides.frustumCulled=false;scene.add(guides);

  // Repaint in place. Changing the palette preserves orbit, zoom and chart.
  function updatePalette() {
    const css = getComputedStyle(host);
    const color = name => css.getPropertyValue(name).trim();
    const dark = document.documentElement.dataset.theme === 'dark';
    renderer.setClearColor(color('--paper'), 1);
    renderer.toneMappingExposure = dark ? .86 : 1.2;
    surfaceMaterial.color.setHex(dark ? 0x373c46 : 0xe7e8eb);
    surfaceMaterial.clearcoat = dark ? .09 : .4;
    surfaceMaterial.roughness = dark ? .65 : .39;
    gridMaterial.color.setHex(dark ? 0x8f9ba9 : 0x61758c);
    edgeMaterial.color.setHex(dark ? 0x9dabb9 : 0x9aabc1);
    planeMaterial.color.setHex(dark ? 0x26292f : 0xf3f3f0);
    baseGridMaterial.color.setHex(dark ? 0x626b78 : 0xb6bec7);
    baseCurveMaterial.color.setHex(dark ? 0xc5cbd5 : 0x535b69);
    curveMaterial.color.set(color('--red'));
    exceptionalMaterial.color.set(color('--blue'));
    pointMaterial.color.set(color('--blue'));
    guideMaterial.color.set(color('--blue'));
    curveMaterial.emissive.copy(curveMaterial.color);
    exceptionalMaterial.emissive.copy(exceptionalMaterial.color);
    curveMaterial.emissiveIntensity = dark ? .33 : .02;
    exceptionalMaterial.emissiveIntensity = dark ? .38 : .05;
  }
  updatePalette();

  function fillSegments(samples, geometry) {
    const arr = geometry.attributes.position.array; let k=0;
    for (const pair of samples) for (const uv of pair) {
      const p=displaced(uv[0],uv[1]);arr[k++]=p.x;arr[k++]=p.y;arr[k++]=p.z;
    }
    geometry.attributes.position.needsUpdate=true;
  }
  function updateGeometry() {
    let k=0;
    for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
      const v=displaced(-UMAX+2*UMAX*i/nu,XMIN+(XMAX-XMIN)*j/nv);
      positions[k++]=v.x;positions[k++]=v.y;positions[k++]=v.z;
    }
    surfaceGeometry.attributes.position.needsUpdate=true;surfaceGeometry.computeVertexNormals();
    fillSegments(gridSamples,gridGeometry);fillSegments(edgeSamples,edgeGeometry);
    const curveA=[],curveB=[];
    if(chart==='x'){
      for(let i=0;i<=280;i++){const u=-1.65+i/280*3.30;curveA.push(displaced(u,u*u-1));}
    }else{
      // Uy has two visible components. Never draw across the pole s=0.
      for(let i=0;i<=280;i++){
        const s=-1.68+i/280*3.36;if(Math.abs(s)<.001)continue;
        const y=(1-s*s)/(s*s*s);
        if(y<XMIN||y>XMAX)continue;
        (s<0?curveA:curveB).push(displaced(s,y));
      }
    }
    liftedCurve.update(curveA);liftedCurveOther.update(curveB);
    const e=[];for(let i=0;i<=80;i++)e.push(displaced(-UMAX+i/80*2*UMAX,0));exceptional.update(e);
    branchMarkers.forEach((m,i)=>m.position.copy(displaced(i?1:-1,0)));
    const guidePositions=guideGeometry.attributes.position.array;
    [-1,1].forEach((u,i)=>{const p=displaced(u,0);guidePositions.set([p.x,p.y,p.z,3.2,0,0],i*6);});
    guideGeometry.attributes.position.needsUpdate=true;guides.computeLineDistances();
  }
  function updateSample() {
    if(sample===null){sampleMarker.visible=false;return;}
    const x=sample*sample-1,y=sample*x;
    if(chart==='y'&&Math.abs(sample)<1e-5){sampleMarker.visible=false;return;}
    const u=chart==='x'?sample:1/sample, transverse=chart==='x'?x:y;
    sampleMarker.visible=Math.abs(u)<=UMAX&&transverse>=XMIN&&transverse<=XMAX;
    sampleMarker.position.copy(displaced(u,transverse));
  }
  function updateCamera() {
    const p=smooth(progress), mobile=width<650;
    const initialScale=mobile?width*.57:Math.min(width*.37,height*.62);
    const originFraction=mobile?.70:.62;
    const zShift=(.5-originFraction)*width/initialScale;
    const initialTarget=V(0,0,zShift);
    const finalTarget=V(.74,0,0);
    const target=new THREE.Vector3().lerpVectors(initialTarget,finalTarget,p);
    const finalYaw=-.59+orbitYaw, finalPitch=.31+orbitPitch;
    const initial=V(-10,0,zShift);
    const distance=12.4;
    const final=V(finalTarget.x+distance*Math.sin(finalYaw)*Math.cos(finalPitch),distance*Math.sin(finalPitch),distance*Math.cos(finalYaw)*Math.cos(finalPitch));
    camera.position.lerpVectors(initial,final,p);
    camera.up.set(0,1,0);camera.lookAt(target);
    const initialHeight=height/initialScale;
    const finalHeight=Math.max(6.8,7.8/(width/height))*orbitDistance;
    const viewHeight=mix(initialHeight,finalHeight,p);
    camera.top=viewHeight/2;camera.bottom=-viewHeight/2;
    camera.left=-viewHeight*width/height/2;camera.right=-camera.left;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function render(p=progress) {
    if(disposed)return;
    progress=clamp(p,0,1);
    // The construction exists in full from the first frame. The reveal changes
    // only the camera; no vertex, material, opacity, or layer is animated.
    const cursor=drag?'grabbing':progress>.98?'grab':'default';
    if(canvas.style.cursor!==cursor)canvas.style.cursor=cursor;
    if(geometryDirty){updateGeometry();geometryDirty=false;}
    updateSample();updateCamera();flatMarkers.forEach(marker=>marker.quaternion.copy(camera.quaternion));renderer.render(scene,camera);
  }
  function projectVector(v) {
    const p=v.clone().project(camera);
    return {x:(p.x*.5+.5)*width,y:(-.5*p.y+.5)*height,z:p.z,visible:p.z>=-1&&p.z<=1};
  }
  function project(theta,r) {
    const x=r*Math.cos(theta),y=r*Math.sin(theta);
    const d=chart==='x'?Math.cos(theta):Math.sin(theta);
    if(Math.abs(d)<1e-7)return {x:-10000,y:-10000,z:2,visible:false};
    const u=chart==='x'?Math.tan(theta):1/Math.tan(theta),v=chart==='x'?x:y;
    return projectVector(displaced(u,v));
  }
  function resize(w,h){
    if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||(w===width&&h===height))return;
    width=w;height=h;renderer.setSize(width,height,false);
  }
  function refresh(){onCameraChange();}
  function pointerDown(e){if(progress<.98||e.button!==0)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';}
  function pointerMove(e){if(!drag)return;orbitYaw+=(e.clientX-drag.x)*.006;orbitPitch=clamp(orbitPitch+(e.clientY-drag.y)*.0045,-.16,.72);drag={x:e.clientX,y:e.clientY};refresh();}
  function pointerUp(){drag=null;canvas.style.cursor='grab';}
  function keyDown(e){if(progress<.98)return;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')orbitYaw-=.12;if(e.key==='ArrowRight')orbitYaw+=.12;if(e.key==='ArrowUp')orbitPitch=clamp(orbitPitch+.08,-.16,.72);if(e.key==='ArrowDown')orbitPitch=clamp(orbitPitch-.08,-.16,.72);if(e.key==='Home'){orbitYaw=0;orbitPitch=0;orbitDistance=1;}refresh();}
  function wheel(e){if(progress<.98||!e.ctrlKey)return;e.preventDefault();orbitDistance=clamp(orbitDistance+e.deltaY*.001,.72,1.5);refresh();}
  const events=[['pointerdown',pointerDown],['pointermove',pointerMove],['pointerup',pointerUp],['pointercancel',pointerUp],['lostpointercapture',pointerUp],['keydown',keyDown],['wheel',wheel]];
  events.forEach(([name,fn])=>{canvas.addEventListener(name,fn,{passive:!['wheel','keydown'].includes(name)});callbacks.push(()=>canvas.removeEventListener(name,fn));});
  function dispose(){if(disposed)return;disposed=true;callbacks.forEach(f=>f());scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});renderer.dispose();canvas.remove();}
  return {
    resize,render,project,canvas,updatePalette,
    projectBase:(x,y)=>projectVector(V(3.2,y,x)),
    projectSurface:(u,v)=>projectVector(displaced(u,v)),
    projectExceptional:u=>projectVector(displaced(u,0)),
    setSample(t){sample=t;updateSample();},
    setChart(value){if(!['x','y'].includes(value))return;chart=value;geometryDirty=true;refresh();},
    reset(){orbitYaw=0;orbitPitch=0;orbitDistance=1;refresh();},
    dispose
  };
}
