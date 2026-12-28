<script setup lang="ts">
import { computed } from 'vue'
import { CLOVER, DOTS, GLYPHS, HALVES, MONO_ARCH, MONO_STEM, MONO_TRANSFORM, PETAL } from '../brand/logo-paths'
import { ARCH_PEN, CURL_PEN, INK, lockup, markAt, PRESS } from '../film/mark'
import Mark from './Mark.vue'

/** One frame of the logo film (src/film/mark.ts), drawn at the size of the screen. */
const props = defineProps<{ frame: number; width: number; height: number }>()

const m = computed(() => markAt(props.frame))
const place = computed(() => {
  const { s, x, y } = lockup(props.width, props.height)
  return `translate(${x} ${y}) scale(${s})`
})
/** A pen line drawn to p; hidden at nought, where round-off would leave a speck. */
const pen = (p: number, back = false) => ({
  pathLength: 1,
  'stroke-dasharray': '1 2',
  'stroke-dashoffset': back ? p - 1 : 1 - p,
  visibility: p > 0 ? 'visible' : 'hidden',
})
</script>

<template>
  <svg :width="width" :height="height" aria-hidden="true">
    <g :transform="place">
      <g v-if="m.press > 0" fill="#fff" :opacity="0.75 * m.press" :transform="`translate(${PRESS.x * m.press} ${PRESS.y * m.press})`">
        <Mark />
      </g>
      <g :fill="INK">
        <path v-for="d in DOTS" :key="d" :d="d" :opacity="m.dots" />
        <g v-for="(h, i) in HALVES" :key="h.pen">
          <mask :id="`f-half-${i}`" maskUnits="userSpaceOnUse" x="0" y="0" width="1480" height="1180">
            <path :d="h.pen" fill="none" stroke="#fff" stroke-width="46" v-bind="pen(m.oval, i === 1)" />
          </mask>
          <path :d="h.d" :mask="`url(#f-half-${i})`" />
        </g>
        <g :transform="MONO_TRANSFORM">
          <clipPath id="f-stem"><rect x="0" :y="920 - 840 * m.stem" width="400" height="860" /></clipPath>
          <path :d="MONO_STEM" clip-path="url(#f-stem)" />
          <mask id="f-arch" maskUnits="userSpaceOnUse" x="0" y="0" width="976" height="992">
            <path :d="ARCH_PEN" fill="none" stroke="#fff" stroke-width="250" v-bind="pen(m.arch)" />
            <path :d="CURL_PEN" fill="none" stroke="#fff" stroke-width="130" v-bind="pen(m.curl)" />
          </mask>
          <path :d="MONO_ARCH" mask="url(#f-arch)" />
          <g v-for="(t, i) in CLOVER" :key="t" :transform="t" :opacity="Math.min(1, m.petals[i] * 2)">
            <path :d="PETAL" :transform="`rotate(${(1 - m.petals[i]) * -38}) scale(${0.45 + 0.55 * m.petals[i]})`" />
          </g>
        </g>
        <template v-for="(g, i) in GLYPHS" :key="i">
          <g v-for="(st, k) in g" :key="k">
            <mask :id="`f-${i}-${k}`" maskUnits="userSpaceOnUse" x="0" y="800" width="1480" height="380">
              <path :d="st.pen" fill="none" stroke="#fff" stroke-width="40" v-bind="pen(m.strokes[i][k])" />
            </mask>
            <path :d="st.d" :mask="`url(#f-${i}-${k})`" />
          </g>
        </template>
      </g>
    </g>
  </svg>
</template>
