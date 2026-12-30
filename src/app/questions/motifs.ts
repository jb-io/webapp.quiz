/**
 * Built-in puzzle pictures, drawn as SVG strings: small, sharp at any size and
 * available offline. Every tile should show something distinctive — two
 * identical pieces of plain sky would be impossible to tell apart.
 */

import { drawScene } from '../../core/scenes.ts';

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 400 400">${body}</svg>`;

const star = (x: number, y: number, r: number, fill = '#fff6c9') =>
  `<path fill="${fill}" d="M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}z"/>`;

const cloud = (x: number, y: number, s: number, fill = '#fff') =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><circle cx="20" cy="22" r="16"/><circle cx="42" cy="14" r="20"/><circle cx="66" cy="22" r="16"/><rect x="8" y="22" width="70" height="16" rx="8"/></g>`;

const fish = (x: number, y: number, s: number, body: string, fin: string) =>
  `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"><path fill="${fin}" d="M-26 0-50-20v40zM-4-18 14-34l6 18zM-2 16l14 16 6-18z"/><ellipse rx="32" ry="21" fill="${body}"/><path fill="${fin}" d="M-6-20h9v40h-9z"/><circle cx="17" cy="-5" r="6" fill="#fff"/><circle cx="19" cy="-5" r="3" fill="#12203f"/></g>`;

const rocket = svg(`
  <rect width="400" height="400" fill="#1a1f55"/>
  <path fill="#262c70" d="M0 90Q120 30 240 110T400 70V230Q300 290 170 220T0 270z"/>
  ${[[30, 30, 9], [95, 70, 6], [150, 25, 8], [360, 150, 8], [310, 185, 6], [40, 175, 7], [90, 240, 8], [380, 250, 6], [20, 285, 6], [255, 25, 6], [330, 245, 9]].map(([x, y, r]) => star(x, y, r)).join('')}
  <circle cx="330" cy="75" r="44" fill="#f7a440"/><path fill="#e07f2a" d="M289 60q42 14 82-1l2 14q-44 15-87 1zM296 98q34 10 68-1l-8 10q-26 7-52 0z"/>
  <ellipse cx="330" cy="78" rx="74" ry="13" fill="none" stroke="#ffe0a8" stroke-width="7" transform="rotate(-18 330 78)"/>
  <circle cx="62" cy="122" r="24" fill="#5fd0c5"/><circle cx="54" cy="116" r="6" fill="#3aa99e"/><circle cx="72" cy="130" r="8" fill="#3aa99e"/>
  <path fill="#cfd4ea" d="M0 330q100-50 200-38t200 24v84H0z"/><ellipse cx="70" cy="352" rx="30" ry="10" fill="#a7aece"/><ellipse cx="330" cy="362" rx="38" ry="12" fill="#a7aece"/><ellipse cx="245" cy="335" rx="16" ry="6" fill="#a7aece"/>
  <g transform="rotate(14 200 190)">
    <path fill="#ffb02e" d="M176 268q24 82 48 0z"/><path fill="#ff6b35" d="M186 268q14 48 28 0z"/>
    <path fill="#e63950" d="M160 205q-34 24-30 66l36-18zM240 205q34 24 30 66l-36-18z"/>
    <path fill="#f4f6ff" d="M200 60q48 50 42 140l-10 70h-64l-10-70q-6-90 42-140z"/>
    <path fill="#e63950" d="M200 60q24 25 34 60h-68q10-35 34-60z"/>
    <circle cx="200" cy="160" r="24" fill="#12203f"/><circle cx="200" cy="160" r="17" fill="#7fd7ff"/><path fill="#fff" d="M190 156q3-9 12-9l-3 6q-5 0-6 5z"/>
    <path fill="#c9d0ea" d="M164 238h72l-3 12h-66z"/>
  </g>
  <g transform="translate(110 318)"><path stroke="#12203f" stroke-width="4" d="M0 20v-46"/><path fill="#45c46b" d="M2-26h36l-9 10 9 10H2z"/></g>
  <g transform="translate(318 300)"><ellipse cx="0" cy="34" rx="24" ry="14" fill="#7ad151"/><circle cy="6" r="22" fill="#7ad151"/><circle cy="4" r="10" fill="#fff"/><circle cx="2" cy="5" r="5" fill="#12203f"/><path stroke="#12203f" stroke-width="3" fill="none" d="M-8 19q8 6 16 0"/><path stroke="#7ad151" stroke-width="4" d="M-10-12l-8-14M10-12l8-14"/><circle cx="-18" cy="-28" r="5" fill="#ffd23f"/><circle cx="18" cy="-28" r="5" fill="#ffd23f"/></g>`);

const reef = svg(`
  <rect width="400" height="400" fill="#1794c4"/><path fill="#3fb6dc" d="M0 0h400v70Q340 95 270 72T130 78 0 62z"/>
  <path fill="#5cc7e8" opacity=".5" d="M60 0h50L70 300H-20zM210 0h46l40 300h-90zM330 0h34l50 210v60z"/>
  <path fill="#f3d38a" d="M0 340q90-34 190-14t210-10v84H0z"/><path fill="#e2b965" d="M0 372q110-22 210-6t190-10v44H0z"/>
  <path fill="none" stroke="#2f9e5b" stroke-width="13" stroke-linecap="round" d="M36 350q-22-40 0-76t-6-74M66 352q16-38-2-66t8-54"/>
  <path fill="none" stroke="#ff6f61" stroke-width="14" stroke-linecap="round" d="M344 344v-86M344 312q-34-4-34-44M344 290q30-4 32-42M310 284q-14-4-16-20"/>
  <path fill="#b455c9" d="M200 340q-34-10-26-46 20 4 20 20 0-30 18-42 16 14 12 44 6-18 24-18 4 32-24 42z"/>
  <path fill="#ffd23f" d="M128 356l8 16 18 2-13 12 4 18-17-9-16 9 3-18-13-12 18-2z"/>
  ${fish(110, 130, 1.25, '#ff8c2e', '#fff')}${fish(290, 200, -1.05, '#ffd23f', '#1a4fa3')}${fish(190, 232, 0.7, '#ff5d8f', '#ffd0df')}
  <g transform="translate(318 96)"><path fill="#7e5bd6" d="M-44 0q0-44 44-44T44 0z"/><path stroke="#7e5bd6" stroke-width="8" stroke-linecap="round" fill="none" d="M-32 4q-8 20 2 40M-11 4q8 22-2 48M11 4q-8 22 4 46M32 4q8 20-2 40"/><circle cx="-13" cy="-16" r="5" fill="#fff"/><circle cx="13" cy="-16" r="5" fill="#fff"/></g>
  <g transform="translate(262 352)"><ellipse rx="30" ry="18" fill="#e63950"/><circle cx="-10" cy="-20" r="5" fill="#12203f"/><circle cx="10" cy="-20" r="5" fill="#12203f"/><path stroke="#e63950" stroke-width="6" stroke-linecap="round" fill="none" d="M-10-14v-4M10-14v-4M-28 4l-16 10M28 4l16 10M-24-8-44-22M24-8l20-14"/><circle cx="-47" cy="-26" r="9" fill="#e63950"/><circle cx="47" cy="-26" r="9" fill="#e63950"/></g>
  <g fill="none" stroke="#d9f5ff" stroke-width="4"><circle cx="176" cy="96" r="9"/><circle cx="194" cy="66" r="6"/><circle cx="182" cy="40" r="11"/><circle cx="24" cy="96" r="8"/><circle cx="238" cy="150" r="7"/><circle cx="376" cy="178" r="8"/><circle cx="36" cy="36" r="6"/></g>`);

const castle = svg(`
  <rect width="400" height="400" fill="#8fd3f4"/><circle cx="335" cy="62" r="34" fill="#ffd23f"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path stroke="#ffd23f" stroke-width="7" stroke-linecap="round" d="M335 14v-9" transform="rotate(${a} 335 62)"/>`).join('')}
  ${cloud(14, 26, 1)}${cloud(238, 118, 0.7, '#eefaff')}${cloud(120, 8, 0.55, '#eefaff')}
  <path fill="#7a9cc6" d="M0 250 70 150l54 74 40-46 80 90zM250 260l72-104 78 88v40z"/><path fill="#fff" d="m70 150-20 29 14 6 10-6 14 8zM322 156l-18 26 14 5 9-6 14 7z"/>
  <path fill="#6cbf4b" d="M0 262q120-44 220-20t180 0v158H0z"/><path fill="#4fa336" d="M0 322q130-26 240-4t160-10v92H0z"/>
  <path fill="#c9ccd8" d="M112 170h176v140H112z"/><path fill="#b3b7c8" d="M84 130h48v184H84zM268 130h48v184h-48zM172 96h56v120h-56z"/>
  <path fill="#c9ccd8" d="M112 158h14v14h-14zM146 158h16v14h-16zM238 158h16v14h-16zM274 158h14v14h-14z"/>
  <path fill="#d0394f" d="M74 132l34-62 34 62zM258 132l34-62 34 62z"/><path fill="#3f62c9" d="M162 98l38-72 38 72z"/>
  <path stroke="#5b4636" stroke-width="4" d="M200 28V6M108 72V50M292 72V50"/><path fill="#ffd23f" d="M202 6h26l-7 7 7 7h-26z"/><path fill="#45c46b" d="M110 50h22l-6 6 6 6h-22zM294 50h22l-6 6 6 6h-22z"/>
  <path fill="#5b3a20" d="M170 312v-46q0-30 30-30t30 30v46z"/><path stroke="#2f1d10" stroke-width="4" d="M185 242v70M200 236v76M215 242v70M170 270h60M170 290h60"/>
  <g fill="#33405e"><path d="M100 168q8-14 16 0v22h-16zM284 168q8-14 16 0v22h-16zM192 124q8-14 16 0v24h-16zM100 226h16v18h-16zM284 226h16v18h-16z"/></g>
  <path fill="#d9b778" d="M172 312h56l54 88H118z"/><path fill="#c39f5f" d="M150 350h100l6 10H144zM136 376h130l6 10H130z"/>
  <path fill="#3d9be0" d="M0 326q50-14 108 2l-18 44q-46 4-90-4z"/><path fill="#fff" d="M40 338q8-16 20-6l2-14 8 2-2 10-3 14q-16 8-25-6z"/><path fill="#ff9d2e" d="m70 318 9 3-9 3z"/>
  <g transform="translate(336 306)"><path fill="#7a4a22" d="M-6 0H6v36H-6z"/><circle cy="-14" r="28" fill="#2f8a3b"/><circle cx="-18" cy="0" r="16" fill="#2f8a3b"/><circle cx="18" cy="0" r="16" fill="#2f8a3b"/><g fill="#e63950"><circle cx="-10" cy="-18" r="5"/><circle cx="10" cy="-6" r="5"/><circle cx="4" cy="-28" r="5"/></g></g>
  <g fill="#fff"><circle cx="310" cy="376" r="6"/><circle cx="360" cy="366" r="6"/><circle cx="380" cy="388" r="6"/></g><g fill="#ffd23f"><circle cx="310" cy="376" r="2.5"/><circle cx="360" cy="366" r="2.5"/><circle cx="380" cy="388" r="2.5"/></g>`);

const balloon = (x: number, y: number, s: number, a: string, b: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${a}" d="M0-70C52-70 66-26 48 8 36 32 20 42 16 58h-32C-20 42-36 32-48 8-66-26-52-70 0-70z"/><path fill="${b}" d="M0-70C22-60 30-20 20 14 14 36 8 44 7 58H-7C-8 44-14 36-20 14-30-20-22-60 0-70z"/><path stroke="#6b4a2b" stroke-width="3" d="M-14 58l4 22M14 58l-4 22"/><path fill="#a86f3d" d="M-14 80h28l-4 22h-20z"/><path stroke="#7d4f28" stroke-width="3" d="M-13 88h26"/></g>`;

const balloons = svg(`
  <rect width="400" height="400" fill="#ffd9a0"/><path fill="#ffb98a" d="M0 0h400v96Q300 130 200 100T0 116z"/><path fill="#ff9a86" d="M0 0h400v44Q290 70 180 46T0 58z"/>
  <circle cx="206" cy="232" r="42" fill="#fff0b8"/>${cloud(4, 128, 0.8, '#fff3e2')}${cloud(300, 14, 0.9, '#ffe6d6')}${cloud(236, 176, 0.5, '#fff3e2')}
  <path fill="#9d84c4" d="M0 268l66-62 60 56 50-36 70 52 74-68 80 66v60H0z"/><path fill="#6d9f71" d="M0 290q90-40 190-8t210-14v132H0z"/>
  <path fill="#4b8757" d="M0 336q120-32 230-4t170-16v84H0z"/>
  <path fill="#5cb8e6" d="M196 288q-34 22 6 42t-26 70h70q34-46-8-72t-14-40z"/>
  ${balloon(104, 104, 1.05, '#e63950', '#ffd23f')}${balloon(300, 128, 0.95, '#2f7fd6', '#e9f3ff')}${balloon(204, 74, 0.55, '#45b36b', '#ffe07a')}${balloon(36, 228, 0.42, '#8a4fc9', '#ffc2e2')}
  <g transform="translate(66 330)"><path fill="#fff4df" d="M-24-10h48v36h-48z"/><path fill="#c8453b" d="M-32-8 0-36l32 28z"/><path fill="#6b4a2b" d="M-6 8H6v18H-6z"/><path fill="#5cb8e6" d="M-18-2h9v9h-9zM10-2h9v9h-9z"/></g>
  <g fill="#2f6b41"><path d="m300 330-18 34h36zM300 312l-14 28h28zM340 344l-16 30h32zM340 328l-12 24h24zM128 316l-14 28h28zM128 302l-11 22h22z"/></g><path stroke="#6b4a2b" stroke-width="6" d="M300 364v12M340 374v12M128 344v10"/>
  <g transform="translate(120 376)"><ellipse rx="20" ry="12" fill="#fff"/><circle cx="20" cy="-6" r="8" fill="#3a3a3a"/><path stroke="#3a3a3a" stroke-width="4" d="M-10 10v10M8 10v10"/></g>
  <g transform="translate(372 326)"><ellipse rx="16" ry="10" fill="#fff"/><circle cx="-16" cy="-5" r="7" fill="#3a3a3a"/><path stroke="#3a3a3a" stroke-width="3" d="M-7 8v9M7 8v9"/></g>
  <g fill="none" stroke="#7a4b55" stroke-width="4" stroke-linecap="round"><path d="M176 172q8-9 15 0 8-9 15 0M24 34q8-9 15 0 8-9 15 0M356 226q7-8 13 0 7-8 13 0"/></g>`);

const flower = (x: number, y: number, fill: string) =>
  `<g transform="translate(${x} ${y})"><path stroke="#2f7d3a" stroke-width="4" d="M0 4v28"/><g fill="${fill}"><circle cy="-9" r="7"/><circle cx="9" cy="-2" r="7"/><circle cx="5" cy="8" r="7"/><circle cx="-5" cy="8" r="7"/><circle cx="-9" cy="-2" r="7"/></g><circle r="5" fill="#ffd23f"/></g>`;

const dino = svg(`
  <rect width="400" height="400" fill="#bfe9d8"/><circle cx="60" cy="60" r="32" fill="#fff2a8"/>${cloud(120, 24, 0.8)}
  <path fill="#8b6a5b" d="m250 210 64-120h34l58 120z"/><path fill="#ff6b35" d="M314 90h34l10 20-14 10-10-12-12 22-14-14z"/><path fill="#6d6672" d="M326 78q-22-16 0-30-6-28 24-26 30-10 34 16 18 14-6 26-22 24-52 14z"/>
  <path fill="#79c267" d="M0 214q110-40 210-12t190-6v204H0z"/><path fill="#57a548" d="M0 300q110-24 220-4t180-12v116H0z"/>
  <path fill="#2a9d8f" d="M58 300Q4 300 6 236q20 32 52 24 26-48 84-48 40 0 62 22 14-20 14-60 0-52 50-54 44 0 48 30 2 24-26 26h-22q-6 0-6 12 2 60-30 96l-6 62h-34l-4-44q-30 8-62 2l-6 42H86z"/>
  <path fill="#f4a261" d="m92 226-2-24 20 12 4-26 20 18 12-22 14 24 20-14 2 28zM214 190l-20-10 20-12-18-14 22-8-10-18 22-2 2-18 18 10"/>
  <circle cx="276" cy="142" r="8" fill="#fff"/><circle cx="278" cy="142" r="4" fill="#12203f"/><path stroke="#12203f" stroke-width="4" stroke-linecap="round" fill="none" d="M282 162q14 4 26-4"/><g fill="#23867a"><circle cx="120" cy="250" r="9"/><circle cx="156" cy="268" r="7"/><circle cx="178" cy="244" r="8"/><circle cx="90" cy="276" r="6"/></g>
  <g transform="translate(336 268)"><path fill="#7a4a22" d="M-6-30q8 30 0 80h14q6-50 0-80z"/><path fill="#2f8a3b" d="M0-30q-40-20-52 10 28-10 52-4-30 6-30 32 18-18 34-24 20 4 30 26 4-28-24-34 24-4 42 10-6-34-52-16z"/></g>
  <g transform="translate(330 352)"><ellipse rx="42" ry="14" fill="#8b6a3b"/><ellipse cx="-14" cy="-10" rx="12" ry="16" fill="#fff8e6"/><ellipse cx="12" cy="-10" rx="12" ry="16" fill="#ffe3ec"/><circle cx="-16" cy="-12" r="3" fill="#e76f51"/><circle cx="12" cy="-8" r="3" fill="#e76f51"/></g>
  ${flower(30, 330, '#ff5d8f')}${flower(232, 346, '#fff')}${flower(64, 364, '#ffb02e')}${flower(170, 366, '#b455c9')}`);

const winter = svg(`
  <rect width="400" height="400" fill="#243b6b"/><path fill="#35559a" d="M0 0h400v150Q270 90 160 150T0 130z"/><path fill="#45c4a0" opacity=".45" d="M0 110q90-80 180-30t220-50v36q-110 60-210 26T0 160z"/>
  <circle cx="326" cy="70" r="32" fill="#fff6d6"/><circle cx="338" cy="62" r="28" fill="#35559a"/>${[[40, 40, 8], [110, 24, 6], [186, 48, 9], [250, 26, 6], [380, 140, 7], [24, 190, 6]].map(([x, y, r]) => star(x, y, r)).join('')}
  <path fill="#dbe8f7" d="M0 230q100-46 200-14t200-22v206H0z"/><path fill="#fff" d="M0 300q120-36 220-8t180-14v122H0z"/>
  <g fill="#2f7d5b"><path d="m58 116-40 66h80zM58 150l-50 78h100z"/><path d="m352 156-30 52h60zM352 184l-38 60h76z"/></g><path stroke="#fff" stroke-width="7" stroke-linecap="round" d="m58 122-14 22M34 190l-8 14M82 196l10 14M352 162l-10 16M334 226l-6 10"/><path stroke="#6b4a2b" stroke-width="10" d="M58 228v18M352 244v14"/>
  <g transform="translate(252 210)"><path fill="#a4592f" d="M-54-14h108v66H-54z"/><path stroke="#8a4622" stroke-width="3" d="M-54 4H54M-54 22H54M-54 40H54"/><path fill="#fff" d="M-70-8 0-66 70-8 60 2 0-46-60 2z"/><path fill="#ffd23f" d="M-40 2h26v24h-26zM16 2h26v24H16z"/><path stroke="#6b3517" stroke-width="3" d="M-27 2v24M-40 14h26M29 2v24M16 14h26"/><path fill="#6b3517" d="M-9 14H9v38H-9z"/><path fill="#7d4a3a" d="M26-62h16v32L26-44z"/><path fill="#cfd8ea" d="M30-68q-8-14 6-20t2-20q20 10 8 24t-4 16z"/></g>
  <g transform="translate(128 296)"><circle cy="44" r="40" fill="#f3f8ff" stroke="#c4d5ec" stroke-width="4"/><circle cy="-16" r="29" fill="#f3f8ff" stroke="#c4d5ec" stroke-width="4"/><circle cx="-10" cy="-22" r="4" fill="#12203f"/><circle cx="10" cy="-22" r="4" fill="#12203f"/><path fill="#ff8c2e" d="m0-16 26 6-26 4z"/><path fill="#d0394f" d="M-28 4q28 16 56 0l2 12q-14 8-30 8l-4 28h-14l4-30q-10-2-16-6z"/><path fill="#12203f" d="M-32-40h64v7h-64zM-20-72h40v34h-40z"/><path fill="#d0394f" d="M-20-48h40v8h-40z"/><path stroke="#6b4a2b" stroke-width="5" stroke-linecap="round" d="m-36 34-36-24M36 34l34-26M-60 18l-14 4M58 17l4-14"/><circle cy="40" r="4" fill="#12203f"/><circle cy="58" r="4" fill="#12203f"/></g>
  <g transform="translate(300 344)"><path fill="none" stroke="#d0394f" stroke-width="7" stroke-linecap="round" d="M-46 26h88q16 0 14-18"/><path stroke="#d0394f" stroke-width="5" d="M-30 26V8M24 26V8"/><path fill="#a86f3d" d="M-42 0h80v10h-80z"/><path fill="#45b36b" d="M-30-26h28V0h-28z"/><path fill="#2f7fd6" d="M4-18h26V0H4z"/><path stroke="#ffd23f" stroke-width="5" d="M-16-26V0M17-18V0M-30-13h28"/></g>
  <g fill="#fff"><circle cx="150" cy="110" r="5"/><circle cx="210" cy="116" r="4"/><circle cx="120" cy="176" r="5"/><circle cx="290" cy="126" r="5"/><circle cx="20" cy="96" r="4"/><circle cx="180" cy="190" r="4"/><circle cx="376" cy="30" r="5"/></g>
  <path fill="none" stroke="#c4d5ec" stroke-width="5" stroke-linecap="round" d="M14 330q24 10 44 2M20 376q30 8 60-2M200 384q30-10 60 0M360 296q18-6 36 2"/>`);

/** The original (`count` 0) or the picture with that many differences. */
export const sceneUrl = (scene: string, count: number) => toUrl(drawScene(scene, count));

export interface Motif { id: string; name: string; url: string; }

const toUrl = (source: string) => `data:image/svg+xml,${encodeURIComponent(source.replace(/\s*\n\s*/g, ''))}`;

export const MOTIFS: Motif[] = [
  { id: 'rocket', name: 'Rakete', url: toUrl(rocket) },
  { id: 'reef', name: 'Riff', url: toUrl(reef) },
  { id: 'castle', name: 'Burg', url: toUrl(castle) },
  { id: 'balloons', name: 'Ballons', url: toUrl(balloons) },
  { id: 'dino', name: 'Dino', url: toUrl(dino) },
  { id: 'winter', name: 'Winter', url: toUrl(winter) },
];

/** A motif name or an uploaded data URL; unknown names fall back to the first motif. */
export function pictureUrl(picture: string): string {
  if (picture.startsWith('data:')) return picture;
  return (MOTIFS.find((m) => m.id === picture) ?? MOTIFS[0]).url;
}
