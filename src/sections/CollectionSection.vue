<script setup lang="ts">
import { useTemplateRef } from 'vue'
import CloseView from '../components/CloseView.vue'
import Picture from '../components/Picture.vue'
import PieceView from '../components/PieceView.vue'
import SectionTitle from '../components/SectionTitle.vue'
import { PIECES } from '../data/pieces'

/** Every piece, edge to edge. Point at one to see its cloth; open it for the whole story. */
const view = useTemplateRef('view')
</script>

<template>
  <section id="collection" class="collection" aria-label="Collection">
    <header class="collection__head">
      <SectionTitle text="collection" />
      <p>Five pieces. Open one to see it close and to reserve it.</p>
    </header>
    <ul role="list" class="grid">
      <li v-for="(piece, i) in PIECES" :key="piece.id" class="card">
        <button type="button" class="card__open" :aria-label="`Open ${piece.name}`" @click="view!.show(i)">
          <Picture :photo="piece.photo" :alt="piece.alt" :sizes="i < 2 ? '(min-width: 900px) 50vw, 100vw' : '(min-width: 900px) 34vw, 50vw'" reveal />
          <CloseView :close="piece.close[0]" />
        </button>
        <div class="card__text">
          <h3 class="name">{{ piece.name }}</h3>
          <p class="label">{{ piece.notes }}</p>
        </div>
      </li>
    </ul>
    <PieceView ref="view" />
  </section>
</template>
