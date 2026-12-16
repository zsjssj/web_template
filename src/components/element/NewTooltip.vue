<template>
  <el-tooltip v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]>
      <slot :name="name" />
    </template>
  </el-tooltip>
</template>
<script lang="ts" setup></script>
<style lang="scss">
.el-tooltip__popper {
  --el-tooltip-bg-color: var(--el-text-color-primary);
  --el-tooltip-text-color: var(--el-color-white);
  --el-tooltip-border-color: var(--el-border-color);
  --el-tooltip-border-radius: 0.25rem; /* 4px */

  padding: 0.625rem 0.9375rem !important; /* 10px 15px */
  font-size: 0.75rem !important; /* 12px */
  line-height: 1.2 !important;
  border-radius: var(--el-tooltip-border-radius) !important;
  max-width: 25rem !important; /* 400px */

  &.is-dark {
    background: var(--el-tooltip-bg-color) !important;
    color: var(--el-tooltip-text-color) !important;
    border: 0.0625rem solid var(--el-tooltip-bg-color) !important; /* 1px */
  }

  &.is-light {
    background: var(--el-color-white) !important;
    border: 0.0625rem solid var(--el-tooltip-border-color) !important; /* 1px */
    color: var(--el-text-color-primary) !important;
  }

  .el-popper__arrow {
    &::before {
      border-width: 0.375rem !important; /* 6px */
    }
  }
}

/* 覆盖 Element Plus 内联样式 */
.el-tooltip__popper[data-popper-placement] {
  font-size: 0.75rem !important; /* 12px */
}

/* 覆盖内容区域的字体大小 */
.el-tooltip__popper .el-popper__content {
  font-size: 0.75rem !important; /* 12px */
}
</style>
