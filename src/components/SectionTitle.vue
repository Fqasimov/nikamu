<script setup lang="ts">
/** A section title whose lines rise from behind their own baseline. */
defineProps<{ lines: string[] }>()
</script>

<template>
  <h2 class="title reveal">
    <template v-for="(l, i) in lines" :key="l">
      <span class="title__line"><span :style="{ '--i': i }">{{ l }}</span></span>{{ ' ' }}
    </template>
  </h2>
</template>
