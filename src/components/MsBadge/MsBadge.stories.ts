import type { Meta, StoryObj } from '@storybook/vue3'
import { expect } from 'storybook/test'
import MsBadge from './MsBadge.vue'

const meta: Meta<typeof MsBadge> = {
  title: 'Components/MsBadge',
  component: MsBadge,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['active', 'inactive', 'pending', 'alert', 'warning', 'navy', 'sky', 'orange'],
    },
  },
}
export default meta

type Story = StoryObj<typeof MsBadge>

export const Active:   Story = { args: { label: 'Actif',    variant: 'active'   } }
export const Inactive: Story = { args: { label: 'Inactif',  variant: 'inactive' } }
export const Pending:  Story = { args: { label: 'En cours', variant: 'pending'  } }
export const Alert:    Story = { args: { label: 'Alerte',   variant: 'alert'    } }
export const Warning:  Story = { args: { label: 'Attention',variant: 'warning'  } }
export const Navy:     Story = { args: { label: 'SORA',     variant: 'navy', dot: false } }
export const Sky:      Story = { args: { label: 'PDRA G-1', variant: 'sky',  dot: false } }

export const Dark: Story = {
  args: { label: 'Actif', variant: 'active' },
  parameters: { backgrounds: { default: 'dark' } },
}

// Status variants show their dot; other variants never do, even with dot=true.
export const DotOnStatusOnly: Story = {
  render: () => ({
    components: { MsBadge },
    template: '<div><MsBadge label="Actif" variant="active" /> <MsBadge label="Ciel" variant="sky" :dot="true" /> <MsBadge label="Sans" variant="active" :dot="false" /></div>',
  }),
  play: async ({ canvasElement }) => {
    const badges = canvasElement.querySelectorAll('.ms-badge')
    await expect(badges[0]!.querySelector('.ms-badge__dot')).not.toBeNull()
    await expect(badges[1]!.querySelector('.ms-badge__dot')).toBeNull()
    await expect(badges[2]!.querySelector('.ms-badge__dot')).toBeNull()
  },
}
