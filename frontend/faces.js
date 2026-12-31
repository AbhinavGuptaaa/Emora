// Each instance has its own gradient names so large and small faces can coexist.
const palette = {
  joy:      ['fff7a4','ffda48','ffb51c','f68119','ffd471'],
  sadness:  ['c4f4ff','7ed1ff','629dff','4769dc','a099ff'],
  love:     ['ffe0f2','ffa8cd','ff74a2','e94383','ffa2a4'],
  anger:    ['ffb496','ff7459','fa493a','ce2137','ff9167'],
  fear:     ['ebd6ff','c099ff','a47af9','7440d3','bd9af9'],
  surprise: ['cefff3','7ef2d3','47d4c3','20a59e','89efe1']
};
let faceNumber = 0;
function face(mood) {
  const id = 'face' + (++faceNumber) + '-';
  const [hi,mid,base,low,edge] = palette[mood];
  const stroke = (d,w=10) => '<path d="'+d+'" fill="none" stroke="url(#IDink)" stroke-width="'+w+'" stroke-linecap="round"/>';
  const eye = (x,y,rx=10,ry=16) => `
    <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#IDink)"/>
    <ellipse cx="${x-2}" cy="${y-ry*.48}" rx="${rx*.31}" ry="${ry*.22}" fill="white" opacity=".96"/>`;
  const heart = x => `<g transform="translate(${x},83) rotate(${x<100?-9:9})">
    <path d="M0 25C-5 22 -30 5 -28 -11C-27 -29 -6 -30 0 -18C8 -31 28 -27 28 -11C29 3 8 21 0 25" fill="url(#IDheart)" stroke="#db1747" stroke-width=".8"/>
    <path d="M-22 -10q1-10 10-10" stroke="white" opacity=".5" fill="none" stroke-width="4" stroke-linecap="round"/>
    </g>`;
  const smile = '<path d="M61 112Q100 123 139 112C148 109 134 157 100 157C66 157 52 109 61 112" fill="url(#IDmouth)"/><path d="M75 146Q100 128 125 146Q100 168 75 146" fill="#ff647a"/>';
  const features = {
    joy: [stroke('M49 90Q64 62 79 90M121 90Q136 62 151 90',11), smile],
    love: [heart(62)+heart(138),stroke('M78 124Q100 150 122 124',9)],
    sadness: [stroke('M47 70q13 1 23-12M130 58q10 13 23 12',6)+eye(67,97,11,15)+eye(133,97,11,15),
      stroke('M81 141Q100 120 119 141',8)+'<path d="M47 110Q18 139 41 146C62 151 61 132 47 110" fill="url(#IDtear)" stroke="#3683ee" stroke-width="1"/><ellipse cx="41" cy="132" rx="3.6" ry="6" fill="white" opacity=".8"/>'],
    anger: [eye(69,97,10,13)+eye(131,97,10,13)+stroke('M45 67L83 83M117 83L155 67',11),stroke('M76 143Q100 116 124 143',10)],
    fear: [eye(64,90,13,19)+eye(136,90,13,19)+stroke('M44 64Q50 48 70 49M130 49Q150 48 156 64',7),
      '<path d="M75 142C77 105 123 105 125 142C126 157 116 145 100 145S74 157 75 142" fill="url(#IDmouth)"/><path d="M84 142Q100 130 116 142Q100 138 84 142" fill="#ff828a"/>'],
    surprise: [eye(63,88,11,17)+eye(137,88,11,17)+stroke('M48 57Q58 47 71 51M129 51Q142 47 152 57',6),
      '<ellipse cx="100" cy="133" rx="17" ry="21" fill="url(#IDmouth)"/><path d="M88 146Q100 135 112 146Q100 159 88 146" fill="#ff8296"/>']
  }[mood];
  return `<svg class="face" viewBox="0 0 200 200" aria-hidden="true">
    <defs>
      <radialGradient id="IDbody" cx=".36" cy=".23" r=".79">
        <stop stop-color="#${hi}"/><stop offset=".42" stop-color="#${mid}"/><stop offset=".7" stop-color="#${base}"/>
        <stop offset=".91" stop-color="#${low}"/><stop offset="1" stop-color="#${edge}"/>
      </radialGradient>
      <radialGradient id="IDrim"><stop offset=".77" stop-color="white" stop-opacity="0"/><stop offset=".948" stop-color="white" stop-opacity=".12"/><stop offset="1" stop-color="white" stop-opacity=".54"/></radialGradient>
      <radialGradient id="IDblush"><stop stop-color="#ff5269" stop-opacity=".73"/><stop offset="1" stop-color="#fc566f" stop-opacity="0"/></radialGradient>
      <linearGradient id="IDshine" x2=".3" y2="1"><stop stop-color="white" stop-opacity=".76"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
      <linearGradient id="IDink" x2="0" y2="1"><stop stop-color="#49303e"/><stop offset=".4" stop-color="#271927"/><stop offset="1" stop-color="#37172e"/></linearGradient>
      <linearGradient id="IDmouth" x2="0" y2="1"><stop stop-color="#28152a"/><stop offset="1" stop-color="#80303d"/></linearGradient>
      <linearGradient id="IDheart" x2=".5" y2="1"><stop stop-color="#ff6277"/><stop offset=".46" stop-color="#ff184e"/><stop offset="1" stop-color="#c60046"/></linearGradient>
      <linearGradient id="IDtear" x2=".5" y2="1"><stop stop-color="#e9ffff"/><stop offset=".74" stop-color="#39ccff"/><stop offset="1" stop-color="#c9faff"/></linearGradient>
    </defs>
    <circle cx="100" cy="100" r="99" fill="url(#IDbody)"/><circle cx="100" cy="100" r="99" fill="url(#IDrim)"/>
    <ellipse cx="69" cy="32" rx="37" ry="14" transform="rotate(-23 69 32)" fill="url(#IDshine)" opacity=".84"/>
    <g class="gaze">
      <ellipse cx="43" cy="113" rx="26" ry="15" fill="url(#IDblush)"/><ellipse cx="157" cy="113" rx="26" ry="15" fill="url(#IDblush)"/>
      <g class="features"><g class="eyes">${features[0]}</g>${features[1]}</g>
    </g></svg>`.replaceAll('ID', id);
}

const orbit = document.querySelector('.orbit');
for (const [i, mood] of Object.keys(palette).entries()) {
  const toy = document.createElement('button');
  toy.tabIndex = -1; // The same actions are keyboard accessible via the example buttons.
  toy.dataset.mood = mood;
  toy.title = 'Try a ' + mood + ' example';
  toy.className = 'toy ' + mood;
  toy.style.setProperty('--delay', (-i * 1.73) + 's');
  toy.innerHTML = '<span>' + face(mood) + '</span>';
  orbit.append(toy);
}
for(const [x,y,w,c] of [[20,6,26,'#ffbb41'],[7,32,13,'#b197ff'],[13,60,20,'#7caafb'],[7,92,18,'#c397fc'],[77,10,18,'#f59ac7'],[94,33,28,'#9974fe'],[86,57,18,'#61d5c8'],[93,92,16,'#ffa782']]){
  orbit.insertAdjacentHTML('beforeend',`<svg class="glint" aria-hidden="true" style="left:${x}%;top:${y}%;width:${w}px;color:${c};animation-delay:-${y/30}s" viewBox="0 0 24 24"><path fill="currentColor" d="M12 0Q14 10 24 12Q14 14 12 24Q10 14 0 12Q10 10 12 0"/></svg>`);
}
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 981px) and (pointer:fine)');
let frame;
document.addEventListener('pointermove', ({clientX:x,clientY:y})=>{
  if (reduceMotion.matches || !desktop.matches) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(()=>{
    const toys = [...orbit.querySelectorAll('.toy')];
    const centers = toys.map(t=>t.getBoundingClientRect());
    toys.forEach((t,i)=>{
      const {left,top,width} = centers[i];
      const dx = (x-left-width/2)/innerWidth, dy = (y-top-width/2)/innerHeight;
      t.style.setProperty('--x',13*dx+'px');
      t.style.setProperty('--y',12*dy+'px');
      t.style.setProperty('--look',dx*8+'deg');
    });
  });
});
