import type { TableForm, TableFormConfig } from '@/components/common/config';

export interface TableFormParams<Row extends object = Record<string, unknown>> {
  search: Record<string, unknown>;
  form: Record<string, unknown>;
  tableConfig: Array<TableForm<Row>>;
  searchConfig: Array<TableForm<Row>>;
  formConfig: Array<TableForm<Row>>;
}

export function cloneDefaultValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => cloneDefaultValue(item)) as unknown as T;
  }
  if (value instanceof Date) {
    return new Date(value.getTime()) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const prototype = Object.getPrototypeOf(value);
    if (prototype === Object.prototype || prototype === null) {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneDefaultValue(item)])) as unknown as T;
    }
  }
  return value;
}

export function normalizeDefaultValue(value: unknown): unknown {
  return value === undefined ? '' : cloneDefaultValue(value);
}

function sortFields<Row extends object>(fields: Array<{ item: TableForm<Row>; order: number; index: number }>): Array<TableForm<Row>> {
  return fields.sort((a, b) => a.order - b.order || a.index - b.index).map(({ item }) => item);
}

/**
 * 将一份 TableForm 配置转换为页面运行时需要的默认数据与各区域配置
 */
export function getParams<Row extends object = Record<string, unknown>>(tableConfig: TableFormConfig<Row> = []): TableFormParams<Row> {
  const search: Record<string, unknown> = {};
  const form: Record<string, unknown> = { id: '' };
  const tableFields: Array<TableForm<Row>> = [];
  const searchFields: Array<{ item: TableForm<Row>; order: number; index: number }> = [];
  const formFields: Array<{ item: TableForm<Row>; order: number; index: number }> = [];

  if (!Array.isArray(tableConfig)) {
    return { search, form, tableConfig: [], searchConfig: [], formConfig: [] };
  }

  tableConfig.forEach((item, index) => {
    if (!item || typeof item !== 'object' || !item.prop) return;

    if (item.search) {
      search[item.prop] = normalizeDefaultValue(item.default);
      if (!item.search.hidden) {
        searchFields.push({ item, order: item.search.order ?? 0, index });
      }
    }

    if (item.form) {
      form[item.prop] = normalizeDefaultValue(item.default);
      if (!item.form.hidden) {
        formFields.push({ item, order: item.form.order ?? 0, index });
      }
    }

    if (item.table && !item.table.hidden) {
      tableFields.push(item);
    }
  });

  return {
    search,
    form,
    tableConfig: tableFields,
    searchConfig: sortFields(searchFields),
    formConfig: sortFields(formFields)
  };
}
