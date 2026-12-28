<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'
import SectionTitle from '../components/SectionTitle.vue'
import { JACQUARD, PIECES } from '../data/pieces'
import { hello, instagramUrl, PHONE, whatsappUrl } from '../lib/contact'

/** Writes the WhatsApp message for the visitor. Nothing is sent or stored by the site. */
const OTHER = 'Something else'
const CHOICES = [...PIECES.map((p) => p.name), JACQUARD, OTHER]

const f = reactive({ piece: '', name: '', place: '', note: '' })
const error = ref(false)
const nameField = useTemplateRef('nameField')
const send = useTemplateRef('send')

const url = computed(() =>
  whatsappUrl(
    [
      `Hello nika mu, my name is ${f.name.trim()}.`,
      f.piece && f.piece !== OTHER ? `I would like the ${f.piece}.` : 'I would like to ask about a piece.',
      f.place.trim() && `Please send it to ${f.place.trim()}.`,
      f.note.trim(),
    ]
      .filter(Boolean)
      .join('\n'),
  ),
)

// The button is a real link (a window opened by script may be blocked); it only refuses
// while the name is missing.
function guard(e: Event) {
  if (f.name.trim()) return
  e.preventDefault()
  error.value = true
  nameField.value!.focus()
}
</script>

<template>
  <section id="order" class="order" data-ground="paper" aria-labelledby="order-title">
    <div class="order__head">
      <SectionTitle id="order-title" :lines="['Order by', 'message']" />
      <p>Tell us what you liked and where you are. The message opens in WhatsApp, already written, and we answer you there.</p>
      <p><a class="link" :href="hello" target="_blank" rel="noreferrer">{{ PHONE }}</a></p>
    </div>
    <form class="form" novalidate @submit.prevent="send!.click()">
      <fieldset class="choices">
        <legend>Which piece?</legend>
        <div>
          <label v-for="(c, i) in CHOICES" :key="c" class="choice">
            <input :id="`piece-${i}`" v-model="f.piece" type="radio" name="piece" :value="c" />
            <span>{{ c }}</span>
          </label>
        </div>
      </fieldset>
      <label class="field">
        <span>Your name</span>
        <input id="order-name" ref="nameField" v-model="f.name" autocomplete="name" :aria-invalid="error" :aria-describedby="error ? 'name-error' : undefined" @input="error = false" />
        <span v-if="error" id="name-error" class="field__error">Add your name so we know who is writing.</span>
      </label>
      <label class="field">
        <span>City and country</span>
        <input id="order-place" v-model="f.place" autocomplete="off" />
      </label>
      <label class="field">
        <span>Anything else (optional)</span>
        <textarea id="order-note" v-model="f.note" rows="2" />
      </label>
      <a ref="send" class="button" :href="url" target="_blank" rel="noreferrer" @click="guard">Open in WhatsApp</a>
      <p class="form__note">
        Saw it on <a :href="instagramUrl" target="_blank" rel="noreferrer">Instagram</a>? Choose “{{ OTHER }}” and describe the post.
      </p>
      <button type="submit" hidden />
    </form>
  </section>
</template>
