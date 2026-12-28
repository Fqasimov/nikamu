<script setup lang="ts">
import { largest } from '../data/photos'
import type { Close } from '../data/pieces'

/** Part of a photograph, enlarged to fill its box. */
defineProps<{ close: Close }>()
</script>

<template>
  <div class="close-view" aria-hidden="true">
    <img
      :src="largest(close.photo)"
      alt=""
      loading="lazy"
      decoding="async"
      draggable="false"
      :style="close.zoom > 1 ? { transform: `scale(${close.zoom})`, transformOrigin: `${close.at[0] * 100}% ${close.at[1] * 100}%` } : undefined"
    />
  </div>
</template>
