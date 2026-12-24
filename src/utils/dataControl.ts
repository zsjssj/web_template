import type {
  FieldConfig,
  FieldOptions,
  FormFieldConfig,
  SearchFieldConfig,
  TableColumnConfig,
  TableForm,
  TableFormConfig,
  TableFormFieldType
} from '@/components/common/config';

export type FormMode = 'search' | 'form';

export interface NormalizedOption {
  label: string;
  value: any;
  disabled?: boolean;
  children?: NormalizedOption[];
}

/** search / form 字段解析结果：字段共享配置 + 视图差异 + 控件默认值 */
export interface ResolvedField<Row extends object = Record<string, unknown>> extends FormFieldConfig {
  /** 原始字段定义 */
  raw: TableForm<Row>;
  prop: Extract<keyof Row, string>;
  label: string;
  type: TableFormFieldType;
  order: number;
  attrs: Record<string, any>;
  /** 选项原始数组 */
  rawOptions: any[];
  /** 归一化选项 { label, value, disabled } */
  normalizedOptions: NormalizedOption[];
}

export interface ResolvedColumnChild<Row extends object = Record<string, unknown>> extends TableColumnConfig<Row> {
  normalizedOptions: NormalizedOption[];
  children?: ResolvedColumnChild<Row>[];
}

/** table 列解析结果 */
export interface ResolvedColumn<Row extends object = Record<string, unknown>> extends TableColumnConfig<Row> {
  /** 原始字段定义 */
  raw: TableForm<Row>;
  prop: Extract<keyof Row, string>;
  label: string;
  /** 归一化选项，用于单元格值回显 */
  normalizedOptions: NormalizedOption[];
  children?: ResolvedColumnChild<Row>[];
}

/** 由字段配置生成的默认数据模型 */
export interface TableFormParams {
  search: Record<string, unknown>;
  form: Record<string, unknown>;
}

export function cloneDefaultValue<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => cloneDefaultValue(item)) as unknown as T;
  if (value instanceof Date) return new Date(value.getTime()) as unknown as T;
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

const SELECT_LIKE_TYPES: ReadonlySet<TableFormFieldType> = new Set([
  'select',
  'selectMany',
  'radio',
  'radioGroup',
  'checkboxGroup',
  'date',
  'dateRange',
  'dateTime',
  'time',
  'cascader',
  'treeSelect',
  'upload'
]);

const DEFAULT_DATE_FORMATS: Partial<Record<TableFormFieldType, { format: string; valueFormat: string }>> = {
  date: { format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD' },
  dateTime: { format: 'YYYY-MM-DD HH:mm:ss', valueFormat: 'YYYY-MM-DD HH:mm:ss' },
  dateRange: { format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD' },
  time: { format: 'HH:mm:ss', valueFormat: 'HH:mm:ss' }
};

function getDefaultPlaceholder(label: string, type: TableFormFieldType): string | undefined {
  if (!label || type === 'switch' || type === 'text') return undefined;
  return `${SELECT_LIKE_TYPES.has(type) ? '请选择' : '请输入'}${label}`;
}

/**
 * 解析选项：options 为字符串时从字典中读取，为数组时直接使用。
 */
export function resolveFieldOptions(options: FieldOptions | undefined, dict: Record<string, unknown> = {}): any[] {
  if (!options) return [];
  if (typeof options === 'string') {
    const list = dict[options];
    return Array.isArray(list) ? [...list] : [];
  }
  return Array.isArray(options) ? [...options] : [];
}

/**
 * 统一选项结构，兼容 { label, value }、字典项 { dictLabel, dictValue } 以及原始值。
 */
export function normalizeFieldOptions(rawOptions: readonly unknown[] = []): NormalizedOption[] {
  return rawOptions.map((item) => {
    if (item && typeof item === 'object') {
      const record = item as Record<string, any>;
      const value = record.value ?? record.dictValue ?? record.id ?? record.code ?? '';
      const rawLabel = record.label ?? record.dictLabel ?? record.name;
      const label = rawLabel === undefined || rawLabel === null || rawLabel === '' ? String(value) : String(rawLabel);
      const option: NormalizedOption = { label, value, disabled: Boolean(record.disabled) };
      if (Array.isArray(record.children) && record.children.length) {
        option.children = normalizeFieldOptions(record.children);
      }
      return option;
    }
    return { label: String(item), value: item };
  });
}

/**
 * 合并字段共享配置与 search / form 视图差异。
 * 返回 undefined 表示该视图不显示该字段。
 */
export function resolveFieldConfig<Row extends object>(field: TableForm<Row>, mode: 'search'): SearchFieldConfig | undefined;
export function resolveFieldConfig<Row extends object>(field: TableForm<Row>, mode: 'form'): FormFieldConfig | undefined;
export function resolveFieldConfig<Row extends object>(field: TableForm<Row>, mode: FormMode): FormFieldConfig | undefined;
export function resolveFieldConfig<Row extends object>(field: TableForm<Row>, mode: FormMode): FormFieldConfig | undefined {
  const view = field[mode];
  if (!view) return undefined;

  const override: FieldConfig | FormFieldConfig = view === true ? {} : view;
  const { table: _table, search: _search, form: _form, prop: _prop, ...shared } = field;
  const config = { ...shared, ...override } as FormFieldConfig;

  if (shared.attrs || override.attrs) {
    config.attrs = { ...shared.attrs, ...override.attrs };
  }
  return config;
}

function sortByOrder<T>(list: Array<{ item: T; order: number; index: number }>): T[] {
  return list.sort((a, b) => a.order - b.order || a.index - b.index).map(({ item }) => item);
}

/**
 * 从整份字段配置中提取 search / form 视图需要渲染的字段。
 * 自动过滤未启用或 hidden 的字段，并补齐控件默认值。
 */
export function getFormFields<Row extends object = Record<string, unknown>>(config: TableFormConfig<Row> = [], mode: FormMode = 'form', dict: Record<string, unknown> = {}): ResolvedField<Row>[] {
  const list: Array<{ item: ResolvedField<Row>; order: number; index: number }> = [];

  config.forEach((raw, index) => {
    if (!raw?.prop) return;
    const resolved = resolveFieldConfig(raw, mode);
    if (!resolved || resolved.hidden) return;

    const type = resolved.type ?? 'input';
    const label = resolved.label ?? raw.label;
    const rawOptions = resolveFieldOptions(resolved.options, dict);
    const formats = DEFAULT_DATE_FORMATS[type];
    const order = resolved.order ?? 0;

    list.push({
      order,
      index,
      item: {
        ...resolved,
        raw,
        prop: raw.prop,
        label,
        type,
        order,
        attrs: resolved.attrs ?? {},
        placeholder: resolved.placeholder ?? getDefaultPlaceholder(label, type),
        multiple: type === 'selectMany' || type === 'checkboxGroup' || Boolean(resolved.multiple),
        activeValue: resolved.activeValue ?? true,
        inactiveValue: resolved.inactiveValue ?? false,
        format: resolved.format ?? formats?.format,
        valueFormat: resolved.valueFormat ?? formats?.valueFormat,
        rawOptions,
        normalizedOptions: normalizeFieldOptions(rawOptions)
      }
    });
  });

  return sortByOrder(list);
}

/**
 * 从整份字段配置中提取表格列。
 * 只返回启用 table 且未 hidden 的字段，并解析单元格选项映射。
 */
export function getTableFields<Row extends object = Record<string, unknown>>(config: TableFormConfig<Row> = [], dict: Record<string, unknown> = {}): ResolvedColumn<Row>[] {
  const columns: ResolvedColumn<Row>[] = [];

  config.forEach((raw) => {
    if (!raw?.prop || !raw.table) return;

    const column = raw.table === true ? {} : raw.table;
    if (column.hidden) return;

    const options = resolveFieldOptions(column.options ?? raw.options, dict);
    const { children, ...rest } = column;
    const resolved: ResolvedColumn<Row> = {
      ...rest,
      raw,
      prop: column.prop ?? raw.prop,
      label: column.label ?? raw.label,
      normalizedOptions: normalizeFieldOptions(options)
    };
    if (children?.length) {
      resolved.children = resolveChildColumns(children, dict);
    }
    columns.push(resolved);
  });

  return columns;
}

function resolveChildColumns<Row extends object>(children: TableColumnConfig<Row>[], dict: Record<string, unknown>): ResolvedColumnChild<Row>[] {
  return children.map((child) => {
    const { children: childChildren, ...rest } = child;
    const resolved: ResolvedColumnChild<Row> = {
      ...rest,
      normalizedOptions: normalizeFieldOptions(resolveFieldOptions(child.options, dict))
    };
    if (childChildren?.length) {
      resolved.children = resolveChildColumns(childChildren, dict);
    }
    return resolved;
  });
}

/** 根据字段 prop 建立选项映射，供多级表头子列等场景回显 */
export function getOptionMap<Row extends object = Record<string, unknown>>(config: TableFormConfig<Row> = [], dict: Record<string, unknown> = {}): Map<string, NormalizedOption[]> {
  const map = new Map<string, NormalizedOption[]>();
  config.forEach((field) => {
    if (!field?.prop) return;
    const tableOptions = field.table && typeof field.table === 'object' ? field.table.options : undefined;
    map.set(field.prop, normalizeFieldOptions(resolveFieldOptions(tableOptions ?? field.options, dict)));
  });
  return map;
}

const ARRAY_DEFAULT_TYPES: ReadonlySet<TableFormFieldType> = new Set(['selectMany', 'checkboxGroup', 'dateRange']);
const MULTIPLE_DEFAULT_TYPES: ReadonlySet<TableFormFieldType> = new Set(['select', 'cascader', 'treeSelect']);

/**
 * 根据控件类型生成字段默认值：
 * 显式 default 优先；多选 / 日期范围默认 []，开关默认关闭值，数字输入框默认空。
 */
export function getFieldDefaultValue(config: FieldConfig): unknown {
  if (config.default !== undefined) return cloneDefaultValue(config.default);
  const type = config.type ?? 'input';
  if (ARRAY_DEFAULT_TYPES.has(type)) return [];
  if (MULTIPLE_DEFAULT_TYPES.has(type) && config.multiple) return [];
  if (type === 'switch') return config.inactiveValue ?? false;
  if (type === 'inputNumber') return undefined;
  return '';
}

/**
 * 根据整份字段配置生成 search / form 的默认数据模型。
 */
export function getParams<Row extends object = Record<string, unknown>>(config: TableFormConfig<Row> = []): TableFormParams {
  const search: Record<string, unknown> = {};
  const form: Record<string, unknown> = { id: '' };

  if (!Array.isArray(config)) return { search, form };

  config.forEach((raw) => {
    if (!raw?.prop) return;

    const searchConfig = resolveFieldConfig(raw, 'search');
    if (searchConfig) {
      search[raw.prop] = getFieldDefaultValue(searchConfig);
    }

    const formConfig = resolveFieldConfig(raw, 'form');
    if (formConfig) {
      form[raw.prop] = getFieldDefaultValue(formConfig);
    }
  });

  return { search, form };
}