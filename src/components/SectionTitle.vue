<script setup lang="ts">
/** A section title set like the logotype, its letters rising one after another. */
const props = defineProps<{ text: string }>()
const words = props.text.split(' ')
let n = 0
const letters = words.map((w) => [...w].map((c) => ({ c, i: n++ })))
</script>

<template>
  <h2 class="title reveal" :aria-label="text">
    <template v-for="(w, k) in letters" :key="k">
      <span class="title__word" aria-hidden="true"><span v-for="l in w" :key="l.i" :style="{ '--i': l.i }">{{ l.c }}</span></span>{{ ' ' }}
    </template>
  </h2>
</template>
