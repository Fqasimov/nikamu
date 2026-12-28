<script setup lang="ts">
import { src, srcSet, type Photo } from '../data/photos'

/** A photograph. With `reveal` it is unveiled from its foot upwards the first time it is seen. */
defineProps<{ photo: Photo; alt: string; sizes: string; reveal?: boolean }>()
</script>

<template>
  <div class="picture" :class="{ reveal }">
    <img :src="src(photo)" :srcset="srcSet(photo)" :sizes="sizes" :width="photo.width" :height="photo.height" :alt="alt" loading="lazy" decoding="async" draggable="false" />
  </div>
</template>
