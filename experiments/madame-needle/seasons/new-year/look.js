// The decorations: string lights and tinsel round the glass, a paper hat, baubles, snow, confetti
// and the countdown. look.css says how they look, and puts them away while she is being serious.
import { signAt } from './countdown.js';

const wantsStillness = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const between = (low, high) => low + Math.random() * (high - low);
const SVG = 'http://www.w3.org/2000/svg';

const HAT = `<g class="party-hat festive" transform="rotate(17 352 76)">
  <path class="hat-paper" d="M318 80 L352 -2 L386 80 Q352 94 318 80z"/>
  <path class="hat-stripe" d="M331 49 L375 53 L380 66 L326 62z M343 20 L362 22 L367 34 L338 32z"/>
  <path class="hat-brim" d="M318 80 Q352 94 386 80"/>
  <path class="hat-tuft" d="M352 -2l-11 -10M352 -2l-3 -15M352 -2l5 -14M352 -2l12 -8M352 -2l-14 -2M352 -2l14 0"/>
</g>`;
const bauble = (x, y, size, colour, top) => `<g class="bauble festive ${colour}">
  <path class="thread" d="M${x} ${top}V${y - size}"/><circle cx="${x}" cy="${y}" r="${size}"/>
  <rect x="${x - 4}" y="${y - size - 5}" width="8" height="7" rx="1.5"/><path class="gleam" d="M${x - size * 0.5} ${y - size * 0.1}q1-${size * 0.4} ${size * 0.4}-${size * 0.5}"/>
</g>`;
const LEFT_BAUBLES = bauble(120, 246, 13, 'red', 214) + bauble(146, 408, 15, 'gold', 372);
const RIGHT_BAUBLES = bauble(478, 226, 12, 'teal', 196) + bauble(456, 408, 15, 'red', 372);
/** Many thin dashes across a wide line look like tinsel. */
const tinsel = (path) => ['deep', 'mid', 'bright'].map((layer) => `<path class="tinsel ${layer}" d="${path}"/>`).join('');
const TABLE_TINSEL = tinsel('M-400 524 Q-300 556 -200 517 Q-100 550 0 513 Q75 542 150 509 M450 509 Q525 542 600 513 Q700 550 800 517 Q900 556 1000 524');

const COLOURS = ['red', 'gold', 'teal', 'pink'];
const BULB_GAP = 44;
const EDGE = 9;
const CONFETTI = 30;
const CONFETTI_LASTS = 2600;
/** A timer cannot wait much longer than this. */
const LONGEST_WAIT = 60 * 60 * 1000;

/** Puts them up. @returns {{celebrate: () => void}} */
export function decorate(cabinet) {
  const glass = cabinet.querySelector('.window');
  const style = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./look.css', import.meta.url) });
  // Without their styles they would be a heap on the floor.
  style.addEventListener('load', () => putUp(cabinet, glass), { once: true });
  document.head.append(style);
  return { celebrate: () => throwConfetti(cabinet, glass) };
}

function putUp(cabinet, glass) {
  cabinet.dataset.season = 'new-year';
  const madame = glass.querySelector('.madame');
  madame.querySelector('.bloom').insertAdjacentHTML('afterend', HAT);
  madame.querySelector('.arm-left').insertAdjacentHTML('beforeend', LEFT_BAUBLES);
  madame.querySelector('.arm-right').insertAdjacentHTML('beforeend', RIGHT_BAUBLES);
  madame.querySelector('.cloth-trim').insertAdjacentHTML('afterend', TABLE_TINSEL);
  madame.setAttribute('aria-label', `${madame.getAttribute('aria-label')}. She has a paper party hat on, and baubles hung on her arms`);
  const shade = glass.querySelector('.shade');
  shade.insertAdjacentHTML('beforebegin', '<div class="snow festive" aria-hidden="true"><i></i><i></i></div>');
  shade.insertAdjacentHTML('afterend', '<svg class="lights" aria-hidden="true"></svg>');
  glass.querySelector('.whisper').insertAdjacentHTML('beforebegin', '<p class="countdown festive"><span></span> <b></b></p>');
  const lights = glass.querySelector('.lights');
  new ResizeObserver(() => hangLights(lights, glass)).observe(glass);
  startCountdown(cabinet, glass);
}

/** Hangs the lights round whatever shape the glass has now. */
function hangLights(lights, glass) {
  const { clientWidth: width, clientHeight: height } = glass;
  if (width < 60 || height < 60) return;
  const { borderTopLeftRadius, borderTopWidth } = getComputedStyle(glass);
  const [across, down = across] = borderTopLeftRadius.split(' ').map(parseFloat);
  const border = parseFloat(borderTopWidth);
  const fit = Math.min(1, (width + 2 * border) / (2 * across), (height + 2 * border) / down);
  const rx = Math.max(1, across * fit - border - EDGE);
  const ry = Math.max(1, down * fit - border - EDGE);
  const path = `M${EDGE} ${height}V${EDGE + ry}A${rx} ${ry} 0 0 1 ${EDGE + rx} ${EDGE}H${width - EDGE - rx}A${rx} ${ry} 0 0 1 ${width - EDGE} ${EDGE + ry}V${height}`;
  lights.innerHTML = `${tinsel(path)}<path class="wire" d="${path}"/>`;
  const size = width < 500 ? 0.8 : 1;
  const wire = lights.querySelector('.wire');
  const length = wire.getTotalLength();
  const count = Math.max(8, Math.round(length / BULB_GAP));
  const bulbs = Array.from({ length: count }, (_, index) => {
    const at = ((index + 0.5) / count) * length;
    const [before, here, after] = [at - 2, at, at + 2].map((distance) => wire.getPointAtLength(distance));
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * (180 / Math.PI);
    const bulb = document.createElementNS(SVG, 'path');
    bulb.setAttribute('class', `bulb ${COLOURS[index % COLOURS.length]}`);
    bulb.setAttribute('d', 'M-3 0H3V4Q8 11 0 19Q-8 11 -3 4z');
    bulb.setAttribute('transform', `translate(${here.x.toFixed(1)} ${here.y.toFixed(1)}) rotate(${(angle + (index % 3 - 1) * 14).toFixed(1)}) scale(${size})`);
    return bulb;
  });
  lights.append(...bulbs);
}

function startCountdown(cabinet, glass) {
  const [label, value] = glass.querySelector('.countdown').children;
  let wasOver = null;
  const tick = () => {
    const sign = signAt(new Date());
    label.textContent = sign.label;
    value.textContent = sign.value;
    // Somebody is here to see it happen.
    if (wasOver === false && sign.isOver) throwConfetti(cabinet, glass);
    wasOver = sign.isOver;
    setTimeout(tick, Math.min(sign.changesIn + 5, LONGEST_WAIT));
  };
  tick();
}

function throwConfetti(cabinet, glass) {
  if (wantsStillness() || cabinet.dataset.mood === 'serious' || !cabinet.dataset.season) return;
  glass.querySelector('.confetti')?.remove();
  const burst = Object.assign(document.createElement('div'), { className: 'confetti' });
  burst.setAttribute('aria-hidden', 'true');
  const reach = Math.min(glass.clientWidth / 2, 380);
  burst.append(...Array.from({ length: CONFETTI }, (_, index) => {
    const piece = document.createElement('i');
    piece.className = COLOURS[index % COLOURS.length];
    piece.style.setProperty('--across', `${between(-reach, reach).toFixed()}px`);
    piece.style.setProperty('--up', `${(-between(0.3, 0.75) * glass.clientHeight).toFixed()}px`);
    piece.style.setProperty('--turn', `${between(-720, 720).toFixed()}deg`);
    piece.style.setProperty('--wait', `${between(0, 0.25).toFixed(2)}s`);
    return piece;
  }));
  glass.querySelector('.lights').before(burst);
  setTimeout(() => burst.remove(), CONFETTI_LASTS);
}
