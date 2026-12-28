<script setup lang="ts">
import { GLYPHS, WORD_BOX } from '../brand/logo-paths'

/**
 * The name, drawn from the logo. With `written` it is put on with the pen the first time
 * it is seen: a mask follows each letter's centre line (styles.css, .word--written).
 */
const props = defineProps<{ title?: string; written?: boolean }>()
let n = 0
const strokes = GLYPHS.flat().map((s) => ({ ...s, i: n++ }))
const a11y = props.title ? { role: 'img', 'aria-label': props.title } : { 'aria-hidden': true }
</script>

<template>
  <svg class="word" :class="{ 'word--written reveal': written }" :viewBox="WORD_BOX" fill="currentColor" v-bind="a11y">
    <g v-for="s in strokes" :key="s.i">
      <mask v-if="written" :id="`pen-${s.i}`" maskUnits="userSpaceOnUse" x="0" y="800" width="1480" height="380">
        <path class="word__pen" :d="s.pen" pathLength="1" :style="{ '--i': s.i }" />
      </mask>
      <path :d="s.d" :mask="written ? `url(#pen-${s.i})` : undefined" />
    </g>
  </svg>
</template>
