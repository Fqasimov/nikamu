<script setup lang="ts">
import Picture from '../components/Picture.vue'
import Word from '../components/Word.vue'
import { photo, type PhotoName } from '../data/photos'
import { hello, INSTAGRAM, instagramUrl } from '../lib/contact'

/** The page ends as the film does: on the house's Instagram. */
const posts = [1, 2, 3, 4, 5, 6].map((i) => photo(`instagram-${i}` as PhotoName))
const year = new Date().getFullYear()
</script>

<template>
  <footer id="instagram" class="board" data-ground="night">
    <a class="board__link" :href="instagramUrl" target="_blank" rel="noreferrer" :aria-label="`@${INSTAGRAM} on Instagram`">
      <span class="board__handle">@{{ INSTAGRAM }}</span>
      <span class="board__grid">
        <Picture v-for="(p, i) in posts" :key="p.name" :photo="p" alt="" sizes="(min-width: 900px) 31vw, 46vw" reveal :style="{ '--i': i % 3 }" />
      </span>
      <span class="link">Follow on Instagram</span>
    </a>
    <Word title="nika mu" written />
    <div class="board__foot">
      <p>Baku, Azerbaijan. Worldwide shipping.</p>
      <a :href="hello" target="_blank" rel="noreferrer">WhatsApp</a>
      <p>© {{ year }} nika mu</p>
    </div>
  </footer>
</template>
