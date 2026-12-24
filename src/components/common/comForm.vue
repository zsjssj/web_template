<template>
  <el-form
    ref="formRef"
    v-bind="$attrs"
    :model="localForm"
    :rules="computedRules"
    :label-width="resolvedLabelWidth"
    :label-position="resolvedLabelPosition"
    :class="['com-form', isSearch ? 'com-form--search' : 'com-form--form']"
  >
    <el-row :gutter="rowGutter" class="com-form__row">
      <template v-for="field in fields" :key="field.prop">
        <el-col :xs="getColSpan(field, 'xs')" :sm="getColSpan(field, 'sm')" :md="getColSpan(field, 'md')" :lg="getColSpan(field, 'lg')" :xl="getColSpan(field, 'xl')">
          <el-form-item :label="isSearch ? undefined : field.label" :prop="field.prop" class="com-form__item">
            <slot v-if="field.slot" :name="field.prop" :form="localForm" :field="field.raw" :value="localForm[field.prop]" :config="field" />

            <template v-else-if="field.type === 'input'">
              <el-input
                v-model="localForm[field.prop]"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable ?? isSearch"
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
                :clearable="field.clearable ?? isSearch"
                :filterable="field.filterable"
                :multiple="field.multiple"
                :value-on-clear="field.multiple ? undefined : ''"
                v-bind="field.attrs"
                @change="handleChange"
              >
                <template v-if="field.normalizedOptions.length">
                  <el-option
                    v-for="option in field.normalizedOptions"
                    :key="String(option.value)"
                    :label="option.label"
                    :value="option.value"
                    :disabled="option.disabled"
                  />
                </template>
                <slot v-else :name="field.prop" :form="localForm" :field="field.raw" :value="localForm[field.prop]" />
              </el-select>
            </template>

            <template v-else-if="field.type === 'radio' || field.type === 'radioGroup'">
              <el-radio-group v-model="localForm[field.prop]" :disabled="field.disabled" v-bind="field.attrs" @change="handleChange">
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
                <slot v-else :name="field.prop" :form="localForm" :field="field.raw" :value="localForm[field.prop]" />
              </el-radio-group>
            </template>

            <template v-else-if="field.type === 'checkboxGroup'">
              <el-checkbox-group v-model="localForm[field.prop]" :disabled="field.disabled" v-bind="field.attrs" @change="handleChange">
                <template v-if="field.normalizedOptions.length">
                  <el-checkbox v-for="option in field.normalizedOptions" :key="String(option.value)" :value="option.value" :disabled="option.disabled">
                    {{ option.label }}
                  </el-checkbox>
                </template>
                <slot v-else :name="field.prop" :form="localForm" :field="field.raw" :value="localForm[field.prop]" />
              </el-checkbox-group>
            </template>

            <template v-else-if="field.type === 'switch'">
              <el-switch
                v-model="localForm[field.prop]"
                :disabled="field.disabled"
                :active-value="field.activeValue"
                :inactive-value="field.inactiveValue"
                v-bind="field.attrs"
                @change="handleChange"
              />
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
                :clearable="field.clearable ?? isSearch"
                :range-separator="field.type === 'dateRange' ? '-' : undefined"
                :start-placeholder="field.type === 'dateRange' ? '开始时间' : undefined"
                :end-placeholder="field.type === 'dateRange' ? '结束时间' : undefined"
                v-bind="field.attrs"
                @change="handleChange"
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
                :clearable="field.clearable ?? isSearch"
                v-bind="field.attrs"
                @change="handleChange"
              />
            </template>

            <template v-else-if="field.type === 'cascader'">
              <el-cascader
                v-model="localForm[field.prop]"
                class="com-form__select"
                :options="field.rawOptions"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable ?? isSearch"
                :filterable="field.filterable"
                :multiple="field.multiple"
                v-bind="field.attrs"
                @change="handleChange"
              />
            </template>

            <template v-else-if="field.type === 'treeSelect'">
              <el-tree-select
                v-model="localForm[field.prop]"
                class="com-form__select"
                :data="field.rawOptions"
                :disabled="field.disabled"
                :placeholder="field.placeholder"
                :clearable="field.clearable ?? isSearch"
                :filterable="field.filterable"
                :multiple="field.multiple"
                v-bind="field.attrs"
                @change="handleChange"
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
                :clearable="field.clearable ?? isSearch"
                :readonly="field.readonly"
                :suffix-icon="field.icon"
                v-bind="field.attrs"
                @keyup.enter="handleEnter"
              />
            </template>
          </el-form-item>
        </el-col>
      </template>

      <el-col v-if="showActions" :xs="24" :sm="24" :md="8" :lg="6" :xl="4" class="com-form__actions-col">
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
import type { TableForm, TableFormConfig } from './config';
import type { FormMode, ResolvedField } from '@/utils/dataControl';
import { getFormFields } from '@/utils/dataControl';
import type { FormRules } from '@/utils/validate';
import { createValidator } from '@/utils/validate';

defineOptions({ inheritAttrs: false });

type FormModel = Record<string, any>;

interface Props {
  /** 页面字段配置：与 comTable 共用同一份 TableFormConfig */
  config: TableFormConfig<Row>;
  /** search：搜索表单；form：新增 / 编辑表单 */
  mode?: FormMode;
  /** 字典数据，用于解析 options 中的字典 key */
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

const props = withDefaults(defineProps<Props>(), {
  mode: 'form',
  dict: () => ({}),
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

const isSearch = computed(() => props.mode === 'search');
const resolvedLabelWidth = computed(() => props.labelWidth ?? (isSearch.value ? '0px' : '100px'));
const resolvedLabelPosition = computed(() => props.labelPosition ?? (isSearch.value ? 'left' : 'top'));
const rowGutter = computed(() => props.gutter ?? (isSearch.value ? 10 : 24));

const fields = computed<ResolvedField<Row>[]>(() =>
  getFormFields(props.config, props.mode, props.dict).map((field) => ({
    ...field,
    disabled: props.disabled || Boolean(field.disabled)
  }))
);

const computedRules = computed<FormRules>(() => rulesModel.value ?? createValidator(props.config));

type ColSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
const COL_FALLBACKS: Record<FormMode, Record<ColSize, number>> = {
  search: { xs: 24, sm: 12, md: 8, lg: 6, xl: 5 },
  form: { xs: 24, sm: 12, md: 12, lg: 6, xl: 5 }
};

const getColSpan = (field: ResolvedField<Row>, size: ColSize) => field.span ?? props.formSpan ?? COL_FALLBACKS[props.mode][size];

const formatTextValue = (value: unknown): string | number => {
  if (value === null || value === undefined || value === '') return '--';
  if (Array.isArray(value)) return value.map((item) => formatTextValue(item)).join('、');
  if (typeof value === 'object') return JSON.stringify(value) ?? String(value);
  return typeof value === 'string' || typeof value === 'number' ? value : String(value);
};

const handleEnter = () => {
  if (isSearch.value) handleSearch();
};

const handleChange = () => {
  if (isSearch.value) handleSearch();
};

const handleSearch = () => {
  emit('search', localForm.value);
};

const handleAppend = (field: ResolvedField<Row>) => {
  emit('append', field.raw);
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
  fields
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