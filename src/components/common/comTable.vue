<template>
  <div ref="tableRef" class="com-table">
    <el-table ref="elTableRef" v-loading="loading" v-bind="tableBindings" class="com-table__table" :data="sourceData" @selection-change="handleSelectionChange">
      <el-table-column v-if="showExpand" type="expand" fixed="left">
        <template #default="{ row }"> <slot name="expand" :row="row" /> </template>
      </el-table-column>

      <el-table-column v-if="showSelection" type="selection" width="55" align="center" :selectable="selectableFn" />
      <el-table-column v-if="showIndex" type="index" width="60" label="序号" align="center" />

      <template v-for="item in visibleColumns" :key="item.prop || item.table?.label || item.label">
        <!-- 特殊列：selection / index / expand -->
        <el-table-column
          v-if="item.table?.type"
          v-bind="item.table.attrs"
          :type="item.table.type"
          :label="item.table.label ?? item.label"
          :width="item.table.width ?? getSpecialColumnWidth(item.table.type)"
          :align="item.table.align ?? 'center'"
          :fixed="item.table.fixed"
        >
          <template v-if="item.table.type === 'expand'" #default="{ row }">
            <slot name="expand" :row="row" />
          </template>
        </el-table-column>

        <el-table-column
          v-else-if="hasVisibleChildren(item.table)"
          v-bind="item.table?.attrs"
          :label="item.table?.label ?? item.label"
          :fixed="item.table?.fixed"
          :align="item.table?.align ?? 'center'"
        >
          <el-table-column
            v-for="child in getVisibleChildren(item.table?.children)"
            :key="child.prop || child.label"
            v-bind="child.attrs"
            :prop="child.prop"
            :label="child.label"
            :width="child.width"
            :min-width="child.minWidth"
            :fixed="child.fixed"
            :align="child.align ?? 'center'"
            :header-align="child.headerAlign"
            :sortable="child.sortable"
            :show-overflow-tooltip="child.showOverflowTooltip ?? !child.slot"
          >
            <template #default="{ row, column, $index }">
              <slot v-if="child.slot" :name="child.prop ?? ''" :row="row" :column="column" :index="$index" :value="getRowValue(row, child.prop)" :field="child">
                {{ formatCell(child.prop, getFieldOptions(child.prop), child.formatter, row, column, $index) }}
              </slot>
              <template v-else>
                {{ formatCell(child.prop, getFieldOptions(child.prop), child.formatter, row, column, $index) }}
              </template>
            </template>
          </el-table-column>
        </el-table-column>

        <el-table-column
          v-else
          v-bind="item.table?.attrs"
          :prop="item.prop"
          :label="item.table?.label ?? item.label"
          :width="item.table?.width"
          :min-width="item.table?.minWidth"
          :fixed="item.table?.fixed"
          :align="item.table?.align ?? 'center'"
          :header-align="item.table?.headerAlign"
          :sortable="item.table?.sortable"
          :show-overflow-tooltip="item.table?.showOverflowTooltip ?? !item.table?.slot"
        >
          <template #default="{ row, column, $index }">
            <slot v-if="item.table?.slot" :name="item.prop" :row="row" :column="column" :index="$index" :value="getRowValue(row, item.prop)" :field="item">
              {{ formatCell(item.prop, item.options, item.table?.formatter, row, column, $index) }}
            </slot>
            <template v-else>
              {{ formatCell(item.prop, item.options, item.table?.formatter, row, column, $index) }}
            </template>
          </template>
        </el-table-column>
      </template>

      <template #empty> <slot name="empty">暂无数据</slot> </template>
    </el-table>

    <div v-if="showPagination" class="com-table__pagination">
      <el-pagination
        background
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        :page-sizes="pageSizes"
        :layout="paginationLayout"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script lang="ts" setup generic="Row extends object">
import { vLoading } from 'element-plus';
import type { TableInstance } from 'element-plus';
import type { FieldOptions, TableColumnConfig, TableFormConfig } from './config';
import { normalizeFieldOptions, resolveFieldOptions } from './config';

defineOptions({ inheritAttrs: false });

interface Props {
  /** 主配置，配合 useCrud 返回的 tableFields 使用 */
  config?: TableFormConfig<Row>;
  /** 兼容旧 CommonTable 命名 */
  tableConfig?: TableFormConfig<Row>;
  data?: Row[];
  /** 兼容旧 CommonTable 命名 */
  tableData?: Row[];
  /** options 为字典 key 时的字典数据 */
  dict?: Record<string, unknown>;
  showSelection?: boolean;
  showIndex?: boolean;
  showExpand?: boolean;
  selectionKey?: string;
  loading?: boolean;
  selectableFn?: (row: Row, index: number) => boolean;
  showPagination?: boolean;
  total?: number;
  currentPage?: number;
  pageSize?: number;
  pageSizes?: number[];
  paginationLayout?: string;
}

const props = withDefaults(defineProps<Props>(), {
  dict: () => ({}),
  showSelection: false,
  showIndex: false,
  showExpand: false,
  selectionKey: 'id',
  loading: false,
  selectableFn: undefined,
  showPagination: true,
  total: DEFAULT_TABLE_TOTAL,
  currentPage: DEFAULT_PAGE_NUM,
  pageSize: DEFAULT_PAGE_SIZE,
  pageSizes: () => [...DEFAULT_PAGE_SIZES],
  paginationLayout: DEFAULT_PAGE_LAYOUT
});

const emit = defineEmits<{
  (e: 'selection-change', selection: Array<Row | string | number>): void;
  (e: 'size-change', size: number): void;
  (e: 'current-change', currentPage: number): void;
}>();

const attrs = useAttrs();
const tableRef = useTemplateRef<HTMLDivElement>('tableRef');
const elTableRef = useTemplateRef<TableInstance>('elTableRef');
const tableHeight = ref<number>(400);

const sourceConfig = computed<TableFormConfig<Row>>(() => props.config ?? props.tableConfig ?? []);
const sourceData = computed<Row[]>(() => props.data ?? props.tableData ?? []);

/**
 * el-table 原生属性与事件（border、stripe、height、row-key、tree-props、span-method、
 * row-click、expand-change、sort-change 等）通过 $attrs 透传，这里仅补齐默认值。
 * 注意：height 为 0 时走自动高度计算。
 */
const tableBindings = computed<Record<string, any>>(() => ({
  border: true,
  rowKey: 'id',
  ...attrs,
  height: (attrs.height as string | number | undefined) || tableHeight.value
}));

const refreshHeight = () => {
  if (attrs.height) return;
  const wrapperHeight = tableRef.value?.clientHeight ?? 0;
  if (wrapperHeight > 0) {
    const nextHeight = Math.max(wrapperHeight - (props.showPagination ? 55 : 0), 120);
    if (nextHeight !== tableHeight.value) tableHeight.value = nextHeight;
  } else if (!tableHeight.value) {
    tableHeight.value = 400;
  }
};

const getSpecialColumnWidth = (type: TableColumnConfig<Row>['type']) => {
  if (type === 'selection') return 55;
  if (type === 'index') return 60;
  return undefined;
};

const getVisibleChildren = (children: TableColumnConfig<Row>[] = []) => {
  return children.filter((child) => !child.hidden && Boolean(child.prop || child.label || child.children?.length));
};

const hasVisibleChildren = (table?: TableColumnConfig<Row>) => getVisibleChildren(table?.children).length > 0;

const visibleColumns = computed(() => {
  return sourceConfig.value.filter((item) => {
    if (!item?.prop || !item.table || item.table.hidden) return false;
    return Boolean(item.table.type || hasVisibleChildren(item.table) || item.prop);
  });
});

const getRowValue = (row: Row, prop: string | undefined): unknown => {
  if (!prop) return undefined;
  return (row as Record<string, unknown>)[prop];
};

const getFieldOptions = (prop: string | undefined): FieldOptions | undefined => {
  if (!prop) return undefined;
  return sourceConfig.value.find((item) => item.prop === prop)?.options;
};

const mapOptionValue = (value: unknown, options: FieldOptions | undefined): unknown => {
  if (!options) return value;
  const normalized = normalizeFieldOptions(resolveFieldOptions(options, props.dict));
  if (!normalized.length) return value;

  const toLabel = (single: unknown) => {
    if (single === null || single === undefined || single === '') return single;
    const matched = normalized.find((option) => option.value === single || String(option.value) === String(single));
    return matched ? matched.label : single;
  };

  return Array.isArray(value) ? value.map(toLabel).join('、') : toLabel(value);
};

const formatCell = (
  prop: string | undefined,
  options: FieldOptions | undefined,
  formatter: TableColumnConfig<Row>['formatter'],
  row: Row,
  column: unknown,
  index: number
): string | number => {
  const value = getRowValue(row, prop);
  if (formatter) {
    const formatted = formatter(row, column, value, index);
    if (formatted === null || formatted === undefined || formatted === '') return '--';
    return typeof formatted === 'number' || typeof formatted === 'string' ? formatted : String(formatted);
  }

  const mapped = mapOptionValue(value, options);
  if (mapped === null || mapped === undefined || mapped === '') return '--';
  return typeof mapped === 'number' || typeof mapped === 'string' ? mapped : String(mapped);
};

const getSelectionValue = (row: Row): Row | string | number => {
  if (!props.selectionKey) return row;
  const value = (row as Record<string, unknown>)[props.selectionKey];
  if (typeof value === 'string' || typeof value === 'number') return value;
  return row;
};

const handleSelectionChange = (selection: Row[]) => {
  emit(
    'selection-change',
    selection.map((row) => getSelectionValue(row))
  );
};

const handleSizeChange = (size: number) => {
  emit('size-change', size);
};

const handleCurrentChange = (currentPage: number) => {
  emit('current-change', currentPage);
};

const clearSelection = () => elTableRef.value?.clearSelection();
const toggleRowSelection = (row: Row, selected?: boolean) => elTableRef.value?.toggleRowSelection(row, selected);
const toggleAllSelection = () => elTableRef.value?.toggleAllSelection();
const setCurrentRow = (row?: Row) => elTableRef.value?.setCurrentRow(row);
const doLayout = () => elTableRef.value?.doLayout();
const sort = (prop: string, order: 'ascending' | 'descending' | null) => {
  if (order) elTableRef.value?.sort(prop, order);
  else elTableRef.value?.clearSort();
};
const clearSort = () => elTableRef.value?.clearSort();
const scrollTo = (options: Parameters<TableInstance['scrollTo']>[0]) => elTableRef.value?.scrollTo(options);

watch(
  () => [attrs.height, props.showPagination],
  () => {
    nextTick(refreshHeight);
  }
);

onMounted(() => {
  refreshHeight();
  nextTick(refreshHeight);
  window.addEventListener('resize', refreshHeight);
});

onActivated(() => {
  nextTick(refreshHeight);
});

onUnmounted(() => {
  window.removeEventListener('resize', refreshHeight);
});

defineExpose({
  refreshHeight,
  tableRef,
  elTableRef,
  clearSelection,
  toggleRowSelection,
  toggleAllSelection,
  setCurrentRow,
  doLayout,
  sort,
  clearSort,
  scrollTo
});
</script>

<style scoped lang="scss">
.com-table {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;

  .com-table__table {
    flex: 1;
    min-height: 0;
    width: 100%;
  }

  .com-table__pagination {
    @include flex(row, flex-end, center);
    flex-shrink: 0;
    width: 100%;
    box-sizing: border-box;
    padding-top: 0.75rem;
  }
}
</style>
