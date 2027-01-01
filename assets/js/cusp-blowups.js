(() => {
'use strict';
const blue='var(--blue)',red='var(--red)',muted='var(--muted)',ink='var(--ink)',paper='var(--paper)';
const titles=['(x, y) = (q², q³)','(u, v) = (q², q)','(s, t) = (q, q)','(h, ρ) = (½, 2q)'];
const limits=[
 'The limiting slope is 0. The lifted curve meets <i>E</i>₁ at (<i>u</i>, <i>v</i>) = (0, 0).',
 'The common tangent is vertical, so both lifts meet <i>E</i>₂ at <i>s</i> = 0.',
 'The diagonal has slope 1, so its lift meets <i>E</i>₃ at (<i>h</i>, <i>ρ</i>) = (½, 0).'
];

const group=(x,y,body)=>'<g transform="translate('+x+','+y+')">'+body+'</g>';
const round=x=>Math.round(x*100)/100;
function label(x,y,t,c=ink,cls='',anchor='middle'){
 return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+c+'" class="'+cls+'">'+t+'</text>';
}
function math(t){return t.replace(/[xyuvstqhρz]/g,a=>'<tspan font-style="italic">'+a+'</tspan>')}
function path(d,c,w,dash=''){
 return '<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-dasharray="'+(dash||'none')+'"/>';
}
function line(x,y,X,Y,c,w=1.2,d=''){
 return path('M'+[x,y].map(round).join(' ')+' L'+[X,Y].map(round).join(' '),c,w,d);
}
function dot(x,y,r,c,border=paper,w=1.5){
 return '<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+r+'" fill="'+c+'" stroke="'+border+'" stroke-width="'+w+'"/>';
}
// (q²,q³) lifts to (q²,q), then (q,q), then (1/2,2q).
// Equal units on the source axes make the secant slope visible.
function plot(j,q,source){
 const a=107, ox=j<2?-47:0, older=source?ink:red;
 let art='', marks='';
 const L=(...args)=>art+=line(...args);
 const T=(...args)=>marks+=label(...args);
 const [px,py]=[[a*q*q,-a*q**3],[a*q*q,-a*q],[a*q,-a*q],[0,-a*q]][j];
 if(j<2){
   L(-105,0,207,0,'var(--axis, #c6cbc1)');
   T(216,6,j?'u':'x',muted);
   if(j===0){L(0,-116,0,116,'var(--axis, #c6cbc1)');T(-14,-106,'y',muted)}
   else {L(0,-116,0,116,older,2.4);T(-21,-97,'E₁',older);T(-15,112,'v',muted)}
   // The cusp and parabola are exact polynomial Bézier arcs.
   const b=1.04;
   for(const sign of [-1,1]){
     const X=round(a*b*b), Y=round(sign*a*(j===0?b**3:b));
     art+=path(j===0?'M0 0 C0 0 '+round(X/3)+' 0 '+X+' '+Y:
                      'M0 0 Q0 '+round(Y/2)+' '+X+' '+Y,blue,3.2);
   }
 }else if(j===2){
   L(-151,0,151,0,older,2.4);L(0,-116,0,116,ink,2.4);
   L(-114,114,114,-114,blue,3.2);
   T(-21,-98,'E₁');T(-138,-12,'E₂',older);
   T(-15,112,'t',muted);T(155,19,'s',muted);
 }else{
   L(-159,0,159,0,red,2.4);T(149,-12,'E₃',red);
   for(let i=-1;i<=1;i++){
     const X=i*103,c=i===0?blue:ink;
     L(X,-114,X,114,c,i===0?3.2:2.4);
     T(X-20,-96,['E₂','C₃','E₁'][i+1],c);
     T(X+17,22,['0','½','1'][i+1],muted,'roman');
     art+=dot(X,0,4.5,red);
   }
   T(159,21,'h',muted);T(-119,111,'ρ',muted);
 }
 if(source){
   const [ux,uy]=[[1,-q],[q,-1],[1,-1]][j];
   const d1=Math.min(113/(Math.abs(uy)||.00001),(j<2?101:144)/(Math.abs(ux)||.00001));
   const d2=Math.min(113/(Math.abs(uy)||.00001),(j<2?201:144)/(Math.abs(ux)||.00001));
   L(-ux*d1,-uy*d1,ux*d2,uy*d2,paper,3.8,'5 6');
   L(-ux*d1,-uy*d1,ux*d2,uy*d2,red,2,'5 6');
   art+=dot(0,0,4.8,ink);
 }else{
   const X=j===1?0:px, Y=j===1?py:0;
   L(X,Y,px,py,paper,3.7,'4 5'); L(X,Y,px,py,red,2,'4 5');
   art+=dot(X,Y,6,red);
   if(Math.hypot(px-X,py-Y)<12) art+=dot(X,Y,9.3,'none',red,1.7);
 }
 art+=dot(px,py,6.5,blue);
 return group(ox,0,art+marks);
}
function diagram(k,q,mobile){
 const num=q.toFixed(2).replace('-','−');
 const a=q===0?['y/x → 0','u/v → 0','t/s → 1'][k]:['y/x = '+num,'u/v = '+num,'t/s = 1'][k];
 const b=['v = '+num,'s = '+num,q===0?'h = ½':'h = t/(s + t) = ½'][k];
 const r=(j,side)=>label(0,-148,math(titles[j]),blue,'eqn')+plot(j,q,side)+label(0,153,math(side?a:b),red,'eqn');
 return pair(r(k,true),r(k+1,false),mobile);
}
function pair(left,right,mobile) {
  if(mobile) return group(190,175,left)+group(190,540,right)+
    path('M190 342V366 M185 360L190 366 195 360',muted,1.4);
  return group(173,174,left)+group(587,174,right)+
    path('M354 174H406 M398 168L406 174 398 180',muted,1.4);
}


// In each affine chart a point has a radial coordinate and a direction.
// At radius zero the whole range of directions lies over the same origin.
const ranges = [[-1.05, 1.05], [-1.4, 1.4], [-.23, 1.23]];
const incidence = [
  ['y = mx', 'u = x,  v = m'],
  ['u = mv', 's = m,  t = v'],
  ['t = h(s + t)', 'ρ = s + t']
];
const approaching = [
  'Follow the line <i>y</i> = <i>mx</i> toward the origin. Its slope <i>m</i> stays fixed.',
  'Follow the line <i>u</i> = <i>mv</i> toward the origin. Its reciprocal slope <i>m</i> stays fixed.',
  'Let <i>ρ</i> = <i>s</i> + <i>t</i> tend to zero along a line of fixed direction <i>h</i> = <i>t</i>/(<i>s</i> + <i>t</i>).'
];
const exceptional = [
  'Every slope <i>m</i> gives a point (0, <i>m</i>) above the origin. These points form <i>E</i>₁ in this chart.',
  'Each line <i>u</i> = <i>mv</i> gives a point (<i>m</i>, 0) on <i>E</i>₂. The vertical line gives <i>m</i> = 0.',
  'Each direction <i>h</i> = <i>t</i>/(<i>s</i> + <i>t</i>) gives a point (<i>h</i>, 0) on <i>E</i>₃.'
];
function directionDiagram(k, m, radius, extent, mobile) {
  const [lo, hi] = ranges[k];
  const direction = d => [[1,d], [d,1], [1-d,d]][k];
  const [dx,dy] = direction(m);
  const radial = [radius*dx, radius*dy];
  const lifted = k === 0 ? [radius,m] : [m,radius];
  const E = d => k === 0 ? [0,-107*d] : [(d-(k===2 ? .5 : 0))*(k===2?206:107),0];
  const [ex,ey] = E(m);
  const [px,py] = [ex+(k===0?107*radius:0),ey-(k===0?0:k===1?107:53.5)*radius];
  const num = x => Math.abs(x)<.005 ? '0' : x.toFixed(2).replace('-','−');
  const coords = p => '(' + p.map(num).join(', ') + ')';
  // Use the same origins and scales as in the strict-transform view.
  const axes = (x,y,offset,vertical=0) =>
    line(-156-offset,0,156-offset,0,'var(--axis, #c6cbc1)') + line(vertical,-116,vertical,116,'var(--axis, #c6cbc1)') +
    label(160-offset,21,x,muted) + label(vertical-16,110,y,muted);
  const leftOrigin = k < 2 ? -47 : 0, rightOrigin = k === 0 ? -47 : 0;
  function ray(d, color, width, dash='') {
    const [vx,vy] = direction(d);
    const height = 109/Math.abs(vy);
    const backward = Math.min((148+leftOrigin)/Math.abs(vx),height);
    const forward = Math.min((148-leftOrigin)/Math.abs(vx),height);
    return line(-backward*vx,backward*vy,forward*vx,-forward*vy,color,width,dash);
  }
  let left = axes(...[['x','y'],['u','v'],['s','t']][k],leftOrigin);
  let right = axes(...[['u','v'],['s','t'],['h','ρ']][k],rightOrigin,k===2?-103:0);
  // Trace the exceptional line as the direction varies. Never use a quotient at the origin.
  if (extent > lo) {
    right += line(...E(lo),...E(extent),red,2.5);
    for (let i=0; i<=12; i++) {
      const d = lo + (hi-lo)*i/12;
      if (d > extent+1e-6) break;
      left += ray(d,'var(--fan, #dcbeb3)',1.1);
      right += dot(...E(d),3.6,red);
    }
  }
  left += ray(m,red,2.2,'6 5') + dot(0,0,4.5,ink) +
          dot(107*radial[0],-107*radial[1],6.5,red);
  if (radius>0) right += line(ex,ey,px,py,red,1.7,'5 5') + dot(ex,ey,4.5,red);
  right += dot(px,py,6.5,red);
  if (extent > lo) right += label(k===0?-22:-136,k===0?-98:-13,['E₁','E₂','E₃'][k],red);
  const panel = (i,body,p) => label(0,-148,math(incidence[k][i]),ink,'eqn') +
    group(i ? rightOrigin : leftOrigin,0,body) + label(0,153,coords(p),red,'eqn');
  return pair(panel(0,left,radial),panel(1,right,lifted),mobile);
}

// Keep playback, the two parameters and the limit local to this figure.
function mount(figure) {
  const k = Number(figure.dataset.step) - 1;
  const get = selector => figure.querySelector(selector);
  const chart = get('.chart'), input = get('input'), play = get('.play');
  const modes = get('.modes').querySelectorAll('button');
  const caption = get('figcaption'), explanation = caption.innerHTML;
  const [lo,hi] = ranges[k];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const parameter = k === 2 ? 'h' : 'm';
  const name = () => directions ? parameter : 'q';
  let directions = true, m = .65, q = .7, radius = 0, extent = hi;
  let mobile, frame = 0, intro;
  function render() {
    const value = directions ? m : q;
    chart.innerHTML = directions ? directionDiagram(k,m,radius,extent,mobile) : diagram(k,q,mobile);
    const text = directions ? (radius > 0 ? approaching[k] : exceptional[k]) :
      (q === 0 ? limits[k] : explanation);
    if (caption.innerHTML !== text) caption.innerHTML = text;
    const current = name() + ' = ' + value.toFixed(2).replace('-', '−');
    get('output').textContent = current;
    input.value = Math.round(100*value);
    const progress = (input.value - input.min) / (input.max - input.min);
    input.style.setProperty('--p', progress * 100 + '%');
    input.setAttribute('aria-valuetext', current);
  }
  function resize() {
    const stacked = figure.clientWidth < 555;
    if (stacked === mobile) return;
    mobile = stacked;
    chart.setAttribute('viewBox', mobile ? '0 0 380 714' : '0 0 760 352');
    render();
  }
  function icon(on) {
    play.title = on ? 'Pause' : 'Play';
    play.setAttribute('aria-label', play.title);
    play.querySelector('path').setAttribute('d',
      on ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M4 2l13 8-13 8z');
  }
  function stop() {
    if (intro) { intro.disconnect(); intro = null; }
    cancelAnimationFrame(frame);
    frame = 0;
    icon(false);
  }
  function choose(showDirections) {
    stop();
    directions = showDirections;
    radius = 0;
    extent = hi;
    figure.dataset.view = directions ? 'directions' : 'curve';
    modes.forEach((button,i) => button.setAttribute('aria-pressed', String(i === (directions ? 0 : 1))));
    input.min = directions ? Math.round(lo*100) : -100;
    input.max = directions ? Math.round(hi*100) : 100;
    input.setAttribute('aria-label', 'Parameter ' + name() + ' for blowup ' + (k+1));
    get('.limit').title = directions ? 'Approach the origin along this line' : 'Take the limit as q tends to zero';
    chart.setAttribute('aria-label', directions ? 'Each line through the origin lifts to a different point of the exceptional curve.' : figure.getAttribute('aria-label'));
    render();
  }
  const ease = t => .5 - .5 * Math.cos(Math.PI * Math.max(0,Math.min(1,t)));
  function animate(limitOnly, demonstrate = false) {
    stop();
    const start = q, t0 = performance.now();
    const duration = directions ? (limitOnly ? 1600 : 7200) : (limitOnly ? 1700 : 8100);
    if (directions && !limitOnly) m = lo;
    function tick(now) {
      const ms = Math.min(duration, Math.max(0, now-t0));
      if (directions) {
        // First take one radial limit. Then vary only the direction over the origin.
        radius = .72 * (1-ease(ms/1600));
        if (!limitOnly) {
          m = Math.round(100*(lo+(hi-lo)*ease((ms-2000)/4100)))/100;
          extent = m;
        }
      } else {
        const sign = start > 0 ? 1 : -1;
        if (limitOnly) q = start*(1-ease(ms/duration));
        else if (ms < 2500) q = start*(1-ease(ms/1700));
        else if (ms < 4300) q = -sign*ease((ms-2500)/1800);
        else if (ms < 6600) q = -sign*(1-ease((ms-4300)/1600));
        else q = sign*ease((ms-6600)/1500);
        q = Math.round(q*100)/100;
      }
      render();
      if (ms < duration) frame = requestAnimationFrame(tick);
      else if (demonstrate) {
        // The exceptional line stays in place while the strict transform is added.
        choose(false);
        animate(true);
      } else stop();
    }
    icon(true);
    if (reduced.matches && limitOnly) tick(t0+duration);
    else frame = requestAnimationFrame(tick);
  }
  modes.forEach((button,i) => button.onclick = () => choose(i === 0));
  play.onclick = () => frame ? stop() : animate(false);
  input.oninput = () => {
    stop();
    radius = 0;
    extent = hi;
    if (directions) m = Number(input.value)/100;
    else q = Number(input.value)/100;
    render();
  };
  get('.limit').onclick = () => animate(true);
  resize();
  choose(true);
  get('.modes').hidden = false;
  get('.tools').hidden = false;
  new ResizeObserver(resize).observe(figure);
  if (!reduced.matches && 'IntersectionObserver' in window) {
    intro = new IntersectionObserver(entries => {
      if (intro && entries.some(e => e.intersectionRatio >= .6)) animate(false, true);
    }, {threshold: .6});
    intro.observe(figure);
  }
}

// In the node chart, draw the same sublevel set in parameter space and
// in two equal squares. Internal coordinates are measured in units of a.
function mountNode(figure) {
  const a = 1/4, scale = 138;
  const chart = figure.querySelector('.chart'), input = figure.querySelector('input');
  const play = figure.querySelector('.play'), output = figure.querySelector('output');
  const grid = 'var(--axis, #b9bfb5)';
  let mobile, frame = 0;
  const xy = (x,y) => [39+scale*x, -scale*y];
  // Invert x sqrt(1+x) = (u-v)/2 on the branch containing zero.
  function original(u,v) {
    const w = a*(u-v)/2;
    let l = -.5, r = .5;
    for (let j=0;j<24;j++) {
      const x = (l+r)/2;
      if (x*Math.sqrt(1+x)<w) l=x;
      else r=x;
    }
    return xy((l+r)/2,a*(u+v)/2);
  }
  function polygon(points,map,filled) {
    const pairs = points.map(p => map(...p).map(round).join(',')).join(' ');
    return '<polygon points="'+pairs+'" '+(filled ? 'fill="'+blue+'" fill-opacity=".3"' :
      'fill="none" stroke="'+muted+'" stroke-width="1.2" stroke-dasharray="4 4"')+'/>';
  }
  const sample = (count,fn) => Array.from({length:count+1},(_,i)=>fn(i/count));
  // Boundary of |uv| < b inside a normalized square. Sample each
  // hyperbolic arc on a log scale so even the thin ends stay smooth.
  function band(node,b) {
    const tail = node ? sample(80,t => b**t) : [];
    const xs = node ? [...tail.map(x=>-x), ...sample(24,t => b*(2*t-1)), ...tail.slice().reverse()]
                    : sample(48,t => 1+2*t);
    const top = xs.map(x => [x,Math.min(1,b/Math.abs(x))]);
    const side = ([x,y]) => sample(20,t=>[x,y*(1-2*t)]);
    return [...top, ...side(top[top.length-1]), ...top.slice().reverse().map(([x,y])=>[x,-y]),
      ...side(top[0]).reverse()];
  }
  // At b = 1 (respectively 3) the entire first (second) square is shaded.
  const boxes = [band(true,1),band(false,3)];
  const outlines = map => boxes.map(points=>polygon(points,map,false)).join('');
  const xyOutline = outlines(original);
  const cubic = path('M'+sample(240,t=>{
    const s=(2*t-1)*Math.sqrt(1.6), x=s*s-1;
    return xy(x,s*x).map(round).join(' ');
  }).join('L'),blue,2.9);
  const imagePoint = (p,map) => dot(...map(p,0),5.2,p===0?red:ink);
  const windows = (map,regions) => regions.map(points=>polygon(points,map,true)).join('')
    + (map===original ? xyOutline : outlines(map));
  function render() {
    const n = Math.round(2**Number(input.value)), b = 1/(a*a*Math.sqrt(n));
    const regions = [band(true,b),band(false,b)];
    const S = mobile ? 90 : 94;
    const uv = (u,v) => [S*u,-S*v];
    const percent = p => (100*p).toFixed(1)+'%';
    const atNode = percent(b*(1-Math.log(b))), atSmooth = percent(b*Math.log(3)/2);
    const left = label(0,-126,math('y² = x²(1 + x)'),ink,'eqn')
      + line(-123,0,131,0,grid)+line(39,-107,39,107,grid)
      + label(140,19,'x',muted)+label(24,-95,'y',muted)
      + windows(original,regions)+cubic+imagePoint(0,original)+imagePoint(2,original);
    const right = label(0,-126,'Node',red,'eqn') + label(2*S,-126,'Smooth point',ink,'eqn')
      + windows(uv,regions)
      + line(-S-6,0,3*S+7,0,muted,1)+line(0,-S-7,0,S+7,muted,1)
      + label(3*S+15,20,'u',muted)+label(-15,-S-7,'v',muted)
      + imagePoint(0,uv)+imagePoint(2,uv)
      + label(-S,S+24,'−<tspan font-style="italic">a</tspan>',muted,'roman')+label(S,S+24,'a',muted)
      + label(3*S,S+24,'3<tspan font-style="italic">a</tspan>',muted,'roman')
      + label(0,147,atNode,blue,'eqn')
      + label(2*S,147,atSmooth,blue,'eqn');
    chart.innerHTML = mobile
      ? group(204,146,left)+path('M210 261v24m-5 -6l5 6 5-6',muted,1.5)+group(116,434,right)
      : group(140,149,left+label(0,147,'<tspan font-style="italic">K</tspan> &lt; 1/<tspan font-style="italic">n</tspan>',blue,'eqn'))
        + path('M295 149h39m-7 -5l7 5 -7 5',muted,1.5)+group(454,149,right);
    const value = 'n = '+n.toLocaleString('en-US');
    output.textContent = value;
    const summary = value+'. Shaded area at the node '+atNode+', at the smooth point '+atSmooth+'.';
    chart.setAttribute('aria-label',summary);
    input.setAttribute('aria-valuetext',summary);
    input.style.setProperty('--p',100*(input.value-input.min)/(input.max-input.min)+'%');
  }
  function resize() {
    const stacked = figure.clientWidth<555;
    if (mobile===stacked) return;
    mobile=stacked;
    chart.setAttribute('viewBox',mobile?'0 0 420 598':'0 0 760 315');
    render();
  }
  function playing(on) {
    play.title = on ? 'Pause' : 'Play';
    play.setAttribute('aria-label',play.title);
    play.querySelector('path').setAttribute('d',on?'M4 3h4v14H4zM12 3h4v14h-4z':'M4 2l13 8-13 8z');
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame=0;
    playing(false);
  }
  play.onclick = () => {
    if (frame) return stop();
    const start = input.value===input.max ? Number(input.min) : Number(input.value);
    const then = performance.now();
    playing(true);
    function tick(now) {
      input.value = Math.min(Number(input.max),start+(now-then)/850);
      render();
      if (input.value===input.max) stop();
      else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  };
  input.oninput = () => { stop(); render(); };
  figure.querySelector('.limit').onclick = () => { stop(); input.value=input.defaultValue; render(); };
  figure.hidden=false;
  resize();
  new ResizeObserver(resize).observe(figure);
}

document.querySelectorAll('figure.cusp-blowup[data-step]').forEach(mount);
document.querySelectorAll('#nodal-cubic').forEach(mountNode);
})();
