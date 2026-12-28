<script setup lang="ts">
import Globe from '../components/Globe.vue'
import SectionTitle from '../components/SectionTitle.vue'
</script>

<template>
  <section class="world" aria-label="Worldwide shipping">
    <div class="world__text">
      <SectionTitle text="from baku to you" />
      <p>Every piece leaves from Baku and can be sent anywhere in the world. Tell us your city and we will arrange the rest.</p>
    </div>
    <Globe />
  </section>
</template>
