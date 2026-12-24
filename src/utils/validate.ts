import type { FormItemRule } from 'element-plus';
import type { FormFieldConfig, FormValidateConfig, TableFormConfig, TableFormFieldType } from '@/components/common/config';
import { resolveFieldConfig } from '@/utils/dataControl';

export type FormRules = Record<string, FormItemRule[]>;

const CHANGE_FIELD_TYPES: ReadonlySet<TableFormFieldType> = new Set([
  'select',
  'selectMany',
  'radio',
  'radioGroup',
  'checkboxGroup',
  'switch',
  'date',
  'dateRange',
  'dateTime',
  'time',
  'cascader',
  'treeSelect',
  'upload'
]);

function getDefaultTrigger(type: TableFormFieldType): 'blur' | 'change' {
  return CHANGE_FIELD_TYPES.has(type) ? 'change' : 'blur';
}

function getRequiredMessage(label: string, type: TableFormFieldType): string {
  return `${CHANGE_FIELD_TYPES.has(type) ? '请选择' : '请输入'}${label}`;
}

function buildRules(form: FormFieldConfig, label: string, validate: FormValidateConfig): FormItemRule[] {
  const type = form.type ?? 'input';
  const defaultTrigger = validate.trigger ?? getDefaultTrigger(type);
  const rules: FormItemRule[] = [];
  const add = (rule: FormItemRule) => rules.push({ trigger: defaultTrigger, ...rule });
  const suffix = (text: string) => `${label}${text}`;

  if (validate.required || validate.type === 'required') {
    add({ required: true, message: validate.message || getRequiredMessage(label, type) });
  }

  if (validate.email || validate.type === 'email') {
    add({ type: 'email', message: validate.emailMsg || suffix('格式不正确') });
  }

  if (validate.mobile) {
    add({ pattern: /^1[3-9]\d{9}$/, message: validate.mobileMsg || '请输入正确的手机号码' });
  }

  if (validate.url || validate.type === 'url') {
    add({ type: 'url', message: validate.urlMsg || suffix('格式不正确') });
  }

  if (validate.number || validate.type === 'number') {
    add({ type: 'number', message: validate.numberMsg || suffix('必须为数字') });
  }

  if (validate.date || validate.type === 'date') {
    add({ type: 'date', message: validate.dateMsg || suffix('格式不正确'), trigger: validate.trigger ?? 'change' });
  }

  if (validate.array || validate.type === 'array') {
    add({ type: 'array', message: validate.arrayMsg || `请至少选择一项${label}`, trigger: validate.trigger ?? 'change' });
  }

  if (validate.select && !(validate.required || validate.type === 'required')) {
    add({ required: true, message: validate.selectMsg || getRequiredMessage(label, type), trigger: validate.trigger ?? 'change' });
  }

  if (validate.min !== undefined) {
    add({ min: validate.min, message: validate.minMsg || suffix(`至少${validate.min}个字符`) });
  }

  if (validate.max !== undefined) {
    add({ max: validate.max, message: validate.maxMsg || suffix(`最多${validate.max}个字符`) });
  }

  if (validate.len !== undefined) {
    add({ len: validate.len, message: validate.lenMsg || suffix(`必须${validate.len}个字符`) });
  }

  if (validate.pattern) {
    add({
      pattern: validate.pattern instanceof RegExp ? validate.pattern : new RegExp(validate.pattern),
      message: validate.patternMsg || suffix('格式不正确')
    });
  }

  if (validate.validator) {
    add({
      validator: validate.validator,
      ...(validate.validatorMsg ? { message: validate.validatorMsg } : {})
    });
  }

  if (validate.rules?.length) {
    rules.push(...validate.rules.map((rule) => ({ trigger: defaultTrigger, ...rule })));
  }

  return rules;
}

/**
 * 根据页面字段配置生成 Element Plus 表单校验规则。
 * 只读取字段的 form 视图配置，自动继承顶层 type / label 等共享属性。
 */
export function createValidator<Row extends object = Record<string, unknown>>(config: TableFormConfig<Row> = []): FormRules {
  const rules: FormRules = {};
  if (!Array.isArray(config)) return rules;

  config.forEach((raw) => {
    if (!raw?.prop) return;

    const form = resolveFieldConfig(raw, 'form');
    if (!form) return;

    const type = form.type ?? 'input';
    const label = form.label ?? raw.label;
    const validate = form.validate;
    let fieldRules: FormItemRule[];

    if (Array.isArray(validate)) {
      const trigger = getDefaultTrigger(type);
      fieldRules = validate.map((rule) => ({ trigger, ...rule }));
      if (form.required && !validate.some((rule) => rule.required)) {
        fieldRules.unshift({ required: true, message: getRequiredMessage(label, type), trigger });
      }
    } else {
      if (!validate && form.required === undefined) return;
      fieldRules = buildRules(form, label, {
        ...validate,
        ...(form.required !== undefined ? { required: form.required } : {})
      });
    }

    if (fieldRules.length) {
      rules[raw.prop] = fieldRules;
    }
  });

  return rules;
}

export default createValidator;