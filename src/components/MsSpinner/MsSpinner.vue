<script setup lang="ts">
/**
 * Inline busy indicator (inside a button, a widget, a table cell).
 * The label is announced to screen readers; it is visually hidden.
 * For a page or section, use MsLoadingState, which shows the label.
 */
withDefaults(defineProps<{
  label: string
  size?: 'sm' | 'md' | 'lg'
  /** Light ring for dark surfaces. */
  dark?: boolean
}>(), {
  size: 'md',
  dark: false,
})
</script>

<template>
  <span :class="['ms-spinner', `ms-spinner--${size}`, { 'ms-spinner--dark': dark }]" role="status">
    <span class="ms-spinner__ring" aria-hidden="true"></span>
    <span class="ms-spinner__label">{{ label }}</span>
  </span>
</template>

<style scoped>
.ms-spinner { display: inline-flex; align-items: center; vertical-align: middle; }

.ms-spinner__ring {
  display:       block;
  width:         18px;
  height:        18px;
  border-radius: var(--ms-radius-full);
  border:        2px solid var(--ms-color-border);
  border-top-color: var(--ms-color-sky);
  animation:     ms-spin 0.8s linear infinite;
}
.ms-spinner--sm .ms-spinner__ring { width: 14px; height: 14px; }
.ms-spinner--lg .ms-spinner__ring { width: 28px; height: 28px; border-width: 3px; }
.ms-spinner--dark .ms-spinner__ring { border-color: rgba(255, 255, 255, 0.2); border-top-color: var(--ms-color-sky); }

/* Visually hidden, still read by assistive technologies. */
.ms-spinner__label {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip: rect(0 0 0 0); white-space: nowrap;
}

@keyframes ms-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .ms-spinner__ring { animation-duration: 2.4s; } }
</style>
