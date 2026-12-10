import { font } from '../fonts/index.js';
import { compact, esc, fitSize, grouped, rng, truncate, updatedLabel, wrap } from '../util.js';
import { HALF, PIXEL_ICONS, W, bitmap, card, contributionLine, gridDays, statRows } from './shared.js';
import { pixel } from './pixel.js';
import { findIcon, iconPath, socialIcon, stackTitle } from '../icons.js';
const H = 300, PX = 4, HORIZON = 212, RAIL_Y = 252, PLATFORM_Y = 245;
const FONTS = ['pixelify400', 'silkscreen400'];
const C = {
    skyTop: '#2A87E6', skyMid: '#4BA5F0', skyLow: '#7CC4F7', skyHaze: '#B5DEFA',
    white: '#FFFFFF', navy: '#12306F', waterTop: '#4DA9F0', waterLow: '#8FCBF7',
    waterBand: '#5BB6F4', ripple: '#DDF1FD', trainBody: '#3B2B9C', trainDark: '#251A74',
    trainLight: '#6B57D8', trainStripe: '#8F7EF2', glass: '#8FD0F6', glassLit: '#E6F7FF',
    undercarriage: '#150F40', metal: '#C9CEE3', ink: '#0B2457', text: '#0B2457', muted: '#143774',
};
const S = {
    roof: '#F1F7FF', roofEdge: '#A9C0EA', roofShade: '#6F86C9', post: '#2A3F86',
    glass: '#BFE2FA', glassDark: '#9CCDF2', glint: '#E9F7FF', bench: '#C98F5B',
    benchDark: '#8D5A34', deck: '#E3ECF8', deckFace: '#9FB3DA', deckShade: '#6F86BF',
    line: '#F7D56A', sign: '#F7D56A', lamp: '#FFE9A8',
};
const CLOUD_TONES = ['#99BCE9', '#A9C9F3', '#C9DDF8', '#EBF1FC', '#FFFFFF'];
export const STATION = { platformX: 430, platformW: 260, shelterX: 604, trainStopX: -125 };
const WATER_BAND_YS = [226, 233, 241, 258, 263, 269, 276, 284];
const STAT_ICON_COLORS = { y: '#D99A35', w: '#3B2B9C', c: '#2A87E6', r: '#D77A9F', p: '#8B6BC1', g: '#559B85', b: '#4B91C9' };
const ACTIVITY_FILLS = ['#E3F3FE', '#9FD2F5', '#5BB6F4', '#B7A1D9', '#3B2B9C'];
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const mirrorAt = (axis) => `translate(0 ${axis * 2}) scale(1 -1)`;
const shadowedText = (x, y, cls, content, extra = '') => `<text x="${x + 1}" y="${y + 1}" class="${cls} __shd" ${extra}>${content}</text><text x="${x}" y="${y}" class="${cls}" ${extra}>${content}</text>`;
function panelFrame(w, h, title, plaqueH, titleSize, inner, footer = '') {
    const titleY = 18 + Math.round(plaqueH * 0.65);
    const pipY = 18 + Math.round((plaqueH - 6) / 2);
    return `
    <g shape-rendering="crispEdges">
      <rect width="${w}" height="${h}" fill="#7CC4F7"/>
      <rect x="8" y="8" width="${w - 16}" height="${h - 16}" fill="#B5DEFA" stroke="#2A87E6" stroke-width="4"/>
      <rect x="12" y="12" width="${w - 24}" height="3" fill="#FFFFFF" opacity=".4"/>
      <rect x="22" y="20" width="${w - 44}" height="${plaqueH}" fill="#2A87E6"/>
      <rect x="20" y="18" width="${w - 44}" height="${plaqueH}" fill="#E3F3FE" stroke="#2A87E6" stroke-width="2"/>
      <rect x="28" y="${pipY}" width="6" height="6" fill="#3B2B9C"/>
      <rect x="${w - 36}" y="${pipY}" width="6" height="6" fill="#B7A1D9"/>
      <text x="${w / 2}" y="${titleY}" text-anchor="middle" fill="#3B2B9C" style="${font('silkscreen400', titleSize)}">${esc(title)}</text>
      ${inner}${footer}
    </g>
  `;
}
function styles() {
    return `
    .__name { ${font('pixelify400', 36)}; fill: ${C.ink}; }
    .__tagline { ${font('pixelify400', 18)}; fill: ${C.text}; }
    .__about { ${font('pixelify400', 16)}; fill: ${C.muted}; }
    .__shd { fill: ${C.white}; opacity: .55; }
    .__label { ${font('silkscreen400', 10)}; fill: ${C.ink}; letter-spacing: 1px; }
    .__blink { animation: __blink 1.1s steps(1) infinite; }
    .__ripple { animation: __ripple 5s ease-in-out infinite alternate; }
    .__run { animation: __run 22s linear infinite; }
    @keyframes __blink { 50% { opacity: 0; } }
    @keyframes __ripple { from { opacity: .25; transform: translateX(-3px); } to { opacity: .9; transform: translateX(3px); } }
    @keyframes __run {
      0% { transform: translateX(-740px); animation-timing-function: ease-out; }
      36% { transform: translateX(${STATION.trainStopX}px); }
      48% { transform: translateX(${STATION.trainStopX}px); animation-timing-function: ease-in; }
      86%, 100% { transform: translateX(290px); }
    }
  `;
}
function pixelDisc(cx, cy, r, px) {
    let d = '';
    const span = Math.ceil(r);
    for (let dy = -span; dy < span; dy++) {
        const sq = r * r - (dy + 0.5) * (dy + 0.5);
        if (sq <= 0)
            continue;
        const half = Math.round(Math.sqrt(sq));
        if (half > 0)
            d += `M${(cx - half) * px} ${(cy + dy) * px}h${half * 2 * px}v${px}h${-half * 2 * px}z`;
    }
    return d;
}
const BAND = Array.from({ length: 30 }, (_, i) => [i * 7.6 + 2, 47 + ((i * 7) % 5) - 2, 3 + ((i * 5) % 3)]);
const SHELF_L = [[8, 40, 7], [20, 36, 8], [14, 46, 7], [28, 45, 8], [44, 46, 8]];
const TOWER_1 = [[58, 13, 6], [66, 17, 7], [52, 22, 8], [82, 24, 7], [44, 30, 8], [58, 34, 9], [74, 35, 9], [90, 32, 7], [40, 40, 9], [90, 40, 9]];
const TOWER_2 = [[135, 16, 6], [128, 22, 7], [140, 27, 7], [128, 32, 8], [112, 36, 8], [130, 34, 10], [146, 34, 7]];
const SHELF_R = [[160, 30, 7], [166, 40, 8], [180, 42, 8], [196, 38, 7], [208, 28, 6], [214, 34, 7], [202, 44, 8], [150, 44, 8]];
const CLOUD_PUFFS = [...BAND, ...SHELF_L, ...TOWER_1, ...TOWER_2, ...SHELF_R];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const TONE_THRESHOLDS = [0.22, 0.42, 0.62, 0.82];
function cloudMass(puffs, tones = CLOUD_TONES, grow = 1.3) {
    const cols = Math.ceil(W / PX), rows = HORIZON / PX, size = cols * rows;
    const mask = new Uint8Array(size), dome = new Float32Array(size), bestZ = new Float32Array(size).fill(-1);
    for (const [cx, cy, baseR] of puffs) {
        const r = baseR * grow;
        const yMin = Math.max(0, Math.floor(cy - r)), yMax = Math.min(rows - 1, Math.ceil(cy + r));
        const xMin = Math.max(0, Math.floor(cx - r)), xMax = Math.min(cols - 1, Math.ceil(cx + r));
        for (let y = yMin; y <= yMax; y++) {
            for (let x = xMin; x <= xMax; x++) {
                const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d2 = dx * dx + dy * dy;
                if (d2 >= r * r)
                    continue;
                const i = y * cols + x;
                mask[i] = 1;
                const z = Math.sqrt(r * r - d2);
                if (z > bestZ[i]) {
                    bestZ[i] = z;
                    dome[i] = (-0.5 * dx - 0.6 * dy + 0.6 * z) / r;
                }
            }
        }
    }
    const up = new Uint16Array(size), left = new Uint16Array(size);
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            if (!mask[i])
                continue;
            up[i] = y > 0 && mask[i - cols] ? up[i - cols] + 1 : 0;
            left[i] = x > 0 && mask[i - 1] ? left[i - 1] + 1 : 0;
        }
    }
    const toneAt = (x, y) => {
        const i = y * cols + x;
        const dither = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.06;
        const v = 1.0 - 0.62 * Math.pow(clamp(up[i] / 30), 0.85) - 0.18 * clamp(left[i] / 26) + 0.15 * dome[i] + dither;
        return TONE_THRESHOLDS.filter(t => v > t).length;
    };
    const paths = tones.map(() => '');
    for (let y = 0; y < rows; y++) {
        let x = 0;
        while (x < cols) {
            if (!mask[y * cols + x]) {
                x++;
                continue;
            }
            const tone = toneAt(x, y);
            let end = x + 1;
            while (end < cols && mask[y * cols + end] && toneAt(end, y) === tone)
                end++;
            const w = (end - x) * PX;
            paths[tone] += `M${x * PX} ${y * PX}h${w}v${PX}h${-w}z`;
            x = end;
        }
    }
    return paths.map((d, i) => (d ? `<path d="${d}" fill="${tones[i]}"/>` : '')).join('');
}
function station(name) {
    const { platformX: px, platformW: pw, shelterX: sx } = STATION, g = PLATFORM_Y;
    const label = esc(truncate(name.toUpperCase(), 14));
    const signW = Math.max(48, Math.min(92, label.length * 6 + 12));
    const signX = sx + 30 - Math.round(signW / 2), signY = g - 42;
    const parts = [
        rect(px, g - 2, pw, 3, S.deck), rect(px, g + 1, pw, 1, S.line), rect(px, g + 2, pw, 5, S.deckFace), rect(px, g + 6, pw, 1, S.deckShade),
        rect(sx + 3, g - 20, 54, 20, S.glass), rect(sx + 3, g - 20, 54, 3, S.glassDark),
        rect(sx + 21, g - 22, 2, 22, S.post), rect(sx + 39, g - 22, 2, 22, S.post),
        rect(sx + 7, g - 16, 2, 7, S.glint), rect(sx + 11, g - 18, 2, 3, S.glint), rect(sx + 44, g - 16, 2, 7, S.glint),
        rect(sx + 10, g - 14, 38, 2, S.bench), rect(sx + 10, g - 8, 38, 3, S.bench), rect(sx + 10, g - 5, 38, 1, S.benchDark),
        rect(sx + 12, g - 4, 2, 4, S.benchDark), rect(sx + 44, g - 4, 2, 4, S.benchDark),
        rect(sx, g - 24, 3, 24, S.post), rect(sx + 57, g - 24, 3, 24, S.post),
        rect(sx - 5, g - 28, 70, 4, S.roof), rect(sx - 5, g - 24, 70, 1, S.roofEdge), rect(sx - 3, g - 23, 66, 2, S.roofShade),
        rect(sx + 14, g - 31, 2, 3, S.post), rect(sx + 44, g - 31, 2, 3, S.post),
        rect(signX, signY, signW, 12, S.post), rect(signX + 1, signY + 1, signW - 2, 10, S.sign),
        rect(sx + 72, g - 16, 2, 16, S.post), rect(sx + 66, g - 23, 14, 10, S.sign), rect(sx + 68, g - 20, 10, 4, S.post),
        rect(sx + 69, g - 19, 2, 2, S.glint), rect(sx + 72, g - 19, 2, 2, S.glint), rect(sx + 75, g - 19, 2, 2, S.glint),
        rect(sx + 69, g - 16, 2, 1, S.post), rect(sx + 75, g - 16, 2, 1, S.post),
        rect(px + 10, g - 16, 2, 16, S.post), rect(px + 6, g - 19, 10, 3, S.post), rect(px + 7, g - 16, 8, 2, S.lamp),
    ];
    return `
    <g shape-rendering="crispEdges">${parts.join('')}</g>
    <text x="${signX + signW / 2}" y="${signY + 9}" text-anchor="middle" style="font-size:7px" class="__label">${label}</text>
  `;
}
function train(x, y) {
    const windows = Array.from({ length: 8 }, (_, i) => rect(x + 38 + i * 14, y + 5, 8, 10, C.glass) + rect(x + 39 + i * 14, y + 6, 6, 5, C.glassLit));
    const parts = [
        rect(x + 58, y - 9, 16, 2, C.metal), rect(x + 59, y - 7, 2, 5, C.metal), rect(x + 71, y - 7, 2, 5, C.metal), rect(x + 64, y - 5, 4, 3, C.trainDark),
        rect(x + 4, y - 3, 142, 4, C.trainLight), rect(x + 4, y + 1, 142, 2, C.trainDark),
        rect(x, y + 2, 150, 24, C.trainBody), rect(x, y + 2, 150, 3, C.trainLight), rect(x, y + 19, 150, 3, C.trainStripe), rect(x, y + 22, 150, 4, C.trainDark),
        rect(x, y + 2, 26, 24, C.trainDark), rect(x + 3, y + 6, 9, 13, C.glass), rect(x + 4, y + 7, 7, 6, C.glassLit), rect(x + 14, y + 6, 8, 13, C.glass),
        ...windows,
        rect(x + 150, y + 12, 4, 4, C.glassLit), rect(x + 2, y + 26, 146, 3, C.undercarriage), rect(x + 12, y + 29, 24, 3, C.undercarriage), rect(x + 112, y + 29, 24, 3, C.undercarriage),
    ];
    return `<g shape-rendering="crispEdges">${parts.join('')}</g>`;
}
const waterBands = () => WATER_BAND_YS.map(y => `<rect x="0" y="${y}" width="${W}" height="2" fill="${C.waterBand}" opacity=".35"/>`).join('');
function ripples(r) {
    let out = '';
    for (let i = 0; i < 16; i++) {
        const w = r.pick([18, 26, 34, 44]), x = r.int(0, W - w), y = r.int(220, 292), delay = r.range(0, 4).toFixed(2);
        out += `<g class="__ripple" style="animation-delay:${delay}s"><rect x="${x}" y="${y}" width="${w}" height="2" fill="${C.ripple}" opacity=".8"/><rect x="${x + 4}" y="${y + 2}" width="${w - 8}" height="2" fill="${C.ripple}" opacity=".5"/></g>`;
    }
    return out;
}
function breadcrumb(c) {
    return `<g class="__blink" shape-rendering="crispEdges"><path d="${pixelDisc(6, 11, 2, 2)}" fill="${C.ink}"/></g><text x="25" y="25" style="font-size:13px" class="__label">NOW BOARDING: </text>`;
}
function profileText(c) {
    const nameSize = fitSize(c.name, 38, 465, 0.62, 20);
    let out = shadowedText(34, 84, '__name', esc(c.name.toUpperCase()), `style="font-size:${nameSize}px"`);
    let y = 114;
    for (const line of wrap(c.tagline ?? '', 50, 2)) {
        out += shadowedText(36, y, '__tagline', esc(line));
        y += 22;
    }
    (c.about ?? []).slice(0, 2).forEach((line, i) => {
        const ly = y + i * 20;
        out += rect(36, ly - 9, 4, 4, C.ink) + shadowedText(48, ly, '__about', esc(truncate(line, 56)));
    });
    return out;
}
export const SeaRailway = {
    ...pixel,
    id: 'sea-railway',
    name: 'Sea Railway',
    blurb: 'A lone purple train gliding across a mirror of clouds.',
    accent: C.skyLow,
    header(c) {
        const random = rng(c.p.login + 'sea-railway');
        const body = `
      <rect width="${W}" height="${HORIZON}" fill="url(#__sky)"/>
      <g clip-path="url(#__skyClip)" shape-rendering="crispEdges"><use href="#__clouds"/></g>
      <rect y="${HORIZON - 1}" width="${W}" height="1" fill="${C.navy}" opacity=".22"/>
      <rect y="${HORIZON}" width="${W}" height="1" fill="${C.white}" opacity=".28"/>
      <rect y="${HORIZON}" width="${W}" height="${H - HORIZON}" fill="url(#__water)"/>
      <g clip-path="url(#__waterClip)" shape-rendering="crispEdges"><g opacity=".32"><use href="#__clouds" transform="${mirrorAt(HORIZON)}"/></g></g>
      <rect y="${RAIL_Y}" width="${W}" height="1" fill="${C.navy}" opacity=".45"/>
      <rect y="${RAIL_Y + 4}" width="${W}" height="1" fill="${C.navy}" opacity=".2"/>
      <use href="#__station"/>
      <g class="__run"><g class="__shimmer"><g opacity=".5"><use href="#__train" transform="${mirrorAt(RAIL_Y)}"/></g></g></g>
      <g opacity=".4"><use href="#__station" transform="${mirrorAt(RAIL_Y)}"/></g>
      <g class="__run"><use href="#__train"/></g>
      ${waterBands()}
      <g shape-rendering="crispEdges">${ripples(random)}</g>
      <g transform="translate(25 20)">${breadcrumb(c)}</g>
      ${profileText(c)}
    `;
        return card(W, H, `${c.name} · Sea Railway`, {
            fonts: FONTS,
            css: styles(),
            defs: `
        <linearGradient id="__sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${C.skyTop}"/><stop offset="45%" stop-color="${C.skyMid}"/><stop offset="80%" stop-color="${C.skyLow}"/><stop offset="100%" stop-color="${C.skyHaze}"/></linearGradient>
        <linearGradient id="__water" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${C.waterTop}"/><stop offset="100%" stop-color="${C.waterLow}"/></linearGradient>
        <clipPath id="__skyClip"><rect width="${W}" height="${HORIZON}"/></clipPath>
        <clipPath id="__waterClip"><rect y="${HORIZON}" width="${W}" height="${H - HORIZON}"/></clipPath>
        <g id="__clouds">${cloudMass(CLOUD_PUFFS)}</g>
        <g id="__train">${train(565, 222)}</g>
        <g id="__station">${station(c.name)}</g>
      `,
            radius: 0,
            body,
        });
    },
    stack(c) {
        const items = c.c.stack ?? [];
        const per = 8, slotW = 92, rows = Math.max(1, Math.ceil(items.length / per));
        const h = items.length ? 78 + rows * 82 : 112;
        const inner = items.length
            ? items.map((s, i) => {
                const row = Math.floor(i / per), col = i % per;
                const rowStartX = Math.round((W - Math.min(per, items.length - row * per) * slotW) / 2);
                const x = rowStartX + col * slotW, y = 66 + row * 82, icon = findIcon(s);
                const cx = x + Math.round(slotW / 2);
                const glyph = icon
                    ? iconPath(icon, cx - 12, y + 12, 24, 'fill="#3B2B9C"')
                    : `<text x="${cx}" y="${y + 31}" text-anchor="middle" fill="#3B2B9C" style="${font('silkscreen400', 18)}">${esc(s.slice(0, 1).toUpperCase())}</text>`;
                return `<g><rect x="${cx - 22}" y="${y + 2}" width="48" height="48" fill="#4BA5F0" opacity=".45"/><rect x="${cx - 24}" y="${y}" width="48" height="48" fill="#E3F3FE" stroke="#2A87E6" stroke-width="2"/><rect x="${cx - 22}" y="${y + 2}" width="44" height="3" fill="#FFFFFF" opacity=".65"/>${glyph}<text x="${cx}" y="${y + 65}" text-anchor="middle" fill="#0B2457" style="${font('pixelify400', 13)}">${esc(truncate(stackTitle(s), 9))}</text></g>`;
            }).join('')
            : `<text x="${W / 2}" y="84" text-anchor="middle" fill="#0B2457" style="${font('pixelify400', 16)}">No stack items listed</text>`;
        return card(W, h, 'Tech stack', { body: panelFrame(W, h, 'TECH INVENTORY', 32, 16, inner), fonts: ['silkscreen400', 'pixelify400'] });
    },
    stats(c) {
        const rows = statRows(c);
        const inner = rows.map((s, i) => {
            const y = 82 + i * 24;
            const divider = i < rows.length - 1 ? `<line x1="26" y1="${y + 9}" x2="${HALF - 26}" y2="${y + 9}" stroke="#7CC4F7" stroke-width="1" stroke-dasharray="3 4"/>` : '';
            return `${bitmap(PIXEL_ICONS[s.key], STAT_ICON_COLORS, 28, y - 13, 2)}<text x="52" y="${y}" style="${font('pixelify400', 16)}" fill="#0B2457">${esc(s.label)}</text><text x="${HALF - 26}" y="${y}" text-anchor="end" style="${font('silkscreen400', 13)}" fill="#3B2B9C">${grouped(s.value)}</text>${divider}`;
        }).join('');
        const pips = `<rect x="${HALF - 32}" y="210" width="5" height="5" fill="#E3F3FE"/><rect x="${HALF - 24}" y="210" width="5" height="5" fill="#B7A1D9"/><rect x="${HALF - 16}" y="210" width="5" height="5" fill="#3B2B9C"/>`;
        return card(HALF, 232, 'GitHub stats', { body: panelFrame(HALF, 232, 'GITHUB STATS', 34, 15, inner, pips), fonts: ['silkscreen400', 'pixelify400'] });
    },
    languages(c) {
        const langs = c.p.languages.slice(0, 6), max = Math.max(...langs.map(l => l.pct), 1);
        const inner = langs.length
            ? langs.map((l, i) => {
                const y = 80 + i * 24, filled = Math.max(1, Math.round((l.pct / max) * 13));
                const segs = Array.from({ length: 13 }, (_, k) => {
                    const x = 142 + k * 12, active = k < filled;
                    return `<rect x="${x}" y="${y - 11}" width="10" height="12" fill="${active ? l.color : '#E3F3FE'}"/>` + (active ? `<rect x="${x}" y="${y - 11}" width="10" height="3" fill="#FFFFFF" opacity=".45"/>` : '');
                }).join('');
                return `<text x="24" y="${y}" style="${font('pixelify400', 15)}" fill="#0B2457">${esc(truncate(l.name, 12))}</text><g shape-rendering="crispEdges">${segs}</g><text x="${HALF - 24}" y="${y}" text-anchor="end" style="${font('silkscreen400', 11)}" fill="#3B2B9C">${Math.round(l.pct)}%</text>`;
            }).join('')
            : `<text x="24" y="84" style="${font('pixelify400', 16)}" fill="#0B2457">No public code yet</text>`;
        return card(HALF, 232, 'Top languages', { body: panelFrame(HALF, 232, 'TOP LANGUAGES', 34, 15, inner), fonts: ['silkscreen400', 'pixelify400'] });
    },
    activity(c) {
        const days = gridDays(c), r = rng(c.p.login + 'act');
        const cells = days.length
            ? days.map((d, i) => {
                const cls = d.level === 4 && r.chance(0.15) ? ' class="__fl"' : '', x = 28 + Math.floor(i / 7) * 15, y = 66 + (i % 7) * 15;
                const highlight = d.level >= 2 ? `<rect x="${x}" y="${y}" width="12" height="2" fill="#FFFFFF" opacity=".35"/>` : '';
                return `<rect${cls} x="${x}" y="${y}" width="12" height="12" fill="${ACTIVITY_FILLS[d.level]}"/>${highlight}`;
            }).join('')
            : `<text x="28" y="118" style="${font('pixelify400', 15)}" fill="#143774">No contribution calendar available</text>`;
        const legend = ACTIVITY_FILLS.map((fill, idx) => `<rect x="${W - 124 + idx * 16}" y="191" width="11" height="11" fill="${fill}" stroke="#2A87E6" stroke-width="1"/>`).join('');
        const inner = `${cells}<text x="28" y="202" style="${font('pixelify400', 16)}" fill="#0B2457">${esc(contributionLine(c))}</text><text x="${W - 132}" y="201" text-anchor="end" style="${font('silkscreen400', 9)}" fill="#143774">LESS</text>${legend}<text x="${W - 34}" y="201" style="${font('silkscreen400', 9)}" fill="#143774">MORE</text>`;
        return card(W, 224, 'Contribution activity', {
            body: panelFrame(W, 224, 'CONTRIBUTION SKY', 32, 15, inner),
            fonts: ['silkscreen400', 'pixelify400'],
            css: `@keyframes __fl { 0%, 100% { opacity: 1; } 50% { opacity: .55; } } .__fl { animation: __fl 2s steps(2) infinite; }`,
        });
    },
    repo(c, r) {
        const stars = compact(r.stars), forks = compact(r.forks);
        const descLines = wrap(r.description || 'No description yet.', 44, 2).map((l, i) => `<text x="24" y="${69 + i * 19}" style="${font('pixelify400', 15)}" fill="#0B2457">${esc(l)}</text>`).join('');
        const langBadge = r.language ? `<rect x="206" y="111" width="10" height="10" fill="${r.language.color || '#3B2B9C'}" stroke="#2A87E6" stroke-width="1"/><text x="222" y="121" style="${font('pixelify400', 15)}" fill="#0B2457">${esc(r.language.name)}</text>` : '';
        const inner = `<rect x="16" y="16" width="${HALF - 32}" height="32" fill="#E3F3FE" stroke="#2A87E6" stroke-width="2"/><rect x="22" y="29" width="6" height="6" fill="#3B2B9C"/><text x="34" y="37" style="${font('silkscreen400', fitSize(r.name.toUpperCase(), 13, 310, 0.86, 10))}" fill="#3B2B9C">${esc(truncate(r.name, 26))}</text>${descLines}<line x1="20" y1="103" x2="${HALF - 20}" y2="103" stroke="#7CC4F7" stroke-width="1"/><text x="24" y="121" style="${font('silkscreen400', 11)}" fill="#3B2B9C">★ ${stars}</text><text x="108" y="121" style="${font('silkscreen400', 11)}" fill="#143774">⑂ ${forks}</text>${langBadge}`;
        return card(HALF, 144, r.name, { body: `<g shape-rendering="crispEdges"><rect width="${HALF}" height="144" fill="#7CC4F7"/><rect x="8" y="8" width="${HALF - 16}" height="128" fill="#B5DEFA" stroke="#2A87E6" stroke-width="4"/><rect x="12" y="12" width="${HALF - 24}" height="3" fill="#FFFFFF" opacity=".4"/>${inner}</g>`, fonts: ['silkscreen400', 'pixelify400'] });
    },
    social(c, s) {
        const icon = socialIcon(s.kind), text = truncate(s.label.toUpperCase(), 24), w = Math.round(52 + text.length * 11 * 0.86 + 18);
        const body = `<g shape-rendering="crispEdges"><rect width="${w}" height="38" fill="#7CC4F7"/><rect x="2" y="2" width="${w - 4}" height="34" fill="#2A87E6"/><rect x="4" y="4" width="${w - 8}" height="30" fill="#E3F3FE"/><rect x="4" y="4" width="${w - 8}" height="3" fill="#FFFFFF" opacity=".8"/><rect x="4" y="31" width="${w - 8}" height="3" fill="#B5DEFA"/><rect x="8" y="8" width="22" height="22" fill="#B5DEFA" stroke="#2A87E6" stroke-width="1"/><rect x="9" y="9" width="20" height="2" fill="#FFFFFF" opacity=".6"/><rect x="${w - 11}" y="9" width="3" height="3" fill="#B7A1D9"/></g>${iconPath(icon, 12, 12, 14, 'fill="#3B2B9C"')}<text x="38" y="23.5" class="__t">${esc(text)}</text>`;
        return card(w, 38, s.kind, { fonts: ['silkscreen400'], css: `.__t { ${font('silkscreen400', 11)}; fill: #0B2457; letter-spacing: 0.5px; }`, body });
    },
    footer(c) {
        const footerH = 56;
        const boat = `
      <g class="__boat">
        <g transform="translate(0 32)">
          <rect x="11" y="0" width="2" height="10" fill="#E3F3FE"/>
          <rect x="9" y="3" width="2" height="7" fill="#FFFFFF"/>
          <rect x="13" y="4" width="2" height="6" fill="#C9DDF8"/>
          <rect x="7" y="6" width="2" height="4" fill="#E3F3FE"/>
          <rect x="15" y="7" width="2" height="3" fill="#C9DDF8"/>
          <rect x="3" y="10" width="18" height="2" fill="#FFFFFF"/>
          <rect x="5" y="12" width="14" height="2" fill="#E3F3FE"/>
          <rect x="7" y="14" width="10" height="1" fill="#B7A1D9"/>
          <rect x="4" y="16" width="16" height="1" fill="#DDF1FD" opacity=".7"/>
        </g>
      </g>
    `;
        const body = `
      <g shape-rendering="crispEdges">
        <rect width="${W}" height="${footerH}" fill="#2A87E6"/>
        <rect x="0" y="0" width="${W}" height="20" fill="#7CC4F7"/>
        <rect x="0" y="20" width="${W}" height="2" fill="#B5DEFA"/>
        <rect x="70" y="13" width="28" height="4" fill="#E3F3FE"/>
        <rect x="78" y="9" width="14" height="4" fill="#E3F3FE"/>
        <rect x="700" y="12" width="36" height="4" fill="#E3F3FE"/>
        <rect x="710" y="8" width="18" height="4" fill="#E3F3FE"/>
        ${boat}
        <text x="${W / 2}" y="30" text-anchor="middle" style="${font('silkscreen400', 11)}" fill="#FFFFFF">SAVED ${updatedLabel(c.p.fetchedAt)} · README ATELIER</text>
      </g>
    `;
        return card(W, footerH, 'Footer', {
            fonts: ['silkscreen400'],
            css: `.__shimmer { animation: __shimmer 3.2s steps(1) infinite; } @keyframes __shimmer { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(2px); } } @keyframes __boat { from { transform: translateX(860px); } to { transform: translateX(-40px); } } .__boat { animation: __boat 18s linear infinite; }`,
            body,
        });
    },
};
