<template>
  <el-input v-bind="$attrs" style="width: 100%">
    <template v-for="(_, name) in $slots" #[name]="scopedData">
      <slot :name="name" v-bind="scopedData"></slot>
    </template>
  </el-input>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
.el-input {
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
  color: black;
  flex-grow: 1;
  font-size: inherit;
  height: var(--el-input-inner-height);
  line-height: var(--el-input-inner-height);
  outline: none;
  padding: 0;
  width: 100%;
    height: 2rem !important;
    font-size: 0.875rem !important;
}
:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px var(--el-input-hover-border-color) inset;
}

:deep(.el-input.is-disabled .el-input__wrapper) {
  background-color: rgba(0, 0, 0, 0.2) !important;
  box-shadow: 0 0 0 1px rgba(80, 158, 255, 0.5) inset !important;
  cursor: not-allowed;
  pointer-events: none;

}
:deep(.el-textarea__inner) {
  -webkit-appearance: none;
  background-color: transparent;
  background-image: none;
  border: none;
  border-radius: var(--el-input-border-radius, var(--el-border-radius-base));
  box-shadow: 0 0 0 0.0625rem rgba(80, 158, 255, 0.5) inset;
  box-sizing: border-box;
  color: black;
  display: block;
  font-family: inherit;
  font-size: inherit;
  line-height: 1.5;
  padding: 0.3125rem 0.6875rem;
  position: relative;
  resize: vertical;
  transition: var(--el-transition-box-shadow);
  width: 100%;
  font-size: 0.875rem !important;
}
</style>
