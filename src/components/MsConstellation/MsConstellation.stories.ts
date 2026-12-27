import type { Meta, StoryObj } from '@storybook/vue3'
import { expect, userEvent, within } from 'storybook/test'
import MsConstellation from './MsConstellation.vue'
import type { ConstellationItem } from './MsConstellation.vue'

// Fictitious data only: never a real organisation in a story (Storybook is public).
const sectors: Record<string, string> = {
  industrie: 'Industrie et énergie',
  collectivite: 'Collectivités',
  numerique: 'Numérique et SaaS',
  sante: 'Santé',
}
const sectorKeys = Object.keys(sectors)
const levels = ['A', 'B', 'C'] as const

const items: ConstellationItem[] = Array.from({ length: 30 }, (_, i) => {
  const l = levels[i % 3]!
  const viaProvider = i % 5 === 0
  return {
    n: `Organisation exemple ${String(i + 1).padStart(2, '0')}`,
    sub: i % 4 === 0 ? 'Filiale fictive' : null,
    s: sectorKeys[i % sectorKeys.length]!,
    l,
    zr: false,
    k: l === 'C' ? 'rancongiciel' : 'fuite_donnees',
    d: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
    p: viaProvider ? 'Prestataire fictif' : null,
    pd: null,
    g: l === 'C' ? 'groupe-fictif' : null,
    f: i % 7 === 0 ? 'incertain' : 'oui',
    ni: (i % 4) + 1,
    c: l === 'C',
    src: [
      { t: l === 'A' ? 'organisation' : l === 'B' ? 'presse' : 'revendication', m: `Source ${i + 1}`, u: `https://example.org/source/${i + 1}`, d: null },
      ...(i % 4 === 3 ? [{ t: 'presse' as const, m: `Article ${i + 1}`, u: `https://example.com/article/${i + 1}`, d: null }] : []),
    ],
  }
})
// One source with a dangerous scheme: the component must neutralise it.
items[1]!.src = [{ t: 'presse', m: 'Lien piégé', u: 'javascript:alert(1)', d: null }]

const meta: Meta<typeof MsConstellation> = {
  title: 'Components/MsConstellation',
  component: MsConstellation,
  tags: ['autodocs'],
  args: { items, sectors },
}
export default meta

type Story = StoryObj<typeof MsConstellation>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const table = canvas.getByRole('table')
    // Header row + 30 rows.
    await expect(within(table).getAllByRole('row')).toHaveLength(31)
    await expect(canvas.getByRole('img', { name: /Constellation de 30 organisations/ })).toBeInTheDocument()

    // Unsafe URLs never reach the href; external links are isolated.
    const trap = canvas.getByRole('link', { name: 'Lien piégé' })
    await expect(trap).toHaveAttribute('href', '#')
    const first = canvas.getByRole('link', { name: 'Source 1' })
    await expect(first).toHaveAttribute('rel', 'noopener noreferrer')
    await expect(first).toHaveAttribute('target', '_blank')

    // Evidence level filter: 10 claimed-only organisations.
    await userEvent.selectOptions(canvas.getByLabelText('Niveau de preuve'), 'C')
    await expect(within(table).getAllByRole('row')).toHaveLength(11)
    await userEvent.selectOptions(canvas.getByLabelText('Niveau de preuve'), '')

    // Search by provider name.
    await userEvent.type(canvas.getByRole('searchbox'), 'Prestataire fictif')
    await expect(within(table).getAllByRole('row')).toHaveLength(7)
    await userEvent.clear(canvas.getByRole('searchbox'))
    await expect(within(table).getAllByRole('row')).toHaveLength(31)
  },
}

export const Paginated: Story = {
  args: { pageSize: 10 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const table = canvas.getByRole('table')
    await expect(within(table).getAllByRole('row')).toHaveLength(11)
    await expect(canvas.getByText(/Page 1 sur 3/)).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Suivant' }))
    await expect(canvas.getByText(/Page 2 sur 3/)).toBeInTheDocument()
  },
}

export const Dark: Story = {
  parameters: { backgrounds: { default: 'dark' } },
}

// Host pages may style bare elements, like the site's article prose does with
// `.prose[data-v-…] li` (specificity 0,2,1). The component must keep its own sizes.
export const InsideArticle: Story = {
  decorators: [() => ({
    setup() {
      const style = document.createElement('style')
      style.textContent = '.prose[data-host] li { font-size: 20px; line-height: 2; } .prose[data-host] ul { display: flex; gap: 24px; margin-left: 40px; } .prose[data-host] p { font-size: 20px; margin-bottom: 40px; }'
      document.head.appendChild(style)
    },
    template: '<div class="prose" data-host><story /></div>',
  })],
  play: async ({ canvasElement }) => {
    const legendItem = canvasElement.querySelector('.legend li') as HTMLElement
    await expect(getComputedStyle(legendItem).fontSize).toBe('13px')
    await expect(getComputedStyle(legendItem.parentElement!).display).toBe('grid')
    const hint = canvasElement.querySelector('.side .hint') as HTMLElement
    await expect(getComputedStyle(hint).fontSize).toBe('13px')
  },
}

export const FullScreen: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Plein écran' })
    await expect(button).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(button)
    const exit = await canvas.findByRole('button', { name: 'Quitter le plein écran' })
    await expect(exit).toHaveAttribute('aria-pressed', 'true')
    // Either the native Fullscreen API or the window-covering fallback is active.
    const sky = canvasElement.querySelector('.sky') as HTMLElement
    await expect(document.fullscreenElement === sky || sky.classList.contains('sky--expanded')).toBe(true)
    await userEvent.click(exit)
    await expect(await canvas.findByRole('button', { name: 'Plein écran' })).toHaveAttribute('aria-pressed', 'false')
    await expect(sky.classList.contains('sky--expanded')).toBe(false)
    await expect(document.documentElement.style.overflow).toBe('')
  },
}
