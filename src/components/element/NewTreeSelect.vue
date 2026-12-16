<template>
  <div class="treeSelectLayout">
    <el-tree-select popper-class="new-tree-select-popper" v-bind="$attrs">
      <template v-for="(_, name) in $slots" :key="name" #[name]="scopedData">
        <slot :name="name" v-bind="scopedData"></slot>
      </template>
    </el-tree-select>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
.treeSelectLayout {
  --bg-color: transparent;
  --border-color: rgba(80, 158, 255, 0.5);
  --hover-border-color: rgba(80, 158, 255, 0.8);
  width: 100%;
  height: 100%;
}

.el-select {
  --el-select-border-color-hover: var(--hover-border-color);
  --el-select-disabled-color: var(--el-disabled-text-color);
  --el-select-disabled-border: var(--el-disabled-border-color);
  --el-select-font-size: var(--el-font-size-base);
  --el-select-close-hover-color: var(--el-text-color-secondary);
  --el-select-input-color: rgb(97, 97, 97);
  --el-select-multiple-input-color: var(--el-text-color-regular);
  --el-select-input-focus-border-color: var(--el-color-primary);
  --el-select-input-font-size: 0.875rem;
  --el-select-width: 100%;
  display: inline-block;
  position: relative;
  vertical-align: middle;
  width: var(--el-select-width);
}

:deep(.el-select__wrapper) {
  align-items: center;
  background-color: transparent;
  border-radius: 0.125rem;
  box-shadow: 0 0 0 0.0625rem var(--border-color) inset;
  box-sizing: border-box;
  cursor: pointer;
  display: flex;
  font-size: 0.875rem;
  gap: 0.375rem;
  line-height: 1.5rem;
  min-height: 2rem;
  padding: 0.25rem 0.75rem;
  position: relative;
  text-align: left;
  transform: translateZ(0);
  transition: var(--el-transition-duration);
}

:deep(.el-select__wrapper.is-focused),
:deep(.el-select__wrapper:hover) {
  box-shadow: 0 0 0 0.0625rem var(--hover-border-color) inset;
}
:deep(.el-select__input) {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background-color: transparent;
  border: none;
  color: #ffffff;
  font-family: inherit;
  font-size: inherit;
  height: 1.5rem;
  outline: none;
  padding: 0;
  width: 100%;
}
:deep(.el-select__placeholder) {
  color: var(--el-input-text-color, var(--el-select-input-color));
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 100%;
  z-index: -1;
}
:deep(.el-select__placeholder.is-transparent) {
  color: var(--el-text-color-placeholder);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}
:deep(.el-tag) {
  height: 100%;
}

// :deep(.el-tag.el-tag--info) {
//   --el-tag-bg-color: rgba(8, 255, 246, 0.2);
//   --el-tag-border-color: rgba(8, 255, 246, 0.3);
//   --el-tag-text-color: #fafafa;
//   --el-tag-hover-color: var(--el-tag-text-color);
// }
</style>

<!-- 下拉树形面板通过 teleport 挂载到 body，需使用全局样式 -->
<style lang="scss">
.new-tree-select-popper {
  .el-tree {
    background: transparent;
    color: var(--el-text-color-regular);
    font-size: 0.875rem;
  }

  .el-select-dropdown__item {
    height: 2rem;
    line-height: 2rem;
    padding: 0 2rem 0 0.625rem;
    font-size: 0.875rem;
  }

  .el-tree-node__content {
    height: 2rem;
    align-items: center;
    border-radius: 0.125rem;
  }

  .el-tree-node__content:hover {
    background-color: rgba(80, 158, 255, 0.15);
  }

  .el-tree-node.is-current > .el-tree-node__content {
    background-color: rgba(80, 158, 255, 0.2);
    color: var(--el-color-primary);
  }

  .el-tree-node__expand-icon {
    color: var(--el-text-color-regular);
    font-size: 0.75rem;
    padding: 0.375rem;
  }

  .el-tree-node__label {
    font-size: 0.875rem;
  }

  .el-select-dropdown__empty {
    padding: 0.625rem 0;
    font-size: 0.875rem;
  }
}
</style>
