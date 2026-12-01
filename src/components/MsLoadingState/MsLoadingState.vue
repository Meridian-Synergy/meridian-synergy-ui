<script setup lang="ts">
/**
 * Loading block for a page or a section: spinner AND a visible label.
 * Never a text-only loader, never a copied SVG (playbook rule, 02-DS-UI).
 */
import MsSpinner from '../MsSpinner/MsSpinner.vue'

withDefaults(defineProps<{
  label: string
  /** Reserved height, so the layout does not jump when content arrives. */
  minHeight?: string
  dark?: boolean
}>(), {
  minHeight: '160px',
  dark: false,
})
</script>

<template>
  <div :class="['ms-loading-state', { 'ms-loading-state--dark': dark }]" :style="{ minHeight }">
    <MsSpinner :label="label" :dark="dark" />
    <span class="ms-loading-state__label" aria-hidden="true">{{ label }}</span>
  </div>
</template>

<style scoped>
.ms-loading-state {
  display:         flex;
  align-items:     center;
  justify-content: center;
  gap:             var(--ms-space-sm);
  font-family:     var(--ms-font-body);
  font-size:       14px;
  color:           var(--ms-color-muted-strong);
}
.ms-loading-state--dark { color: var(--ms-color-muted); }
</style>
