<script setup lang="ts">
import { CLOVER, DOTS, GLYPHS, HALVES, MONO_ARCH, MONO_STEM, MONO_TRANSFORM, PETAL } from '../brand/logo-paths'

/** The finished logo as SVG shapes, or one part of it. Goes inside an <svg>. */
defineProps<{ part?: 'oval' | 'monogram' }>()
</script>

<template>
  <g v-if="part !== 'monogram'">
    <path v-for="h in HALVES" :key="h.pen" :d="h.d" />
    <path v-for="d in DOTS" :key="d" :d="d" />
  </g>
  <g v-if="part !== 'oval'" :transform="MONO_TRANSFORM">
    <path :d="MONO_STEM" />
    <path :d="MONO_ARCH" />
    <path v-for="t in CLOVER" :key="t" :transform="t" :d="PETAL" />
  </g>
  <g v-if="!part">
    <path v-for="s in GLYPHS.flat()" :key="s.d" :d="s.d" />
  </g>
</template>
