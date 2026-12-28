import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

export function useMedia(query: string) {
  const mq = window.matchMedia(query)
  const match = ref(mq.matches)
  const on = () => (match.value = mq.matches)
  onMounted(() => mq.addEventListener('change', on))
  onBeforeUnmount(() => mq.removeEventListener('change', on))
  return match
}
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')

/** How far an element has travelled, given its box and the height of the screen. */
export const travel = {
  /** 0 as its top reaches the bottom of the screen, 1 as its foot leaves the top. */
  across: (r: DOMRect, vh: number) => (vh - r.top) / (vh + r.height),
  /** 0 as it enters, 1 as its foot reaches the bottom of the screen. */
  enter: (r: DOMRect, vh: number) => (vh - r.top) / r.height,
  /** 0 as its top reaches the top, 1 as its foot reaches the bottom: a pinned run. */
  pinned: (r: DOMRect, vh: number) => -r.top / Math.max(1, r.height - vh),
  /** 0 at rest at the top of the page, 1 once it has gone. */
  leave: (r: DOMRect) => -r.top / r.height,
}

type Follower = { el: Ref<HTMLElement | null>; how: (r: DOMRect, vh: number) => number; draw: (p: number) => void; last: number }
const followers = new Set<Follower>()
let raf = 0

/** One pass per frame for the whole page: every box is read first, then everything is drawn. */
function pass() {
  raf = 0
  const vh = window.innerHeight
  const next = [...followers].map((f) => (f.el.value ? Math.min(1, Math.max(0, f.how(f.el.value.getBoundingClientRect(), vh))) : f.last))
  ;[...followers].forEach((f, i) => {
    if (next[i] === f.last) return
    f.last = next[i]
    f.draw(next[i])
  })
}
const ask = () => (raf ||= requestAnimationFrame(pass))

/** Calls draw(0 to 1) as el is scrolled. draw writes styles directly; Vue is not involved. */
export function useScroll(el: Ref<HTMLElement | null>, how: Follower['how'], draw: (p: number) => void) {
  const f: Follower = { el, how, draw, last: NaN }
  onMounted(() => {
    if (!followers.size) {
      window.addEventListener('scroll', ask, { passive: true })
      window.addEventListener('resize', ask)
    }
    followers.add(f)
    ask()
  })
  onBeforeUnmount(() => {
    followers.delete(f)
    if (followers.size) return
    window.removeEventListener('scroll', ask)
    window.removeEventListener('resize', ask)
  })
  return () => {
    f.last = NaN
    ask()
  }
}

/** p between a and b, as 0 to 1. */
export const part = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)))

/** Dyes the page in the ground of whichever section crosses the middle of the screen (colours in styles.css). */
export function watchGround() {
  const root = document.documentElement
  const meta = document.querySelector('meta[name="theme-color"]')
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        root.dataset.ground = (e.target as HTMLElement).dataset.ground
        meta?.setAttribute('content', getComputedStyle(root).getPropertyValue('--ground').trim())
      }
    },
    { rootMargin: '-50% 0px -50% 0px' },
  )
  document.querySelectorAll('[data-ground]:not(html)').forEach((el) => io.observe(el))
}

/** Adds .is-in to every .reveal the first time it comes into view. */
export function watchReveals() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('is-in')
        io.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  )
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
}
