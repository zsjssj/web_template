<template>
  <el-form
    ref="formRef"
    :rules="localRules"
    :model="localForm"
    :label-width="labelWidth"
    :label-position="type == 'form' ? 'top' : 'left'"
    class="common-form"
  >
    <el-row :gutter="type == 'form' ? 24 : 10" class="form-row">
      <template v-for="col in formConfig" :key="col.prop">
        <el-col
          :xs="colSpan(col, 24)"
          :sm="colSpan(col, 12)"
          :md="colSpan(col, 12)"
          :lg="colSpan(col, 6)"
          :xl="colSpan(col, 5)"
        >
          <el-form-item
            :label="type == 'form' ? col.formLabel || col.name : ''"
            :prop="col.prop"
            class="form-item"
          >
            <slot v-if="col.formSlot" :name="col.prop" :form="localForm" :col="col" :field="col" />
            <template v-else>
              <template v-if="inputType(col) == 'Input'">
                <el-input
                  :disabled="type == 'form' && col.disabled"
                  @keyup.enter="handleSearch"
                  :suffix-icon="col.icon"
                  v-model="localForm[col.prop]"
                  :placeholder="placeHolder(col)"
                >
                  <template #prefix v-if="type != 'form'">
                    <el-icon> <Search /> </el-icon>
                  </template>
                  <template #append v-if="col.text || col.icon">
                    <el-button v-if="col.text">{{ col.text }}</el-button>
                    <el-button
                      @click="append(col)"
                      :class="['iconfont', col.icon]"
                      v-if="col.icon"
                    />
                  </template>
                </el-input>
              </template>
              <template v-if="inputType(col) == 'InputNumber'">
                <el-input
                  :disabled="type == 'form' && col.disabled"
                  @keyup.enter="handleSearch"
                  v-model="localForm[col.prop]"
                  :placeholder="placeHolder(col)"
                  type="number"
                />
              </template>
              <template v-else-if="inputType(col) == 'Select'">
                <el-select
                  @change="handleSearch"
                  v-model="localForm[col.prop]"
                  style="width: 100%"
                  :placeholder="placeHolder(col)"
                  :disabled="type == 'form' && col.disabled"
                  :filterable="inputType(col) == 'Select' && col.filterable"
                >
                  <template v-if="col.options">
                    <el-option
                      v-for="item in dict[col.options]"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </template>
                  <slot v-else :name="col.prop" :form="localForm" :col="col" :field="col"></slot>
                </el-select>
              </template>

              <template v-else-if="inputType(col) == 'SelectMany'">
                <el-select
                  @change="handleSearch"
                  multiple
                  v-model="localForm[col.prop]"
                  style="width: 100%"
                  :placeholder="placeHolder(col)"
                >
                  <template v-if="col.options">
                    <el-option
                      v-for="item in dict[col.options]"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </template>
                  <slot v-else :name="col.prop" :form="localForm" :col="col" :field="col"></slot>
                </el-select>
              </template>
              <template v-else-if="inputType(col) == 'Radio'">
                <el-radio-group v-model="localForm[col.prop]" :disabled="col.disabled">
                  <template v-if="col.options">
                    <el-radio :value="value.dictValue" v-for="value in dict[col.options]">{{
                      value.dictLabel
                    }}</el-radio>
                  </template>
                  <slot v-else :name="col.prop" :form="localForm" :col="col" :field="col"></slot>
                </el-radio-group>
              </template>
              <template v-else-if="inputType(col) == 'Switch'">
                <common-switch v-model:value="localForm[col.prop]"></common-switch>
              </template>
              <template v-else-if="inputType(col) == 'DateRange'">
                <el-date-picker
                  @change="handleSearch"
                  :disabled="type == 'form' && col.disabled"
                  v-model="localForm[col.prop]"
                  type="daterange"
                  range-separator="-"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                  @close="handleSearch"
                />
              </template>
              <template v-else-if="inputType(col) == 'Upload'">
                <CommonUpload
                  v-model="localForm[col.prop]"
                  @success="() => clearFieldValidate(col.prop)"
                />
              </template>
              <template v-else-if="inputType(col) == 'DateTime'">
                <el-date-picker
                  @change="handleSearch"
                  :disabled="type == 'form' && col.disabled"
                  format="YYYY-MM-DD hh:mm:ss"
                  value-format="YYYY-MM-DD hh:mm:ss"
                  v-model="localForm[col.prop]"
                  type="datetime"
                  :placeholder="placeHolder(col)"
                  style="width: 100%"
                />
              </template>
              <template v-else-if="inputType(col) == 'text'">
                <span style="color: #fff">{{ localForm[col.prop] || '--' }}</span>
              </template>
            </template>
          </el-form-item>
        </el-col>
      </template>
      <template v-if="showActions">
        <el-col :xs="24" :sm="24" :md="6" :lg="4" :xl="3" class="actions-col">
          <div class="actions-wrapper">
            <el-button
              style="margin-right: 10px"
              type="primary"
              :icon="Search"
              @click="handleSearch"
              >查询</el-button
            >
            <el-button type="info" :icon="Refresh" @click="handleReset">重置</el-button>
          </div>
        </el-col>
      </template>
    </el-row>
  </el-form>
</template>

<script setup>
  import { computed, ref, watch, shallowRef, onMounted, watchEffect } from 'vue';
  import { storeToRefs } from 'pinia';
  import CommonUpload from './CommonUpload.vue';
  import { Search, Refresh, Location } from '@element-plus/icons-vue';
  import CommonSwitch from '@/components/CommonSwitch.vue';
  import { useAppStore } from '@/stores/modules/app';
  const AppStore = useAppStore();
  const { dict } = storeToRefs(AppStore);
  const props = defineProps({
    formArr: { type: Array, required: true },
    type: { type: String, default: 'form' },
    labelWidth: { type: String, default: '100px' },
    formSpan: { type: Number },
    showActions: { type: Boolean, default: false }
  });

  const emit = defineEmits(['update:modelValue', 'search', 'reset', 'append']);

  const formRef = ref(null);
  const localForm = defineModel('form', { default: () => ({}) });
  const localRules = defineModel('rules');

  const inputType = (item) => {
    return props.type == 'form' ? item.formType : item.searchType;
  };
  // 栅格宽度：
  //   · 弹窗表单（type=form）优先用字段的 formSpan —— 弹窗里「两个一行」的排版只影响弹窗；
  //   · 搜索区用字段的 span（如报表中心的 3/3/2/4 比例）；
  //   · 都没配时按断点取默认值（搜索区一行多个、弹窗一行两个）
  const colSpan = (col, fallback) => {
    if (props.type == 'form') return col.formSpan || col.span || props.formSpan || fallback;
    return col.span || props.formSpan || fallback;
  };
  const placeHolder = (col) => {
    if (props.type == 'form') return col.formPlace || col.placeHolder;
    else return col.searchPlace || col.placeHolder;
  };
  const formConfig = computed(() => {
    if (props.type == 'form') {
      return props.formArr
        .filter((item) => item.isEdit && item.formVisible)
        .sort((a, b) => a.formSort - b.formSort);
    } else {
      return props.formArr
        .filter((item) => item.isSearch && item.formVisible)
        .sort((a, b) => a.searchSort - b.searchSort);
    }
  });

  const handleSearch = () => {
    emit('search', localForm.value);
  };
  const append = (val) => {
    emit('append', val);
  };
  const handleReset = () => {
    resetFields();
    emit('reset');
  };

  const resetFields = () => {
    formRef.value?.resetFields();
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

  const clearFieldValidate = (prop) => {
    formRef.value?.clearValidate([prop]);
  };

  const setFormValue = (key, value) => {
    if (localForm.value[key] !== undefined) {
      localForm.value[key] = value;
    }
  };

  defineExpose({
    formRef,
    resetFields,
    validate,
    clearValidate,
    clearFieldValidate,
    setFormValue,
    form: localForm
  });
</script>
<style>
  .actions-wrapper {
    width: 200px;
    margin-bottom: 20px;
  }
</style>
