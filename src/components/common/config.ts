import type { FormItemRule } from 'element-plus';

export type TableColumnAlign = 'left' | 'center' | 'right';
export type TableColumnFixed = boolean | 'left' | 'right';

/** 字段控件类型（search / form 共用） */
export type TableFormFieldType =
  | 'input'
  | 'textarea'
  | 'inputNumber'
  | 'select'
  | 'selectMany'
  | 'radio'
  | 'radioGroup'
  | 'checkboxGroup'
  | 'switch'
  | 'date'
  | 'dateRange'
  | 'dateTime'
  | 'time'
  | 'cascader'
  | 'treeSelect'
  | 'upload'
  | 'text';

export type FieldOptionValue = string | number | boolean;

export interface FieldOption {
  label: string;
  value: FieldOptionValue;
  disabled?: boolean;
  [key: string]: unknown;
}

/** 字符串表示字典 key（如 station_type），数组表示静态选项 */
export type FieldOptions = string | readonly FieldOption[];

/**
 * 字段共享配置。
 * 同一个字段只声明一次，table / search / form 默认复用这里的配置；
 * 某个视图存在差异时，在对应视图对象中覆盖同名属性即可。
 */
export interface FieldConfig {
  /** 视图内可覆盖顶层 label */
  label?: string;
  type?: TableFormFieldType;
  options?: FieldOptions;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  filterable?: boolean;
  multiple?: boolean;
  readonly?: boolean;
  /** 输入类控件后缀单位，如 kW、kWh */
  unit?: string;
  icon?: string;
  maxlength?: number;
  minlength?: number;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  rows?: number;
  /** 日期 / 时间显示格式 */
  format?: string;
  /** 日期 / 时间绑定值格式 */
  valueFormat?: string;
  /** switch 打开时的值，默认 true */
  activeValue?: string | number | boolean;
  /** switch 关闭时的值，默认 false */
  inactiveValue?: string | number | boolean;
  attrs?: Record<string, unknown>;
  /** 默认值 */
  default?: unknown;
  /** search / form 排序，数值越小越靠前 */
  order?: number;
  /** search / form 栅格宽度 */
  span?: number;
  /** 是否使用同名插槽渲染 */
  slot?: boolean;
  hidden?: boolean;
}

/** 表格视图：列配置，只写与字段共享配置不同的部分 */
export interface TableColumnConfig<Row extends object = Record<string, unknown>> {
  label?: string;
  prop?: Extract<keyof Row, string>;
  type?: 'selection' | 'index' | 'expand';
  /** 覆盖字段顶层 options，用于表格单元格显示映射 */
  options?: FieldOptions;
  width?: string | number;
  minWidth?: string | number;
  align?: TableColumnAlign;
  headerAlign?: TableColumnAlign;
  fixed?: TableColumnFixed;
  sortable?: boolean | 'custom';
  showOverflowTooltip?: boolean;
  slot?: boolean;
  hidden?: boolean;
  formatter?: (row: Row, column: unknown, cellValue: unknown, index: number) => unknown;
  attrs?: Record<string, unknown>;
  /** 多级表头子列 */
  children?: TableColumnConfig<Row>[];
}

/** 搜索视图：可覆盖字段共享配置 */
export type SearchFieldConfig = FieldConfig;

export type FormValidateTrigger = string | string[];
export type FormValidateType = 'required' | 'email' | 'url' | 'number' | 'date' | 'array';

/** 便捷校验配置，也支持直接传 Element Plus 的 FormItemRule[] */
export interface FormValidateConfig {
  required?: boolean;
  type?: FormValidateType;
  trigger?: FormValidateTrigger;
  message?: string;
  validator?: FormItemRule['validator'];
  validatorMsg?: string;
  rules?: FormItemRule[];
  email?: boolean;
  emailMsg?: string;
  mobile?: boolean;
  mobileMsg?: string;
  url?: boolean;
  urlMsg?: string;
  number?: boolean;
  numberMsg?: string;
  date?: boolean;
  dateMsg?: string;
  array?: boolean;
  arrayMsg?: string;
  select?: boolean;
  selectMsg?: string;
  min?: number;
  minMsg?: string;
  max?: number;
  maxMsg?: string;
  len?: number;
  lenMsg?: string;
  pattern?: RegExp | string;
  patternMsg?: string;
}

export type FormValidate = FormValidateConfig | FormItemRule[];

/** 表单视图：可覆盖字段共享配置 */
export interface FormFieldConfig extends FieldConfig {
  /** 必填简写，等价于 validate: { required: true } */
  required?: boolean;
  validate?: FormValidate;
}

/**
 * 单个字段定义：一份配置同时驱动 table / search / form。
 *
 * - table: true 显示默认列；对象仅写列的差异；false 或不写不显示
 * - search: true 显示默认搜索项；对象仅写搜索项的差异；false 或不写不显示
 * - form: true 显示默认表单项；对象仅写表单项的差异；false 或不写不显示
 */
export interface TableForm<Row extends object = Record<string, unknown>> extends FieldConfig {
  label: string;
  prop: Extract<keyof Row, string>;
  table?: boolean | TableColumnConfig<Row>;
  search?: boolean | SearchFieldConfig;
  form?: boolean | FormFieldConfig;
}

/** 一个页面的字段配置集合 */
export type TableFormConfig<Row extends object = Record<string, unknown>> = Array<TableForm<Row>>;