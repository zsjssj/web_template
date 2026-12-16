<template>
  <el-input-number v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="scopedData">
      <slot :name="name" v-bind="scopedData"></slot>
    </template>
  </el-input-number>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
:deep(.el-input-number) {
  /* 统一提取高度变量 */
  --el-input-inner-height: 2rem !important;                /* 32px */
  --el-input-number-width: 11.25rem !important;           /* 180px */
  --el-input-height: var(--el-input-inner-height);
  --el-component-size: var(--el-input-inner-height);

  width: var(--el-input-number-width);
  height: var(--el-input-inner-height);
  line-height: var(--el-input-inner-height);

  /* 左右加减按钮 */
  .el-input-number__decrease,
  .el-input-number__increase {
    width: var(--el-input-inner-height) !important;       /* 正方形化 */
    height: auto !important;
    top: 0 !important;
    bottom: 0 !important;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;

    .el-icon {
      font-size: 0.875rem !important;                      /* 14px */
    }
  }

  /* 输入框包裹层 */
  &.el-input,
  .el-input__wrapper {
    min-height: 0 !important;
    height: 100% !important;
    box-sizing: border-box;
  }

  /* 避让两侧按钮的缩进空间 */
  .el-input__wrapper {
    padding-left: calc(var(--el-input-inner-height) + 0.5rem) !important;
    padding-right: calc(var(--el-input-inner-height) + 0.5rem) !important;
  }

  /* 真实文本域 */
  .el-input__inner {
    font-size: 0.875rem !important;                        /* 14px */
    height: 100% !important;
    line-height: 100% !important;
    text-align: center;
  }
}

:deep(.el-input--small) {
  --el-input-inner-height: 1.5rem !important;               /* 24px */
  --el-input-number-width: 9.375rem !important;            /* 150px */
  
  --el-input-height: var(--el-input-inner-height);
  --el-component-size-small: var(--el-input-inner-height);
  --el-component-size: var(--el-input-inner-height);

  width: var(--el-input-number-width);
  height: var(--el-input-inner-height);

  /* 按钮尺寸及图标缩放 */
  .el-input-number__decrease,
  .el-input-number__increase {
    width: var(--el-input-inner-height) !important;
    
    .el-icon {
      font-size: 0.75rem !important;                       /* 12px */
    }
  }

  /* 文字域缩放 */
  .el-input__inner {
    font-size: 0.75rem !important;                         /* 12px */
  }
}

:deep(.el-input--large) {
  --el-input-inner-height: 2.5rem !important;               /* 40px */
  --el-input-number-width: 12.5rem !important;             /* 200px */
  
  --el-input-height: var(--el-input-inner-height);
  --el-component-size-large: var(--el-input-inner-height);
  --el-component-size: var(--el-input-inner-height);

  width: var(--el-input-number-width);
  height: var(--el-input-inner-height);

  /* 按钮尺寸及图标缩放 */
  .el-input-number__decrease,
  .el-input-number__increase {
    width: var(--el-input-inner-height) !important;
    
    .el-icon {
      font-size: 1rem !important;                          /* 16px */
    }
  }

  /* 文字域缩放 */
  .el-input__inner {
    font-size: 1rem !important;                            /* 16px */
  }
}
</style>