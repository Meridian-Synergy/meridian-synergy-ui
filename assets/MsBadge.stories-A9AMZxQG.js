import{M as g}from"./MsBadge-Dy4WyGpj.js";import"./iframe-CgzQN1HS.js";import"./preload-helper-PPVm8Dsz.js";import"./_plugin-vue_export-helper-DlAUqK2U.js";const{expect:d}=__STORYBOOK_MODULE_TEST__,y={title:"Components/MsBadge",component:g,tags:["autodocs"],argTypes:{variant:{control:"select",options:["active","inactive","pending","alert","warning","navy","sky","orange"]}}},a={args:{label:"Actif",variant:"active"}},e={args:{label:"Inactif",variant:"inactive"}},r={args:{label:"En cours",variant:"pending"}},t={args:{label:"Alerte",variant:"alert"}},s={args:{label:"Attention",variant:"warning"}},n={args:{label:"SORA",variant:"navy",dot:!1}},o={args:{label:"PDRA G-1",variant:"sky",dot:!1}},c={args:{label:"Actif",variant:"active"},parameters:{backgrounds:{default:"dark"}}},l={render:()=>({components:{MsBadge:g},template:'<div><MsBadge label="Actif" variant="active" /> <MsBadge label="Ciel" variant="sky" :dot="true" /> <MsBadge label="Sans" variant="active" :dot="false" /></div>'}),play:async({canvasElement:m})=>{const i=m.querySelectorAll(".ms-badge");await d(i[0].querySelector(".ms-badge__dot")).not.toBeNull(),await d(i[1].querySelector(".ms-badge__dot")).toBeNull(),await d(i[2].querySelector(".ms-badge__dot")).toBeNull()}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Actif',
    variant: 'active'
  }
}`,...a.parameters?.docs?.source}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Inactif',
    variant: 'inactive'
  }
}`,...e.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'En cours',
    variant: 'pending'
  }
}`,...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Alerte',
    variant: 'alert'
  }
}`,...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Attention',
    variant: 'warning'
  }
}`,...s.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'SORA',
    variant: 'navy',
    dot: false
  }
}`,...n.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'PDRA G-1',
    variant: 'sky',
    dot: false
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Actif',
    variant: 'active'
  },
  parameters: {
    backgrounds: {
      default: 'dark'
    }
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      MsBadge
    },
    template: '<div><MsBadge label="Actif" variant="active" /> <MsBadge label="Ciel" variant="sky" :dot="true" /> <MsBadge label="Sans" variant="active" :dot="false" /></div>'
  }),
  play: async ({
    canvasElement
  }) => {
    const badges = canvasElement.querySelectorAll('.ms-badge');
    await expect(badges[0]!.querySelector('.ms-badge__dot')).not.toBeNull();
    await expect(badges[1]!.querySelector('.ms-badge__dot')).toBeNull();
    await expect(badges[2]!.querySelector('.ms-badge__dot')).toBeNull();
  }
}`,...l.parameters?.docs?.source}}};const S=["Active","Inactive","Pending","Alert","Warning","Navy","Sky","Dark","DotOnStatusOnly"];export{a as Active,t as Alert,c as Dark,l as DotOnStatusOnly,e as Inactive,n as Navy,r as Pending,o as Sky,s as Warning,S as __namedExportsOrder,y as default};
