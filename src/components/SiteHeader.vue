<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { hello, instagramUrl } from '../lib/contact'
import { lockScroll, scrollToId } from '../lib/scroll'
import Word from './Word.vue'

const NAV = [
  { id: 'drape', label: 'Champagne Drape' },
  { id: 'pieces', label: 'Pieces' },
  { id: 'jacquard', label: 'Jacquard Set' },
  { id: 'order', label: 'Order' },
]

const hidden = ref(false)
const top = ref(true)
const open = ref(false)
let last = 0

// Out of the way while reading down, back as soon as the visitor scrolls up.
function onScroll() {
  const y = window.scrollY
  const half = window.innerHeight * 0.5
  top.value = y < half
  if (Math.abs(y - last) > 6) {
    hidden.value = y > last && y > half
    last = y
  }
}
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (open.value = false)

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})
watch(open, lockScroll)

function go(id: string) {
  // Let the menu begin to close before the page moves.
  const wait = open.value ? 240 : 0
  open.value = false
  window.setTimeout(() => scrollToId(id), wait)
}
</script>

<template>
  <header class="header" :data-hidden="hidden && !open" :data-top="top" :data-menu="open" @focusin="hidden = false">
    <a class="header__mark" href="#top" aria-label="nika mu, back to top" @click.prevent="go('top')"><Word /></a>
    <nav class="header__nav" aria-label="Main">
      <a v-for="n in NAV" :key="n.id" :href="`#${n.id}`" @click.prevent="go(n.id)">{{ n.label }}</a>
    </nav>
    <a class="header__write" :href="hello" target="_blank" rel="noreferrer">WhatsApp</a>
    <button type="button" class="header__menu" :aria-expanded="open" aria-controls="menu" @click="open = !open">{{ open ? 'Close' : 'Menu' }}</button>
  </header>
  <div id="menu" class="menu" :data-open="open" :inert="!open">
    <nav aria-label="Menu">
      <a v-for="(n, i) in NAV" :key="n.id" :href="`#${n.id}`" :style="{ '--i': i }" @click.prevent="go(n.id)">{{ n.label }}</a>
    </nav>
    <div class="menu__foot">
      <a :href="hello" target="_blank" rel="noreferrer">WhatsApp</a>
      <a :href="instagramUrl" target="_blank" rel="noreferrer">Instagram</a>
    </div>
  </div>
</template>
