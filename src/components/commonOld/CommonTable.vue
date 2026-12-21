<template>
  <div class="table-wrapper" ref="tableRef">
    <div>
      <el-table
        ref="elTableRef"
        style="width: 100%"
        :data="tableData"
        :border="border"
        :stripe="stripe"
        :height="height || tableHeight"
        :highlight-current-row="highlightCurrentRow"
        :span-method="spanMethod"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
        @expand-change="handleExpandChange"
        :row-key="rowKey || 'id'"
        v-loading="loading"
        :tree-props="treeProps"
      >
        <el-table-column v-if="showExpand" type="expand" fixed="left">
          <template #default="{ row }">
            <slot name="expand" :row="row" />
          </template>
        </el-table-column>

        <el-table-column
          v-if="showSelection"
          :selectable="selectableFn"
          type="selection"
          width="55"
          align="center"
        />

        <el-table-column v-if="showIndex" type="index" width="60" label="序号" align="center" />

        <template v-for="col in visibleColumns" :key="col.prop || col.name">
          <template v-if="col.children && col.children.length">
            <el-table-column
              :label="col.name"
              :width="col.width"
              :min-width="col.minWidth"
              :fixed="col.fixed"
              :align="col.align || 'center'"
            >
              <template v-for="child in col.children" :key="child.prop || child.name">
                <template v-if="child.children && child.children.length">
                  <el-table-column
                    :label="child.name"
                    :width="child.width"
                    :min-width="child.minWidth"
                    :fixed="child.fixed"
                    :align="child.align || 'center'"
                  >
                    <template v-for="grandchild in child.children" :key="grandchild.prop">
                      <el-table-column
                        v-if="grandchild.tableSlot"
                        :prop="grandchild.prop"
                        :label="grandchild.name"
                        :width="grandchild.width"
                        :min-width="grandchild.minWidth"
                        :fixed="grandchild.fixed"
                        :align="grandchild.align || 'center'"
                      >
                        <template #default="{ row, $index }">
                          <slot :name="grandchild.prop" :row="row" :index="$index" />
                        </template>
                      </el-table-column>
                      <el-table-column
                        v-else
                        :prop="grandchild.prop"
                        :label="grandchild.name"
                        :width="grandchild.width"
                        :min-width="grandchild.minWidth"
                        :fixed="grandchild.fixed"
                        :align="grandchild.align || 'center'"
                        show-overflow-tooltip
                      >
                        <template #default="{ row }">
                          {{
                            row[grandchild.prop] || row[grandchild.prop] === 0
                              ? row[grandchild.prop]
                              : '--'
                          }}
                        </template>
                      </el-table-column>
                    </template>
                  </el-table-column>
                </template>
                <template v-else>
                  <el-table-column
                    v-if="child.tableSlot"
                    :prop="child.prop"
                    :label="child.name"
                    :width="child.width"
                    :min-width="child.minWidth"
                    :fixed="child.fixed"
                    :align="child.align || 'center'"
                  >
                    <template #default="{ row, $index }">
                      <slot :name="child.prop" :row="row" :index="$index" />
                    </template>
                  </el-table-column>
                  <el-table-column
                    v-else
                    :prop="child.prop"
                    :label="child.name"
                    :width="child.width"
                    :min-width="child.minWidth"
                    :fixed="child.fixed"
                    :align="child.align || 'center'"
                    show-overflow-tooltip
                  >
                    <template #default="{ row }">
                      {{ row[child.prop] || row[child.prop] === 0 ? row[child.prop] : '--' }}
                    </template>
                  </el-table-column>
                </template>
              </template>
            </el-table-column>
          </template>
          <template v-else>
            <el-table-column
              v-if="col.tableSlot"
              :prop="col.prop"
              :label="col.name"
              :width="col.width"
              :min-width="col.minWidth"
              :fixed="col.fixed"
              :align="col.align || 'center'"
            >
              <template #default="{ row, $index }">
                <slot :name="col.prop" :row="row" :index="$index" />
              </template>
            </el-table-column>
            <el-table-column
              v-else
              :prop="col.prop"
              :label="col.name"
              :width="col.width"
              :min-width="col.minWidth"
              :fixed="col.fixed"
              :align="col.align || 'center'"
              show-overflow-tooltip
            >
              <template #default="{ row }">
                {{ row[col.prop] || row[col.prop] === 0 ? row[col.prop] : '--' }}
              </template>
            </el-table-column>
          </template>
        </template>
      </el-table>
      <div v-if="showPagination" class="pagination-wrapper">
        <el-pagination
          background
          :current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          :page-sizes="pageSizes"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
  import { computed, onMounted, onUnmounted, ref, watch, nextTick } from 'vue';

  const props = defineProps({
    tableConfig: { type: Array, required: true },
    tableData: { type: Array, default: () => [] },
    border: { type: Boolean, default: true },
    stripe: { type: Boolean, default: false },
    highlightCurrentRow: { type: Boolean, default: false },
    showSelection: { type: Boolean, default: false },
    showIndex: { type: Boolean, default: false },
    showOperation: { type: Boolean, default: true },
    showExpand: { type: Boolean, default: false },
    rowKey: { type: [String, Function], default: 'id' },
    operationWidth: { type: Number, default: 180 },
    showPagination: { type: Boolean, default: true },
    total: { type: Number, default: 0 },
    currentPage: { type: Number, default: 1 },
    pageSize: { type: Number, default: 10 },
    pageSizes: { type: Array, default: () => [20, 50, 100, 200] },
    loading: { type: Boolean, default: false },
    treeProps: { type: Object, default: () => ({}) },
    spanMethod: { type: Function, default: null },
    height: { type: [String, Number], default: 0 },
    selectableFn: { type: Function, default: null }
  });

  const emit = defineEmits([
    'selection-change',
    'row-click',
    'size-change',
    'current-change',
    'expand-change'
  ]);

  const tableRef = ref(null);
  const expandRowKeys = ref([]);

  const tableHeight = ref(400);
  // 计算高度：直接用同步读取 offsetHeight，高度没变化就不赋值，避免多余渲染
  const getHeight = () => {
    try {
      const height = tableRef.value?.offsetHeight || 0;
      const next = height > 0 ? (props.showPagination ? height - 55 : height) : 400;
      if (next !== tableHeight.value) {
        tableHeight.value = next;
      }
    } catch (e) {
      console.warn('Table height calculation error:', e);
      tableHeight.value = 400;
    }
  };
  const spanMethod = (val) => {
    if (props.spanMethod) {
      return props.spanMethod(val);
    }
    return {
      rowspan: 1,
      colspan: 1
    };
  };
  onMounted(() => {
    getHeight();
    setTimeout(() => {
      getHeight();
    }, 100);
    // 只监听 window resize。
    // 不用 ResizeObserver 监听容器：回调里同步改 el-table 高度会再次改变容器尺寸，
    // 浏览器会报 "ResizeObserver loop completed with undelivered notifications"。
    // 页面内布局变化（如 tab 切换）由业务侧在 nextTick 里调用 refreshHeight 显式触发
    window.addEventListener('resize', getHeight);
  });
  onUnmounted(() => {
    window.removeEventListener('resize', getHeight);
  });
  defineExpose({
    refreshHeight: getHeight
  });
  const visibleColumns = computed(() => {
    const filterColumns = (columns) => {
      return columns
        .filter((col) => col.tableVisible !== false)
        .map((col) => {
          if (col.children && col.children.length) {
            const filteredChildren = filterColumns(col.children);
            return {
              ...col,
              children: filteredChildren
            };
          }
          return col;
        })
        .filter((col) => {
          if (col.children && col.children.length) {
            return col.children.length > 0;
          }
          return col.prop !== '';
        });
    };
    return filterColumns(props.tableConfig);
  });

  const handleSelectionChange = (selection) => {
    emit(
      'selection-change',
      selection.map((v) => v.id)
    );
  };

  const handleRowClick = (row) => {
    emit('row-click', row);
  };

  const handleSizeChange = (size) => {
    emit('size-change', size);
  };

  const handleCurrentChange = (page) => {
    emit('current-change', page);
  };

  const handleExpandChange = (row, expanded) => {
    const key = row.id || row.id || row.key;
    if (expanded) {
      expandRowKeys.value.push(key);
    } else {
      expandRowKeys.value = expandRowKeys.value.filter((k) => k !== key);
    }
    emit('expand-change', row, expanded);
  };
</script>

<style scoped>
  .table-wrapper {
    height: 100%;
    width: 100%;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  :deep(.el-table) {
    width: 100% !important;
    table-layout: auto;
  }

  :deep(.el-table__body-wrapper) {
    overflow-x: auto;
    overflow-y: auto;
  }

  .table-container {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  .pagination-wrapper {
    display: flex;
    padding: 16px 20px 0px;
    justify-content: flex-end;
    align-items: center;
    flex-shrink: 0;
    width: 100%;
    box-sizing: border-box;
  }

  .pagination-wrapper :deep(.el-pagination) {
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
  }

  .pagination-wrapper :deep(.el-pagination__sizes) {
    display: flex;
    align-items: center;
  }
</style>

<style lang="scss" scoped>
  .el-table {
    --el-table-border-color: none;
    --el-table-header-text-color: #9197c5;
    --el-table-bg-color: #1c223b;
  }
  .el-pagination {
    --el-pagination-text-color: #9197c5ff;
  }
  :deep(.el-pagination.is-background .el-pager li) {
    background-color: rgba(98, 123, 242, 0.1);
    color: #9197c5ff;
  }
  :deep(.el-select) {
    box-shadow: inset 0px 0px 0px 1px #9197c5ff !important;
  }
  :deep(.el-select__wrapper) {
    background: transparent;
  }
  :deep(.el-input) {
    background: transparent;
    box-shadow: inset 0px 0px 0px 1px #9197c5ff;
  }
  :deep(.el-table .el-table__row .el-table__cell) {
    background-color: #1c223b;
  }
</style>
