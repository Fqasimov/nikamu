/**
 * The nika mu logo film, as numbers: what the mark looks like at any frame. The site plays
 * it (components/LogoFilm.vue) and Remotion renders it to video (film/) from this one file.
 *
 * Two dots; from each, half of the oval runs round to the other. The n grows inside, its
 * clover opens a petal at a time, and the name is written beneath. Then a sky-blue edge slides
 * out from under every stroke.
 */
import { CLOVER, GLYPHS } from '../brand/logo-paths'

export const FPS = 60
export const INK = '#f5f6fa'
export const GROUND = '#232150'
/** The second colour that slides out from under every stroke at the end. */
export const EDGE = '#8fc0ee'

const T = {
  dots: [4, 26],
  oval: [14, 82],
  stem: [52, 86],
  arch: [66, 116],
  curl: [82, 126],
  clover: 104,
  petal: 26,
  petalStagger: 5,
  word: 84,
  stroke: 34,
  strokeStagger: 5,
  press: [152, 182],
} as const

/** The mark is complete here; the rendered film then holds. */
export const FILM_END = 184
export const FILM_HOLD = 270
/** The site plays the film a little faster than the master. */
export const SITE_SPEED = 1.25

/** cubic-bezier(x1, y1, x2, y2) as a function, for what CSS cannot tween. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const b = (a: number, c: number, u: number) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * c + u ** 3
  return (t: number) => {
    if (t <= 0) return 0
    if (t >= 1) return 1
    let lo = 0
    let hi = 1
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2
      if (b(x1, x2, mid) < t) lo = mid
      else hi = mid
    }
    return b(y1, y2, (lo + hi) / 2)
  }
}
export const easeOut = bezier(0.23, 1, 0.32, 1)
export const easeInOut = bezier(0.77, 0, 0.175, 1)
const write = bezier(0.5, 0, 0.2, 1)

export function markAt(frame: number) {
  const at = (from: number, to: number, ease = easeOut) => ease((frame - from) / (to - from))
  let n = 0
  return {
    dots: at(T.dots[0], T.dots[1]),
    oval: at(T.oval[0], T.oval[1], easeInOut),
    stem: at(T.stem[0], T.stem[1]),
    arch: at(T.arch[0], T.arch[1], write),
    curl: at(T.curl[0], T.curl[1], write),
    petals: CLOVER.map((_, i) => at(T.clover + i * T.petalStagger, T.clover + i * T.petalStagger + T.petal)),
    strokes: GLYPHS.map((g) =>
      g.map(() => {
        const from = T.word + n++ * T.strokeStagger
        return at(from, from + T.stroke, write)
      }),
    ),
    press: at(T.press[0], T.press[1], easeInOut),
  }
}

/** The pen lines that uncover the arch of the n and its curl (monogram space). */
export const ARCH_PEN = 'M240 330C330 190 430 150 530 150C720 160 830 280 830 480L800 930'
export const CURL_PEN = 'M640 230C540 330 520 590 345 610C300 610 275 590 250 560'
/** How far the edge sits from the ink, in logo units. */
export const PRESS = { x: 3.4, y: 4.6 }

/** Where the logo sits on a screen of W by H, in logo units per pixel and offset. */
export function lockup(W: number, H: number) {
  const s = Math.min((W * 0.7) / 1352, (H * 0.46) / 1069, 0.44 * (Math.min(W, H) / 900 + 0.35))
  return { s, x: W / 2 - 730 * s, y: H / 2 - 584 * s }
}
