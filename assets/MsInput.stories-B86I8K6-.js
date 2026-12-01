import{d as S,u as k,c as s,t as A,a as h,b as F,m as x,e as r,l as q,o as n}from"./iframe-CgzQN1HS.js";import{_ as X}from"./_plugin-vue_export-helper-DlAUqK2U.js";import"./preload-helper-PPVm8Dsz.js";const B=["for"],M=["id","aria-invalid","aria-describedby","type","placeholder","value","disabled"],_=["id"],O=["id"],p=S({inheritAttrs:!1,__name:"MsInput",props:{modelValue:{},label:{},placeholder:{},hint:{},error:{},disabled:{type:Boolean,default:!1},type:{default:"text"},id:{default:void 0}},emits:["update:modelValue"],setup(e,{emit:a}){const E=e,V=a,b=k(),H=q(),v=r(()=>E.id??H),y=r(()=>`${v.value}-message`),N=r(()=>({class:b.class,style:b.style})),R=r(()=>{const{class:D,style:g,...f}=b;return f});return(D,g)=>(n(),s("div",x({class:"ms-field"},N.value),[e.label?(n(),s("label",{key:0,class:"ms-field__label",for:v.value},A(e.label),9,B)):h("",!0),F("input",x(R.value,{id:v.value,class:["ms-input",{"ms-input--error":e.error}],"aria-invalid":e.error?"true":void 0,"aria-describedby":e.error||e.hint?y.value:void 0,type:e.type,placeholder:e.placeholder,value:e.modelValue,disabled:e.disabled,onInput:g[0]||(g[0]=f=>V("update:modelValue",f.target.value))}),null,16,M),e.error?(n(),s("span",{key:1,id:y.value,class:"ms-field__error"},A(e.error),9,_)):e.hint?(n(),s("span",{key:2,id:y.value,class:"ms-field__hint"},A(e.hint),9,O)):h("",!0)],16))}}),I=X(p,[["__scopeId","data-v-e66914fe"]]);p.__docgenInfo=Object.assign({displayName:p.name??p.__name},{exportName:"default",displayName:"MsInput",description:"",tags:{},props:[{name:"modelValue",required:!1,type:{name:"string"}},{name:"label",required:!1,type:{name:"string"}},{name:"placeholder",required:!1,type:{name:"string"}},{name:"hint",required:!1,type:{name:"string"}},{name:"error",required:!1,type:{name:"string"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"type",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"'text'"}},{name:"id",description:"Input id. Generated when omitted, so the label is always linked to its field.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:modelValue",type:{names:["string"]}}],sourceFiles:["/home/runner/work/meridian-synergy-ui/meridian-synergy-ui/src/components/MsInput/MsInput.vue"]});const{expect:t,within:w}=__STORYBOOK_MODULE_TEST__,W={title:"Components/MsInput",component:I,tags:["autodocs"],argTypes:{type:{control:"select",options:["text","email","password","number"]}}},l={args:{label:"Nom de la mission",placeholder:"Ex: Inspection A47"}},o={args:{label:"Zone de vol",placeholder:"48.8566° N, 2.3522° E",hint:"Format: latitude° N/S, longitude° E/W"}},i={args:{label:"Référence client",modelValue:"REF-INVALID",error:"Format invalide — utilisez REF-AAAA-XXXXX."}},c={args:{label:"Altitude maximale",modelValue:"120 m (limité par SORA)",disabled:!0}},d={args:{label:"Nom de la mission",placeholder:"Ex: Inspection A47"},parameters:{backgrounds:{default:"dark"}}},m={args:{label:"Adresse e-mail",type:"email",hint:"Un lien de connexion y sera envoyé."},render:e=>({components:{MsInput:I},setup:()=>({args:e}),template:'<MsInput v-bind="args" name="email" autocomplete="email" required class="custom-root" />'}),play:async({canvasElement:e})=>{const a=w(e).getByLabelText("Adresse e-mail");await t(a).toHaveAttribute("autocomplete","email"),await t(a).toHaveAttribute("name","email"),await t(a).toBeRequired(),await t(a).toHaveAccessibleDescription("Un lien de connexion y sera envoyé."),await t(a.closest(".ms-field")).toHaveClass("custom-root"),await t(a).not.toHaveClass("custom-root")}},u={args:{label:"Référence",modelValue:"X",error:"Format invalide."},play:async({canvasElement:e})=>{const a=w(e).getByLabelText("Référence");await t(a).toHaveAttribute("aria-invalid","true"),await t(a).toHaveAccessibleDescription("Format invalide.")}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Nom de la mission',
    placeholder: 'Ex: Inspection A47'
  }
}`,...l.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Zone de vol',
    placeholder: '48.8566° N, 2.3522° E',
    hint: 'Format: latitude° N/S, longitude° E/W'
  }
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Référence client',
    modelValue: 'REF-INVALID',
    error: 'Format invalide — utilisez REF-AAAA-XXXXX.'
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Altitude maximale',
    modelValue: '120 m (limité par SORA)',
    disabled: true
  }
}`,...c.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Nom de la mission',
    placeholder: 'Ex: Inspection A47'
  },
  parameters: {
    backgrounds: {
      default: 'dark'
    }
  }
}`,...d.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Adresse e-mail',
    type: 'email',
    hint: 'Un lien de connexion y sera envoyé.'
  },
  render: args => ({
    components: {
      MsInput
    },
    setup: () => ({
      args
    }),
    template: '<MsInput v-bind="args" name="email" autocomplete="email" required class="custom-root" />'
  }),
  play: async ({
    canvasElement
  }) => {
    const input = within(canvasElement).getByLabelText('Adresse e-mail');
    await expect(input).toHaveAttribute('autocomplete', 'email');
    await expect(input).toHaveAttribute('name', 'email');
    await expect(input).toBeRequired();
    await expect(input).toHaveAccessibleDescription('Un lien de connexion y sera envoyé.');
    // class stays on the wrapper, where existing consumers put it.
    await expect(input.closest('.ms-field')).toHaveClass('custom-root');
    await expect(input).not.toHaveClass('custom-root');
  }
}`,...m.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Référence',
    modelValue: 'X',
    error: 'Format invalide.'
  },
  play: async ({
    canvasElement
  }) => {
    const input = within(canvasElement).getByLabelText('Référence');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Format invalide.');
  }
}`,...u.parameters?.docs?.source}}};const U=["Default","WithHint","WithError","Disabled","Dark","Accessible","ErrorIsAnnounced"];export{m as Accessible,d as Dark,l as Default,c as Disabled,u as ErrorIsAnnounced,i as WithError,o as WithHint,U as __namedExportsOrder,W as default};
