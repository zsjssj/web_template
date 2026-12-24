<template>
  <div ref="tableRef" class="com-table" :class="{ showPagination, 'is-fixed-height': hasExplicitHeight }">
    <el-table
      ref="elTableRef"
      v-loading="loading"
      v-bind="tableBindings"
      class="com-table__table"
      :data="sourceData"
      @selection-change="handleSelectionChange"
    >
      <el-table-column v-if="showExpand" type="expand" fixed="left">
        <template #default="{ row }">
          <slot name="expand" :row="row" />
        </template>
      </el-table-column>

      <el-table-column v-if="showSelection" type="selection" width="55" align="center" :selectable="selectableFn" />
      <el-table-column v-if="showIndex" type="index" width="60" label="序号" align="center" />

      <template v-for="column in columns" :key="column.prop">
        <!-- 特殊列：selection / index / expand -->
        <el-table-column
          v-if="column.type"
          v-bind="column.attrs"
          :type="column.type"
          :label="column.label"
          :width="column.width ?? getSpecialColumnWidth(column.type)"
          :align="column.align ?? 'center'"
          :fixed="column.fixed"
        >
          <template v-if="column.type === 'expand'" #default="{ row }">
            <slot name="expand" :row="row" />
          </template>
        </el-table-column>

        <!-- 多级表头 -->
        <el-table-column
          v-else-if="hasVisibleChildren(column.children)"
          v-bind="column.attrs"
          :label="column.label"
          :fixed="column.fixed"
          :align="column.align ?? 'center'"
        >
          <el-table-column
            v-for="child in getVisibleChildren(column.children)"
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
            <template #default="{ row, column: tableColumn, $index }">
              <slot
                v-if="child.slot"
                :name="child.prop || ''"
                :row="row"
                :column="tableColumn"
                :index="$index"
                :value="getRowValue(row, child.prop)"
                :field="child"
              >
                {{ formatCell(child.prop, getChildOptions(child), child.formatter, row, tableColumn, $index) }}
              </slot>
              <template v-else>
                {{ formatCell(child.prop, getChildOptions(child), child.formatter, row, tableColumn, $index) }}
              </template>
            </template>
          </el-table-column>
        </el-table-column>

        <!-- 普通列 -->
        <el-table-column
          v-else
          v-bind="column.attrs"
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :min-width="column.minWidth"
          :fixed="column.fixed"
          :align="column.align ?? 'center'"
          :header-align="column.headerAlign"
          :sortable="column.sortable"
          :show-overflow-tooltip="column.showOverflowTooltip ?? !column.slot"
        >
          <template #default="{ row, column: tableColumn, $index }">
            <slot
              v-if="column.slot"
              :name="column.prop"
              :row="row"
              :column="tableColumn"
              :index="$index"
              :value="getRowValue(row, column.prop)"
              :field="column.raw"
            >
              {{ formatCell(column.prop, column.normalizedOptions, column.formatter, row, tableColumn, $index) }}
            </slot>
            <template v-else>
              {{ formatCell(column.prop, column.normalizedOptions, column.formatter, row, tableColumn, $index) }}
            </template>
          </template>
        </el-table-column>
      </template>

      <template #empty>
        <slot name="empty">暂无数据</slot>
      </template>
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
import { computed, useAttrs, useTemplateRef } from 'vue';
import { vLoading } from 'element-plus';
import type { TableInstance } from 'element-plus';
import type { TableColumnConfig, TableFormConfig } from './config';
import type { NormalizedOption, ResolvedColumn, ResolvedColumnChild } from '@/utils/dataControl';
import { getOptionMap, getTableFields } from '@/utils/dataControl';

defineOptions({ inheritAttrs: false });

interface Props {
  /** 页面字段配置：与 comForm 共用同一份 TableFormConfig */
  config: TableFormConfig<Row>;
  data?: Row[];
  /** 字典数据，用于解析 options 中的字典 key */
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
  data: () => [],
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

const hasExplicitHeight = computed(() => Boolean(attrs.height));
const sourceData = computed(() => props.data ?? []);
const columns = computed<ResolvedColumn<Row>[]>(() => getTableFields(props.config, props.dict));
const optionMap = computed(() => getOptionMap(props.config, props.dict));

/**
 * el-table 原生属性与事件（border、stripe、row-key、tree-props、span-method、
 * row-click、sort-change 等）通过 $attrs 透传。
 * 未显式指定 height 时使用 100%，由外层 flex 布局在分页区占位后自动分配剩余高度。
 */
const tableBindings = computed<Record<string, any>>(() => ({
  border: true,
  rowKey: 'id',
  ...attrs,
  height: hasExplicitHeight.value ? attrs.height : '100%'
}));

const refreshHeight = () => {
  elTableRef.value?.doLayout();
};

const getSpecialColumnWidth = (type: TableColumnConfig<Row>['type']) => {
  if (type === 'selection') return 55;
  if (type === 'index') return 60;
  return undefined;
};

const getVisibleChildren = (children: ResolvedColumnChild<Row>[] = []) => {
  return children.filter((child) => !child.hidden && Boolean(child.prop || child.label || child.children?.length));
};

const hasVisibleChildren = (children?: ResolvedColumnChild<Row>[]) => getVisibleChildren(children).length > 0;

const getChildOptions = (child: ResolvedColumnChild<Row>): NormalizedOption[] => {
  if (child.normalizedOptions?.length) return child.normalizedOptions;
  return child.prop ? (optionMap.value.get(child.prop) ?? []) : [];
};

const getRowValue = (row: Row, prop: string | undefined): unknown => {
  if (!prop) return undefined;
  return (row as Record<string, unknown>)[prop];
};

const findOptionLabel = (options: NormalizedOption[], value: unknown): unknown => {
  for (const option of options) {
    if (option.value === value || String(option.value) === String(value)) return option.label;
    if (option.children?.length) {
      const matched = findOptionLabel(option.children, value);
      if (matched !== undefined) return matched;
    }
  }
  return undefined;
};

const mapOptionValue = (value: unknown, options: NormalizedOption[] = []): unknown => {
  if (!options.length) return value;

  const toLabel = (single: unknown) => {
    if (single === null || single === undefined || single === '') return single;
    const matched = findOptionLabel(options, single);
    return matched === undefined ? single : matched;
  };

  return Array.isArray(value) ? value.map(toLabel).join('、') : toLabel(value);
};

const formatCell = (
  prop: string | undefined,
  options: NormalizedOption[],
  formatter: TableColumnConfig<Row>['formatter'],
  row: Row,
  tableColumn: unknown,
  index: number
): string | number => {
  const value = getRowValue(row, prop);

  if (formatter) {
    const formatted = formatter(row, tableColumn, value, index);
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
  @include size(100%, 100%);
  display: flex;
  flex-direction: column;
  min-width: 0;

  .com-table__table {
    flex: 1;
    min-height: 0;
    width: 100%;
  }

  // 显式传入 height 时由 el-table 自身高度决定，不再参与 flex 自适应
  &.is-fixed-height .com-table__table {
    flex: none;
  }

  .com-table__pagination {
    @include flex(row, flex-end, center);
    flex-shrink: 0;
    width: 100%;
    box-sizing: border-box;
    padding-top: 12px;
  }
}
</style>