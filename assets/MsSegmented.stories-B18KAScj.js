import{d as _,c as p,F as H,r as V,n as w,o as v,t as E,q as h}from"./iframe-CgzQN1HS.js";import{_ as T}from"./_plugin-vue_export-helper-DlAUqK2U.js";import"./preload-helper-PPVm8Dsz.js";const C=["aria-label"],B=["aria-checked","tabindex","onClick","onKeydown"],u=_({__name:"MsSegmented",props:{modelValue:{},options:{},label:{},size:{default:"md"},dark:{type:Boolean,default:!1}},emits:["update:modelValue"],setup(e,{emit:l}){const t=e,m=l,g=h([]);function f(n){const a=t.options[n];a&&(m("update:modelValue",a.value),g.value[n]?.focus())}function S(n,a){const r=t.options.length-1,s={ArrowRight:a===r?0:a+1,ArrowDown:a===r?0:a+1,ArrowLeft:a===0?r:a-1,ArrowUp:a===0?r:a-1,Home:0,End:r};n.key in s&&(n.preventDefault(),f(s[n.key]))}return(n,a)=>(v(),p("div",{class:w(["ms-segmented",`ms-segmented--${e.size}`,{"ms-segmented--dark":e.dark}]),role:"radiogroup","aria-label":e.label},[(v(!0),p(H,null,V(e.options,(r,s)=>(v(),p("button",{key:String(r.value),ref_for:!0,ref_key:"buttons",ref:g,type:"button",role:"radio",class:w(["ms-segmented__option",{"ms-segmented__option--active":r.value===e.modelValue}]),"aria-checked":r.value===e.modelValue,tabindex:r.value===e.modelValue?0:-1,onClick:k=>f(s),onKeydown:k=>S(k,s)},E(r.label),43,B))),128))],10,C))}}),y=T(u,[["__scopeId","data-v-2bab331e"]]);u.__docgenInfo=Object.assign({displayName:u.name??u.__name},{exportName:"default",displayName:"MsSegmented",description:"",tags:{},props:[{name:"modelValue",required:!0,type:{name:"T"}},{name:"options",required:!0,type:{name:"Array",elements:[{name:"MsSegmentedOption",elements:[{name:"T"}]}]}},{name:"label",description:"Accessible name of the group (not displayed).",required:!0,type:{name:"string"}},{name:"size",required:!1,type:{name:"union",elements:[{name:'"sm"'},{name:'"md"'}]},defaultValue:{func:!1,value:"'md'"}},{name:"dark",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],events:[{name:"update:modelValue",type:{names:["T"]}}],sourceFiles:["/home/runner/work/meridian-synergy-ui/meridian-synergy-ui/src/components/MsSegmented/MsSegmented.vue"]});const{expect:o,userEvent:b,within:O}=__STORYBOOK_MODULE_TEST__,A=[{value:1,label:"24 h"},{value:3,label:"3 j"},{value:7,label:"7 j"},{value:30,label:"30 j"}],R={title:"Components/MsSegmented",component:y,tags:["autodocs"],argTypes:{size:{control:"select",options:["sm","md"]}},render:e=>({components:{MsSegmented:y},setup:()=>{const l=h(e.modelValue);return{args:e,value:l}},template:'<MsSegmented v-bind="args" v-model="value" />'})},i={args:{modelValue:1,options:A,label:"Période"},play:async({canvasElement:e})=>{const t=O(e).getAllByRole("radio");await o(t[0]).toHaveAttribute("aria-checked","true"),await o(t.filter(m=>m.tabIndex===0)).toHaveLength(1),await b.click(t[2]),await o(t[2]).toHaveAttribute("aria-checked","true"),await o(t[0]).toHaveAttribute("aria-checked","false"),await b.keyboard("{ArrowRight}"),await o(t[3]).toHaveAttribute("aria-checked","true"),await b.keyboard("{ArrowRight}"),await o(t[0]).toHaveAttribute("aria-checked","true"),await o(t[0]).toHaveFocus()}},d={args:{modelValue:"BTC",options:["BTC","ETH","SOL"].map(e=>({value:e,label:e})),label:"Coin",size:"sm"}},c={args:{modelValue:7,options:A,label:"Période",dark:!0},parameters:{backgrounds:{default:"dark"}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    modelValue: 1,
    options: periods,
    label: 'Période'
  },
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    const radios = canvas.getAllByRole('radio');
    await expect(radios[0]).toHaveAttribute('aria-checked', 'true');
    // Only the selected option is in the tab order.
    await expect(radios.filter(r => r.tabIndex === 0)).toHaveLength(1);
    await userEvent.click(radios[2]!);
    await expect(radios[2]).toHaveAttribute('aria-checked', 'true');
    await expect(radios[0]).toHaveAttribute('aria-checked', 'false');

    // Arrow keys move and select, and wrap around.
    await userEvent.keyboard('{ArrowRight}');
    await expect(radios[3]).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowRight}');
    await expect(radios[0]).toHaveAttribute('aria-checked', 'true');
    await expect(radios[0]).toHaveFocus();
  }
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    modelValue: 'BTC',
    options: ['BTC', 'ETH', 'SOL'].map(v => ({
      value: v,
      label: v
    })),
    label: 'Coin',
    size: 'sm'
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    modelValue: 7,
    options: periods,
    label: 'Période',
    dark: true
  },
  parameters: {
    backgrounds: {
      default: 'dark'
    }
  }
}`,...c.parameters?.docs?.source}}};const z=["Default","Small","Dark"];export{c as Dark,i as Default,d as Small,z as __namedExportsOrder,R as default};
