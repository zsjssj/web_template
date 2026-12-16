<template>
  <div class="selectLayout">
    <el-cascader ref="cascaderRef" v-bind="$attrs">
      <template v-for="(_, name) in $slots" :key="name" #[name]="scopedData">
        <slot :name="name" v-bind="scopedData"></slot>
      </template>
    </el-cascader>
  </div>
</template>

<script lang="ts" setup>
import { type CascaderInstance } from 'element-plus'
const cascaderRef = useTemplateRef<CascaderInstance>('cascaderRef')
defineExpose({
  togglePopperVisible: (val: any) => cascaderRef.value!.togglePopperVisible(val)
})
</script>

<style scoped lang="scss">
.selectLayout {
  width: 100%;
  height: 100%;
}
.el-cascader {
  width: 100%;
  height: 100%;
  --el-cascader-menu-text-color: var(--el-text-color-regular);
  --el-cascader-menu-selected-text-color: var(--el-color-primary);
  --el-cascader-menu-fill: var(--el-bg-color-overlay);
  --el-cascader-menu-font-size: var(--el-font-size-base);
  --el-cascader-menu-radius: var(--el-border-radius-base);
  --el-cascader-menu-border: solid 1px rgba(80, 158, 255, 0.5);
  --el-cascader-menu-shadow: var(--el-box-shadow-light);
  --el-cascader-node-background-hover: var(--el-fill-color-light);
  --el-cascader-node-color-disabled: var(--el-text-color-placeholder);
  --el-cascader-color-empty: var(--el-text-color-placeholder);
  --el-cascader-tag-background: var(--el-fill-color);
  display: inline-block;
  font-size: var(--el-font-size-base);
  line-height: 2rem;
  outline: none;
  position: relative;
  vertical-align: middle;
}

:deep(.el-input) {
  --el-input-text-color: var(--el-text-color-regular);
  --el-input-border: 0.0625rem solid var(--el-input-border-color);
  --el-input-hover-border: 0.0625rem solid var(--el-input-hover-border-color);
  --el-input-focus-border: var(--el-color-primary);
  --el-input-transparent-border: 0 0 0 0.0625rem transparent inset;
  --el-input-border-color: rgba(80, 158, 255, 0.5);
  --el-input-border-radius: 0.125rem;
  --el-input-bg-color: transparent;
  --el-input-icon-color: var(--el-text-color-placeholder);
  --el-input-placeholder-color: var(--el-text-color-placeholder);
  --el-input-hover-border-color: rgba(80, 158, 255, 0.9);
  --el-input-clear-hover-color: var(--el-input-hover-border-color);
  --el-input-focus-border-color: var(--el-input-hover-border-color);
  --el-input-width: 100%;
  --el-input-height: var(--el-component-size);
  box-sizing: border-box;
  display: inline-flex;
  font-size: var(--el-font-size-base);
  line-height: var(--el-input-height);
  position: relative;
  vertical-align: middle;
  width: var(--el-input-width);
}

:deep(.el-input__wrapper) {
  align-items: center;
  background-color: var(--el-input-bg-color);
  background-image: none;
  border-radius: var(--el-input-border-radius, var(--el-border-radius-base));
  box-shadow: 0 0 0 0.0625rem var(--el-input-border-color, var(--el-border-color)) inset;
  cursor: text;
  display: inline-flex;
  flex-grow: 1;
  justify-content: center;
  padding: 0.0625rem 0.6875rem;
  transform: translateZ(0);
  transition: var(--el-transition-box-shadow);
}

:deep(.el-input__inner) {
  -webkit-appearance: none;
  background: none;
  border: none;
  box-sizing: border-box;
  color: rgb(255, 255, 255);
  flex-grow: 1;
  font-size: inherit;
  height: var(--el-input-inner-height);
  line-height: var(--el-input-inner-height);
  outline: none;
  padding: 0;
  width: 100%;
}
:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px var(--el-input-hover-border-color) inset;
}
</style>
