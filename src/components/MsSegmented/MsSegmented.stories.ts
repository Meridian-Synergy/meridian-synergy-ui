import type { Meta, StoryObj } from '@storybook/vue3'
import { ref } from 'vue'
import { expect, userEvent, within } from 'storybook/test'
import MsSegmented from './MsSegmented.vue'

const periods = [
  { value: 1, label: '24 h' },
  { value: 3, label: '3 j' },
  { value: 7, label: '7 j' },
  { value: 30, label: '30 j' },
]

const meta: Meta<typeof MsSegmented> = {
  title: 'Components/MsSegmented',
  component: MsSegmented,
  tags: ['autodocs'],
  argTypes: { size: { control: 'select', options: ['sm', 'md'] } },
  // Stateful wrapper: the story behaves like a real v-model.
  render: args => ({
    components: { MsSegmented },
    setup: () => {
      const value = ref(args.modelValue)
      return { args, value }
    },
    template: '<MsSegmented v-bind="args" v-model="value" />',
  }),
}
export default meta

type Story = StoryObj<typeof MsSegmented>

export const Default: Story = {
  args: { modelValue: 1, options: periods, label: 'Période' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const radios = canvas.getAllByRole('radio')
    await expect(radios[0]).toHaveAttribute('aria-checked', 'true')
    // Only the selected option is in the tab order.
    await expect(radios.filter(r => r.tabIndex === 0)).toHaveLength(1)

    await userEvent.click(radios[2]!)
    await expect(radios[2]).toHaveAttribute('aria-checked', 'true')
    await expect(radios[0]).toHaveAttribute('aria-checked', 'false')

    // Arrow keys move and select, and wrap around.
    await userEvent.keyboard('{ArrowRight}')
    await expect(radios[3]).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{ArrowRight}')
    await expect(radios[0]).toHaveAttribute('aria-checked', 'true')
    await expect(radios[0]).toHaveFocus()
  },
}

export const Small: Story = { args: { modelValue: 'BTC', options: ['BTC', 'ETH', 'SOL'].map(v => ({ value: v, label: v })), label: 'Coin', size: 'sm' } }

export const Dark: Story = {
  args: { modelValue: 7, options: periods, label: 'Période', dark: true },
  parameters: { backgrounds: { default: 'dark' } },
}
