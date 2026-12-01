import type { Meta, StoryObj } from '@storybook/vue3'
import { expect, within } from 'storybook/test'
import MsInput from './MsInput.vue'

const meta: Meta<typeof MsInput> = {
  title: 'Components/MsInput',
  component: MsInput,
  tags: ['autodocs'],
  argTypes: {
    type: { control: 'select', options: ['text', 'email', 'password', 'number'] },
  },
}
export default meta

type Story = StoryObj<typeof MsInput>

export const Default:  Story = { args: { label: 'Nom de la mission', placeholder: 'Ex: Inspection A47' } }
export const WithHint: Story = { args: { label: 'Zone de vol', placeholder: '48.8566° N, 2.3522° E', hint: 'Format: latitude° N/S, longitude° E/W' } }
export const WithError: Story = { args: { label: 'Référence client', modelValue: 'REF-INVALID', error: 'Format invalide — utilisez REF-AAAA-XXXXX.' } }
export const Disabled: Story = { args: { label: 'Altitude maximale', modelValue: '120 m (limité par SORA)', disabled: true } }

export const Dark: Story = {
  args: { label: 'Nom de la mission', placeholder: 'Ex: Inspection A47' },
  parameters: { backgrounds: { default: 'dark' } },
}

// The label names the field, and native attributes reach the <input> (not the wrapper).
export const Accessible: Story = {
  args: { label: 'Adresse e-mail', type: 'email', hint: 'Un lien de connexion y sera envoyé.' },
  render: args => ({
    components: { MsInput },
    setup: () => ({ args }),
    template: '<MsInput v-bind="args" name="email" autocomplete="email" required class="custom-root" />',
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Adresse e-mail')
    await expect(input).toHaveAttribute('autocomplete', 'email')
    await expect(input).toHaveAttribute('name', 'email')
    await expect(input).toBeRequired()
    await expect(input).toHaveAccessibleDescription('Un lien de connexion y sera envoyé.')
    // class stays on the wrapper, where existing consumers put it.
    await expect(input.closest('.ms-field')).toHaveClass('custom-root')
    await expect(input).not.toHaveClass('custom-root')
  },
}

export const ErrorIsAnnounced: Story = {
  args: { label: 'Référence', modelValue: 'X', error: 'Format invalide.' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Référence')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription('Format invalide.')
  },
}
