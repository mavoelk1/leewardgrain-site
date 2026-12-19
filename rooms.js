// Cozy room scenes for the Sets page, drawn as SVG (viewBox 1600 x 1000).
// The framed prints are hung over these in HTML; this layer draws the floor,
// furniture, throws, pillows, rugs, lamps and plants.
(function () {
  const FLOOR = 868;

  function hex(c) { c = c.replace("#", ""); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }
  function shade(c, amt) { // amt -1..1 : darker..lighter
    return "#" + hex(c).map(v => {
      const n = amt < 0 ? v * (1 + amt) : v + (255 - v) * amt;
      return Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
    }).join("");
  }
  const rnd = (seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280)(7);

  /* ---------- shared defs ---------- */
  function defs(u, wall) {
    return `<defs>
      <filter id="${u}blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
      <filter id="${u}soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>
      <radialGradient id="${u}glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#ffd9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${u}floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#9c7b5a"/><stop offset="1" stop-color="#7d5f43"/>
      </linearGradient>
      <linearGradient id="${u}wood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#6b4429"/><stop offset=".5" stop-color="#83573a"/><stop offset="1" stop-color="#6b4429"/>
      </linearGradient>
      <linearGradient id="${u}cushion" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/>
      </linearGradient>
      <linearGradient id="${u}shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f6ecd9"/><stop offset="1" stop-color="#ffe2b0"/>
      </linearGradient>
      <pattern id="${u}knit" width="26" height="22" patternUnits="userSpaceOnUse">
        <path d="M3 0 Q8 11 3 22 M10 0 Q5 11 10 22" stroke="#000" stroke-opacity=".13" stroke-width="3" fill="none"/>
        <path d="M16 0 Q21 11 16 22 M23 0 Q18 11 23 22" stroke="#fff" stroke-opacity=".12" stroke-width="3" fill="none"/>
      </pattern>
      <pattern id="${u}weave" width="18" height="14" patternUnits="userSpaceOnUse">
        <path d="M0 7 H18" stroke="#000" stroke-opacity=".18" stroke-width="2"/>
        <path d="M4 0 V7 M13 7 V14" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
      </pattern>
      <pattern id="${u}stripe" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="#efe6d6"/><rect width="5" height="16" fill="#2f3a46" opacity=".75"/>
      </pattern>
      <pattern id="${u}boucle" width="10" height="10" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.6" fill="#fff" fill-opacity=".14"/><circle cx="8" cy="7" r="1.6" fill="#000" fill-opacity=".07"/>
      </pattern>
      <linearGradient id="${u}wallshade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/>
      </linearGradient>
    </defs>`;
  }

  /* ---------- floor, baseboard, rug ---------- */
  function floor(u, wall) {
    let planks = "";
    for (let row = 0; row < 5; row++) {
      const y = FLOOR + 6 + row * 27;
      planks += `<path d="M0 ${y} H1600" stroke="#000" stroke-opacity=".09" stroke-width="1.5"/>`;
      for (let x = (row % 2) * 110 + 40; x < 1600; x += 260) planks += `<path d="M${x} ${y} v27" stroke="#000" stroke-opacity=".08" stroke-width="1.5"/>`;
    }
    return `<rect x="0" y="0" width="1600" height="${FLOOR}" fill="url(#${u}wallshade)"/>
      <rect x="0" y="${FLOOR}" width="1600" height="${1000 - FLOOR}" fill="url(#${u}floor)"/>${planks}
      <rect x="0" y="${FLOOR - 16}" width="1600" height="18" fill="${shade(wall, .35)}"/>
      <rect x="0" y="${FLOOR + 1}" width="1600" height="3" fill="#000" opacity=".12"/>`;
  }
  function rug(u, cx, w, color) {
    const y1 = FLOOR + 40, y2 = 1000;
    let fringe = "";
    for (let x = cx - w / 2 - 30; x < cx + w / 2 + 30; x += 9) fringe += `<path d="M${x} ${y2 - 2} v6" stroke="#efe6d6" stroke-width="2" opacity=".8"/>`;
    return `<path d="M${cx - w / 2} ${y1} H${cx + w / 2} L${cx + w / 2 + 40} ${y2} H${cx - w / 2 - 40}Z" fill="${color}"/>
      <path d="M${cx - w / 2 + 20} ${y1 + 12} H${cx + w / 2 - 20} L${cx + w / 2 + 14} ${y2 - 12} H${cx - w / 2 - 14}Z" fill="none" stroke="#efe6d6" stroke-opacity=".55" stroke-width="5"/>
      <path d="M${cx - w / 2 + 44} ${y1 + 26} H${cx + w / 2 - 44} L${cx + w / 2 - 12} ${y2 - 26} H${cx - w / 2 + 12}Z" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3" stroke-dasharray="14 10"/>
      ${fringe}`;
  }
  const shadow = (u, cx, y, w, h = 30, o = .4) => `<ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="#000" opacity="${o}" filter="url(#${u}blur)"/>`;

  /* ---------- textiles ---------- */
  function pillow(u, x, y, s, rot, fill, pattern) {
    const h = s / 2;
    const d = `M${-h} ${-h + 8} Q0 ${-h - 6} ${h} ${-h + 8} Q${h + 8} 0 ${h} ${h - 8} Q0 ${h + 6} ${-h} ${h - 8} Q${-h - 8} 0 ${-h} ${-h + 8}Z`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <path d="${d}" fill="${fill}"/>${pattern ? `<path d="${d}" fill="url(#${pattern})" opacity=".9"/>` : ""}
      <path d="${d}" fill="url(#${u}cushion)"/>
      <path d="M${-h + 14} ${-h + 16} Q0 0 ${h - 14} ${h - 16}" stroke="#000" stroke-opacity=".08" stroke-width="3" fill="none"/>
    </g>`;
  }
  function throwBlanket(u, d, fill, fringeFrom, fringeTo, fringeY) {
    let fringe = "";
    for (let x = fringeFrom; x <= fringeTo; x += 8) fringe += `<path d="M${x} ${fringeY} q${(rnd() - .5) * 4} 14 ${(rnd() - .5) * 6} 22" stroke="${shade(fill, -.08)}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    return `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${u}knit)"/><path d="${d}" fill="url(#${u}cushion)" opacity=".8"/>${fringe}`;
  }

  /* ---------- plants ---------- */
  function leaf(x, y, len, w, ang, color, rib = true) {
    return `<g transform="translate(${x} ${y}) rotate(${ang})">
      <path d="M0 0 C${w * .9} ${-len * .25} ${w * .6} ${-len * .8} 0 ${-len} C${-w * .6} ${-len * .8} ${-w * .9} ${-len * .25} 0 0Z" fill="${color}"/>
      ${rib ? `<path d="M0 0 L0 ${-len * .92}" stroke="#000" stroke-opacity=".18" stroke-width="2"/>` : ""}
    </g>`;
  }
  function monsteraLeaf(x, y, s, ang, color, wall) {
    let slits = "";
    for (let i = 0; i < 4; i++) {
      const t = .25 + i * .17;
      slits += `<path d="M${s * .62} ${-s * t} L${s * .22} ${-s * (t + .03)}" stroke="${wall}" stroke-width="${s * .045}" stroke-linecap="round"/>`;
      slits += `<path d="M${-s * .62} ${-s * t} L${-s * .22} ${-s * (t + .03)}" stroke="${wall}" stroke-width="${s * .045}" stroke-linecap="round"/>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${ang})">
      <path d="M0 0 C${s * .75} ${-s * .05} ${s * .8} ${-s * .85} 0 ${-s} C${-s * .8} ${-s * .85} ${-s * .75} ${-s * .05} 0 0Z" fill="${color}"/>
      ${slits}<path d="M0 0 L0 ${-s * .95}" stroke="#000" stroke-opacity=".2" stroke-width="3"/>
    </g>`;
  }
  function basket(u, x, y, w, h, color = "#b8915f") {
    const d = `M${x - w / 2} ${y - h} H${x + w / 2} L${x + w / 2 - 12} ${y} H${x - w / 2 + 12}Z`;
    return `<path d="${d}" fill="${color}"/><path d="${d}" fill="url(#${u}weave)"/>
      <rect x="${x - w / 2 - 4}" y="${y - h - 6}" width="${w + 8}" height="12" rx="6" fill="${shade(color, -.12)}"/>`;
  }
  function pot(x, y, w, h, color = "#e8e1d5") {
    return `<path d="M${x - w / 2} ${y - h} H${x + w / 2} L${x + w / 2 - 10} ${y - 6} Q${x + w / 2 - 12} ${y} ${x + w / 2 - 22} ${y} H${x - w / 2 + 22} Q${x - w / 2 + 12} ${y} ${x - w / 2 + 10} ${y - 6}Z" fill="${color}"/>
      <path d="M${x + w / 2 - 30} ${y - h + 6} L${x + w / 2 - 36} ${y - 8}" stroke="#000" stroke-opacity=".08" stroke-width="16"/>`;
  }
  function monstera(u, x, wall, s = 1) {
    const g = ["#3f6b45", "#4d7d50", "#36603d", "#5a8a5a"];
    const top = FLOOR - 150 * s;
    const L = [[-170, -330, 120, -40], [-80, -430, 135, -16], [10, -410, 125, 6], [80, -250, 110, 36], [-20, -300, 110, -4], [-220, -220, 95, -62], [130, -150, 90, 60]];
    let stems = "", leaves = "";
    L.forEach(([dx, dy, size, ang], i) => {
      const lx = x + dx * s, ly = top + dy * s + size * s * .9;
      stems += `<path d="M${x + (i - 3) * 6} ${top + 10} Q${x + dx * s * .4} ${top + dy * s * .4} ${lx} ${ly}" stroke="#4f6e3d" stroke-width="${6 * s}" fill="none"/>`;
      leaves += monsteraLeaf(lx, ly, size * s, ang, g[i % 4], wall);
    });
    return shadow(u, x, FLOOR + 4, 230 * s, 26, .35) + stems + leaves + basket(u, x, FLOOR, 170 * s, 150 * s);
  }
  function fiddle(u, x, wall, s = 1) {
    const top = FLOOR - 120 * s;
    let leaves = "";
    const trunk = `<path d="M${x} ${top} C${x - 10} ${top - 200 * s} ${x + 20} ${top - 330 * s} ${x + 6} ${top - 520 * s}" stroke="#6a5038" stroke-width="${9 * s}" fill="none"/>`;
    for (let i = 0; i < 22; i++) {
      const t = i / 22, yy = top - 160 * s - t * 380 * s, side = i % 2 ? 1 : -1;
      const xx = x + side * (20 + rnd() * 50) * s * (1 - t * .3);
      leaves += leaf(xx, yy, (70 + rnd() * 30) * s, (60 + rnd() * 16) * s, side * (25 + rnd() * 50), ["#2f5a35", "#3d6c40", "#4a7b47"][i % 3]);
    }
    return shadow(u, x, FLOOR + 4, 170 * s, 24, .35) + trunk + leaves + pot(x, FLOOR, 130 * s, 120 * s, "#d8cfc0");
  }
  function snake(u, x, s = 1, potColor = "#2f2f2f") {
    let leaves = "";
    const top = FLOOR - 100 * s;
    for (let i = 0; i < 9; i++) {
      const dx = (i - 4) * 9 * s, len = (190 + rnd() * 140) * s, ang = (i - 4) * 5 + (rnd() - .5) * 6;
      leaves += `<g transform="translate(${x + dx} ${top + 6}) rotate(${ang})">
        <path d="M-12 0 C-16 ${-len * .5} -6 ${-len * .85} 0 ${-len} C6 ${-len * .85} 16 ${-len * .5} 12 0Z" fill="${i % 2 ? "#3e6b3c" : "#4f7d46"}"/>
        <path d="M-9 0 C-12 ${-len * .5} -4 ${-len * .85} 0 ${-len}" stroke="#c9d38a" stroke-width="2.5" fill="none" opacity=".8"/></g>`;
    }
    return shadow(u, x, FLOOR + 4, 130 * s, 20, .35) + leaves + pot(x, FLOOR, 100 * s, 100 * s, potColor);
  }
  function pothos(x, y, len, dir = 1) {
    let out = `<path d="M${x} ${y} C${x + dir * 30} ${y + len * .3} ${x - dir * 10} ${y + len * .7} ${x + dir * 18} ${y + len}" stroke="#4d6b3a" stroke-width="3" fill="none"/>`;
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const px = x + dir * (30 * Math.sin(t * 3)), py = y + t * len;
      out += leaf(px, py, 26, 26, (i % 2 ? 60 : -60) + 180, i % 2 ? "#5b8a4a" : "#79a35b", false);
    }
    return out;
  }
  function pampas(x, y) {
    let out = "";
    [[-40, -230], [-12, -270], [18, -250], [44, -215]].forEach(([dx, dy]) => {
      dx *= .8; dy *= .3;
      out += `<path d="M${x} ${y} Q${x + dx * .4} ${y + dy * .5} ${x + dx} ${y + dy}" stroke="#a48d68" stroke-width="3" fill="none"/>`;
      out += `<ellipse cx="${x + dx}" cy="${y + dy - 18}" rx="11" ry="26" transform="rotate(${dx / 2} ${x + dx} ${y + dy - 18})" fill="#e9dcc2" opacity=".9"/>`;
    });
    return out;
  }

  /* ---------- lighting ---------- */
  function tableLamp(u, x, y, s = 1) {
    return `<circle cx="${x}" cy="${y - 150 * s}" r="${260 * s}" fill="url(#${u}glow)"/>
      <ellipse cx="${x}" cy="${y - 40 * s}" rx="${42 * s}" ry="${44 * s}" fill="#cdbfa8"/>
      <ellipse cx="${x - 12 * s}" cy="${y - 52 * s}" rx="${12 * s}" ry="${20 * s}" fill="#fff" opacity=".25"/>
      <rect x="${x - 4 * s}" y="${y - 120 * s}" width="${8 * s}" height="${40 * s}" fill="#8a7a62"/>
      <path d="M${x - 50 * s} ${y - 210 * s} H${x + 50 * s} L${x + 78 * s} ${y - 110 * s} H${x - 78 * s}Z" fill="url(#${u}shade)"/>
      <rect x="${x - 28}" y="${y - 2}" width="56" height="4" fill="#000" opacity=".1"/>`;
  }
  function floorLamp(u, x, s = 1) {
    const top = FLOOR - 520 * s;
    return `<circle cx="${x}" cy="${top + 40}" r="${300 * s}" fill="url(#${u}glow)"/>
      <path d="M${x} ${FLOOR} L${x} ${top + 90}" stroke="#2b2b2b" stroke-width="6"/>
      <path d="M${x - 40} ${FLOOR} L${x} ${FLOOR - 80} L${x + 40} ${FLOOR}" stroke="#2b2b2b" stroke-width="5" fill="none"/>
      <path d="M${x - 62 * s} ${top} H${x + 62 * s} L${x + 86 * s} ${top + 100 * s} H${x - 86 * s}Z" fill="url(#${u}shade)"/>`;
  }

  /* ---------- furniture ---------- */
  function sofa(u, cx, fabric, wall, accents) {
    const w = 940, l = cx - w / 2, r = cx + w / 2;
    const f = fabric, fd = shade(fabric, -.14), fl = shade(fabric, .08);
    let backs = "", seats = "";
    for (let i = 0; i < 3; i++) {
      const x = l + 95 + i * 252;
      backs += `<rect x="${x}" y="612" width="248" height="160" rx="40" fill="${fl}"/><rect x="${x}" y="612" width="248" height="160" rx="40" fill="url(#${u}boucle)"/><rect x="${x}" y="612" width="248" height="160" rx="40" fill="url(#${u}cushion)"/>`;
      seats += `<rect x="${x - 4}" y="752" width="256" height="66" rx="22" fill="${fl}"/><rect x="${x - 4}" y="752" width="256" height="66" rx="22" fill="url(#${u}cushion)"/>`;
    }
    const blanket = throwBlanket(u,
      `M${r - 300} 742 C${r - 250} 728 ${r - 150} 726 ${r - 60} 690 C${r - 30} 700 ${r - 20} 760 ${r - 30} 830 C${r - 60} 836 ${r - 90} 840 ${r - 120} 838 C${r - 150} 836 ${r - 170} 800 ${r - 210} 812 C${r - 250} 820 ${r - 280} 790 ${r - 300} 742Z`,
      accents.throw, r - 118, r - 34, 836);
    return shadow(u, cx, FLOOR, w + 60, 40, .45) +
      `<rect x="${l + 40}" y="596" width="${w - 80}" height="200" rx="46" fill="${fd}"/>` + backs +
      `<rect x="${l + 20}" y="790" width="${w - 40}" height="62" rx="16" fill="${fd}"/>` + seats +
      `<rect x="${l}" y="690" width="118" height="164" rx="52" fill="${f}"/><rect x="${l}" y="690" width="118" height="164" rx="52" fill="url(#${u}cushion)"/>` +
      `<rect x="${r - 118}" y="690" width="118" height="164" rx="52" fill="${f}"/><rect x="${r - 118}" y="690" width="118" height="164" rx="52" fill="url(#${u}cushion)"/>` +
      `<path d="M${l + 40} 852 l6 16 h16 l4 -16Z M${r - 66} 852 l4 16 h16 l6 -16Z" fill="#4a3322"/>` +
      pillow(u, l + 200, 712, 128, -8, accents.p1) +
      pillow(u, l + 320, 722, 112, 6, "#efe6d6", u + "stripe") +
      pillow(u, r - 330, 716, 120, -4, accents.p2) +
      blanket;
  }
  function sideTable(u, x) {
    return shadow(u, x, FLOOR, 150, 20, .4) +
      `<ellipse cx="${x}" cy="732" rx="74" ry="14" fill="#7a5136"/><rect x="${x - 74}" y="732" width="148" height="12" fill="#6b4429"/>
      <path d="M${x - 8} 744 L${x - 16} ${FLOOR} M${x + 8} 744 L${x + 16} ${FLOOR}" stroke="#5a3a24" stroke-width="9"/>
      <path d="M${x - 50} ${FLOOR - 2} H${x + 50}" stroke="#5a3a24" stroke-width="7"/>`;
  }
  function sideboard(u, cx, wall) {
    const w = 780, l = cx - w / 2, top = 712, h = 120;
    let slats = "";
    for (let x = l + 20; x < l + w - 20; x += 14) slats += `<path d="M${x} ${top + 26} V${top + h - 16}" stroke="#000" stroke-opacity=".14" stroke-width="3"/>`;
    return shadow(u, cx, FLOOR, w + 40, 30, .42) +
      `<rect x="${l}" y="${top}" width="${w}" height="${h}" rx="6" fill="url(#${u}wood)"/>
      <rect x="${l - 8}" y="${top - 12}" width="${w + 16}" height="18" rx="4" fill="#7a4d31"/>${slats}
      <path d="M${l + w / 3} ${top + 20} V${top + h - 10} M${l + 2 * w / 3} ${top + 20} V${top + h - 10}" stroke="#3c2516" stroke-width="3"/>
      <path d="M${l + 30} ${top + h} L${l + 46} ${FLOOR} M${l + w - 30} ${top + h} L${l + w - 46} ${FLOOR}" stroke="#4a2f1d" stroke-width="12" stroke-linecap="round"/>
      <g transform="translate(${l + 90} ${top - 12})">
        <rect x="0" y="-22" width="150" height="22" rx="2" fill="#2f3a46"/><rect x="10" y="-42" width="130" height="20" rx="2" fill="#d9cdb6"/>
        <rect x="4" y="-60" width="140" height="18" rx="2" fill="#a2553a"/>
        <ellipse cx="75" cy="-72" rx="34" ry="12" fill="#e6ded1"/><ellipse cx="75" cy="-76" rx="24" ry="7" fill="#cfc4b2"/>
      </g>
      ${pampas(cx + 210, top - 90)}
      <path d="M${cx + 184} ${top - 12} C${cx + 172} ${top - 50} ${cx + 176} ${top - 76} ${cx + 198} ${top - 92} H${cx + 222} C${cx + 244} ${top - 76} ${cx + 248} ${top - 50} ${cx + 236} ${top - 12}Z" fill="#c9a98a"/>
      <path d="M${cx + 192} ${top - 26} C${cx + 188} ${top - 52} ${cx + 192} ${top - 72} ${cx + 202} ${top - 84}" stroke="#fff" stroke-opacity=".25" stroke-width="7" fill="none"/>
      ${pot(l + w - 70, top - 12, 70, 62, "#f1ece3")}${pothos(l + w - 92, top - 70, 170, -1)}${pothos(l + w - 48, top - 70, 120, 1)}
      ${leaf(l + w - 80, top - 70, 40, 34, -30, "#6f9a55", false)}${leaf(l + w - 60, top - 72, 44, 34, 20, "#5b8a4a", false)}`;
  }
  function armchair(u, cx, fabric) {
    const f = fabric, fd = shade(fabric, -.14), fl = shade(fabric, .08);
    const l = cx - 190, r = cx + 190;
    return shadow(u, cx, FLOOR, 420, 36, .45) +
      `<rect x="${l + 30}" y="590" width="320" height="230" rx="70" fill="${fd}"/>
      <rect x="${l + 52}" y="604" width="276" height="180" rx="60" fill="${fl}"/><rect x="${l + 52}" y="604" width="276" height="180" rx="60" fill="url(#${u}boucle)"/><rect x="${l + 52}" y="604" width="276" height="180" rx="60" fill="url(#${u}cushion)"/>
      <rect x="${l + 40}" y="770" width="300" height="68" rx="24" fill="${fl}"/><rect x="${l + 40}" y="770" width="300" height="68" rx="24" fill="url(#${u}cushion)"/>
      <rect x="${l}" y="700" width="86" height="148" rx="40" fill="${f}"/><rect x="${l}" y="700" width="86" height="148" rx="40" fill="url(#${u}cushion)"/>
      <rect x="${r - 86}" y="700" width="86" height="148" rx="40" fill="${f}"/><rect x="${r - 86}" y="700" width="86" height="148" rx="40" fill="url(#${u}cushion)"/>
      <path d="M${l + 30} 846 l-6 22 h14 l8 -22Z M${r - 46} 846 l8 22 h14 l-6 -22Z" fill="#4a3322"/>` +
      throwBlanket(u, `M${l + 70} 612 C${l + 150} 590 ${l + 250} 596 ${l + 320} 620 C${l + 330} 660 ${l + 316} 700 ${l + 300} 740 C${l + 260} 720 ${l + 200} 700 ${l + 150} 690 C${l + 110} 684 ${l + 80} 660 ${l + 70} 612Z`, "#e8dcc6", l + 200, l + 296, 712) +
      pillow(u, cx + 10, 742, 120, -6, "#a2553a");
  }
  function blanketBasket(u, x) {
    return shadow(u, x, FLOOR, 180, 20, .35) +
      `<rect x="${x - 56}" y="${FLOOR - 190}" width="56" height="120" rx="26" fill="#cfbfa3" transform="rotate(-8 ${x - 28} ${FLOOR - 130})"/>
      <rect x="${x - 56}" y="${FLOOR - 190}" width="56" height="120" rx="26" fill="url(#${u}knit)" transform="rotate(-8 ${x - 28} ${FLOOR - 130})"/>
      <rect x="${x - 4}" y="${FLOOR - 176}" width="54" height="110" rx="26" fill="#7d8a76" transform="rotate(10 ${x + 23} ${FLOOR - 120})"/>
      <rect x="${x - 4}" y="${FLOOR - 176}" width="54" height="110" rx="26" fill="url(#${u}knit)" transform="rotate(10 ${x + 23} ${FLOOR - 120})"/>` +
      basket(u, x, FLOOR, 150, 120, "#a9824f");
  }

  /* ---------- scenes ---------- */
  let n = 0;
  window.roomSVG = function (kind, wall, fabric) {
    const u = "r" + (n++) + "_";
    let body = "";
    if (kind === "sofa") {
      body = tableLamp(u, 1395, 732) + rug(u, 800, 900, shade(wall, -.35)) + sofa(u, 790, fabric || "#d8cbb6", wall, { throw: "#c9b79c", p1: "#a2553a", p2: "#c79b46" }) +
        sideTable(u, 1395) + tableLamp(u, 1395, 732).replace(/<circle[^>]*\/>/, "") + monstera(u, 130, wall, .9);
    } else if (kind === "sideboard") {
      body = rug(u, 800, 760, "#b9a48a") + sideboard(u, 800, wall) + fiddle(u, 1505, wall, .85);
    } else if (kind === "armchair") {
      body = floorLamp(u, 1490) + rug(u, 1220, 560, "#8a6f5a") + armchair(u, 1240, fabric || "#8e9a78") + blanketBasket(u, 960) + snake(u, 190, 1, "#e8e1d5");
    }
    return `<svg class="scene" viewBox="0 0 1600 1000" preserveAspectRatio="none" aria-hidden="true">${defs(u, wall)}${floor(u, wall)}${body}</svg>`;
  };
})();
