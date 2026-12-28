<script setup lang="ts">
import Picture from '../components/Picture.vue'
import Word from '../components/Word.vue'
import { photo, type PhotoName } from '../data/photos'
import { hello, INSTAGRAM, instagramUrl } from '../lib/contact'

/** The page ends as the film does: on the house's Instagram. */
const posts = [1, 4, 2, 5, 3, 6].map((i) => photo(`instagram-${i}` as PhotoName))
const year = new Date().getFullYear()
</script>

<template>
  <footer id="instagram" class="board">
    <div class="board__head">
      <h2 class="board__handle">@{{ INSTAGRAM }}</h2>
      <a class="button" :href="instagramUrl" target="_blank" rel="noreferrer">Follow on Instagram</a>
    </div>
    <a class="board__grid" :href="instagramUrl" target="_blank" rel="noreferrer" :aria-label="`Posts by @${INSTAGRAM} on Instagram`">
      <Picture v-for="(p, i) in posts" :key="p.name" :photo="p" alt="" sizes="(min-width: 900px) 17vw, 34vw" reveal :style="{ '--i': i }" />
    </a>
    <Word title="nika mu" written />
    <div class="board__foot">
      <p>Baku, Azerbaijan</p>
      <p>Worldwide shipping</p>
      <a :href="hello" target="_blank" rel="noreferrer">WhatsApp</a>
      <p>© {{ year }} nika mu</p>
    </div>
  </footer>
</template>
