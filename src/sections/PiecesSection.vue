<script setup lang="ts">
import GlassPicture from '../components/GlassPicture.vue'
import SectionTitle from '../components/SectionTitle.vue'
import { REST } from '../data/pieces'
import { askAbout } from '../lib/contact'
import { useMedia } from '../lib/view'

const mouse = useMedia('(hover: hover) and (pointer: fine)')
</script>

<template>
  <section id="pieces" class="pieces" data-ground="plaster" aria-labelledby="pieces-title">
    <header class="pieces__head">
      <SectionTitle id="pieces-title" :lines="['Come', 'closer']" />
      <p>{{ mouse ? 'Move over a photograph to see the cloth.' : 'Tap a photograph to see the cloth.' }}</p>
    </header>
    <ul role="list" class="pieces__list">
      <li v-for="piece in REST" :key="piece.id" class="piece" :class="`piece--${piece.id}`">
        <GlassPicture :piece="piece" sizes="(min-width: 900px) 48vw, 92vw" />
        <div class="piece__text">
          <h3 class="piece__name">{{ piece.name }}</h3>
          <p>{{ piece.text }}</p>
          <a class="link" :href="askAbout(piece.name)" target="_blank" rel="noreferrer">Ask about this piece</a>
        </div>
      </li>
    </ul>
  </section>
</template>
