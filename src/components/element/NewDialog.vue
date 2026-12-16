<template>
  <el-dialog v-bind="$attrs">
    <template v-for="(_, name) in $slots" :key="name" #[name]="scopedData">
      <slot :name="name" v-bind="scopedData"></slot>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup></script>

<style lang="scss">
.el-dialog {
  padding: 0;

  .el-dialog__header {
    background-color: rgba(223, 228, 239, 0.3);
    padding: 0.5rem 0rem 0.5rem 1rem;
  }

  .el-dialog__footer {
    padding-bottom: 1rem;
    padding-right: 1rem;
  }

  .el-dialog__body {
    padding: 1rem;
  }
}

// .el-dialog {
//   --el-dialog-width: 50%;
//   --el-dialog-margin-top: 15vh;
//   --el-dialog-bg-color: rgb(0, 23, 64);
//   --el-dialog-box-shadow: 0rem 0rem 1rem 0rem rgb(0, 0, 0);
//   --el-dialog-title-font-size: var(--el-font-size-large);
//   --el-dialog-content-font-size: 0.875rem;
//   --el-dialog-font-line-height: var(--el-font-line-height-primary);
//   --el-dialog-padding-primary: 1rem;
//   --el-dialog-border-radius: var(--el-border-radius-base);
//   background: var(--el-dialog-bg-color);
//   border-radius: var(--el-dialog-border-radius);
//   box-shadow: var(--el-dialog-box-shadow);
//   box-sizing: border-box;
//   margin: var(--el-dialog-margin-top, 15vh) auto 50px;
//   overflow-wrap: break-word;
//   padding: 0;
//   position: relative;
//   width: var(--el-dialog-width, 50%);
// }
// .el-dialog__header {
//   background: linear-gradient(
//     270deg,
//     rgba(0, 99, 255, 0.2),
//     rgb(0, 99, 255) 35.878%,
//     rgb(0, 99, 255) 57.252%,
//     rgba(0, 99, 255, 0.2) 100%
//   );
//   padding: calc(var(--el-dialog-padding-primary) / 2);
// }
// .el-dialog__title {
//   color: rgb(255, 255, 255);
//   font-size: var(--el-dialog-title-font-size);
//   line-height: var(--el-dialog-font-line-height);
// }

// .el-dialog__body {
//   padding: var(--el-dialog-padding-primary);
//   color: var(--el-text-color-regular);
//   font-size: var(--el-dialog-content-font-size);
// }
// .el-dialog__footer {
//   box-sizing: border-box;
//   padding: var(--el-dialog-padding-primary);
//   text-align: right;
// }
</style>
