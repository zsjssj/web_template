<template>
  <el-form-item class="new-form-item" v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="scopedData">
      <slot :name="name" v-bind="scopedData"></slot>
    </template>
  </el-form-item>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
.el-form--inline .el-form-item {
  display: inline-flex;
  margin-right: 0rem;
  vertical-align: middle;
  align-items: center;
}
.el-form-item {
  display: flex;
  --font-size: 0.875rem;
  margin-bottom: 0rem;
  :deep(.el-form-item__label){
    font-size: var(--font-size);
    margin-right: 0.25rem;
  }
}
</style>
