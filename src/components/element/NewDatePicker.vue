<template>
  <div class="datePickerLayout">
    <el-date-picker v-bind="$attrs" size="small">
      <template v-for="(_, name) in $slots" #[name]="scopedData">
        <slot :name="name" v-bind="scopedData"></slot>
      </template>
    </el-date-picker>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
.datePickerLayout {
  --bg-color: transparent;
  --border-color: rgba(80, 158, 255, 0.5);
  --hover-border-color: rgba(80, 158, 255, 0.9);
  width: 100%;
  height: 100%;
}

:deep(.el-date-editor) {
  --el-date-editor-width: 100%;
  --el-date-editor-font-size: 0.875rem;
  display: inline-block;
  position: relative;
  vertical-align: middle;
  width: var(--el-date-editor-width);
}

:deep(.el-date-editor .el-range-input) {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background-color: transparent;
  border: none;
  color: rgb(97, 97, 97);
  display: inline-block;
  font-size: var(--el-date-editor-font-size);
  height: 1.5rem;
  line-height: 1.5rem;
  margin: 0;
  outline: none;
  padding: 0;
  text-align: center;
  width: 39%;
}

:deep(.el-date-editor .el-range-separator) {
  color: var(--el-text-color-placeholder);
  font-size: var(--el-date-editor-font-size);
}

:deep(.el-input__wrapper) {
  align-items: center;
  background-color: var(--bg-color);
  background-image: none;
  border-radius: 0.125rem;
  box-shadow: 0 0 0 0.0625rem var(--border-color) inset;
  cursor: text;
  display: inline-flex;
  flex-grow: 1;
  font-size: var(--el-date-editor-font-size);
  gap: 0.375rem;
  line-height: 1.5rem;
  min-height: 2rem;
  padding: 0.25rem 0.75rem;
  position: relative;
  text-align: left;
  transform: translateZ(0);
  transition: var(--el-transition-box-shadow);
}

:deep(.el-date-editor.el-input__wrapper) {
  box-shadow: 0 0 0 0.0625rem var(--border-color) inset;
}

:deep(.el-date-editor.el-input__wrapper:hover) {
  box-shadow: 0 0 0 0.0625rem var(--hover-border-color) inset;
}

:deep(.el-date-editor.is-focused .el-input__wrapper) {
  box-shadow: 0 0 0 0.0625rem var(--hover-border-color) inset;
}

:deep(.el-date-editor.is-disabled .el-input__wrapper) {
  background-color: rgba(0, 0, 0, 0.2);
  box-shadow: 0 0 0 0.0625rem var(--border-color) inset;
  cursor: not-allowed;
  pointer-events: none;
}
</style>