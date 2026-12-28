import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion'
import { CLOVER, DOTS, GLYPHS, HALVES, MONO_ARCH, MONO_STEM, MONO_TRANSFORM, PETAL } from '../src/brand/logo-paths'
import { ARCH_PEN, CURL_PEN, INK, lockup, markAt, PLASTER, PRESS } from '../src/film/mark'

const pen = (p: number, back = false) => ({
  pathLength: 1,
  strokeDasharray: '1 2',
  strokeDashoffset: back ? p - 1 : 1 - p,
  visibility: p > 0 ? ('visible' as const) : ('hidden' as const),
  fill: 'none',
  stroke: '#fff',
})

const Whole = () => (
  <>
    {[...HALVES, ...GLYPHS.flat()].map((s) => <path key={s.d} d={s.d} />)}
    {DOTS.map((d) => <path key={d} d={d} />)}
    <g transform={MONO_TRANSFORM}>
      <path d={MONO_STEM} />
      <path d={MONO_ARCH} />
      {CLOVER.map((t) => <path key={t} transform={t} d={PETAL} />)}
    </g>
  </>
)

/** The same frames as src/components/LogoFilm.vue: all timing lives in src/film/mark.ts. */
export const LogoFilm = () => {
  const { width, height } = useVideoConfig()
  const m = markAt(useCurrentFrame())
  const { s, x, y } = lockup(width, height)
  return (
    <AbsoluteFill style={{ background: PLASTER }}>
      <svg width={width} height={height}>
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          {m.press > 0 && (
            <g fill="#fff" opacity={0.75 * m.press} transform={`translate(${PRESS.x * m.press} ${PRESS.y * m.press})`}>
              <Whole />
            </g>
          )}
          <g fill={INK}>
            {DOTS.map((d) => <path key={d} d={d} opacity={m.dots} />)}
            {HALVES.map((h, i) => (
              <g key={h.d}>
                <mask id={`half-${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1480" height="1180">
                  <path d={h.pen} strokeWidth="46" {...pen(m.oval, i === 1)} />
                </mask>
                <path d={h.d} mask={`url(#half-${i})`} />
              </g>
            ))}
            <g transform={MONO_TRANSFORM}>
              <clipPath id="stem">
                <rect x="0" y={920 - 840 * m.stem} width="400" height="860" />
              </clipPath>
              <path d={MONO_STEM} clipPath="url(#stem)" />
              <mask id="arch" maskUnits="userSpaceOnUse" x="0" y="0" width="976" height="992">
                <path d={ARCH_PEN} strokeWidth="250" {...pen(m.arch)} />
                <path d={CURL_PEN} strokeWidth="130" {...pen(m.curl)} />
              </mask>
              <path d={MONO_ARCH} mask="url(#arch)" />
              {CLOVER.map((t, i) => (
                <g key={t} transform={t} opacity={Math.min(1, m.petals[i] * 2)}>
                  <path d={PETAL} transform={`rotate(${(1 - m.petals[i]) * -38}) scale(${0.45 + 0.55 * m.petals[i]})`} />
                </g>
              ))}
            </g>
            {GLYPHS.map((g, i) =>
              g.map((st, k) => (
                <g key={st.d}>
                  <mask id={`w-${i}-${k}`} maskUnits="userSpaceOnUse" x="0" y="800" width="1480" height="380">
                    <path d={st.pen} strokeWidth="40" {...pen(m.strokes[i][k])} />
                  </mask>
                  <path d={st.d} mask={`url(#w-${i}-${k})`} />
                </g>
              )),
            )}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  )
}
