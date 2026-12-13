export const yearScript = `
function draw(canvas){
 canvas.width=800;canvas.height=760;
 const c=canvas.getContext('2d');c.scale(2,2);
 const ink='#1f211e', light='#faf7ec', mid='#929083';
 function path(d,fill,width=6){
   const p=new Path2D(d);c.fillStyle=fill;c.fill(p);c.strokeStyle=ink;c.lineWidth=width;c.lineJoin='round';if(width)c.stroke(p);
 }
 function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
 c.save();c.translate(200,195);c.rotate(.04);c.translate(-200,-195);
 path('M100 356Q112 260 155 250H245Q305 265 300 356Z',mid);
 path('M95 159L53 172L37 141L61 63L122 77L171 49L161 29L209 48L237 30L233 56L287 80L350 53L370 133L341 182L303 163L321 219L292 213Q280 294 201 296Q127 294 106 214L74 225Z',mid);
 path('M59 68L113 81L82 159L42 142ZM346 60L292 83L319 158L363 129Z',ink);
 path('M126 211Q169 193 171 105L208 89L219 185Q295 194 269 243Q253 288 204 291Q130 279 126 211',light,0);
 for(let x of [145,249]){
   oval(x,153,43,39,ink);oval(x,153,37,33,light);oval(x+6,143,13,21,ink);oval(x+10,139,4,5,light);
   path('M'+(x-45)+' 133l88 9 -5 -24 -75 -10Z',ink,2)
 }
 path('M161 200Q160 182 198 183Q240 180 237 201Q212 239 195 227Q170 218 161 200Z',ink);
 oval(185,194,12,4,light);
 path('M149 234Q178 255 201 227Q224 248 259 219Q224 278 183 251Z',ink,3);
 path('M229 242L244 236L241 253Z',light,2);
 path('M107 277Q197 320 290 276L283 310Q200 347 114 309Z',ink);
 oval(198,326,30,30,ink);oval(198,326,24,24,light);
 c.fillStyle=ink;c.font='bold 24px Arial';c.textAlign='center';c.fillText('26',198,334);
 c.restore()
}
// Дело № 2026. Call after the target has been made visible.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Map();

  function stop(element) {
    const scene = running.get(element);
    if (!scene) return;
    running.delete(element);
    scene.effects.forEach(effect => effect.cancel());
    scene.layer?.remove();
  }

  function play(element, build) {
    if (!element) return;
    stop(element);
    if (reduced.matches || !element.animate || !element.isConnected) return;
    const scene = { effects: [] };
    running.set(element, scene);
    const bounds = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const base = style.transform === 'none' ? '' : style.transform;

    function animate(node, frames, duration, easing = 'linear', delay = 0) {
      const effect = node.animate(frames, {duration, easing, delay, fill: 'backwards'});
      scene.effects.push(effect);
    }

    function paper(frames, duration, easing) {
      animate(element, frames.map(({pose = '', ...frame}) => ({
        ...frame, transform: (pose + ' ' + base).trim() || 'none'
      })), duration, easing);
    }

    // Keep the overlay out of the target's layout and accessibility tree.
    function overlay(css) {
      if (!scene.layer) {
        scene.layer = document.createElement('div');
        scene.layer.setAttribute('aria-hidden', 'true');
        scene.layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483600;contain:strict';
        document.body.append(scene.layer);
      }
      const piece = document.createElement('div');
      piece.style.cssText = 'position:absolute;pointer-events:none;' + css;
      scene.layer.append(piece);
      return piece;
    }

    build({bounds, paper, animate, overlay, origin: style.transformOrigin});
    Promise.allSettled(scene.effects.map(effect => effect.finished)).then(() => {
      if (running.get(element) === scene) stop(element);
    });
  }

  function enter(element) {
    play(element, ({paper}) => {
      paper([
        {pose:'perspective(1100px) translateY(68px) rotateX(15deg) rotate(-5deg) scale(.79)', opacity:0},
        {pose:'perspective(1100px) translateY(-6px) rotateX(-2deg) rotate(1deg) scale(.993)', opacity:1, offset:.68},
        {pose:'translateY(3px) rotate(-.4deg)', offset:.84},
        {}
      ], 820, 'cubic-bezier(.22,.61,.36,1)');
    });
  }

  function reveal(element) {
    play(element, ({bounds, paper, animate, overlay}) => {
      const {left, top, width, height} = bounds;
      paper([
        {clipPath:'inset(0 100% 0 0)', pose:'translateX(-6px)'},
        {clipPath:'inset(0 0% 0 0)'}
      ], 470, 'cubic-bezier(.55,0,.16,1)');
      const scan = overlay('left:'+left+'px;top:'+top+'px;width:5px;height:'+height+'px;background:#ffed52;box-shadow:-6px 0 0 #ff3c17,0 0 12px #ff9e0a');
      animate(scan, [
        {transform:'translateX(0)',opacity:0},
        {opacity:1,offset:.12},
        {opacity:1,offset:.85},
        {transform:'translateX('+width+'px)',opacity:0}
      ], 470, 'cubic-bezier(.55,0,.16,1)');
    });
  }

  function stamp(element) {
    play(element, ({bounds, paper, animate, overlay}) => {
      const {left, top, width, height} = bounds;
      const zoom = Math.min(2.2, 1 + 200 / Math.max(width, 1));
      paper([
        {pose:'scale('+zoom+') rotate(13deg)', opacity:0},
        {pose:'scale(1.36) rotate(-3deg)', opacity:1, offset:.29},
        {pose:'scale(.91, .84) rotate(1deg)',offset:.42},
        {pose:'scale(1.055,1.035) rotate(-1deg)',offset:.56},
        {pose:'scale(.985)',offset:.78},
        {}
      ], 460);
      const count = innerWidth < 600 ? 18 : 32;
      for (let i = 0; i < count; i++) {
        const angle = (i + Math.random()) * 2 * Math.PI / count;
        const x = Math.cos(angle), y = Math.sin(angle);
        const size = 2 + Math.random() ** 2 * 6;
        const distance = 14 + Math.random() * 58;
        const startX = left + width * (.5 + x * .48);
        const startY = top + height * (.5 + y * .48);
        const drop = overlay('left:'+startX+'px;top:'+startY+'px;width:'+size*1.65+'px;height:'+size+'px;border-radius:42% 60% 48% 55%;background:'+(i%3 ? '#c71e12' : '#f14424'));
        const turn = 'rotate('+angle+'rad)';
        const end = 'translate('+distance*x+'px,'+distance*y+'px) '+turn;
        animate(drop, [
          {transform:turn+' scale(.15)',opacity:0},
          {opacity:1,offset:.07},
          {transform:end,opacity:.95,offset:.45},
          {transform:end,opacity:0}
        ], 420 + Math.random()*300, 'cubic-bezier(.2,.66,.38,1)', 193);
      }
    });
  }

  function flip(element) {
    play(element, ({paper, origin}) => {
      const transformOrigin = '5% 50%';
      paper([
        {transformOrigin, pose:'perspective(1400px) rotateY(-68deg) skewY(-2deg)', opacity:0},
        {transformOrigin, pose:'perspective(1400px) rotateY(-30deg)',opacity:1,offset:.36},
        {transformOrigin, pose:'perspective(1400px) rotateY(2deg)',offset:.8},
        {transformOrigin:origin}
      ], 480, 'cubic-bezier(.18,.62,.26,1)');
    });
  }

  function clear() {
    running.forEach((_, element) => stop(element));
  }
  reduced.addEventListener?.('change', clear);
  window.addEventListener('pagehide', clear);
  window.Motion = {enter, reveal, stamp, flip};
})();

draw(document.querySelector('canvas'));
Motion.enter(document.querySelector('#folder'));

const picker = document.querySelector('#player');
const sheets = document.querySelectorAll('.sheet');
function showPlayer() {
  for (const sheet of sheets) {
    sheet.hidden = sheet.id !== picker.value;
    if (!sheet.hidden) Motion.flip(sheet);
  }
}
function followLink() {
  if (!picker) return;
  const target = location.hash.slice(1);
  if (![...picker.options].some(option => option.value === target)) return;
  picker.value = target;
  showPlayer();
  document.querySelector('#file').scrollIntoView({behavior:'instant'});
  picker.focus({preventScroll:true});
}
if (picker) {
  picker.onchange = () => {
    history.replaceState(null, '', '#' + picker.value);
    showPlayer();
  };
  document.querySelector('#next').onclick = () => {
    picker.selectedIndex = (picker.selectedIndex + 1) % picker.length;
    picker.onchange();
  };
  window.addEventListener('hashchange', followLink);
  for (const link of document.querySelectorAll('.winner')) {
    link.onclick = event => {
      if (link.hash !== location.hash) return;
      event.preventDefault();
      followLink();
    };
  }
  followLink();
}
for (const button of document.querySelectorAll('.grid button')) {
  button.onclick = () => {
    const names = button.nextElementSibling;
    names.hidden = false;
    button.querySelector('.secret').hidden = true;
    button.setAttribute('aria-expanded','true');
    Motion.reveal(names);
  };
}
for (const button of document.querySelectorAll('.sentence')) {
  button.onclick = () => {
    button.hidden = true;
    const verdict = button.nextElementSibling;
    verdict.hidden = false;
    verdict.scrollIntoView({block:'nearest',behavior:'instant'});
    Motion.stamp(verdict.querySelector('.ruling'));
  };
}
`;
