#!/usr/bin/env node
// Built from src/ and bin/ by build.mjs in github.com/hertonwork/rotor. Edit those.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

// rotor: one entry per effect. An effect is a class name, the CSS it needs and, for a few, a small script.
// The finished state is always the default. The `see` script puts `ro-w` (waiting) on things that are still below the
// screen and takes it off when they arrive, so with no script, or with reduced motion, everything is simply there.
// Waiting is set at once (`transition:none`) and only the arrival is animated. Otherwise the element drifts towards
// hidden, and an arrival that comes early, or a replay, has almost nothing left to show.
// Effects that answer the pointer also answer `ro-on`, so a card can switch on the effect inside it.

const ease = 'cubic-bezier(.2,.8,.2,1)';
const back = 'cubic-bezier(.3,1.6,.5,1)';

/** Rules several effects share. Emitted once, and only when an effect that needs them is on the page. */
export const shared = {
  // --i: a child's place in line, for staggering
  stagger: (cls) => Array.from({ length: 11 }, (_, i) =>
    `:is(${cls.map((c) => '.' + c).join()})>:nth-child(${i + 2}){--i:${i + 1}}`).join(''),
  rise: () => '@keyframes ro-rise{from{transform:translateY(.55em) rotate(5deg)}}',
};

export const reduced = '@media(prefers-reduced-motion:reduce){*,::before,::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-delay:0s!important}}';

export const effects = {
  'ro-words': {
    doc: 'headline words rise into place, one after another, on load',
    use: '<h1 class="ro-words"><span>Two</span> <span>words</span></h1>',
    needs: ['stagger', 'rise'],
    css: `.ro-words>*{display:inline-block;transform-origin:0 100%;animation:ro-rise .8s ${ease} calc(var(--i,0)*70ms) both}`,
  },
  'ro-letters': {
    doc: 'giant letters climb up from behind an edge',
    use: '<p class="ro-letters"><span>a</span><span>b</span></p>',
    needs: ['stagger'], js: ['see'],
    css: `.ro-letters{overflow:clip}.ro-letters>*{display:inline-block;transition:transform .9s ${ease} calc(var(--i,0)*45ms)}@media screen{.ro-w.ro-letters>*{transform:translateY(105%);transition:none}}`,
  },
  'ro-show': {
    doc: 'a block fades and slides in when you reach it',
    use: '<div class="ro-show">…</div>',
    js: ['see'],
    css: `.ro-show{transition:opacity .7s,transform .9s ${ease}}@media screen{.ro-w.ro-show{opacity:0;transform:translateY(min(28px,50%));transition:none}}`,
  },
  'ro-cascade': {
    doc: 'the rows of a list arrive one by one',
    use: '<ul class="ro-cascade"><li>…</li><li>…</li></ul>',
    needs: ['stagger'], js: ['see'],
    css: `.ro-cascade>*{transition:opacity .5s calc(var(--i,0)*110ms),transform .7s ${ease} calc(var(--i,0)*110ms)}@media screen{.ro-w.ro-cascade>*{opacity:0;transform:translateY(16px);transition:none}}`,
  },
  'ro-pop': {
    doc: 'a badge or chart label pops out, slightly late',
    use: '<b class="ro-pop">€8.1k</b>',
    js: ['see'],
    css: `.ro-pop{transition:transform .45s ${back} var(--ro-delay,.5s)}@media screen{.ro-w.ro-pop,.ro-w .ro-pop{transform:scale(0);transition:none}}`,
  },
  'ro-tilt': {
    doc: 'a panel lies back in perspective and stands up as you scroll',
    use: '<div class="ro-tilt">…</div>',
    css: '@supports(animation-timeline:view()){.ro-tilt{transform-origin:50% 100%;animation:ro-tilt linear both;animation-timeline:view();animation-range:entry 0% cover 42%}}@keyframes ro-tilt{from{transform:perspective(1100px) rotateX(26deg) scale(.93)}}',
  },
  'ro-flood': {
    doc: 'a circle of color fills the section behind the text as you scroll',
    use: '<section class="ro-flood" style="--ro-from:var(--bg);--ro-to:#123;--ro-ink:#fff">…</section>',
    css: '.ro-flood{position:relative;isolation:isolate;overflow:clip;color:var(--ro-ink);background:var(--ro-to)}@supports(animation-timeline:view()){.ro-flood{background:var(--ro-from);view-timeline:--ro-flood;animation:ro-flood-ink linear both;animation-timeline:--ro-flood;animation-range:contain 0% contain 75%}.ro-flood::before{content:"";display:block;position:sticky;top:0;z-index:-1;height:100vh;margin-bottom:-100vh;background:var(--ro-to);animation:ro-flood linear both;animation-timeline:--ro-flood;animation-range:contain 0% contain 75%}}@keyframes ro-flood{from{clip-path:circle(0 at 50% 100%)}to{clip-path:circle(205vh at 50% 100%)}}@keyframes ro-flood-ink{0%,25%{color:var(--ink)}29%,to{color:var(--ro-ink)}}',
  },
  'ro-wipe': {
    doc: 'the next panel wipes over the last when you switch',
    use: '<div class="gr"><div class="ro-wipe">…</div><div class="ro-wipe" hidden>…</div></div>',
    css: `.ro-wipe{grid-area:1/1;z-index:1;clip-path:inset(0);transition:clip-path .65s ${ease},display .65s allow-discrete;@starting-style{clip-path:inset(0 0 0 100%)}}.ro-wipe[hidden]{z-index:0;display:none}`,
  },
  'ro-tabs': {
    doc: 'a pill slides under the chosen tab',
    use: '<div class="ro-tabs"><label><input type="radio" name="t" checked> One</label>…</div>',
    css: `.ro-tabs{position:relative;isolation:isolate;anchor-scope:--ro-tab}.ro-tabs>:is(:has(:checked),[aria-selected=true],[aria-pressed=true]){anchor-name:--ro-tab;background:var(--ro-pill,var(--bg));border-radius:var(--r)}@supports(anchor-name:--a){.ro-tabs>*{background:none!important}.ro-tabs::before{content:"";position:absolute;z-index:-1;position-anchor:--ro-tab;left:anchor(left);top:anchor(top);width:anchor-size(width);height:anchor-size(height);background:var(--ro-pill,var(--bg));border-radius:var(--r);transition:left .4s ${ease},top .4s ${ease},width .4s ${ease}}}`,
  },
  'ro-swap': {
    doc: 'one thing turns into another: a failed check into a fixed one, a copy icon into a tick',
    use: '<span class="ro-swap" data-class="ro-on:done"><b>Fail</b><b>Fixed</b></span>',
    css: `.ro-swap{display:inline-grid;overflow:clip}.ro-swap>*{grid-area:1/1;transition:opacity .25s,transform .45s ${ease},visibility .25s}.ro-swap:not(.ro-on)>:last-child{opacity:0;visibility:hidden;transform:translateY(70%)}.ro-swap.ro-on>:first-child{opacity:0;visibility:hidden;transform:translateY(-70%)}`,
  },
  'ro-bars': {
    doc: 'the columns of a chart grow from the axis in turn',
    use: '<div class="ro-bars"><i style="height:40%"></i>…</div>',
    needs: ['stagger'], js: ['see'],
    css: `.ro-bars>*{transform-origin:50% 100%;transition:transform .8s ${ease} calc(var(--i,0)*70ms)}@media screen{.ro-w.ro-bars>*{transform:scaleY(0);transition:none}}`,
  },
  'ro-draw': {
    doc: 'a line draws itself',
    use: '<svg class="ro-draw"><path pathLength="1" d="…"/></svg>',
    js: ['see'],
    css: '.ro-draw>path{stroke-dasharray:1;transition:stroke-dashoffset 1.4s ease-in-out}@media screen{.ro-w.ro-draw>path{stroke-dashoffset:1;transition:none}}',
  },
  'ro-fill': {
    doc: 'a progress bar fills to its value',
    use: '<b class="ro-fill" style="width:70%"></b>',
    js: ['see'],
    // clipped and not scaled: at zero width inside a clipped track the browser never reports it as seen
    css: `.ro-fill{clip-path:inset(0);transition:clip-path 1.1s ${ease}}@media screen{.ro-w.ro-fill,.ro-w .ro-fill{clip-path:inset(0 100% 0 0);transition:none}}`,
  },
  'ro-type': {
    doc: 'monospace text types itself, with a caret',
    use: '<code class="ro-type" style="--n:12">npm run make</code>',
    js: ['see'],
    css: '.ro-type{display:inline-block;overflow:clip;white-space:pre;vertical-align:bottom;box-sizing:content-box;width:calc(var(--n)*1ch);border-right:.12em solid;transition:width calc(var(--n)*48ms) steps(var(--n)) .2s;animation:ro-caret 1s steps(1) 8}@media screen{.ro-w.ro-type,.ro-w .ro-type{width:0;transition:none}}@keyframes ro-caret{50%{border-color:#0000}}',
  },
  'ro-spin': {
    doc: 'a loader turns while work is under way',
    use: '<i class="ro-spin"></i>',
    css: '.ro-spin{display:inline-block;width:1em;height:1em;border-radius:50%;border:.16em solid;border-right-color:#0000;animation:ro-spin .8s linear infinite}@keyframes ro-spin{to{transform:rotate(1turn)}}',
  },
  'ro-flip': {
    doc: 'a card turns on its hinge to show its other side',
    use: '<div class="ro-flip" tabindex="0"><div>front</div><div>back</div></div>',
    css: `.ro-flip{display:grid;perspective:900px}.ro-flip>*{grid-area:1/1;backface-visibility:hidden;transition:transform .7s ${ease}}.ro-flip>:last-child{transform:rotateY(-180deg)}.ro-flip:is(:hover,:focus-visible,.ro-on)>:first-child{transform:rotateY(180deg)}.ro-flip:is(:hover,:focus-visible,.ro-on)>:last-child{transform:none}`,
  },
  'ro-glow': {
    doc: 'a soft light breathes behind something',
    use: '<div class="ro-glow" style="--ro-light:#fc6">…</div>',
    css: '.ro-glow{position:relative;isolation:isolate}.ro-glow::before{content:"";position:absolute;z-index:-1;inset:-40%;pointer-events:none;background:radial-gradient(closest-side,var(--ro-light,var(--acc)),#0000);animation:ro-glow 5s ease-in-out infinite alternate}@keyframes ro-glow{from{opacity:.55;transform:scale(.92)}}',
  },
  'ro-nav': {
    doc: 'the top bar changes tone with the section under it',
    use: '<header class="ro-nav">…</header> <section data-tone="dark">…</section>',
    js: ['nav'],
    css: '.ro-nav{position:sticky;top:0;z-index:9;color:var(--ro-nav-ink,var(--ink));background:var(--ro-nav,var(--bg));transition:background .35s,color .35s}',
  },
  'ro-swing': {
    doc: 'something hanging from a peg swings, then settles; it swings again when the pointer reaches its parent, the peg',
    use: '<div><div class="ro-swing">…</div></div>',
    css: '.ro-swing{transform-origin:50% 0;animation:ro-swing 2.6s ease-out both}:is(:hover,:focus-visible)>.ro-swing,.ro-swing.ro-on{animation-name:ro-swing,ro-swing-again}@keyframes ro-swing{0%{transform:rotate(7deg)}20%{transform:rotate(-5deg)}40%{transform:rotate(3.2deg)}60%{transform:rotate(-1.8deg)}80%{transform:rotate(.7deg)}to{transform:none}}@keyframes ro-swing-again{15%{transform:rotate(-5deg)}35%{transform:rotate(3.6deg)}55%{transform:rotate(-2.2deg)}78%{transform:rotate(1deg)}}',
  },
  'ro-arrow': {
    doc: "a button's arrow leans forward on hover",
    use: '<a class="ro-arrow">Go <span>→</span></a>',
    css: `.ro-arrow>:last-child{display:inline-block;transition:transform .25s ${ease}}.ro-arrow:is(:hover,:focus-visible,.ro-on)>:last-child{transform:translateX(.25em)}`,
  },
  'ro-line': {
    doc: "a link's underline runs across on hover",
    use: '<a class="ro-line" href="…">Docs</a>',
    css: `.ro-line{text-decoration:none;background:linear-gradient(currentColor,currentColor) 0 100%/0 2px no-repeat;transition:background-size .3s ${ease}}.ro-line:is(:hover,:focus-visible,.ro-on){background-size:100% 2px}`,
  },
};

/** The scripts. `%Q` in `see` becomes the effects on this page that wait to be seen. */
export const scripts = {
  see: {
    // no height yet: the browser has not laid that part of the page out (content-visibility), so it waits as well
    doc: 'holds an effect until its element scrolls into view, then plays it once',
    js: `matchMedia("(prefers-reduced-motion:reduce)").matches||(o=>{for(const e of document.querySelectorAll("%Q"))o.observe(e)})(new IntersectionObserver((r,o)=>{for(const{target:e,isIntersecting:v,boundingClientRect:b}of r)v?(e.classList.remove("ro-w"),o.unobserve(e)):(b.top>0||!b.height)&&e.classList.add("ro-w")},{rootMargin:"0px 0px -24px"}))`,
  },
  copy: {
    doc: 'a button with data-copy copies its text (or, with data-from="#id", the text of that element) and turns ro-on for a moment',
    js: `addEventListener("click",async e=>{const b=e.target.closest?.("[data-copy]");if(b)try{await navigator.clipboard.writeText(b.dataset.copy||document.querySelector(b.dataset.from).textContent);const c=b.querySelector(".ro-swap")||b;c.classList.add("ro-on");setTimeout(()=>c.classList.remove("ro-on"),1600)}catch{}})`,
  },
  nav: {
    doc: 'copies data-tone from the section under the bar onto the bar',
    js: `(n=>{const o=new IntersectionObserver(r=>{for(const x of r)if(x.isIntersecting)n.dataset.tone=x.target.dataset.tone},{rootMargin:"-32px 0px -94%"});for(const s of document.querySelectorAll("section[data-tone],footer[data-tone]"))o.observe(s)})(document.querySelector(".ro-nav"))`,
  },
  scene: {
    doc: 'plays a timed scene: children with data-at appear at their step, only while on screen, with a pause button',
    js: `for(const s of document.querySelectorAll("[data-scene]")){let t=0,on=0,hold=matchMedia("(prefers-reduced-motion:reduce)").matches;const k=[...s.querySelectorAll("[data-at]")],end=Math.max(...k.map(e=>+e.dataset.at))+3,p=s.querySelector("[data-pause]"),draw=()=>{for(const e of k){const a=+e.dataset.at;e.classList.toggle("ro-w",t<a);e.classList.toggle("ro-now",t===a);e.classList.toggle("ro-on",t>a)}};if(hold){t=end;draw()}new IntersectionObserver(r=>{on=r.at(-1).isIntersecting;if(!on&&!hold){t=0;draw()}}).observe(s);if(p){p.hidden=hold;p.onclick=()=>{hold=!hold;p.setAttribute("aria-pressed",hold)}}setInterval(()=>{if(on&&!hold){t=t>=end?0:t+1;draw()}},+s.dataset.scene||900)}`,
  },
};

// The generator: read a page, return exactly the CSS and script its effects need.

/** Goes first in whatever rotor writes, once per page, so people who read a page's source can find where it came from. */
export const note = '/*! rotor herton.work */';

const minify = (css) => css.replace(/\s*\n\s*/g, '');

/** Every ro-* effect named in a class or data-class attribute of the page. */
export function effectsIn(html) {
  const found = new Set();
  for (const [tag] of html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, '').matchAll(/<[a-z][^>]*>/gi))
    for (const [, v] of tag.matchAll(/(?<![\w-])(?:data-)?class="([^"]*)"/g))
      for (const word of v.split(/\s+/)) { const n = word.split(':')[0]; if (effects[n]) found.add(n); }
  return Object.keys(effects).filter((n) => found.has(n));
}

/** CSS for a list of effect names. */
export function cssFor(names, { motionQuery = true } = {}) {
  const unknown = names.filter((n) => !effects[n]);
  if (unknown.length) throw new Error(`no such effect: ${unknown.join(', ')}`);
  if (!names.length) return '';
  const need = {};
  for (const n of names) for (const s of effects[n].needs || []) (need[s] ||= []).push(n);
  return minify(Object.entries(need).map(([s, users]) => shared[s](users)).join('') + names.map((n) => effects[n].css).join('') + (motionQuery ? reduced : ''));
}

/** Script for a list of effect names. `extra` adds pieces that belong to no class: copy, scene. */
export function jsFor(names, extra = []) {
  const parts = new Set([...names.flatMap((n) => effects[n].js || []), ...extra]);
  const q = names.filter((n) => effects[n].js?.includes('see'))// things with data-at belong to a scene, which times them itself
    .map((n) => `.${n}:not([data-at])`).join();
  return [...parts].map((p) => scripts[p].js.replace('%Q', q)).join(';');
}

/** Both blocks for a page, worked out from its markup. */
export function forPage(html) {
  const names = effectsIn(html);
  const extra = [];
  if (/\sdata-copy[\s=>]/.test(html)) extra.push('copy');
  if (/\sdata-scene\b/.test(html)) extra.push('scene');
  const css = cssFor(names), js = jsFor(names, extra);
  return { names, extra, css: css || js ? note + css : '', js };
}

/** Put the two blocks into the page, or refresh them. */
export function write(html) {
  const { names, extra, css, js } = forPage(html);
  const clean = html.replace(/<style data-rotor>[^<]*<\/style>\n?/, '').replace(/<script data-rotor>[\s\S]*?<\/script>\n?/, '');
  const out = clean.replace(/<\/head>/i, () => `<style data-rotor>${css}</style>\n</head>`);
  const at = out.lastIndexOf('</body>');
  if (at < 0 || out === clean) throw new Error('the page needs </head> and </body>');
  return { names, extra, css, js, html: js ? `${out.slice(0, at)}<script data-rotor>${js}</script>\n${out.slice(at)}` : out };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
//   rotor page.html            print the CSS and script the page needs
//   rotor page.html --write    put them in the page, or refresh them
//   rotor --pick ro-tilt,ro-bars    the same for a list of effects
//   rotor --list               every effect, what it does and what it weighs

const args = process.argv.slice(2);
const gz = (s) => gzipSync(s, { level: 9 }).length;
const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--pick');
if (args.includes('--list')) {
  for (const [n, e] of Object.entries(effects)) console.log(`${n.padEnd(12)}${String(cssFor([n], { motionQuery: false }).length).padStart(5)} B  ${e.doc}`);
} else if (args.includes('--pick')) {
  const names = (args[args.indexOf('--pick') + 1] || '').split(',').filter(Boolean);
  const js = jsFor(names);
  console.log(note + cssFor(names) + (js ? `\n\n${js}` : ''));
} else if (!file) {
  console.error('usage: rotor page.html [--write] | --pick a,b | --list'); process.exit(2);
} else if (args.includes('--write')) {
  const r = write(readFileSync(file, 'utf8'));
  writeFileSync(file, r.html);
  console.log(`${file}: ${r.names.length} effects, ${r.css.length} B of CSS (${gz(r.css)} gzipped), ${r.js.length} B of script (${gz(r.js)} gzipped)`);
} else {
  const { css, js } = forPage(readFileSync(file, 'utf8'));
  console.log(css + (js ? `\n\n${js}` : ''));
}
}
