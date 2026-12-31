// The house: what the pages of minim, sscss, rotor, solos and radar share. One wall color each, one rail, and the five things
// from jeito.dev's front page. On each page one thing is off its peg and at work, so its peg is empty and only the shape
// painted on the wall is left, the way a workshop marks where a tool goes. The footer hangs it back up.
//
// This file is the same in the five repositories (hertonwork/minim, sscss, rotor, solos and radar). Change it in one, copy it to
// the others.

const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---- the five things, each hanging from (100, 0) in a 200 x 300 box, light from the left ----------------------------
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${more}/>`;
// The keeper: a lighthouse keeper with a radar screen for a face, drawn around (540, 500). radar's own page puts him to work.
const beard = [[362, 560, 52], [382, 628, 56], [434, 682, 58], [502, 712, 60], [578, 712, 60], [646, 682, 58], [698, 628, 56], [718, 560, 52]];
const cap = 'M390 332q-46-92 40-104q110-26 220 0q86 12 40 104z', peak = 'M382 348q158-60 316 0q-20 40-158 34t-158-34z';
const G = '#8fe3b0', C = '#fbf0d0', INK = '#0c2b2e', RED = '#b5301b', YEL = '#f2b430';

export const keeperShape = `${beard.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<circle cx="540" cy="500" r="196"/><path d="M533 122h14v110h-14z${cap}${peak}"/>`;
export const keeperHead = (eyes, mouth, screen = '') => `<path fill="#dc9a14" d="M533 122h14v110h-14z"/>${beard.map(([x, y, r], i) => dot(x, y, r, i % 2 ? '#fffdf7' : C)).join('')}
${dot(540, 500, 196, '#d8981f')}${dot(540, 500, 186, YEL)}${dot(540, 500, 172, INK)}${dot(540, 500, 166, '#0f5a4a')}
<g fill="none" stroke="${G}" stroke-width="4" opacity=".45"><circle cx="540" cy="500" r="56"/><circle cx="540" cy="500" r="112"/><circle cx="540" cy="500" r="162"/><path d="M374 500h332M540 334v332"/></g>
${screen}${dot(428, 574, 9, G)}${dot(412, 448, 7, G)}${eyes}${mouth}
<path fill="#1f3f6e" d="${cap}"/><path fill="${YEL}" d="M390 310q150-46 300 0v40q-150-46-300 0z"/><path fill="${INK}" d="${peak}"/>
<path fill="none" stroke="${YEL}" stroke-width="6" stroke-linecap="round" d="M540 238v32M530 248h20M521 257q4 18 19 18t19-18"/>`;
const eye = (x, name) => `${dot(x, 476, 40, '#fffdf7')}<g${name && ` class="${name}"`}>${dot(x, 476, 20, INK)}${dot(x - 7, 468, 6, '#fff')}</g>`;
/** `name`: a class for the pupils, on a page that moves them. */
export const keeperEyes = (name = '') => eye(490, name) + eye(586, name);
export const keeperGrin = `<path fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round" d="M492 548q48 74 96 0z"/><path fill="${RED}" d="M521 575q19-15 38 0q-19 17-38 0z"/>`;

// In the hall he hangs from (100, 0), in the same box as the others.
const small = (s) => `<g transform="translate(100 2) scale(.42) translate(-540 -122)">${s}</g>`;
const hung = { shape: small(keeperShape), art: small(keeperHead(keeperEyes(), keeperGrin)) };

const long = range(8).map((i) => `<path d="M88 104L100 56l12 48z" transform="rotate(${i * 45} 100 152)"/>`).join('');
const wavy = range(8).map((i) => `<path d="M92 106q-6-11 1-19 6-7 3-18 13 9 11 20-2 9 2 17z" transform="rotate(${i * 45 + 22.5} 100 152)"/>`).join('');
/** The outline of each thing: its shadow on the wall, and the shape left on the wall while it is in use. */
export const shape = {
  chair: '<path d="M52 24h92v176l18 6v100h-9V206H51v100h-9V200l10-10z"/>',
  broom: '<path d="M96 20h9v140l14 14 38 122H48l38-122 10-14z"/>',
  clock: '<path d="M56 18h90v92h-9v136h7v16H58v-16h7V110h-9z"/>',
  sun: `<path d="M97 34h6v72h-6z"/><g class="rays">${long}${wavy}</g><circle cx="100" cy="152" r="52"/>`,
  keeper: hung.shape,
};
export const art = {
  chair: `<g fill="var(--wood2)"><path d="M62 184h7v84h-7zM131 184h7v84h-7z"/><path d="M62 214h76v5H62zM62 244h76v5H62z"/></g>
<g fill="var(--wood)"><path d="M51 18h9v168h-9zM140 18h9v168h-9z"/><circle cx="55.5" cy="13" r="6.5"/><circle cx="144.5" cy="13" r="6.5"/><path d="M59 26q41-14 82 0v17q-41-13-82 0zM59 66q41-12 82 0v16q-41-11-82 0zM59 106q41-10 82 0v15q-41-9-82 0z"/></g>
<path fill="var(--wood2)" d="M59 41q41-13 82 0v3q-41-13-82 0zM59 80q41-11 82 0v3q-41-11-82 0zM59 119q41-9 82 0v3q-41-9-82 0z"/>
<path fill="#fff" d="M54 164h92l17 30H37z"/>
<g fill="var(--cloth,var(--red))">${range(5).map((i) => `<path d="M${59 + i * 18} 164h9l${((i - 2) * 1.8 + 1.6).toFixed(1)} 30h-11z"/>`).join('')}</g>
<g fill="var(--cloth,var(--red))" opacity=".75"><path d="M51.7 168h96.6l3.4 6H48.3zM45.5 180h109l4 7H41.5z"/></g>
<g fill="var(--wood)"><path d="M36 190h10v104H36zM154 190h10v104h-10z"/><path d="M44 218h112v6H44zM44 252h112v6H44z"/></g>
<path fill="#fff" opacity=".22" d="M51 18h3v146h-3zM140 18h3v146h-3zM36 194h3v100h-3zM154 194h3v100h-3z"/>`,
  broom: `<path fill="none" stroke="var(--red)" stroke-width="3.5" d="M100 34q-13-20 0-32q13 12 0 32"/>
<path fill="var(--wood)" d="M95 28q5-5 10 0v132H95z"/><path fill="#fff" opacity=".25" d="M95 28l3-2v134h-3z"/>
<path fill="var(--straw)" d="M86 172q14-7 28 0q11 60 40 118H46q29-58 40-118z"/><path fill="var(--straw2)" d="M106 169l8 3q11 60 40 118h-28q-18-60-20-121z"/>
<g fill="none" stroke="var(--straw3)" stroke-width="1.5">${range(9).map((i) => `<path d="M${90 + i * 2.5} 174Q${84 + i * 4} 230 ${54 + i * 11.5} 290"/>`).join('')}</g>
<g fill="none" stroke="var(--red)" stroke-width="3.5"><path d="M81 194q19-6 38 0M76 210q24-7 48 0M71 226q29-8 58 0"/></g>
<path fill="var(--iron)" d="M88 154h24l3 19H85z"/><path fill="#fff" opacity=".2" d="M88 158h24v2H88zM87 164h26v2H87z"/>`,
  clock: `<path fill="var(--red2)" d="M88 0h24v22H88z"/><circle cx="100" cy="8" r="4" fill="var(--rail)"/>
<path fill="var(--red)" d="M54 18h92v96H54zM64 114h72v136H64zM57 250h86v14H57z"/><path fill="var(--red2)" d="M138 18h8v96h-8zM129 114h7v136h-7zM54 108h92v6H54zM57 259h86v5H57z"/>
<circle cx="100" cy="63" r="37" fill="#fff"/><circle cx="100" cy="63" r="37" fill="none" stroke="var(--iron)" stroke-width="3"/>
<g stroke="#0c2b2e" stroke-width="2.5">${range(12).map((i) => `<path d="M100 31v${i % 3 ? 4 : 8}" transform="rotate(${i * 30} 100 63)"/>`).join('')}</g>
<path stroke="#0c2b2e" stroke-width="4" stroke-linecap="round" d="M100 63L84 52"/><path stroke="#0c2b2e" stroke-width="3" stroke-linecap="round" d="M100 63l17-20"/><circle cx="100" cy="63" r="4" fill="#0c2b2e"/>
<path fill="var(--iron)" d="M76 124h48v114H76z"/>
<g class="pend"><path stroke="var(--brass)" stroke-width="3" d="M100 124v78"/><circle cx="100" cy="208" r="14" fill="var(--brass)"/><circle cx="96" cy="204" r="5" fill="#fff" opacity=".6"/></g>
<path fill="#fff" opacity=".18" d="M54 18h5v90h-5zM64 114h4v136h-4z"/>`,
  // awake by day, asleep by night: --open, --turn, --grow and the ray colors carry it
  sun: `<g class="rays"><g fill="var(--rays2)">${wavy}</g><g fill="var(--rays)">${long}</g></g>
<circle cx="100" cy="21" r="15" fill="none" stroke="var(--iron)" stroke-width="5"/><path fill="var(--iron)" d="M97 34h6v72h-6z"/>
<circle cx="100" cy="152" r="52" fill="var(--iron)"/><circle cx="100" cy="152" r="46" fill="var(--face)"/>
<path fill="#fff" opacity=".4" d="M60 146a40 40 0 0 1 27-32l2 5a36 36 0 0 0-24 28z"/>
<g fill="var(--red)" opacity=".55"><circle cx="73" cy="162" r="7"/><circle cx="127" cy="162" r="7"/></g>
<g fill="none" stroke="#0c2b2e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path class="shut" d="M76 146q7 7 14 0M110 146q7 7 14 0"/><path d="M75 134q8-6 16-1M109 133q8-5 16 1M100 144l-4 15h7M86 170q14 11 28 0"/></g>
<g class="eyes" fill="#0c2b2e"><circle cx="83" cy="147" r="5"/><circle cx="117" cy="147" r="5"/></g>`,
  keeper: hung.art,
};

// ---- the five projects ----------------------------------------------------------------------------------------------
export const projects = [
  { name: 'minim', thing: 'chair', url: 'https://minim.herton.work/', does: 'Makes your HTML react.' },
  { name: 'sscss', thing: 'broom', url: 'https://sscss.herton.work/', does: 'Writes only the CSS you use.' },
  { name: 'rotor', thing: 'clock', url: 'https://rotor.herton.work/', does: 'Adds motion, one class at a time.' },
  { name: 'solos', thing: 'sun', url: 'https://solos.herton.work/', does: 'Serves it all from one file.' },
  { name: 'radar', thing: 'keeper', url: 'https://radar.herton.work/', does: 'Reads a skill before your agent does.' },
];

const cast = { chair: '20 9', broom: '20 9', clock: '20 19', sun: '10 9', keeper: '10 9' };   // how far each shadow falls
/** The drawings, once per page. Everything else points at them with <use>. */
export const symbols = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${projects.map(({ thing }) =>
  `<symbol id="${thing}" viewBox="0 0 200 300"><g class="cast" transform="translate(${cast[thing]})">${shape[thing]}</g>${art[thing]}</symbol><symbol id="${thing}-out" viewBox="0 0 200 300">${shape[thing]}</symbol>`).join('')}</svg>`;
export const thing = (name, cls = '') => `<svg viewBox="0 0 200 300"${cls && ` class="${cls}"`} aria-hidden="true"><use href="#${name}"/></svg>`;

/** The bar at the top. `here` is this page's project, `links` goes between its name and the pegs. */
export const rail = (here, links = '') => `<header class="hall wall">
<div class="wrap mx f jb g5">
<div class="f fw g5 mark"><a href="#top" class="brand nu">${here}</a>${links}</div>
<nav aria-label="The five projects"><ul class="f pegs">${projects.map((p) => `<li><a class="nu" href="${p.name === here ? '#top' : p.url}"${p.name === here ? ' aria-current="page"' : ''}>${
  p.name === here ? `<svg viewBox="0 0 200 300" class="out" aria-hidden="true"><use href="#${p.thing}-out"/></svg>` : thing(p.thing, 'ro-swing')}<span>${p.name}</span></a></li>`).join('')}</ul></nav>
</div>
</header>`;

/** The rail again, with everything back on it. */
export const foot = (here, title, more = '') => `<footer class="wall">
<div class="wrap mx pt9 pb7"><h2 class="ro-show">${title}</h2>${more}</div>
<div class="shelf"><ul class="wrap mx gr c5">${projects.map((p) => `<li><a class="nu" href="${p.name === here ? '#top' : p.url}">${p.name === here ? `<i class="back">${thing(p.thing, 'ro-swing')}</i>` : thing(p.thing, 'ro-swing')}<b>${p.name}</b><span class="small">${p.does}</span></a></li>`).join('')}</ul></div>
<p class="wrap mx small pt7 pb5 fine">See them together at <a href="https://jeito.dev/">jeito.dev</a>, as skills your coding agent can learn. Designed and built by <a href="https://herton.work/">Herton Fontineli</a>, MIT license.</p>
<p class="giant ro-letters" aria-hidden="true" data-word="${here}">${[...here].map((c) => `<span>${c}</span>`).join('')}</p>
</footer>`;

// ---- colors ---------------------------------------------------------------------------------------------------------
const base = {
  light: { ink: '#0c2b2e', mut: '#3f5a5c', bg: '#fff', sf: '#e8f0ee', sf2: '#cddcd9', acc: '#0f5a5e', acci: '#fff', rail: '#0f5a5e', rail2: '#0a4447', iron: '#12383b', straw: '#fff0bd', rays: '#b5301b', rays2: '#fff0bd', face: '#ffd95e', turn: '0deg', grow: '1', open: '1', field: '#0f5a5e', key: '#0c2b2e' },
  dark: { ink: '#fbf0d0', mut: '#b7c9c3', bg: '#0a2023', sf: '#123639', sf2: '#1f4d50', acc: '#f2b430', acci: '#0c2b2e', rail: '#f2b430', rail2: '#b98112', iron: '#3d7276', straw: '#f3dc97', rays: '#8a5a1a', rays2: '#5d431b', face: '#bd8a35', turn: '-67.5deg', grow: '.8', open: '0', field: '#0f5a5e', key: '#fbf0d0' },
};
// wall, its shadow, the painted outline of the missing thing, and what is written on it
const paint = {
  minim: { light: { wall: '#a6dac8', wall2: '#7fbfa9', out: '#8fcab5' }, dark: { wall: '#12403a', wall2: '#0b2c28', out: '#1d554d' } },
  sscss: { light: { wall: '#0f5a5e', wall2: '#0a4346', out: '#1d7377', rail: '#f2b430', rail2: '#b98112', key: '#fbf0d0', iron: '#0a3033' }, dark: { wall: '#0c3336', wall2: '#07211f', out: '#16484c' } },
  rotor: { light: { wall: '#f5ab90', wall2: '#da846a', out: '#e59479' }, dark: { wall: '#3d1f1c', wall2: '#291210', out: '#552d29' } },
  solos: { light: { wall: '#93d5e3', wall2: '#66b3c5', out: '#7cc4d4' }, dark: { wall: '#0b2740', wall2: '#071a2c', out: '#15385a' } },
  radar: { light: { wall: '#123b36', wall2: '#0b2825', out: '#1d514a', key: '#fbf0d0', iron: '#3d7276' }, dark: { wall: '#0e312d', wall2: '#081f1c', out: '#1a4741' } },
};
/** Every color of a page, by day and by night. The tests read contrast from here. */
export const palette = (here) => ({ light: { ...base.light, ...paint[here].light }, dark: { ...base.dark, ...paint[here].dark } });
const vars = (o) => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';');
const lum = (h) => { const x = h.length === 4 ? [...h.slice(1)].map((c) => c + c) : h.slice(1).match(/../g); const [r, g, b] = x.map((c) => { const v = parseInt(c, 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };

/** The rules the five pages share. sscss does the rest. `--key` is ink that is safe on this page's wall. */
export const css = (here) => { const p = palette(here); return `:root{${vars(p.light)};--r:10px;--wood:#8a4f24;--wood2:#623515;--red:#b5301b;--red2:#8b2110;--straw2:#ecd28a;--straw3:#a67c25;--brass:#f2b430}
@media(prefers-color-scheme:dark){:root{${vars(p.dark)}}}
html{scroll-behavior:smooth;overflow-x:clip}
body{font-size:17px;line-height:1.55;-webkit-font-smoothing:antialiased;overflow-x:clip}
h1,h2,h3,p{margin:0}
h1,h2{letter-spacing:-.045em;line-height:.94;font-weight:800;text-wrap:balance}
h1{font-size:clamp(3.3rem,9.4vw,8.4rem)}h2{font-size:clamp(2.3rem,5vw,4.4rem)}
h3{font-size:1.25rem;letter-spacing:-.02em;line-height:1.2}
p{max-width:62ch}ul,ol{list-style:none;margin:0;padding:0}
a{color:inherit;text-underline-offset:.18em}
button{font:inherit;color:inherit;cursor:pointer;background:none}
pre{margin:0}code,pre,.cmd{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
:focus-visible{outline:3px solid currentColor;outline-offset:4px}
.wrap{width:min(1240px,100% - 2*clamp(18px,4vw,40px))}
.sec{padding-block:clamp(72px,10vw,150px)}
.wall{background:var(--wall);color:var(--key)}.field{background:var(--field);color:#fff}
.lead{font-size:clamp(1.1rem,1.5vw,1.3rem);line-height:1.5}
.small{font-size:.94rem;line-height:1.45}
.brand{font-weight:800;font-size:1.6rem;letter-spacing:-.05em;line-height:1}
.cmd{display:inline-flex;gap:.9rem;align-items:center;font-size:.95rem;background:var(--key);color:var(--wall);min-height:52px;text-align:left}.cmd svg{display:block;flex:none}
.get{display:inline-flex;align-items:center;min-height:44px;padding:0 1rem;background:var(--ink);color:var(--bg);font-size:.95rem;font-weight:600}
/* far down the page: the browser lays it out when someone gets near */
footer{overflow:clip;content-visibility:auto;contain-intrinsic-block-size:auto 1110px}
/* the rail at the top, and at the bottom with everything back on it */
.hall{position:relative;padding-bottom:6px;margin-bottom:-1px}
.hall::before,.shelf::before{content:"";position:absolute;inset:0 0 auto;height:22px;background:linear-gradient(var(--rail) 80%,var(--rail2) 0);box-shadow:0 5px 0 var(--wall2)}
.mark{padding-top:46px;font-weight:500;align-items:flex-start}.mark>:not(.brand){font-size:1rem;line-height:1.6rem}
.pegs{gap:clamp(2px,1.6vw,20px)}
.pegs a{position:relative;display:block;width:clamp(50px,5.4vw,64px);padding-top:9px;text-align:center;font-size:.86rem;font-weight:600;line-height:1.3}
.pegs a::before,.shelf a::before{content:"";position:absolute;left:50%;top:3px;width:15px;height:15px;margin-left:-7.5px;border-radius:50%;background:radial-gradient(circle at 36% 32%,#fff6 0 18%,#0000 20%),var(--red);box-shadow:2px 3px 0 var(--rail2);z-index:1}
.pegs svg{display:block;width:46px;height:69px;margin:0 auto 6px;overflow:visible}
.cast{fill:var(--wall2)}.out{fill:var(--out)}
.pegs [aria-current] span{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
.shelf{position:relative}.shelf a{position:relative;display:block;padding-top:11px;text-align:center}.shelf ul{gap:clamp(6px,2vw,28px)}
.shelf a::before{top:0;width:22px;height:22px;margin-left:-11px}
.shelf svg{display:block;width:min(100%,150px);margin:0 auto 1.1rem;overflow:visible}.shelf b{display:block;font-size:1.15rem;letter-spacing:-.02em}.shelf .small{display:block}
.fine{max-width:none}
.back{display:block}@media(prefers-reduced-motion:no-preference){@supports(animation-timeline:view()){.back{animation:hang-up linear both;animation-timeline:view();animation-range:entry 0% cover 34%}}}@keyframes hang-up{from{transform:translateY(80%) rotate(-16deg);opacity:0}60%{opacity:1}}
.rays{transform-origin:100px 152px;transform:rotate(var(--turn)) scale(var(--grow))}.eyes{transform-origin:100px 147px;transform:scaleY(var(--open))}.shut{opacity:calc(1 - var(--open))}
.pend{transform-origin:100px 124px;animation:pend 1.6s ease-in-out infinite alternate}@keyframes pend{from{transform:rotate(5deg)}to{transform:rotate(-5deg)}}
/* five letters that read the same from both ends, so they climb from both ends */
.giant{font-weight:800;letter-spacing:-.05em;line-height:1;padding:.02em 0 .1em;white-space:nowrap;max-width:none;text-align:center}
.giant[data-word=minim]{font-size:32vw}.giant[data-word=sscss]{font-size:36vw}.giant[data-word=rotor]{font-size:39vw}.giant[data-word=solos]{font-size:37vw}.giant[data-word=radar]{font-size:38vw}
.giant.ro-letters>:nth-child(5){--i:0}.giant.ro-letters>:nth-child(2),.giant.ro-letters>:nth-child(4){--i:2}.giant.ro-letters>:nth-child(3){--i:4}
@media(min-width:1024px){.head{grid-template-columns:minmax(0,8fr) minmax(0,5fr);align-items:end}}
@media(max-width:560px){footer{contain-intrinsic-block-size:auto 690px}.mark{flex-direction:column;gap:.2rem}.mark>:not(.brand){font-size:.94rem}.pegs{margin-right:-6px}.pegs a{width:45px;font-size:.8rem}.pegs svg{width:36px;height:54px}.shelf .small{display:none}.shelf b{font-size:1rem}.cmd.r{font-size:min(.95rem,3.3vw);padding-inline:.9rem;gap:.7rem}}`; };

const tick = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l4 4 8-10"/></svg>';
/** A command people can copy: press it and it is on the clipboard. */
export const copy = (text, cls = '') => `<button type="button" class="cmd r px5 an-fx${cls && ` ${cls}`}" data-copy="${text}"><span class="sr">Copy: </span><span>${text}</span><span class="ro-swap" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 4V3H3v10h1"/></svg>${tick}</span></button>`;

/** Fill a template's {{slots}}, then let sscss and rotor write the CSS and script it needs. A class nobody styles is an error. */
export function build(template, slots, { cssFor, classesIn, rotor }) {
  let html = template.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in slots)) throw new Error(`nothing for {{${k}}}`); return slots[k]; });
  const bare = html.replace(/<!--(?!sscss)[\s\S]*?-->/g, '');
  const own = new Set([...bare.matchAll(/<style>([\s\S]*?)<\/style>/g)].flatMap((m) => [...m[1].matchAll(/\.(-?[a-zA-Z][\w-]*)/g)].map((x) => x[1])));
  const used = classesIn(html), { css: sheet, unknown } = cssFor([...used]);
  const stray = unknown.filter((c) => !own.has(c) && !c.startsWith('ro-'));
  if (stray.length) throw new Error(`classes with no rule: ${stray.join(' ')}`);
  html = html.replace('<!--sscss-->', () => `<style data-sscss>${sheet}</style>`);
  const r = rotor(html);
  return { html: r.html, sheet, used: [...used].filter((c) => !unknown.includes(c)), effects: r.names, motion: r.css, script: r.js };
}
