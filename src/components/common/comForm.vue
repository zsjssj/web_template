<template>
  <el-form
    ref="formRef"
    v-bind="$attrs"
    :model="localForm"
    :rules="computedRules"
    :label-width="labelWidth"
    :label-position="resolvedLabelPosition"
    :class="['com-form', isSearch ? 'com-form--search' : 'com-form--form']"
  >
    <el-row :gutter="rowGutter" class="com-form__row">
      <template v-for="field in fields" :key="field.prop">
        <el-col :xs="getColSpan(field, 24)" :sm="getColSpan(field, 12)" :md="getColSpan(field, 12)" :lg="getColSpan(field, 6)" :xl="getColSpan(field, 5)">
          <el-form-item :label="isSearch ? undefined : field.label" :prop="field.prop" class="com-form__item">
            <!-- 整个控件使用插槽 -->
            <slot v-if="field.slot" :name="field.prop" :form="localForm" :col="field.field" :field="field.field" :value="localForm[field.prop]" :config="field" />

            <template v-else-if="field.type === 'input'">
              <el-input
                v-model="localForm[field.prop]"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable"
                :readonly="field.readonly"
                :maxlength="field.maxlength"
                :minlength="field.minlength"
                :suffix-icon="field.icon"
                v-bind="field.attrs"
                @keyup.enter="handleEnter"
              >
                <template v-if="isSearch" #prefix>
                  <el-icon><Search /></el-icon>
                </template>
                <template v-if="field.unit || field.icon" #append>
                  <span v-if="field.unit" class="com-form__unit">{{ field.unit }}</span>
                  <el-button v-if="field.icon" :class="['com-form__append-btn', field.icon]" @click="handleAppend(field)" />
                </template>
              </el-input>
            </template>

            <template v-else-if="field.type === 'textarea'">
              <el-input
                v-model="localForm[field.prop]"
                type="textarea"
                :rows="field.rows ?? 3"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :readonly="field.readonly"
                :maxlength="field.maxlength"
                :minlength="field.minlength"
                v-bind="field.attrs"
                @keyup.enter="handleEnter"
              />
            </template>

            <template v-else-if="field.type === 'inputNumber'">
              <el-input-number
                v-model="localForm[field.prop]"
                class="com-form__number"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :min="field.min"
                :max="field.max"
                :step="field.step"
                :precision="field.precision"
                v-bind="field.attrs"
                @keyup.enter="handleEnter"
              />
            </template>

            <template v-else-if="field.type === 'select' || field.type === 'selectMany'">
              <el-select
                v-model="localForm[field.prop]"
                class="com-form__select"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable"
                :filterable="field.filterable"
                :multiple="field.multiple"
                :value-on-clear="field.multiple ? undefined : ''"
                v-bind="field.attrs"
                @change="handleControlChange"
              >
                <template v-if="field.normalizedOptions.length">
                  <el-option v-for="option in field.normalizedOptions" :key="String(option.value)" :label="option.label" :value="option.value" :disabled="option.disabled" />
                </template>
                <slot v-else :name="field.prop" :form="localForm" :col="field.field" :field="field.field" :value="localForm[field.prop]" />
              </el-select>
            </template>

            <template v-else-if="field.type === 'radio' || field.type === 'radioGroup'">
              <el-radio-group v-model="localForm[field.prop]" :disabled="field.disabled" v-bind="field.attrs" @change="handleControlChange">
                <template v-if="field.normalizedOptions.length">
                  <template v-if="field.type === 'radioGroup'">
                    <el-radio-button v-for="option in field.normalizedOptions" :key="String(option.value)" :value="option.value" :disabled="option.disabled">
                      {{ option.label }}
                    </el-radio-button>
                  </template>
                  <template v-else>
                    <el-radio v-for="option in field.normalizedOptions" :key="String(option.value)" :value="option.value" :disabled="option.disabled">
                      {{ option.label }}
                    </el-radio>
                  </template>
                </template>
                <slot v-else :name="field.prop" :form="localForm" :col="field.field" :field="field.field" :value="localForm[field.prop]" />
              </el-radio-group>
            </template>

            <template v-else-if="field.type === 'switch'">
              <el-switch v-model="localForm[field.prop]" :disabled="field.disabled" :active-value="0" :inactive-value="1" v-bind="field.attrs" @change="handleControlChange" />
            </template>

            <template v-else-if="field.type === 'date' || field.type === 'dateTime' || field.type === 'dateRange'">
              <el-date-picker
                v-model="localForm[field.prop]"
                class="com-form__date"
                :type="field.type === 'date' ? 'date' : field.type === 'dateTime' ? 'datetime' : 'daterange'"
                :format="field.format"
                :value-format="field.valueFormat"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable"
                :range-separator="field.type === 'dateRange' ? '-' : undefined"
                :start-placeholder="field.type === 'dateRange' ? '开始时间' : undefined"
                :end-placeholder="field.type === 'dateRange' ? '结束时间' : undefined"
                v-bind="field.attrs"
                @change="handleControlChange"
              />
            </template>

            <template v-else-if="field.type === 'time'">
              <el-time-picker
                v-model="localForm[field.prop]"
                class="com-form__date"
                :format="field.format"
                :value-format="field.valueFormat"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable"
                v-bind="field.attrs"
                @change="handleControlChange"
              />
            </template>

            <template v-else-if="field.type === 'cascader'">
              <el-cascader
                v-model="localForm[field.prop]"
                class="com-form__select"
                :options="field.rawOptions"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable"
                :filterable="field.filterable"
                :multiple="field.multiple"
                v-bind="field.attrs"
                @change="handleControlChange"
              />
            </template>

            <template v-else-if="field.type === 'treeSelect'">
              <el-tree-select
                v-model="localForm[field.prop]"
                class="com-form__select"
                :data="field.rawOptions"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable"
                :filterable="field.filterable"
                :multiple="field.multiple"
                v-bind="field.attrs"
                @change="handleControlChange"
              />
            </template>

            <template v-else-if="field.type === 'upload'">
              <el-upload class="com-form__upload" :disabled="field.disabled" v-bind="field.attrs">
                <el-button type="primary" :icon="Upload">上传</el-button>
              </el-upload>
            </template>

            <template v-else-if="field.type === 'text'">
              <span class="com-form__text">{{ formatTextValue(localForm[field.prop]) }}</span>
            </template>

            <template v-else>
              <el-input
                v-model="localForm[field.prop]"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable"
                :readonly="field.readonly"
                :suffix-icon="field.icon"
                v-bind="field.attrs"
                @keyup.enter="handleEnter"
              />
            </template>
          </el-form-item>
        </el-col>
      </template>

      <el-col v-if="showActions" :xs="24" :sm="24" :md="6" :lg="4" :xl="3" class="com-form__actions-col">
        <div class="com-form__actions">
          <el-button type="primary" :icon="Search" @click="handleSearch">{{ searchText }}</el-button>
          <el-button type="info" :icon="Refresh" @click="handleReset">{{ resetText }}</el-button>
        </div>
      </el-col>
    </el-row>
  </el-form>
</template>

<script lang="ts" setup generic="Row extends object">
import { computed, useTemplateRef } from 'vue';
import type { FormInstance } from 'element-plus';
import { Refresh, Search, Upload } from '@element-plus/icons-vue';
import type { FieldOptions, FormConfig, NormalizedOption, SearchConfig, TableForm, TableFormConfig, TableFormFieldType } from './config';
import { normalizeFieldOptions, resolveFieldOptions } from './config';
import type { FormRules } from '@/utils/validate';
import { createValidator } from '@/utils/validate';

defineOptions({ inheritAttrs: false });

type FormMode = 'form' | 'search';
type FormModel = Record<string, any>;

interface Props {
  /** 主配置，配合 useCrud 返回的 searchFields / formFields 使用 */
  config?: TableFormConfig<Row>;
  /** 兼容旧 CommonForm 命名 */
  formArr?: TableFormConfig<Row>;
  /** form：新增/编辑表单；search：查询区 */
  type?: FormMode;
  /** options 为字典 key 时的字典数据 */
  dict?: Record<string, unknown>;
  labelWidth?: string | number;
  labelPosition?: 'left' | 'right' | 'top';
  formSpan?: number;
  gutter?: number;
  showActions?: boolean;
  searchText?: string;
  resetText?: string;
  disabled?: boolean;
}

interface RenderField {
  field: TableForm<Row>;
  prop: string;
  label: string;
  type: TableFormFieldType;
  section: FormConfig | SearchConfig;
  disabled: boolean;
  placeholder?: string;
  slot: boolean;
  span?: number;
  options?: FieldOptions;
  normalizedOptions: NormalizedOption[];
  rawOptions: any[];
  attrs: Record<string, any>;
  clearable?: boolean;
  filterable?: boolean;
  multiple: boolean;
  readonly?: boolean;
  maxlength?: number;
  minlength?: number;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  rows?: number;
  unit?: string;
  icon?: string;
  format?: string;
  valueFormat?: string;
}

const props = withDefaults(defineProps<Props>(), {
  config: undefined,
  formArr: undefined,
  type: 'form',
  dict: () => ({}),
  labelWidth: '100px',
  labelPosition: undefined,
  formSpan: undefined,
  gutter: undefined,
  showActions: false,
  searchText: '查询',
  resetText: '重置',
  disabled: false
});

const emit = defineEmits<{
  (e: 'search', form: FormModel): void;
  (e: 'reset', form: FormModel): void;
  (e: 'append', field: TableForm<Row>): void;
}>();

const formRef = useTemplateRef<FormInstance>('formRef');
const localForm = defineModel<FormModel>('form', { default: () => ({}) });
const rulesModel = defineModel<FormRules>('rules');

const DEFAULT_FORMATS: Partial<Record<TableFormFieldType, { format: string; valueFormat: string }>> = {
  date: { format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD' },
  dateTime: { format: 'YYYY-MM-DD HH:mm:ss', valueFormat: 'YYYY-MM-DD HH:mm:ss' },
  dateRange: { format: 'YYYY-MM-DD', valueFormat: 'YYYY-MM-DD' },
  time: { format: 'HH:mm:ss', valueFormat: 'HH:mm:ss' }
};

const SELECT_LIKE_TYPES: ReadonlySet<TableFormFieldType> = new Set([
  'select',
  'selectMany',
  'radio',
  'radioGroup',
  'date',
  'dateRange',
  'dateTime',
  'time',
  'cascader',
  'treeSelect',
  'upload'
]);

const isSearch = computed(() => props.type === 'search');
const sourceConfig = computed<TableFormConfig<Row>>(() => props.config ?? props.formArr ?? []);

const rowGutter = computed(() => props.gutter ?? (isSearch.value ? 10 : 24));
const resolvedLabelPosition = computed(() => props.labelPosition ?? (isSearch.value ? 'left' : 'top'));

const getDefaultPlaceholder = (label: string, type: TableFormFieldType) => {
  if (!label || type === 'switch' || type === 'text') return undefined;
  return `${SELECT_LIKE_TYPES.has(type) ? '请选择' : '请输入'}${label}`;
};

const getColSpan = (field: RenderField, fallback: number) => field.span ?? props.formSpan ?? fallback;

const fields = computed<RenderField[]>(() => {
  const list = sourceConfig.value ?? [];
  const renderList: Array<{ item: RenderField; order: number; index: number }> = [];

  list.forEach((item, index) => {
    if (!item?.prop) return;

    const section = isSearch.value ? item.search : item.form;
    if (!section || section.hidden) return;

    const type = section.type ?? 'input';
    const options = section.options ?? item.options;
    const rawOptions = resolveFieldOptions(options, props.dict);
    const formatConfig = DEFAULT_FORMATS[type];
    const label: string = isSearch.value ? item.label : ((section as FormConfig).formLabel ?? item.label);

    renderList.push({
      order: section.order ?? 0,
      index,
      item: {
        field: item,
        prop: item.prop,
        label,
        type,
        section,
        disabled: props.disabled || Boolean(section.disabled),
        placeholder: section.placeholder ?? getDefaultPlaceholder(item.label, type),
        slot: Boolean(section.slot),
        span: section.span,
        options,
        normalizedOptions: normalizeFieldOptions(rawOptions),
        rawOptions,
        attrs: section.attrs ?? {},
        clearable: section.clearable,
        filterable: section.filterable,
        multiple: type === 'selectMany' || Boolean(section.multiple),
        readonly: section.readonly,
        maxlength: section.maxlength,
        minlength: section.minlength,
        min: section.min,
        max: section.max,
        step: section.step,
        precision: section.precision,
        rows: section.rows,
        unit: section.unit,
        icon: section.icon,
        format: section.format ?? formatConfig?.format,
        valueFormat: section.valueFormat ?? formatConfig?.valueFormat
      }
    });
  });

  return renderList.sort((a, b) => a.order - b.order || a.index - b.index).map(({ item }) => item);
});

const computedRules = computed<FormRules>(() => rulesModel.value ?? createValidator(sourceConfig.value));

const formatTextValue = (value: unknown) => {
  if (value === null || value === undefined || value === '') return '--';
  return typeof value === 'string' || typeof value === 'number' ? value : String(value);
};

const handleEnter = () => {
  if (isSearch.value) handleSearch();
};

const handleControlChange = () => {
  if (isSearch.value) handleSearch();
};

const handleSearch = () => {
  emit('search', localForm.value);
};

const handleAppend = (field: RenderField) => {
  emit('append', field.field);
};

const resetFields = () => {
  formRef.value?.resetFields();
};

const handleReset = () => {
  resetFields();
  emit('reset', localForm.value);
};

const validate = async () => {
  if (!formRef.value) {
    return Promise.reject(new Error('表单未挂载'));
  }
  return await formRef.value.validate();
};

const clearValidate = () => {
  formRef.value?.clearValidate();
};

const clearFieldValidate = (prop: string | string[]) => {
  formRef.value?.clearValidate(prop);
};

const setFormValue = (key: string, value: any) => {
  if (key in localForm.value) localForm.value[key] = value;
};

defineExpose({
  formRef,
  resetFields,
  validate,
  clearValidate,
  clearFieldValidate,
  setFormValue,
  form: localForm,
  fields,
  sourceConfig
});
</script>

<style scoped lang="scss">
.com-form {
  width: 100%;

  .com-form__item {
    width: 100%;
  }

  .com-form__unit {
    font-size: 0.875rem;
    line-height: 1;
    white-space: nowrap;
  }

  .com-form__append-btn {
    padding: 0;
    border: none;
    background: transparent;
  }

  .com-form__select,
  .com-form__date,
  .com-form__number {
    width: 100%;
  }

  .com-form__text {
    line-height: 2rem;
  }

  .com-form__upload {
    width: 100%;
  }

  .com-form__actions-col {
    display: flex;
    align-items: center;
  }

  .com-form__actions {
    @include flex(row, flex-start, center);
    gap: 0.5rem;
    width: 100%;
    padding-bottom: 0.5rem;
  }
}

:deep(.el-input-number.com-form__number) {
  width: 100%;
}

:deep(.el-date-editor.com-form__date) {
  width: 100%;
}

:deep(.el-select.com-form__select) {
  width: 100%;
}
</style>
