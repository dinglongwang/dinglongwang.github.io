(() => {
'use strict';

// Symmetric slice: equal output weights on units 1 and 2. v is their
// half-difference in input weights. u is one third of the other difference.
function network(u, v, gain = 1, center = 1, offset = 0) {
  const a = [gain / 2, gain / 2, 1, 2];
  const b = [center + v, center - v, offset + 2 * u, offset - u];
  const errors = [1, 2, 3, 4].map(j =>
    a.reduce((s, w, k) => s + w * Math.tanh(b[k] * j), 0) - Math.tanh(j));
  return {a, b, errors};
}

// Solve a small augmented system with partial pivoting.
function solve(rows) {
  const n = rows.length;
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(rows[i][k]) > Math.abs(rows[p][k])) p = i;
    }
    [rows[k], rows[p]] = [rows[p], rows[k]];
    const scale = rows[k][k];
    for (let j = k; j <= n; j++) rows[k][j] /= scale;
    for (let i = 0; i < n; i++) {
      if (i === k) continue;
      const f = rows[i][k];
      for (let j = k; j <= n; j++) rows[i][j] -= f * rows[k][j];
    }
  }
  return rows.map(row => row[n]);
}

// Invert the local coordinates on H1 = H2 = H3 = 0. Each iteration
// evaluates the article's M, P and Q, then updates the three adjustments
// r and the signed split u. The tanh addition formula keeps divided
// differences well conditioned even at the tip.
function matchedAt(x, v) {
  let u = 0, gain = 1, d = 0, p = 0;
  for (let i = 0; i < 18; i++) {
    const rows = [1,2,3,4].map(j => {
      const S = t => Math.tanh(j*t);
      const slope = t => t === 0 ? j : S(t)/t;
      const diff = (t,h) => slope(h)*(1-S(t)**2)/(1+S(t)*S(h));
      const P = -S(1)*(1-S(1)**2)*slope(v)**2/(1-S(1)**2*S(v)**2);
      const Q = -2*slope(u)**3/(1+S(u)**2);
      return [(S(1+v)+S(1-v))/2, (diff(1+v,d)+diff(1-v,d))/2,
              (diff(2*u,p)+2*diff(-u,p))/3, P, Q];
    });
    const beta = solve(rows.map(row => row.slice()))[3];
    u = x/Math.cbrt(-beta);
    const [r1,r2,r3] = solve(rows.slice(0,3).map(([a,b,c,P,Q]) =>
      [a,b,c,-P*v*v-Q*u**3]));
    gain = 1+r1;
    d = r2/gain;
    p = r3/3;
  }
  return {u, gain, center: 1+d, offset:p, net:network(u,v,gain,1+d,p)};
}

const ink='var(--ink)', muted='var(--muted)', axis='var(--axis)', paper='var(--paper)';
const blue='var(--blue)', amber='var(--red)';
const fmt = (n, d=3) => (Math.abs(n) < 0.5*10**-d ? 0 : n).toFixed(d).replace('-', '−');
const trim = n => String(+n.toFixed(4)).replace('-', '−');
const round = x => Math.round(x*100)/100;
const xy = (x,y) => round(x)+' '+round(y);
const group = (x,y,body) => '<g transform="translate('+xy(x,y)+')">'+body+'</g>';
const line = (a,b,c,d,color=axis,width=1.25,dash='') =>
  '<path d="M'+xy(a,b)+'L'+xy(c,d)+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
const dot = (x,y,color,r=5,fill=color) =>
  '<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+color+'" stroke-width="1.8"/>';
const label = (x,y,text,color=ink,cls='roman',align='middle') =>
  '<text x="'+round(x)+'" y="'+round(y)+'" fill="'+color+'" text-anchor="'+align+'" class="'+cls+'">'+text+'</text>';
const curve = (d,color,width=2.8) =>
  '<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'"/>';
const panel = (title,body,foot,color=ink) =>
  label(0,-126,title,ink,'eqn') + body + label(0,138,foot,color,'eqn');

function weights(net, active = 'both') {
  let edges = '', units = '';
  for (let i=0; i<4; i++) {
    const y = (i-1.5)*52;
    const hot = active === 'both' || (active === 'split') === (i<2);
    const color = hot ? (i<2 ? blue : amber) : muted;
    const dash = net.b[i] === 0 ? '4 4' : '';
    edges += line(-163,0,-31,y,axis,1.6,dash)+line(31,y,163,0,axis,1.6,dash);
    units += '<rect x="-31" y="'+(y-16)+'" width="62" height="32" rx="16" fill="'+paper+'" stroke="'+color+'" stroke-width="1.7"/>';
    units += label(0,y+6,'tanh',color) + label(-90,y*.61+6,trim(net.b[i]),color,'weight')
      + label(90,y*.61+6,trim(net.a[i]),hot ? ink : muted,'weight');
  }
  return edges+units+dot(-163,0,muted,15,paper)+label(-163,6,'t',ink,'')
    +dot(163,0,muted,15,paper)+label(163,6,'Σ')
    +label(-90,-84,'bᵢ',muted,'')+label(90,-84,'aᵢ',muted,'');
}

// The solid curve is the actual tanh error at input 1, including higher orders.
function pairView(split, value) {
  const net = split ? network(0,value) : network(value,0);
  const [i,color,name,span] = split ? [0,blue,'v',.5] : [2,amber,'u',.25];
  const error = t => (split ? network(0,t) : network(t,0)).errors[0];
  const delta = k => net.a[k]*(Math.tanh(net.b[k]) - Math.tanh(split ? 1 : 0));
  const left = panel(split ? 'b₁ = 1 + v,   b₂ = 1 − v' : 'b₃ = 2u,   b₄ = −u',
    weights(net,split ? 'split' : 'wake'),
    fmt(delta(i),5) + (delta(i+1)<0 ? ' − ' : ' + ') + fmt(Math.abs(delta(i+1)),5),color);
  const y0 = split ? -73 : 0;
  const x = t => 142*t/span;
  const y = h => y0 - (split ? 164 : 95)*h/Math.abs(error(span));
  let graph = line(-155,y0,154,y0)+line(0,-97,0,100);
  graph += label(163,y0+5,name,muted,'')+label(-12,y0-8,'0',muted,'small');
  for (const sign of [-1,1]) {
    graph += line(142*sign,y0-4,142*sign,y0+4)
      + label(142*sign,y0+(split || sign>0 ? -10 : 22),trim(sign*span),muted,'small');
  }
  let path = '';
  for (let j=-60; j<=60; j++) {
    const t = span*j/60;
    path += (j===-60?'M':'L')+xy(x(t),y(error(t)));
  }
  const px=x(value), py=y(net.errors[0]);
  graph += curve(path,color)+line(px,y0,px,py,muted,1.4,'4 4')
    +dot(px,y0,muted,3)+dot(px,py,color,5.5);
  return [left, panel('Total change at t = 1',graph,'H₁ = '+fmt(net.errors[0],5),color),
    split ? 'At input 1 the two changes cancel to first order. Swapping the units flips <i>v</i> and leaves their sum unchanged.'
          : 'The two linear terms cancel. Reversing <i>u</i> flips the sign of the sum, whose first term is cubic.'];
}

const fixedX = .25, v0 = -.15;
const {u:u0, gain, center, offset} = matchedAt(fixedX, v0);
function adjustView(s) {
  const net = network(u0, v0, 1+s*(gain-1), 1+s*(center-1), s*offset);
  const left = panel('Three shared adjustments', weights(net), 'u ≈ '+fmt(u0,4)+',   v = −0.15');
  let graph = line(-33,-102,-33,102);
  graph += label(-33,-106,'0',muted,'small');
  net.errors.forEach((h,i) => {
    const y = (i-1.5)*51, x = -33+9200*h, color = i===3 ? amber : blue;
    graph += label(-162,y+6,['H₁','H₂','H₃','H₄'][i],color)
      + line(-125,y,60,y,'var(--line)')+line(-33,y,x,y,color,5)
      + dot(x,y,color,3.3) + label(171,y+5,fmt(h,6),color,'number','end');
  });
  return [left,panel('Prediction errors',graph,s===1?'Only H₄ remains':'Hⱼ = F<tspan dy="4" font-size="15">θ</tspan><tspan dy="-4">(j) − tanh j</tspan>',amber),
    'Keep the two splits fixed. Adjust the gain of the first pair and shift each pair together until inputs 1, 2 and 3 fit.'];
}

// The first three errors stay zero throughout this sweep. The bars
// compare terms in the normalized last equation, not raw neuron outputs.
function balanceView(y) {
  const {net} = matchedAt(fixedX,y);
  const square = y*y, cube = fixedX**3, match = square===cube;
  const left = panel('Inputs 1, 2 and 3 fit', weights(net),
    'H₄ = '+fmt(net.errors[3],6), match ? blue : ink);
  const length = t => -123 + 11300*t;
  let graph = line(length(cube),-91,length(cube),84,muted,1.5,'4 4');
  for (const [height,val,name,color] of [[-53,square,'y²',blue],[36,cube,'x³',amber]]) {
    graph += label(-152,height+6,name,color,'eqn')+line(-123,height,132,height,axis,1)
      +line(-123,height,length(val),height,color,6)+dot(length(val),height,color,4)
      +label(2,height+31,fmt(val,6),color,'number');
  }
  return [left,panel('Hold x = 0.25 fixed',graph,
    match ? 'y² = x³' : 'y² '+(square<cube?'&lt;':'&gt;')+' x³',match ? blue : ink),
    match ? 'The bars match at <i>y</i> = '+fmt(y)+'. All four predictions are now exact.'
          : 'Adjust the weights to keep the first three errors at zero. The fourth vanishes when the two bars match.'];
}

// In both panels y has the same vertical scale. The two heights where
// y² meets x³ on the left become (x,y) on the right.
const X = x => -55 + 776*x, Y = y => -768*y;
function cuspPlot(x, trace, q) {
  let graph = line(-158,0,161,0)+line(X(0),-105,X(0),105)
    +label(168,7,'x',muted,'')+label(X(0)-15,-91,'y',muted,'');
  const end = Math.max(0,x);
  const extent = end**1.5;
  for (const sign of [-1,1]) {
    // A cubic Bezier with control points yielding (x t², ±x^(3/2) t³).
    graph += curve('M'+xy(X(0),0)+' C'+xy(X(0),0)+' '+xy(X(end/3),0)+' '+xy(X(end),Y(sign*extent)),blue);
  }
  graph += dot(X(0),0,ink,3.5);
  if (trace) {
    graph += line(X(q*q),0,X(q*q),Y(q**3),muted,1.4,'4 4')
      + dot(X(q*q),Y(-(q**3)),blue,5,paper)+dot(X(q*q),Y(q**3),amber,6);
  } else {
    graph += line(X(x),-100,X(x),100,amber,1.9);
    if (x>=0) for (const sign of [-1,1]) graph += dot(X(x),Y(sign*extent),blue);
  }
  return graph;
}
function rootsView(x, stacked) {
  const S = s => -55+12150*s;
  const extent = Math.max(0,x)**1.5;
  let graph = line(-144,0,153,0)+line(S(0),-104,S(0),104)
    + label(S(0)-41,-91,'y',muted,'') + label(163,7,'s',muted,'');
  graph += curve('M'+xy(S(.125**2),-96)+' Q'+xy(S(-(.125**2)),0)+' '+xy(S(.125**2),96),blue);
  graph += line(S(x**3),-104,S(x**3),104,amber,2.2);
  let guides = '';
  if (x>=0) for (const sign of [-1,1]) {
    const y = Y(sign*extent);
    graph += dot(S(x**3),y,blue);
    if (!stacked) guides += line(S(x**3),y,400+X(x),y,axis,1.4,'4 5');
  }
  const left = panel('s = y²',graph,'s = x³ = '+fmt(x**3,5),amber);
  const right = panel('y² = x³',cuspPlot(x,false),
    x<0 ? 'No solution' : x===0 ? 'One double root' : 'y = ±'+fmt(extent,4),blue);
  const caption = x<0 ? 'For negative <i>x</i>, the vertical line at <i>x</i>³ misses the parabola. No choice of <i>y</i> fits the fourth input.'
    : x===0 ? 'At <i>x</i> = 0 the two roots meet at <i>y</i> = 0. This is fit A.'
    : 'Read the two heights on the left. Plot those same heights above and below the axis at <i>x</i> on the right.';
  return [left,right,caption,guides];
}
function traceView(q) {
  const {net} = matchedAt(q*q,q**3);
  const left = panel('Weights along the cusp', weights(net),
    Math.max(...net.errors.map(Math.abs))<1e-12 ? 'All four inputs fit' : 'Approximate fit',blue);
  const right = panel('(x, y) = (q², q³)',cuspPlot(.25,true,q),
    'x = '+trim(q*q)+',   y = '+trim(q**3),amber);
  return [left,right,q===0 ? 'At fit A the two branches meet. The first two units coincide and the other two fall silent.'
    : 'The filled dot gives the weights on the left. Swap units 1 and 2 to reach the hollow dot. The weights shown are rounded.'];
}

// Values are integer thousandths on the slider, including the double root.
const pairs = [
  {min:-500, max:500, initial:-350, name:'v', ms:6500, draw:t=>pairView(true,t)},
  {min:-250, max:250, initial:-180, name:'u', ms:6500, draw:t=>pairView(false,t), warm:true}
];
const fits = [
  {min:0, max:1000, initial:0, name:'Adjustment', ms:4700, draw:adjustView},
  {min:-150, max:150, initial:-150, name:'y', ms:7000, draw:balanceView, holds:[-125,125]},
  {min:-125, max:250, initial:196, name:'x', ms:8200, draw:rootsView},
  {min:-500, max:500, initial:-400, name:'q', ms:9600, draw:traceView}
];

function mount(fig) {
  const steps = fig.dataset.part === 'pairs' ? pairs : fits;
  const get = selector => fig.querySelector(selector);
  const tabs = fig.querySelectorAll('.modes button');
  const svg = get('.chart'), slider = get('input'), caption = get('figcaption');
  const play = get('.play'), next = get('.limit');
  let index = 0, stacked, frame = 0, observer;

  function render() {
    const step = steps[index], t = Number(slider.value)/1000;
    const [left,right,explain,guides=''] = step.draw(t,stacked);
    const arrow = stacked ? 'M190 303v27m-5 -6l5 6 5-6' : 'M369 155h22m-6 -5l6 5-6 5';
    svg.innerHTML = stacked
      ? group(190,150,left)+curve(arrow,muted,1.5)+group(190,479,right)
      : group(180,155,guides+left)+(step.draw===rootsView ? '' : curve(arrow,muted,1.5))+group(580,155,right);
    if (caption.innerHTML !== explain) caption.innerHTML = explain;
    const value = step===fits[0] ? Math.round(t*100)+'%' : step.name+' = '+fmt(t);
    get('output').textContent = value;
    slider.setAttribute('aria-valuetext',value);
    slider.style.setProperty('--p',100*(slider.value-step.min)/(step.max-step.min)+'%');
    svg.setAttribute('aria-label',value+'. '+caption.textContent);
  }
  function choose(i, initial) {
    index = i;
    const step = steps[i];
    tabs.forEach((button,k)=>button.setAttribute('aria-pressed',k===i));
    fig.dataset.view = step.warm ? 'directions' : 'curve';
    svg.setAttribute('viewBox',stacked ? '0 0 380 632' : '0 0 760 310');
    slider.min = step.min;
    slider.max = step.max;
    slider.value = initial ? step.initial : step.min;
    slider.setAttribute('aria-label',tabs[i].textContent+', '+step.name);
    next.textContent = i===steps.length-1 ? 'Restart' : 'Next';
    render();
  }
  function playing(on) {
    play.setAttribute('aria-label',play.title = on ? 'Pause' : 'Play');
    play.querySelector('path').setAttribute('d',on ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M4 2l13 8-13 8z');
  }
  function stop() {
    if (observer) observer.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    playing(false);
  }
  function run() {
    stop();
    if (+slider.value===steps[index].max) choose((index+1)%steps.length,false);
    playing(true);
    let start = performance.now();
    let from = Number(slider.value);
    function tick(now) {
      const {min,max,ms} = steps[index];
      // Hold at zero so the collision of the two roots is visible.
      const speed = (max-min)/ms;
      const holds = (steps[index].holds || [0]).filter(value => value > from);
      const elapsed = Math.max(0,now-start-420);
      let pos = from+elapsed*speed;
      for (const at of holds) {
        if (pos>at) pos = Math.max(at,pos-speed*1300);
      }
      const value = Math.round(Math.min(max,pos));
      if (value!==+slider.value) { slider.value = value; render(); }
      if (elapsed > (max-from)/speed+1300*holds.length+1400) {
        if (index===steps.length-1) { stop(); return; }
        choose(index+1,false);
        start = now;
        from = +slider.value;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  tabs.forEach((button,i)=>button.onclick=()=>{ stop(); choose(i,true); });
  slider.oninput = () => { stop(); render(); };
  play.onclick = () => frame ? stop() : run();
  next.onclick = () => { stop(); choose((index+1)%steps.length,true); };
  fig.hidden = false;
  stacked = fig.clientWidth<575;
  choose(0,true);
  new ResizeObserver(() => {
    const narrow = fig.clientWidth<575;
    if (narrow===stacked) return;
    stacked = narrow;
    svg.setAttribute('viewBox',stacked ? '0 0 380 632' : '0 0 760 310');
    render();
  }).observe(fig);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    observer = new IntersectionObserver(([entry])=>{
      if (entry.intersectionRatio>=.45) { choose(0,false); run(); }
    },{threshold:.45});
    observer.observe(fig);
  }
}
document.querySelectorAll('.cusp-blowup.formation').forEach(mount);
})();
