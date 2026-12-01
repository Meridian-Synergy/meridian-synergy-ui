import{M as o}from"./MsSpinner-kyu_Zawo.js";import"./iframe-CgzQN1HS.js";import"./preload-helper-PPVm8Dsz.js";import"./_plugin-vue_export-helper-DlAUqK2U.js";const{expect:c,within:m}=__STORYBOOK_MODULE_TEST__,u={title:"Components/MsSpinner",component:o,tags:["autodocs"],argTypes:{size:{control:"select",options:["sm","md","lg"]}}},e={args:{label:"Chargement…"},play:async({canvasElement:t})=>{const n=m(t).getByRole("status");await c(n).toHaveTextContent("Chargement…")}},a={args:{label:"Chargement…",size:"sm"}},s={args:{label:"Chargement…",size:"lg"}},r={args:{label:"Chargement…",dark:!0},parameters:{backgrounds:{default:"dark"}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Chargement…'
  },
  // The label must reach assistive technologies even though it is not visible.
  play: async ({
    canvasElement
  }) => {
    const status = within(canvasElement).getByRole('status');
    await expect(status).toHaveTextContent('Chargement…');
  }
}`,...e.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Chargement…',
    size: 'sm'
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Chargement…',
    size: 'lg'
  }
}`,...s.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Chargement…',
    dark: true
  },
  parameters: {
    backgrounds: {
      default: 'dark'
    }
  }
}`,...r.parameters?.docs?.source}}};const d=["Default","Small","Large","Dark"];export{r as Dark,e as Default,s as Large,a as Small,d as __namedExportsOrder,u as default};
