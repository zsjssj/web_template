<template>
  <el-form ref="elFormRef" class="new-form" v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="scopedData">
      <slot :name="name" v-bind="scopedData"></slot>
    </template>
  </el-form>
</template>

<script lang="ts" setup>
import { type FormInstance } from "element-plus";
const elFormRef = useTemplateRef<FormInstance>("elFormRef");
const validate = (...args: any[]) => elFormRef.value?.validate?.(...args);
const resetFields = () => elFormRef.value?.resetFields?.();
const clearValidate = (props?: string | string[]) => elFormRef.value?.clearValidate?.(props);

defineExpose({
  validate,
  resetFields,
  clearValidate,
});
</script>

<style scoped lang="scss">
:deep(.new-form) {
  --el-form-label-font-size: 0.875rem;
}
.demo-form-inline {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
}
.el-form-item {
  align-items: center !important;
}
:deep(.el-form--inline .el-form-item) {
  display: inline-flex;
  margin-right: 2rem;
  vertical-align: middle;
  font-size: 0.875rem;
}
:deep(.el-form-item) {
  display: flex;
  --font-size: 0.875rem;
  margin-bottom: 0.5rem;
}
</style>
