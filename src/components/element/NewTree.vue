<template>
  <div class="treeLayout">
    <el-tree ref="treeRef" v-bind="$attrs">
      <template v-for="(_, name) in $slots" #[name]="scopedData">
        <slot :name="name" v-bind="scopedData"></slot>
      </template>
    </el-tree>
  </div>
</template>

<script lang="ts" setup>
import { type TreeInstance } from 'element-plus'
const treeRef = useTemplateRef<TreeInstance>('treeRef')
defineExpose({
  filter: (val: any) => treeRef.value!.filter(val),
  getNode: (val: any) => treeRef.value!.getNode(val),
  setCurrentKey: (val: any) => treeRef.value!.setCurrentKey(val),
  updateKeyChildren: (val: any, val2: any) => treeRef.value!.updateKeyChildren(val, val2),
  setCheckedKeys: (val: any) => treeRef.value!.setCheckedKeys(val),
  getCheckedKeys: () => treeRef.value!.getCheckedKeys(),
})
</script>

<style scoped lang="scss">
.treeLayout {
  --border-color: rgba(80, 158, 255, 0.5);
  --hover-border-color: rgba(80, 158, 255, 0.8);
  width: 100%;
  height: 100%;
}

:deep(.el-tree) {
  background: transparent;
  color: var(--el-text-color-regular);
  font-size: 0.875rem;
}

:deep(.el-tree-node__content) {
  height: 2rem;
  align-items: center;
  border-radius: 0.125rem;
}

:deep(.el-tree-node__content:hover) {
  background-color: rgba(80, 158, 255, 0.15);
}

:deep(.el-tree-node.is-current > .el-tree-node__content) {
  background-color: rgba(80, 158, 255, 0.2);
  color: var(--el-color-primary);
}

:deep(.el-tree-node__expand-icon) {
  color: var(--el-text-color-regular);
  font-size: 0.75rem;
}
</style>
