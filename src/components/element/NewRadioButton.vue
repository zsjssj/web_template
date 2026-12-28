<template>
  <el-radio-button ref="radioButtonRef" v-bind="$attrs" :class="{ 'is-dark': props.isDark }">
    <template v-for="(_, name) in $slots" :key="name" #[name]="scopedData">
      <slot :name="name" v-bind="scopedData"></slot>
    </template>
  </el-radio-button>
</template>
<script lang="ts" setup>
// import { type RadioButtonInstance } from 'element-plus';
type Props = {
  isDark?: boolean;
};
const props = withDefaults(defineProps<Props>(), {
  isDark: false
});
// const radioButtonRef = useTemplateRef('radioButtonRef');
// function createProxy() {
//   return new Proxy({} as RadioButtonInstance, {
//     get(_, key) {
//       const instance = radioButtonRef.value as any;
//       const value = instance?.[key];
//       // 处理方法 this 绑定
//       if (typeof value === "function") return value.bind(instance);
//       return value;
//     },
//   });
// }
// const proxy = createProxy();
// defineExpose(proxy);
</script>

<style scoped lang="scss">
.is-dark {
  position: relative;
  :deep(.el-radio-button__inner) {
    background: #34393f;
    border-radius: 0;
    margin: 0;
    outline: none;
    padding: 0.5rem 1.25rem;
    font-size: 0.75rem;
    font-weight: 500;
    font-family: Inter;
  }
  &:not(:nth-last-of-type(1))::before {
    @include position(absolute, 0, 0, null, null);
    content: '';
    z-index: 1;
    width: 0.0625rem;
    height: 100%;
    background: #4d5156;
  }
}
</style>
