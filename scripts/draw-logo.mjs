/**
 * The house's logo, redrawn as vectors over assets-src/logo.jpg (the only source is a
 * 370-pixel-wide embossed photograph, too small to trace). Coordinates are the photograph's
 * own, at 4x, so the drawing can be laid over it to compare.
 *
 * Every stroke is a centre line with a changing width, which gives two things: the outline
 * (the logo) and the line of the pen (used to write it on in the opening).
 *
 * Run: npm run logo   -> src/brand/logo-paths.ts, public/logo.svg, public/favicon.svg
 */
import { writeFile } from 'node:fs/promises'

const root = new URL('..', import.meta.url)

/** points: [x, y, w], then ['L', x, y, w] or ['C', x1, y1, x2, y2, x, y, w] ... Returns [outline, pen]. */
function pen([start, ...rest]) {
  let [x, y, w] = start
  let line = `M${x} ${y}`
  const pts = [[x, y, w]]
  for (const [cmd, ...n] of rest) {
    const end = n.slice(-3)
    line += cmd + n.slice(0, -1).join(' ')
    for (let i = 1; i <= 25; i++) {
      const t = i / 25
      const u = 1 - t
      const at = (k) =>
        cmd === 'L' ? u * [x, y][k] + t * end[k] : u ** 3 * [x, y][k] + 3 * u * u * t * n[k] + 3 * u * t * t * n[2 + k] + t ** 3 * end[k]
      pts.push([at(0), at(1), w + (end[2] - w) * t * t * (3 - 2 * t)])
    }
    ;[x, y, w] = end
  }
  const side = (s) =>
    pts.map(([px, py, pw], i) => {
      const a = pts[Math.max(0, i - 1)]
      const b = pts[Math.min(pts.length - 1, i + 1)]
      const len = Math.hypot(b[0] - a[0], b[1] - a[1])
      return `${(px - (s * (b[1] - a[1]) * pw) / len / 2).toFixed(1)} ${(py + (s * (b[0] - a[0]) * pw) / len / 2).toFixed(1)}`
    })
  return [`M${[...side(1), ...side(-1).reverse()].join('L')}Z`, line]
}
const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const stem = (x, top, w = 26) => pen([[x, top, w], ['L', x, 1118, w]])

// ---- nika mu: each letter as its strokes, in writing order --------------------------
const GLYPHS = [
    [stem(70, 940), pen([[77, 986, 9], ['C', 94, 955, 121, 941.5, 152, 941.5, 13], ['C', 202, 941.5, 231, 974, 231, 1030, 27], ['L', 231, 1118, 27]])],
    [stem(315, 940), [circle(314, 887, 17), 'M314 868L314 906']],
    [
        stem(404, 857, 27),
        ['M414 1050L538 941L561 941L414 1069Z', 'M556 935L408 1062'],
        ['M461 1012L481 995L570 1118L536 1118Z', 'M466 998L556 1124'],
    ],
    [
        pen([[596, 990, 13], ['C', 608, 957, 636, 941.5, 668, 941.5, 13], ['C', 716, 941.5, 741, 966, 741, 1014, 26], ['L', 741, 1118, 26]]),
        pen([[738, 1020, 12], ['C', 700, 1021, 678, 1019, 652, 1024, 13], ['C', 614, 1031, 598, 1047, 598, 1070, 26], ['C', 598, 1097, 622, 1112, 654, 1112, 13], ['C', 702, 1112, 732, 1086, 738, 1050, 9]]),
    ],
    [
        stem(881, 940),
        pen([[888, 986, 9], ['C', 903, 955, 926, 941.5, 954, 941.5, 13], ['C', 1003, 941.5, 1032, 974, 1032, 1030, 27], ['L', 1032, 1118, 27]]),
        pen([[1035, 996, 8], ['C', 1050, 958, 1077, 941.5, 1105, 941.5, 13], ['C', 1154, 941.5, 1183, 974, 1183, 1030, 27], ['L', 1183, 1118, 27]]),
    ],
    [pen([[1255, 940, 26], ['L', 1255, 1042, 26], ['C', 1255, 1089, 1280, 1112, 1325, 1112, 13], ['C', 1371, 1112, 1396, 1089, 1396, 1042, 26], ['L', 1396, 940, 26]])],
]
const WORD_BOX = '57 857 1352 262'

// ---- The oval: two halves tapering to points, and two dots --------------------------
const half = (s) => {
  const f = (x) => 730 + s * (x - 730)
  return pen([[f(774), 54, 1.5], ['C', f(884), 60, f(966), 142, f(966), 268, 27], ['L', f(966), 552, 27], ['C', f(966), 678, f(884), 760, f(774), 766, 1.5]])
}
const HALVES = [half(-1), half(1)]
const DOTS = [circle(730, 59, 8.5), circle(730, 761, 8.5)]

// ---- The monogram, drawn at 16x -----------------------------------------------------
const STEM = 'M70 92L318 92C296 106 270 122 268 164L268 828C270 868 282 894 302 910L82 910C105 890 121 866 122 828L122 164C120 122 94 106 70 92Z'
const ARCH =
  'M262 268C330 180 420 136 520 138C710 142 858 270 862 470L870 830C872 868 884 894 902 910L668 910C694 890 712 862 712 828L712 690C712 590 680 520 598 474C690 480 772 525 818 592L814 500C808 400 790 330 745 285C690 262 630 300 575 375C515 462 465 612 345 622C305 624 280 608 262 590L262 548C285 592 325 610 372 596C470 556 500 420 530 340C552 280 585 232 628 212C590 178 540 165 490 170C390 180 318 238 262 340Z'
const PETAL = 'M0 0C-10 -34 -62 -44 -62 -88C-62 -122 -20 -134 0 -108C20 -134 62 -122 62 -88C62 -44 10 -34 0 0Z'
const CLOVER = [0, 1, 2, 3].map((i) => `translate(484 768) rotate(${14 + 90 * i})`)
const MONO = 'translate(608 292) scale(0.25)'

const paths = (list) => list.map((d) => `<path d="${d}"/>`).join('')
const mono = `<g transform="${MONO}">${paths([STEM, ARCH])}${CLOVER.map((t) => `<path transform="${t}" d="${PETAL}"/>`).join('')}</g>`
const oval = paths([...HALVES.map(([o]) => o), ...DOTS])
const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="#1f2731">${body}</svg>`
const stroke = ([d, line]) => `{ d: '${d}', pen: '${line}' }`

await writeFile(new URL('public/logo.svg', root), svg('37 30 1392 1109', oval + mono + paths(GLYPHS.flat().map(([o]) => o))))
await writeFile(new URL('public/favicon.svg', root), svg('350 30 760 760', `${oval}<g transform="translate(730 410) scale(1.5) translate(-730 -417)">${mono}</g>`))
await writeFile(
  new URL('src/brand/logo-paths.ts', root),
  `// Generated by scripts/draw-logo.mjs. Do not edit by hand.

/** One stroke of the logo: its outline, and the centre line the pen follows. */
export type Stroke = { d: string; pen: string }

export const WORD_BOX = '${WORD_BOX}'

/** n i k a m u, each letter as its strokes in writing order. */
export const GLYPHS: Stroke[][] = [
${GLYPHS.map((g) => `  [${g.map(stroke).join(', ')}],`).join('\n')}
]
/** The oval: left and right half, each tapering to a point. */
export const HALVES: Stroke[] = [
${HALVES.map((h) => `  ${stroke(h)},`).join('\n')}
]
export const DOTS = ${JSON.stringify(DOTS)}

/** The monogram n, in its own 16x space. */
export const MONO_TRANSFORM = '${MONO}'
export const MONO_STEM = '${STEM}'
export const MONO_ARCH = '${ARCH}'
export const PETAL = '${PETAL}'
export const CLOVER = ${JSON.stringify(CLOVER)}
`,
)
