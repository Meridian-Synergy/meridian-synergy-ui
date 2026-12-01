import type { Meta, StoryObj } from '@storybook/vue3'
import { expect, within } from 'storybook/test'
import MsLoadingState from './MsLoadingState.vue'

const meta: Meta<typeof MsLoadingState> = {
  title: 'Components/MsLoadingState',
  component: MsLoadingState,
  tags: ['autodocs'],
}
export default meta

type Story = StoryObj<typeof MsLoadingState>

export const Default: Story = {
  args: { label: 'Chargement des données…' },
  // One announcement only: the visible label is hidden from assistive technologies,
  // the spinner's status carries it.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByRole('status')).toHaveLength(1)
    await expect(canvas.getByRole('status')).toHaveTextContent('Chargement des données…')
  },
}

export const Dark: Story = {
  args: { label: 'Chargement des données…', dark: true },
  parameters: { backgrounds: { default: 'dark' } },
}
