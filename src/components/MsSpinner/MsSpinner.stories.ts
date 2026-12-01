import type { Meta, StoryObj } from '@storybook/vue3'
import { expect, within } from 'storybook/test'
import MsSpinner from './MsSpinner.vue'

const meta: Meta<typeof MsSpinner> = {
  title: 'Components/MsSpinner',
  component: MsSpinner,
  tags: ['autodocs'],
  argTypes: { size: { control: 'select', options: ['sm', 'md', 'lg'] } },
}
export default meta

type Story = StoryObj<typeof MsSpinner>

export const Default: Story = {
  args: { label: 'Chargement…' },
  // The label must reach assistive technologies even though it is not visible.
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    await expect(status).toHaveTextContent('Chargement…')
  },
}
export const Small: Story = { args: { label: 'Chargement…', size: 'sm' } }
export const Large: Story = { args: { label: 'Chargement…', size: 'lg' } }

export const Dark: Story = {
  args: { label: 'Chargement…', dark: true },
  parameters: { backgrounds: { default: 'dark' } },
}
