/**
 * Built-in picture pairs for "find the differences". Picture and positions of
 * the differences belong together, so both live here: the check needs the
 * positions, the view the drawing (Architecture.md, A16).
 */
import type { Point, SpotQuestion } from './types.ts';

export const SCENE_WIDTH = 400;
export const SCENE_HEIGHT = 300;

/** A difference is found by a mark within the radius `r` around its center. */
export interface Spot extends Point { r: number; }

/** Picks the variant of difference `i`: the original or the changed one. */
type Vary = (i: number, original: string, changed: string) => string;

interface Scene {
  id: string;
  name: string;
  /** In order of use: a question with `count` 5 has the first five. */
  spots: Spot[];
  draw: (vary: Vary) => string;
}

const at = (x: number, y: number, body: string, extra = '') => `<g transform="translate(${x} ${y})${extra}">${body}</g>`;
const cloud = (x: number, y: number, s: number) =>
  at(x, y, '<circle cx="20" cy="22" r="16"/><circle cx="42" cy="14" r="20"/><circle cx="66" cy="22" r="16"/><rect x="8" y="22" width="70" height="16" rx="8"/>', ` scale(${s})" fill="#fff`);
const star = (x: number, y: number, r: number, fill = '#fff6c9') =>
  `<path fill="${fill}" d="M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}z"/>`;
const flower = (x: number, y: number, fill: string) =>
  at(x, y, `<path stroke="#2f7d3b" stroke-width="3" d="M0 0v18"/><g fill="${fill}"><circle cx="-5" r="5"/><circle cx="5" r="5"/><circle cy="-5" r="5"/><circle cy="5" r="5"/></g><circle r="3.5" fill="#ffd23f"/>`);
const dots = (points: number[][], r: number, fill: string) =>
  points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');

const farm: Scene = {
  id: 'farm',
  name: 'Bauernhof',
  spots: [
    { x: 109, y: 97, r: 22 }, { x: 330, y: 122, r: 24 }, { x: 212, y: 232, r: 24 }, { x: 353, y: 41, r: 34 },
    { x: 57, y: 262, r: 22 }, { x: 283, y: 252, r: 24 }, { x: 191, y: 40, r: 32 }, { x: 153, y: 262, r: 18 },
  ],
  draw: (v) => `
    <rect width="400" height="300" fill="#a9dcf5"/>
    ${v(3, '<g stroke="#ffc21a" stroke-width="6" stroke-linecap="round"><path d="M353 5v8M353 69v8M317 41h8M381 41h8M328 16l6 6M372 60l6 6M378 16l-6 6M334 60l-6 6"/></g>', '')}
    <circle cx="353" cy="41" r="20" fill="#ffd23f"/>
    ${v(6, cloud(152, 22, 0.9), '')}${cloud(232, 30, 0.7)}${cloud(12, 22, 0.75)}
    <path fill="#8fce6b" d="M0 160q90-60 200-20t200-20v180H0z"/><path fill="#6fb94e" d="M0 210q120-30 220-8t180-14v112H0z"/>
    <path fill="#b03a2e" d="M62 118l47-44 47 44v72H62z"/><path fill="#7d231b" d="M54 122l55-54 55 54-9 6-46-45-46 45z"/>
    ${v(0, '<circle cx="109" cy="97" r="10" fill="#fff"/><circle cx="109" cy="97" r="7" fill="#5b3a2a"/>', '<path fill="#fff" d="M99 87h20v20H99z"/><path fill="#5b3a2a" d="M102 90h14v14h-14z"/>')}
    <path fill="#fff" d="M86 136h46v54H86z"/><path fill="#8c2c22" d="M90 140h38v50H90z"/><path stroke="#fff" stroke-width="4" d="M90 140l38 50M128 140l-38 50"/>
    <path fill="#8a5a34" d="M323 130h14v62h-14z"/><circle cx="330" cy="112" r="38" fill="#3f9a45"/><circle cx="304" cy="126" r="22" fill="#3f9a45"/><circle cx="356" cy="126" r="22" fill="#3f9a45"/>
    ${dots([[306, 104], [350, 98], [328, 88], [362, 128], [300, 130]], 6, '#e23b32')}${v(1, dots([[330, 122]], 6, '#e23b32'), '')}
    <g stroke="#f3e3c4" stroke-width="6" stroke-linecap="round"><path d="M176 196V168M206 196V168M236 196V168M266 196V168M296 196V168M170 176H302M170 188H302"/></g>
    ${at(206, 228, `
      <path fill="#fff" stroke="#3a3a3a" stroke-width="3" d="M-40-18q36-10 70 0 8 18 0 34h-70q-8-16 0-34z"/>
      <path fill="#fff" stroke="#3a3a3a" stroke-width="3" d="M-34 14h10v26h-10zM14 14h10v26H14z"/>
      <path fill="#3a3a3a" d="M-32-14q14-6 16 4t-14 10-2-14zM14-16q14-2 12 8t-12 4z"/>
      ${v(2, '<ellipse cx="4" cy="5" rx="10" ry="7" fill="#3a3a3a"/>', '')}
      <path fill="#fff" stroke="#3a3a3a" stroke-width="3" d="M-62-28h26v24q-13 12-26 0z"/><path fill="#f5a6b4" d="M-60-10h22v8q-11 9-22 0z"/>
      <circle cx="-55" cy="-19" r="2.5"/><circle cx="-43" cy="-19" r="2.5"/><path stroke="#c9a45a" stroke-width="5" stroke-linecap="round" d="M-60-30l-5-9M-38-30l5-9"/>
      <path fill="none" stroke="#3a3a3a" stroke-width="4" stroke-linecap="round" d="M33-12q12 8 8 28"/>`)}
    ${at(283, 252, `<g${v(5, '', ' transform="scale(-1 1)"')}>
      <path fill="#fff" stroke="#c9a77c" stroke-width="2" d="M-18-4q2 20 20 20t18-18l-10 4q-8-2-12-14-4-8-10-4z"/>
      <path fill="#e23b32" d="M-16-12q-1-7 4-6 3-5 6 0 4 0 2 6z"/><path fill="#f7a21b" d="M-18-7l-9 4 9 3z"/><circle cx="-11" cy="-6" r="2"/>
      <path stroke="#f7a21b" stroke-width="3" d="M-3 16v9M6 16v9"/></g>`)}
    ${flower(24, 246, '#fff')}${flower(57, 256, v(4, '#e8437f', '#7a4fd0'))}${flower(92, 238, '#ffb02e')}${v(7, flower(153, 254, '#fff'), '')}${flower(116, 270, '#e8437f')}
    ${flower(340, 262, '#fff')}${flower(376, 246, '#e8437f')}
    <path fill="none" stroke="#4d9437" stroke-width="4" stroke-linecap="round" d="M196 286q3-10 0-14M202 286q0-8 6-12M318 226q2-9 0-12M324 226q0-7 5-10M10 284q2-9 0-12"/>`,
};

const beach: Scene = {
  id: 'beach',
  name: 'Strand',
  spots: [
    { x: 92, y: 140, r: 26 }, { x: 236, y: 62, r: 22 }, { x: 322, y: 250, r: 22 }, { x: 170, y: 238, r: 24 },
    { x: 355, y: 104, r: 22 }, { x: 45, y: 40, r: 26 }, { x: 236, y: 214, r: 22 }, { x: 150, y: 50, r: 24 },
  ],
  draw: (v) => `
    <rect width="400" height="300" fill="#8fd6f2"/><circle cx="45" cy="40" r="22" fill="#ffd23f"/>
    ${v(5, '<path fill="none" stroke="#b97a00" stroke-width="3" stroke-linecap="round" d="M36 46q9 8 18 0"/>', '<path fill="none" stroke="#b97a00" stroke-width="3" stroke-linecap="round" d="M36 51q9-8 18 0"/>')}
    <circle cx="38" cy="35" r="2.6" fill="#b97a00"/><circle cx="52" cy="35" r="2.6" fill="#b97a00"/>
    ${cloud(290, 14, 0.8)}
    ${v(7, '<path fill="none" stroke="#33415f" stroke-width="3.5" stroke-linecap="round" d="M136 52q8-9 14 0 6-9 14 0"/>', '')}<path fill="none" stroke="#33415f" stroke-width="3.5" stroke-linecap="round" d="M100 84q7-8 12 0 5-8 12 0"/>
    <path fill="#2f8fd0" d="M0 118h400v80H0z"/><path fill="none" stroke="#bfe6f8" stroke-width="4" stroke-linecap="round" d="M20 136h30M150 132h26M300 150h34M170 162h40M36 166h22"/>
    <path fill="#f6dca0" d="M0 186q100-22 200-4t200-10v128H0z"/>
    ${at(236, 116, `<path fill="#8a4b2a" d="M-34 8h68l-12 20h-44z"/><path stroke="#5f3219" stroke-width="4" d="M0 8v-66"/><path fill="#fff" d="M4-46v48h34z"/><path fill="#ff8b3d" d="M-4-40v42h-26z"/>
      ${v(1, '<path fill="#d42a3c" d="M0-60l20 7-20 7z"/>', '<path fill="#d42a3c" d="M0-60l-20 7 20 7z"/>')}`)}
    <path fill="none" stroke="#9a6a3a" stroke-width="13" stroke-linecap="round" d="M368 236q-2-70-18-136"/>
    <g fill="#2f9a4b"><path d="M350 98q-40-30-66 4 34-14 66-4zM350 98q-20-44-56-38 34 8 56 38zM350 98q4-46 40-46-26 14-40 46zM350 98q36-22 50 12-20-14-50-12z"/></g>
    <circle cx="341" cy="104" r="7" fill="#6b3f1d"/>${v(4, '<circle cx="357" cy="106" r="7" fill="#6b3f1d"/>', '')}
    <path stroke="#fff" stroke-width="6" stroke-linecap="round" d="M92 118v124"/>
    <path fill="#e23b32" d="M32 160q10-46 60-46t60 46z"/><path fill="#fff" d="M52 160q6-40 40-46-14 14-16 46zM132 160q-6-40-40-46 14 14 16 46z"/>
    ${v(0, '', '<path fill="#1f8f8a" d="M76 160q2-32 16-46 14 14 16 46z"/>')}
    <path fill="#3aa0c9" d="M26 238l92-8 10 18-94 10z"/><path stroke="#fff" stroke-width="5" d="M46 237l8 18M74 235l8 18M102 232l8 18"/>
    ${at(170, 238, `<path fill="none" stroke="#33415f" stroke-width="3" d="M-15-10q15-24 30 0"/><path fill="${v(3, '#f7c21b', '#4bb36a')}" d="M-18-12h36l-6 30h-24z"/><path fill="#fff" d="M-17-6h34l-1 6h-32z"/>`)}
    ${v(6, at(236, 214, '<path fill="#f0703c" d="M0-15l4 10 11 0-9 7 4 11-10-7-10 7 4-11-9-7 11 0z"/><circle r="2" fill="#fff"/>'), '')}
    ${at(296, 262, `<ellipse rx="19" ry="12" fill="#d8372c"/><path stroke="#d8372c" stroke-width="4" stroke-linecap="round" d="M-14 8l-9 8M-7 11l-5 9M14 8l9 8M7 11l5 9M-7-10v-8M7-10v-8"/><circle cx="-7" cy="-19" r="4" fill="#fff"/><circle cx="7" cy="-19" r="4" fill="#fff"/><circle cx="-7" cy="-19" r="2"/><circle cx="7" cy="-19" r="2"/>
      <path fill="none" stroke="#7d1711" stroke-width="2.5" d="M-6 2q6 5 12 0"/><path fill="none" stroke="#d8372c" stroke-width="4" d="M-18-3l-8-8"/><circle cx="-29" cy="-14" r="7" fill="#d8372c"/>
      ${v(2, '<path fill="none" stroke="#d8372c" stroke-width="4" d="M18-3l8-8"/><circle cx="29" cy="-14" r="7" fill="#d8372c"/>', '')}`)}
    ${at(214, 268, '<circle r="17" fill="#fff"/><path fill="#2f6fe0" d="M0-17a17 17 0 0 1 15 9L0 0zM15 8A17 17 0 0 1 0 17V0zM-15 8a17 17 0 0 1 0-16L0 0z"/>')}
    ${at(104, 280, '<path fill="#fff" stroke="#d99" stroke-width="2" d="M-12 6q0-16 12-16T12 6zM-6 5l3-13M6 5L3-8M0 5v-14"/>')}
    <g fill="#e0bd74"><circle cx="30" cy="282" r="3"/><circle cx="140" cy="212" r="3"/><circle cx="258" cy="240" r="3"/><circle cx="330" cy="222" r="3"/><circle cx="350" cy="284" r="3"/><circle cx="190" cy="206" r="2"/></g>`,
};

const space: Scene = {
  id: 'space',
  name: 'Weltall',
  spots: [
    { x: 84, y: 62, r: 34 }, { x: 268, y: 72, r: 24 }, { x: 196, y: 146, r: 18 }, { x: 113, y: 168, r: 22 },
    { x: 314, y: 208, r: 22 }, { x: 354, y: 130, r: 28 }, { x: 180, y: 34, r: 18 }, { x: 218, y: 268, r: 22 },
    { x: 34, y: 252, r: 22 },
  ],
  draw: (v) => `
    <rect width="400" height="300" fill="#171c4d"/><path fill="#232a68" d="M0 60Q120 10 240 80T400 40v110Q300 210 170 150T0 180z"/>
    ${star(24, 24, 7)}${star(140, 90, 6)}${star(330, 24, 8)}${star(384, 84, 6)}${star(30, 130, 6)}${star(214, 60, 5)}${star(150, 132, 5)}${star(384, 188, 6)}${star(16, 180, 5)}
    ${v(6, star(180, 34, 9), '')}
    <circle cx="84" cy="62" r="25" fill="#f09a3e"/><path fill="#d97a25" d="M60 54q24 10 48 0l1 8q-24 9-50 1zM63 74q20 7 42-1l-4 7q-16 5-33 1z"/>
    ${v(0, '<ellipse cx="84" cy="63" rx="44" ry="9" fill="none" stroke="#ffe0a8" stroke-width="5" transform="rotate(-16 84 63)"/>', '<ellipse cx="84" cy="63" rx="44" ry="9" fill="none" stroke="#ffe0a8" stroke-width="5" transform="rotate(16 84 63)"/>')}
    ${at(268, 72, `<path fill="#bfe9ff" opacity=".9" d="M-24-6a24 24 0 0 1 48 0z"/><circle cy="-12" r="8" fill="#6ed36a"/><circle cx="-3" cy="-13" r="2"/><circle cx="3" cy="-13" r="2"/>
      <ellipse rx="46" ry="13" fill="#9aa5c4"/><ellipse cy="-3" rx="46" ry="11" fill="#c3cbe0"/>${dots([[-30, -1], [-15, 3]], 4, '#ffd23f')}${dots([[15, 3], [30, -1]], 4, '#ffd23f')}${dots([[0, 4]], 4, v(1, '#ffd23f', '#e23b52'))}
      <path fill="#fff6a8" opacity=".28" d="M-18 10h36l22 60h-80z"/>`)}
    ${at(196, 146, `<g transform="rotate(28)"><path fill="#ff8b3d" d="M-9 34L0 60 9 34z"/><path fill="#ffd23f" d="M-5 34L0 48 5 34z"/><path fill="#d42a4a" d="M-14 14l-13 22 13-4zM14 14l13 22-13-4z"/>
      <path fill="#f3f6ff" d="M-14 34v-40Q-12-34 0-46 12-34 14-6v40z"/><path fill="#d42a4a" d="M-11-22Q-7-38 0-46 7-38 11-22z"/>
      ${v(2, '<circle r="7.5" fill="#33415f"/><circle r="5" fill="#7fd0ff"/>', '<path fill="#33415f" d="M-7.500-7.500h15v15h-15z"/><path fill="#7fd0ff" d="M-5-5H5V5H-5z"/>')}<path fill="#c9d2ea" d="M-14 22h28v5h-28z"/></g>`)}
    <path fill="#c9cede" d="M0 236q100-40 200-24t200-8v96H0z"/><g fill="#a9b0c6"><ellipse cx="70" cy="282" rx="26" ry="8"/><ellipse cx="170" cy="240" rx="18" ry="5"/><ellipse cx="350" cy="274" rx="28" ry="8"/>${v(7, '<ellipse cx="218" cy="268" rx="19" ry="6"/>', '')}</g>
    ${v(8, '<path fill="#8d95ae" d="M20 262l6-16 14-4 12 12-3 10z"/>', '')}<path fill="#8d95ae" d="M372 240l5-12 10-2 8 10-2 6z"/>
    ${at(113, 214, `<path stroke="#6ed36a" stroke-width="4" stroke-linecap="round" d="M-8-34l-7-14M8-34l7-14${v(3, '', 'M0-36v-17')}"/>${dots([[-15, -49], [15, -49]], 4.500, '#ffd23f')}${v(3, '', dots([[0, -54]], 4.500, '#ffd23f'))}
      <path fill="#6ed36a" d="M-16 20q-4-30 16-30t16 30z"/><ellipse cy="-20" rx="21" ry="18" fill="#6ed36a"/><circle cy="-23" r="9" fill="#fff"/><circle cy="-22" r="4.500"/><path fill="none" stroke="#2c7a35" stroke-width="3" stroke-linecap="round" d="M-8-9q8 6 16 0"/>
      <path stroke="#6ed36a" stroke-width="6" stroke-linecap="round" d="M-15 0l-13-8M15 0l13 8M-7 20v10M7 20v10"/>`)}
    ${at(296, 238, `<path stroke="#fff" stroke-width="4" stroke-linecap="round" d="M0 6v-46"/><path fill="#2f6fe0" d="M2-40h32v20H2z"/>${v(4, star(18, -30, 8, '#fff'), '<circle cx="18" cy="-30" r="6.500" fill="#fff"/>')}`, '')}
    ${at(246, 236, '<circle cy="-24" r="13" fill="#fff"/><path fill="#33415f" d="M-9-28q9-7 18 0v7q-9 5-18 0z"/><rect x="-12" y="-12" width="24" height="24" rx="7" fill="#fff"/><path fill="#d42a4a" d="M-5-5h10v7H-5z"/><path stroke="#fff" stroke-width="7" stroke-linecap="round" d="M-6 12v10M6 12v10M-13-6l-9 9M13-6l12-7"/>')}
    ${at(354, 138, `<circle r="15" fill="#7a5bd0"/><path fill="#5e41b3" d="M-14-5q14 7 28 0l1 5q-15 7-30 0z"/>${v(5, '<circle cx="-19" cy="-13" r="4.500" fill="#dfe4f5"/>', '<circle cx="19" cy="-13" r="4.500" fill="#dfe4f5"/>')}`)}
    <path fill="none" stroke="#8fd0ff" stroke-width="4" stroke-linecap="round" d="M318 110l-26 12M322 118l-18 10"/>`,
};

const town: Scene = {
  id: 'town',
  name: 'Straße',
  spots: [
    { x: 200, y: 76, r: 22 }, { x: 75, y: 143, r: 22 }, { x: 347, y: 74, r: 20 }, { x: 268, y: 262, r: 20 },
    { x: 122, y: 18, r: 22 }, { x: 341, y: 180, r: 20 }, { x: 102, y: 248, r: 20 }, { x: 200, y: 188, r: 22 },
    { x: 268, y: 34, r: 20 },
  ],
  draw: (v) => {
    const pane = (x: number, y: number, fill: string) =>
      `<path fill="#fff" d="M${x - 11} ${y - 13}h22v26h-22z"/><path fill="${fill}" d="M${x - 8} ${y - 10}h16v20h-16z"/><path stroke="#fff" stroke-width="2" d="M${x} ${y - 10}v20M${x - 8} ${y}h16"/>`;
    const lit = '#ffd97a';
    const dark = '#4c6a8f';
    const wheel = (x: number) => `<circle cx="${x}" cy="14" r="9" fill="#22283a"/><circle cx="${x}" cy="14" r="4" fill="#c9cede"/>`;
    return `
    <rect width="400" height="300" fill="#f9c9a3"/><path fill="#fbdcb8" d="M0 0h400v50Q300 90 180 60T0 80z"/>
    ${v(8, '<path fill="none" stroke="#33415f" stroke-width="3" stroke-linecap="round" d="M256 36q7-8 12 0 5-8 12 0"/>', '')}<path fill="none" stroke="#33415f" stroke-width="3" stroke-linecap="round" d="M230 20q6-7 10 0 4-7 10 0"/>
    <path fill="#b9543f" d="M20 78h110v142H20z"/><path fill="#7a3226" d="M12 80l63-42 63 42z"/>
    <path fill="#8a4637" d="M108 32h18v36h-18z"/>${v(4, '<g fill="#fff" opacity=".85"><circle cx="118" cy="24" r="6"/><circle cx="125" cy="13" r="8"/></g>', '')}
    ${pane(41, 128, dark)}${pane(75, 128, lit)}${pane(109, 128, dark)}${v(1, '', '<path fill="#3f9a45" d="M59 142h32v7H59z"/>' + dots([[64, 141], [75, 139], [86, 141]], 4, '#ff5d8f'))}
    <path fill="#5b2f1f" d="M62 176h26v44H62z"/><circle cx="82" cy="199" r="2.500" fill="#ffd23f"/>${pane(39, 186, lit)}${pane(111, 186, dark)}
    <path fill="#e8dcc0" d="M150 100h100v120H150z"/><path fill="#cbb98f" d="M168 52h64v48h-64z"/><path fill="#4c6a8f" d="M162 54l38-34 38 34z"/>
    <circle cx="200" cy="76" r="17" fill="#fff" stroke="#33415f" stroke-width="3"/><path stroke="#33415f" stroke-width="3.500" stroke-linecap="round" d="M200 76V64${v(0, 'M200 76h8', 'M200 76h-8')}"/>
    ${pane(172, 128, lit)}${pane(200, 128, lit)}${pane(228, 128, dark)}
    <path fill="#6b4a2b" d="M182 220v-36a18 18 0 0 1 36 0v36z"/>${v(7, '<path stroke="#4a3119" stroke-width="3" d="M200 167v53"/>', '<circle cx="200" cy="188" r="7" fill="#7fd0ff" stroke="#4a3119" stroke-width="3"/>')}
    <path fill="#4f8f7b" d="M270 96h112v124H270z"/><path fill="#33604f" d="M264 86h124v12H264z"/>
    ${at(330, 84, `<path fill="#2b2b33" d="M-14 2q-2-20 12-20 12 2 12 20z"/><circle cx="-8" cy="-19" r="8" fill="#2b2b33"/><path fill="#2b2b33" d="M-15-22l1-10 6 5 6-5 1 10z"/><circle cx="-11" cy="-20" r="1.600" fill="#ffd23f"/><circle cx="-5" cy="-20" r="1.600" fill="#ffd23f"/>
      ${v(2, '<path fill="none" stroke="#2b2b33" stroke-width="4" stroke-linecap="round" d="M9 0q14-2 10-18"/>', '<path fill="none" stroke="#2b2b33" stroke-width="4" stroke-linecap="round" d="M9 0q8 2 20 0"/>')}`)}
    ${pane(294, 126, dark)}${pane(326, 126, lit)}${pane(358, 126, lit)}
    <path fill="#fff" d="M282 160h88v38h-88z"/><path fill="#9fd3e6" d="M286 164h80v30h-80z"/><path fill="#e8437f" d="M276 150h100l6 14H270z"/><path fill="#fff" d="M293 150h16l1 14h-18zM326 150h16l3 14h-18zM359 150h17l6 14h-20z"/>
    ${at(303, 184, '<path fill="#d9964a" d="M-10 8q0-14 10-14T10 8z"/>')}${v(5, at(341, 182, '<path fill="#8a4b2a" d="M-10 0h20l-3 12H-7z"/><path fill="#ffc7d9" d="M-11 0q0-12 11-12T11 0z"/><circle cy="-12" r="3" fill="#e23b32"/>'), at(341, 184, '<path fill="#d9964a" d="M-10 8q0-14 10-14T10 8z"/>'))}
    <path fill="#c3c8d4" d="M0 220h400v14H0z"/><path fill="#5c6376" d="M0 234h400v66H0z"/><path stroke="#fff" stroke-width="5" stroke-dasharray="34 22" d="M10 284h390"/>
    <path stroke="#33415f" stroke-width="5" d="M260 226v-92"/><path fill="#33415f" d="M250 134h20l-4-16h-12z"/><circle cx="260" cy="128" r="5" fill="#ffe9a8"/>
    ${at(246, 248, `<path fill="#e23b32" d="M-52 12V-2q2-8 14-9l12-15q3-4 10-4h20q8 0 12 6l10 13 14 3q6 2 6 9v11z"/><path fill="#bfe9ff" d="M-20-12l8-11h10v11zM3-23h8q5 0 8 4l5 7H3z"/><circle cx="43" cy="3" r="3" fill="#ffd23f"/>${wheel(-30)}${v(3, wheel(22), '<circle cx="22" cy="14" r="9" fill="#22283a"/><circle cx="22" cy="14" r="6.500" fill="#ffd23f"/>')}`)}
    ${at(80, 262, `<circle cx="-20" cy="8" r="12" fill="none" stroke="#22283a" stroke-width="3.500"/><circle cx="20" cy="8" r="12" fill="none" stroke="#22283a" stroke-width="3.500"/><path fill="none" stroke="#ffd23f" stroke-width="4" stroke-linejoin="round" d="M-20 8l10-18h22l8 18M-10-10L2 8l10-18M-20 8H2"/><path stroke="#ffd23f" stroke-width="4" d="M12-10l-2-10"/>
      <path stroke="#22283a" stroke-width="4" stroke-linecap="round" d="M4-21h12M-16-14h12"/>${v(6, '<path fill="#8a5a34" d="M15-19h15l-2 12H17z"/>', '')}`)}
    <path fill="#8a5a34" d="M148 220h-8v-22h8z"/><circle cx="144" cy="188" r="15" fill="#3f9a45"/>`;
  },
};

const lab: Scene = {
  id: 'lab',
  name: 'Labor',
  spots: [
    { x: 355, y: 168, r: 21 }, { x: 75, y: 58, r: 20 }, { x: 212, y: 166, r: 20 }, { x: 350, y: 46, r: 24 },
    { x: 62, y: 264, r: 22 }, { x: 272, y: 44, r: 20 }, { x: 130, y: 162, r: 18 }, { x: 259, y: 268, r: 20 },
    { x: 60, y: 136, r: 18 }, { x: 297, y: 149, r: 22 },
  ],
  draw: (v) => {
    const bottle = (x: number, fill: string, label = '') =>
      `<path fill="#fff" d="M${x - 5} 34h10v10q9 4 9 12v18h-28v-18q0-8 9-12z"/><path fill="${fill}" d="M${x - 11} 56h22v15h-22z"/><path fill="#7a5a3c" d="M${x - 6} 28h12v7h-12z"/>${label}`;
    const tube = (x: number, level: number, fill: string) =>
      `<path fill="#fff" d="M${x - 5} 144h10v36a5 5 0 0 1-10 0z"/><path fill="${fill}" d="M${x - 4} ${level}h8v${179 - level}a4 4 0 0 1-8 0z"/>`;
    const book = (y: number, fill: string) => `<path fill="${fill}" d="M330 ${y}h50v11h-50z"/><path fill="#fff" d="M336 ${y + 2}h4v7h-4z"/>`;
    const [low, high] = v(0, '#d8483b #2f7fc4', '#2f7fc4 #d8483b').split(' ');
    return `
    <rect width="400" height="300" fill="#cfe3e6"/><path fill="#e3eff0" d="M0 0h400v110H0z"/><path fill="#a9b7bd" d="M0 236h400v64H0z"/><path stroke="#97a6ad" stroke-width="2" d="M0 258h400M0 282h400M80 236l-24 64M200 236v64M320 236l24 64"/>
    <path fill="#8a6446" d="M16 74h156v8H16z"/><path fill="#6b4b32" d="M28 82h8v10h-8zM152 82h8v10h-8z"/>
    ${bottle(38, '#5bbf6a')}${bottle(75, '#f0a63a', v(1, '<circle cx="75" cy="63" r="4" fill="#fff"/>', '<path fill="#fff" d="M75 57l5 10h-10z"/>'))}${bottle(112, '#7a5bd0')}${bottle(149, '#3aa0c9')}
    <path fill="#8a6446" d="M188 14h112v80H188z"/><path fill="#2c5a4c" d="M194 20h100v68H194z"/>
    <path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M206 30v46h34M208 70l9-12 9 5 12-20"/>
    <path fill="none" stroke="#ffe08a" stroke-width="3" d="${v(5, 'M272 33l11 6v12l-11 6-11-6V39z', 'M272 33l11 9-4 14h-14l-4-14z')}"/><path stroke="#ffe08a" stroke-width="3" stroke-linecap="round" d="M254 72h34"/>
    <circle cx="350" cy="46" r="24" fill="#fff" stroke="#33415f" stroke-width="4"/><path stroke="#33415f" stroke-width="2.500" d="M350 26v4M350 62v4M330 46h4M366 46h4"/><path stroke="#33415f" stroke-width="4" stroke-linecap="round" d="${v(3, 'M350 46V32M350 46l9 6', 'M350 46V32M350 46l-9 6')}"/>
    <path fill="#8b5e3c" d="M10 190h380v14H10z"/><path fill="#6f482c" d="M24 204h14v72H24zM362 204h14v72h-14z"/>
    ${dots([[52, 120], [67, 110]], 4, '#5bbf6a')}${v(8, dots([[62, 131]], 5, '#5bbf6a'), '')}
    <path fill="#fff" d="M52 142h16v16l18 32H34l18-32z"/><path fill="#5bbf6a" d="M50 168h20l11 19H39z"/>${dots([[56, 180], [66, 175]], 2.500, '#d9f7de')}
    <path fill="#77828f" d="M126 172h8v12h12v6h-32v-6h12z"/>${v(6, '<path fill="#ff8b3d" d="M130 146q11 14 7 22-7 8-14 0-4-8 7-22z"/><path fill="#ffe08a" d="M130 157q5 7 3 11-3 3-6 0-2-4 3-11z"/>', '<path fill="#2f8fe0" d="M130 146q11 14 7 22-7 8-14 0-4-8 7-22z"/><path fill="#bfe6f8" d="M130 157q5 7 3 11-3 3-6 0-2-4 3-11z"/>')}
    ${tube(182, 160, '#e8437f')}${tube(198, 168, '#ffd23f')}${tube(214, Number(v(2, '172', '154')), '#3aa0c9')}${tube(230, 164, '#7a5bd0')}
    <path fill="#b98552" d="M172 150h68v5h-68zM172 182h68v8h-68z"/><path fill="#b98552" d="M172 150h5v36h-5zM235 150h5v36h-5z"/>
    <path fill="#33415f" d="M262 184h52v6h-52zM300 184q16-28-6-46l-6 6q14 14 2 40z"/><path fill="#4d5f86" d="M264 168h32v5h-32z"/><g transform="rotate(20 284 140)"><path fill="#4d5f86" d="M277 118h14v36h-14z"/><path fill="#33415f" d="M280 154h8v9h-8zM279 110h10v9h-10z"/></g>
    ${v(9, '<circle cx="300" cy="150" r="5" fill="#ffd23f"/>', '')}
    ${book(179, '#5bbf6a')}${book(168, low)}${book(157, high)}
    <path fill="#d9a35f" d="M40 244h44v40H40z"/><path fill="#b9823f" d="M40 244h44v8H40z"/>${v(4, '<path fill="none" stroke="#7d4f1c" stroke-width="3" d="M56 260v16M52 264l4-5 4 5M70 260v16M66 264l4-5 4 5"/>', '<path fill="none" stroke="#7d4f1c" stroke-width="3" d="M56 260v16M52 272l4 5 4-5M70 260v16M66 272l4 5 4-5"/>')}
    ${at(228, 272, `<path fill="#fff" d="M-26 8q0-20 24-20t24 20z"/><circle cx="-14" cy="-10" r="6" fill="#ffc7d2"/><circle cx="-20" cy="0" r="2"/><circle cx="-27" cy="6" r="3" fill="#e8437f"/>
      <path fill="none" stroke="#ffa9ba" stroke-width="4" stroke-linecap="round" d="${v(7, 'M22 6q12 2 10-10t10-10', 'M22 6q10 4 20 2')}"/>`)}
    <path fill="#c0554b" d="M296 232h40v8h-40z"/><path stroke="#5b6675" stroke-width="5" stroke-linecap="round" d="M302 240l-6 44M330 240l6 44M299 264h34"/>`;
  },
};

const stage: Scene = {
  id: 'stage',
  name: 'Konzert',
  spots: [
    { x: 302, y: 184, r: 20 }, { x: 200, y: 104, r: 16 }, { x: 150, y: 28, r: 24 }, { x: 30, y: 184, r: 22 },
    { x: 200, y: 48, r: 22 }, { x: 109, y: 256, r: 20 }, { x: 352, y: 124, r: 20 }, { x: 66, y: 134, r: 20 },
    { x: 254, y: 250, r: 18 }, { x: 370, y: 184, r: 20 },
  ],
  draw: (v) => {
    const lamp = (x: number, fill: string, tilt: number) =>
      `<path fill="#fff" opacity=".13" d="M${x - 8} 26L${x - 44 + tilt} 206h88L${x + 8} 26z"/><path fill="#1b1430" d="M${x - 10} 8h20l3 18h-26z"/><ellipse cx="${x}" cy="26" rx="11" ry="4" fill="${fill}"/>`;
    const speaker = (x: number, small: string) =>
      `<rect x="${x - 20}" y="166" width="40" height="66" rx="4" fill="#15101f"/>${small}<circle cx="${x}" cy="213" r="13" fill="#4b4460"/><circle cx="${x}" cy="213" r="5" fill="#15101f"/>`;
    const cone = (x: number) => `<circle cx="${x}" cy="184" r="9" fill="#4b4460"/><circle cx="${x}" cy="184" r="3.500" fill="#15101f"/>`;
    const fan = (x: number, y: number, arms: string) =>
      `<path stroke="#120b22" stroke-width="8" stroke-linecap="round" d="${arms}"/><circle cx="${x}" cy="${y}" r="15" fill="#120b22"/><path fill="#120b22" d="M${x - 26} 300q0-${300 - y - 14} 26-${300 - y - 14}t26 ${300 - y - 14}z"/>`;
    return `
    <rect width="400" height="300" fill="#35215f"/><path fill="#4a2f80" d="M40 0h320v204H40z"/>
    ${lamp(80, '#ffd23f', 30)}${lamp(150, v(2, '#4fd0e8', '#ff6fa8'), 20)}${lamp(250, '#4fd0e8', -20)}${lamp(320, '#ffd23f', -30)}
    ${at(200, 48, `<circle r="21" fill="#1b1430" stroke="#ffd23f" stroke-width="3"/>${v(4, '<path fill="#ffd23f" d="M4-14l-12 16h7l-3 12L9-3H2z"/>', '<path fill="#ffd23f" d="M-4-14l12 16H1l3 12L-9-3h7z"/>')}`)}
    <path fill="#8a5a3c" d="M0 204h400v96H0z"/><path stroke="#6f452b" stroke-width="2" d="M0 222h400M0 244h400"/>
    <path fill="#a3213c" d="M0 0h40q-2 60-10 100T0 156zM400 0h-40q2 60 10 100t30 56z"/><path fill="none" stroke="#7d142b" stroke-width="4" d="M12 0q0 70-8 140M27 0q-1 60-8 110M388 0q0 70 8 140M373 0q1 60 8 110"/>
    ${speaker(30, v(3, cone(30), '<path fill="#4b4460" d="M21 175h18v18H21z"/><circle cx="30" cy="184" r="3.500" fill="#15101f"/>'))}${speaker(370, v(9, cone(370), ''))}
    ${at(104, 150, `<path stroke="#26324f" stroke-width="10" stroke-linecap="round" d="M-6 26l-8 40M6 26l8 40"/><path fill="#2f9a7b" d="M-15-10h30l3 40h-36z"/><circle cy="-26" r="13" fill="#f0bd94"/><path fill="#c2571c" d="M-15-22q-3-20 15-20t15 20q-6-10-14-10t-16 10z"/><circle cx="-5" cy="-24" r="2"/><circle cx="5" cy="-24" r="2"/><path fill="none" stroke="#7a3b1c" stroke-width="2" d="M-5-18q5 4 10 0"/>
      <path stroke="#8a5a34" stroke-width="6" d="M4 14L-34-14"/><path fill="#e8437f" d="M-2 6q14-8 22 2 8 12-4 20-14 8-22-4-6-10 4-18z"/><circle cx="8" cy="16" r="4" fill="#1b1430"/>
      ${v(7, '<path fill="#1b1430" d="M-32-10l-12-3 2-9 14 5z"/>', '<path fill="#1b1430" d="M-31-9l-6-16 9-2 3 14z"/>')}<path fill="none" stroke="#f0bd94" stroke-width="7" stroke-linecap="round" d="M-15-4l-8 6M15-4l0 16"/>`)}
    ${at(200, 146, `<path stroke="#1b1430" stroke-width="11" stroke-linecap="round" d="M-6 24l-10 46M6 24l10 46"/><path fill="#ffd23f" d="M-15-14h30l4 42h-38z"/><path fill="#7a3b1c" d="M-19-22q-4-34 19-34t19 34q2 12-5 18h-28q-7-6-5-18z"/><circle cy="-32" r="14" fill="#d9a077"/><path fill="#7a3b1c" d="M-14-36q2-12 14-12t14 12q-8-4-14-4t-14 4z"/>
      ${v(1, '<path fill="#120b22" d="M-12-35h10v6q-5 4-10 0zM2-35h10v6q-5 4-10 0zM-2-34h4v2h-4z"/>', '<circle cx="-5" cy="-32" r="2.200"/><circle cx="5" cy="-32" r="2.200"/>')}<ellipse cy="-23" rx="4" ry="3" fill="#8c2433"/>
      <path fill="none" stroke="#d9a077" stroke-width="7" stroke-linecap="round" d="M-15-8l-14 14M15-8q14 4 3-10"/><path stroke="#c9cede" stroke-width="4" d="M18-14l-9-6"/><circle cx="8" cy="-20" r="4.500" fill="#c9cede"/>`)}
    ${at(302, 140, `<circle cy="-16" r="13" fill="#8a5a3c"/><path fill="#1b1430" d="M-14-14q-3-19 14-19t14 19q-7-8-14-8t-14 8z"/><circle cx="-5" cy="-14" r="2"/><circle cx="5" cy="-14" r="2"/><path fill="#e2572f" d="M-16-2h32v30h-32z"/><path fill="none" stroke="#8a5a3c" stroke-width="7" stroke-linecap="round" d="M-16 4l-14 8M16 4l14 8"/>`)}
    <path stroke="#c9cede" stroke-width="3" d="M262 206v-70M352 206v-82"/><ellipse cx="262" cy="136" rx="18" ry="4" fill="#ffd23f"/>${v(6, '<ellipse cx="352" cy="124" rx="18" ry="4" fill="#ffd23f"/>', '<ellipse cx="352" cy="124" rx="18" ry="4" fill="#ffd23f" transform="rotate(35 352 124)"/>')}
    <path fill="#2f8fd0" d="M262 156h28v16h-28zM314 156h28v16h-28z"/><path fill="#fff" d="M262 153h28v4h-28zM314 153h28v4h-28z"/><circle cx="302" cy="184" r="24" fill="#2f8fd0"/><circle cx="302" cy="184" r="19" fill="#fff"/>${v(0, star(302, 184, 12, '#e2572f'), '<path fill="#e2572f" d="M302 195q-14-10-11-18 5-7 11 0 6-7 11 0 3 8-11 18z"/>')}
    ${fan(36, 270, '')}${fan(92, 274, v(5, 'M76 290L72 246M108 290l4-44', 'M76 290L72 246'))}${fan(150, 268, 'M136 286l-6-34')}
    ${fan(206, 276, '')}${fan(262, 272, 'M250 290l2-34')}<path stroke="${v(8, '#6ef08a', '#ff6fa8')}" stroke-width="6" stroke-linecap="round" d="M252 256l3-16"/>${fan(318, 268, 'M334 288l6-38')}${fan(372, 276, '')}`;
  },
};

export const SCENES: Scene[] = [farm, beach, space, town, lab, stage];

function sceneOf(id: string): Scene {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}

export function maxSpots(id: string): number {
  return sceneOf(id).spots.length;
}

/** SVG source of the original or of the picture with `count` changes. */
export function drawScene(id: string, count: number): string {
  const body = sceneOf(id).draw((i, original, changed) => (i < count ? changed : original));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}">${body}</svg>`;
}

export function spotsOf(question: SpotQuestion): Spot[] {
  return sceneOf(question.scene).spots.slice(0, question.count);
}

/** The marks that hit a difference, one per difference. */
export function hitMarks(question: SpotQuestion, marks: Point[]): Point[] {
  return spotsOf(question).flatMap((spot) => marks.find((m) => Math.hypot(m.x - spot.x, m.y - spot.y) <= spot.r) ?? []);
}
