import type { FormItemRule } from 'element-plus';
import type { FormValidateConfig, TableForm, TableFormConfig, TableFormFieldType } from '@/components/common/config';

export type FormRules = Record<string, FormItemRule[]>;

const CHANGE_FIELD_TYPES: ReadonlySet<TableFormFieldType> = new Set([
  'select',
  'selectMany',
  'radio',
  'radioGroup',
  'switch',
  'date',
  'dateRange',
  'dateTime',
  'time',
  'cascader',
  'treeSelect',
  'upload'
]);

function getDefaultTrigger<Row extends object>(item: TableForm<Row>): 'blur' | 'change' {
  const type = item.form?.type;
  return type && CHANGE_FIELD_TYPES.has(type) ? 'change' : 'blur';
}

function getRequiredMessage<Row extends object>(item: TableForm<Row>): string {
  const type = item.form?.type;
  const action = type && CHANGE_FIELD_TYPES.has(type) ? '请选择' : '请输入';
  return `${action}${item.label}`;
}

function buildFieldRules<Row extends object>(item: TableForm<Row>, validate: FormValidateConfig): FormItemRule[] {
  const rules: FormItemRule[] = [];
  const trigger = validate.trigger ?? getDefaultTrigger(item);
  const fallbackMessage = (suffix: string) => `${item.label}${suffix}`;

  if (validate.required || validate.type === 'required') {
    rules.push({
      required: true,
      message: validate.message || getRequiredMessage(item),
      trigger
    });
  }

  if (validate.email || validate.type === 'email') {
    rules.push({
      type: 'email',
      message: validate.emailMsg || fallbackMessage('格式不正确'),
      trigger
    });
  }

  if (validate.mobile) {
    rules.push({
      pattern: /^1[3-9]\d{9}$/,
      message: validate.mobileMsg || '请输入正确的手机号码',
      trigger
    });
  }

  if (validate.url || validate.type === 'url') {
    rules.push({
      type: 'url',
      message: validate.urlMsg || fallbackMessage('格式不正确'),
      trigger
    });
  }

  if (validate.number || validate.type === 'number') {
    rules.push({
      type: 'number',
      message: validate.numberMsg || fallbackMessage('必须为数字'),
      trigger
    });
  }

  if (validate.date || validate.type === 'date') {
    rules.push({
      type: 'date',
      message: validate.dateMsg || fallbackMessage('格式不正确'),
      trigger: validate.trigger ?? 'change'
    });
  }

  if (validate.array || validate.type === 'array') {
    rules.push({
      type: 'array',
      message: validate.arrayMsg || `请至少选择一项${item.label}`,
      trigger: validate.trigger ?? 'change'
    });
  }

  if (validate.select) {
    rules.push({
      required: true,
      message: validate.selectMsg || getRequiredMessage(item),
      trigger: validate.trigger ?? 'change'
    });
  }

  if (validate.min !== undefined) {
    rules.push({
      min: validate.min,
      message: validate.minMsg || fallbackMessage(`至少${validate.min}个字符`),
      trigger
    });
  }

  if (validate.max !== undefined) {
    rules.push({
      max: validate.max,
      message: validate.maxMsg || fallbackMessage(`最多${validate.max}个字符`),
      trigger
    });
  }

  if (validate.len !== undefined) {
    rules.push({
      len: validate.len,
      message: validate.lenMsg || fallbackMessage(`必须${validate.len}个字符`),
      trigger
    });
  }

  if (validate.pattern) {
    rules.push({
      pattern: validate.pattern instanceof RegExp ? validate.pattern : new RegExp(validate.pattern),
      message: validate.patternMsg || fallbackMessage('格式不正确'),
      trigger
    });
  }

  if (validate.validator) {
    rules.push({
      validator: validate.validator,
      ...(validate.validatorMsg ? { message: validate.validatorMsg } : {}),
      trigger
    });
  }

  if (validate.rules?.length) {
    rules.push(...validate.rules.map((rule) => ({ trigger, ...rule })));
  }

  return rules;
}

/**
 * 根据 TableForm 配置生成 Element Plus 表单校验规则
 */
export function createValidator<Row extends object = Record<string, unknown>>(config: TableFormConfig<Row> = []): FormRules {
  const rules: FormRules = {};

  if (!Array.isArray(config)) {
    return rules;
  }

  config.forEach((item) => {
    const validate = item?.form?.validate;
    if (!validate) return;

    const fieldRules = Array.isArray(validate)
      ? validate.map((rule) => ({ trigger: getDefaultTrigger(item), ...rule }))
      : buildFieldRules(item, validate);

    if (fieldRules.length) {
      rules[item.prop] = fieldRules;
    }
  });

  return rules;
}

export default createValidator;
