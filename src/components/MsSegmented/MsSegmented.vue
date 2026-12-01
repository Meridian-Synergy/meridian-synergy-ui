<script setup lang="ts" generic="T extends string | number">
/**
 * Short exclusive choice (period, symbol, exchange): grouped buttons, one active.
 *
 * ARIA radio group with a roving tabindex: Tab enters on the selected option, arrow keys
 * move AND select (the WAI-ARIA radio group pattern), Home and End jump to the ends.
 * For more than ~8 options or long labels, use a select instead.
 */
import { ref } from 'vue'

export interface MsSegmentedOption<V extends string | number = string> {
  value: V
  label: string
}

const props = withDefaults(defineProps<{
  modelValue: T
  options: MsSegmentedOption<T>[]
  /** Accessible name of the group (not displayed). */
  label: string
  size?: 'sm' | 'md'
  dark?: boolean
}>(), {
  size: 'md',
  dark: false,
})

const emit = defineEmits<{ 'update:modelValue': [value: T] }>()

const buttons = ref<HTMLButtonElement[]>([])

function select(index: number) {
  const option = props.options[index]
  if (!option) return
  emit('update:modelValue', option.value)
  buttons.value[index]?.focus()
}

function onKeydown(event: KeyboardEvent, index: number) {
  const last = props.options.length - 1
  const next: Record<string, number> = {
    ArrowRight: index === last ? 0 : index + 1,
    ArrowDown:  index === last ? 0 : index + 1,
    ArrowLeft:  index === 0 ? last : index - 1,
    ArrowUp:    index === 0 ? last : index - 1,
    Home: 0,
    End:  last,
  }
  if (!(event.key in next)) return
  event.preventDefault()
  select(next[event.key]!)
}
</script>

<template>
  <div
    :class="['ms-segmented', `ms-segmented--${size}`, { 'ms-segmented--dark': dark }]"
    role="radiogroup"
    :aria-label="label"
  >
    <button
      v-for="(option, index) in options"
      :key="String(option.value)"
      ref="buttons"
      type="button"
      role="radio"
      :class="['ms-segmented__option', { 'ms-segmented__option--active': option.value === modelValue }]"
      :aria-checked="option.value === modelValue"
      :tabindex="option.value === modelValue ? 0 : -1"
      @click="select(index)"
      @keydown="onKeydown($event, index)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.ms-segmented {
  display:       inline-flex;
  flex-wrap:     wrap;
  border:        1px solid var(--ms-color-border);
  border-radius: var(--ms-radius-sm);
  overflow:      hidden;
  background:    var(--ms-color-white);
}

.ms-segmented__option {
  font-family:  var(--ms-font-body);
  font-size:    14px;
  font-weight:  600;
  padding:      6px 14px;
  border:       0;
  border-right: 1px solid var(--ms-color-border);
  background:   transparent;
  color:        var(--ms-color-muted-strong);
  cursor:       pointer;
  transition:   background var(--ms-transition-fast), color var(--ms-transition-fast);
}
.ms-segmented__option:last-child { border-right: 0; }
.ms-segmented__option:hover { color: var(--ms-color-navy); }
.ms-segmented__option:focus-visible { outline: 2px solid var(--ms-color-sky); outline-offset: -2px; }
.ms-segmented__option--active,
.ms-segmented__option--active:hover { background: var(--ms-color-navy); color: var(--ms-color-white); }

.ms-segmented--sm .ms-segmented__option { font-size: 12px; padding: 4px 10px; }

/* Dark surfaces: muted text is only legible on dark (see tokens.css). */
.ms-segmented--dark { background: var(--ms-color-dark-bg2); border-color: rgba(255, 255, 255, 0.14); }
.ms-segmented--dark .ms-segmented__option { color: var(--ms-color-muted); border-right-color: rgba(255, 255, 255, 0.14); }
.ms-segmented--dark .ms-segmented__option:hover { color: var(--ms-color-white); }
.ms-segmented--dark .ms-segmented__option--active,
.ms-segmented--dark .ms-segmented__option--active:hover { background: var(--ms-color-sky-dark); color: var(--ms-color-white); }
</style>
