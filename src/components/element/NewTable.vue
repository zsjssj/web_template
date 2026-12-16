<template>
  <el-table ref="tableRef" v-bind="$attrs">
    <template v-for="(_, name) in $slots" :key="name" #[name]="scopedData">
      <slot :name="name" v-bind="scopedData"></slot>
    </template>
  </el-table>
</template>
<script lang="ts" setup>
import { type TableInstance } from "element-plus";
const tableRef = useTemplateRef<TableInstance>("tableRef");

const methodNames = [
  "toggleRowSelection",
  "clearSelection",
  "setCurrentRow",
  "doLayout",
  "sort",
  "clearSort",
  "toggleAllSelection",
  "scrollTo",
  "setMaxHeight",
] as const;

type TableMethodName = (typeof methodNames)[number];

const exposedMethods = Object.fromEntries(
  methodNames.map((name) => [name, (...args: any[]) => (tableRef.value as any)?.[name]?.(...args)]),
) as Record<TableMethodName, (...args: any[]) => any>;

defineExpose(exposedMethods);
</script>
<style scoped lang="scss">
.el-table {
  // --el-table-border-color: rgb(72, 143, 255);
  --el-table-border: 0.0625rem solid var(--el-table-border-color);
  --el-table-text-color: rgba(0, 0, 0, 0.85);
  --el-table-header-text-color: rgba(0, 0, 0, 0.85);
  --el-table-row-hover-bg-color: rgb(205, 223, 252);
  --el-table-current-row-bg-color: var(--el-color-primary-light-9);
  --el-table-header-bg-color: #dfe4ef;
  --el-table-fixed-box-shadow: var(--el-box-shadow-light);
  --el-table-bg-color: #fff;
  --el-table-tr-bg-color: #fff;
  --el-table-expanded-cell-bg-color: rgba(0, 99, 255, 0.1);
  --el-table-fixed-left-column: inset 10px 0 10px -10px rgba(0, 0, 0, 0.15);
  --el-table-fixed-right-column: inset -10px 0 10px -10px rgba(0, 0, 0, 0.15);
  --el-font-size-base: 0.875rem;

  --el-fill-color-lighter: rgb(231, 234, 241);

  --el-table-index: var(--el-index-normal);
  background-color: var(--el-table-bg-color);
  box-sizing: border-box;
  color: var(--el-table-text-color);
  font-size: var(--el-font-size-base);
  height: -moz-fit-content;
  height: fit-content;
  max-width: 100%;
  overflow: hidden;
  position: relative;
  width: 100%;
}

:deep(.el-table td.el-table__cell),
:deep(.el-table th.el-table__cell.is-leaf) {
  border-bottom: none;
  line-height: 1.45rem;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell) {
  background: rgba(223, 228, 239);
}
.el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell {
  background: var(--el-fill-color-lighter);
}

:deep(.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) {
  background-color: var(--el-table-row-hover-bg-color);
}
:deep(.cell) {
  line-height: 1.25rem;
}
:deep(.el-table-column--selection) {
  width: 5rem !important;
  .cell {
    height: 2rem;
    width: 5rem;
  }
  .el-checkbox__inner {
    width: 1rem !important;
    height: 1rem;
  }
}
</style>
