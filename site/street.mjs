// The street on the front page: nine houses, one for each kind of request, drawn here and lit by site/app.js.
// `says` is what solos answers. The page shows it beside the real answer, because the published copy of the page lives
// on a static host.
export const homes = [
  { path: '/', name: 'The app', says: '200, the app itself, checked again on every visit', wall: '#f2b430', trim: '#0f5a5e', roof: 'curl' },
  { path: '/about', name: 'A route', says: '200, the app again, so its own router can take over', wall: '#f5ab90', trim: '#8b2110', roof: 'tile' },
  { path: '/api/health', name: 'The pulse', says: '200, fresh JSON from the process: uptime, requests, Node', wall: '#a6dac8', trim: '#0c2b2e', roof: 'peak' },
  { path: '/manifest.webmanifest', name: 'The manifest', says: '200, application/manifest+json, checked on every visit', wall: '#fff0bd', trim: '#b5301b', roof: 'tile' },
  { path: '/android-chrome-192x192.png', name: 'An icon', says: '200, image/png, kept for a day', wall: '#b5301b', trim: '#fff0bd', roof: 'curl' },
  { path: '/sw.js', name: 'The night shift', says: '200, checked on every visit, so a new version shows at once', wall: '#7cc4d4', trim: '#0b2740', roof: 'peak' },
  { path: '/missing.png', name: 'A lost file', says: '404, and never the app in its place', wall: '#ecd28a', trim: '#623515', roof: 'tile' },
  { path: '/api/nothing', name: 'A wrong door', says: '404, and never the app in its place', wall: '#fff', trim: '#0f5a5e', roof: 'curl' },
  { path: '/..%2f..%2fpackage.json', name: 'A burglar', says: '404. The address stays inside your folder, however it is dressed up', wall: '#cddcd9', trim: '#3f5a5c', roof: 'peak', ladder: true },
];

const roofs = {
  curl: (h) => `<path fill="${h.wall}" d="M0 44q0-15 15-16 16-1 21-13Q43 2 60 2t24 13q5 12 21 13 15 1 15 16z"/><path fill="none" stroke="#fff" stroke-width="4" d="M1 42q0-12 15-13 16-1 22-13Q45 5 60 5t22 11q6 12 22 13 15 1 15 13"/><circle cx="60" cy="24" r="6.5" fill="${h.trim}"/>`,
  tile: () => `<path fill="#8b2110" d="M-3 26h126v10H-3z"/>${Array.from({ length: 9 }, (_, i) => `<path fill="#b5301b" d="M${-3 + i * 14} 20h14v14a7 7 0 0 1-14 0z"/>`).join('')}`,
  peak: () => '<path fill="#b5301b" d="M-4 44L60 6l64 38z"/><path fill="#8b2110" d="M-4 44L60 6l64 38h-12L60 14 8 44z"/>',
};
export const house = (h) => `<svg viewBox="0 0 120 176" aria-hidden="true"><path fill="${h.wall}" d="M0 42h120v134H0z"/>${roofs[h.roof](h)}
<path fill="#fff" d="M23 53h74v54H23z"/><path class="pane" d="M28 58h64v44H28z"/><text x="60" y="81"></text><path fill="#fff" d="M18 107h84v5H18z"/>
<g class="shut-l" fill="${h.trim}"><path d="M28 58h32v44H28z"/><path fill="#fff" opacity=".28" d="M33 64h22v3H33zM33 71h22v3H33zM33 78h22v3H33zM33 85h22v3H33zM33 92h22v3H33z"/></g>
<g class="shut-r" fill="${h.trim}"><path d="M60 58h32v44H60z"/><path fill="#fff" opacity=".28" d="M65 64h22v3H65zM65 71h22v3H65zM65 78h22v3H65zM65 85h22v3H65zM65 92h22v3H65z"/></g>
<path fill="#0c2b2e" opacity=".18" d="M0 168h120v8H0z"/><path fill="#fff" d="M40 176v-40a20 20 0 0 1 40 0v40z"/><path fill="${h.trim}" d="M44 176v-39a16 16 0 0 1 32 0v39z"/><circle cx="70" cy="156" r="2.5" fill="#f2b430"/>${
  h.ladder ? '<path stroke="#8a4f24" stroke-width="4" stroke-linecap="round" d="M88 174L76 62M104 174L92 62M78 80h15M80 96h15M82 112h15M83 128h15M85 144h15M87 160h15"/>' : ''}</svg>`;

// the wave of Copacabana's sidewalk, black and white stones
const wave = [-24, 0, 24].map((y) => `<path d="M0 ${y + 12}C16 ${y - 12} 32 ${y - 12} 48 ${y + 12}S80 ${y + 36} 96 ${y + 12}v12C80 ${y + 48} 64 ${y + 48} 48 ${y + 24}S16 ${y} 0 ${y + 24}z"/>`).join('');
export const sidewalk = `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='96' height='24' viewBox='0 0 96 24'><path fill='#f4efe2' d='M0 0h96v24H0z'/><g fill='#22282a'>${wave.replace(/"/g, "'")}</g></svg>`.replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
