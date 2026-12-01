import{d as o,c as l,g as i,b as d,t as c,p as m,n as u,o as g}from"./iframe-CgzQN1HS.js";import{M as p}from"./MsSpinner-kyu_Zawo.js";import{_ as f}from"./_plugin-vue_export-helper-DlAUqK2U.js";import"./preload-helper-PPVm8Dsz.js";const h={class:"ms-loading-state__label","aria-hidden":"true"},n=o({__name:"MsLoadingState",props:{label:{},minHeight:{default:"160px"},dark:{type:Boolean,default:!1}},setup(e){return(s,v)=>(g(),l("div",{class:u(["ms-loading-state",{"ms-loading-state--dark":e.dark}]),style:m({minHeight:e.minHeight})},[i(p,{label:e.label,dark:e.dark},null,8,["label","dark"]),d("span",h,c(e.label),1)],6))}}),y=f(n,[["__scopeId","data-v-4ce6602b"]]);n.__docgenInfo=Object.assign({displayName:n.name??n.__name},{exportName:"default",displayName:"MsLoadingState",description:"",tags:{},props:[{name:"label",required:!0,type:{name:"string"}},{name:"minHeight",description:"Reserved height, so the layout does not jump when content arrives.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"'160px'"}},{name:"dark",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],sourceFiles:["/home/runner/work/meridian-synergy-ui/meridian-synergy-ui/src/components/MsLoadingState/MsLoadingState.vue"]});const{expect:r,within:b}=__STORYBOOK_MODULE_TEST__,C={title:"Components/MsLoadingState",component:y,tags:["autodocs"]},a={args:{label:"Chargement des données…"},play:async({canvasElement:e})=>{const s=b(e);await r(s.getAllByRole("status")).toHaveLength(1),await r(s.getByRole("status")).toHaveTextContent("Chargement des données…")}},t={args:{label:"Chargement des données…",dark:!0},parameters:{backgrounds:{default:"dark"}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Chargement des données…'
  },
  // One announcement only: the visible label is hidden from assistive technologies,
  // the spinner's status carries it.
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('status')).toHaveLength(1);
    await expect(canvas.getByRole('status')).toHaveTextContent('Chargement des données…');
  }
}`,...a.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Chargement des données…',
    dark: true
  },
  parameters: {
    backgrounds: {
      default: 'dark'
    }
  }
}`,...t.parameters?.docs?.source}}};const B=["Default","Dark"];export{t as Dark,a as Default,B as __namedExportsOrder,C as default};
