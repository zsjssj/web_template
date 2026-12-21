import { computed, onBeforeMount, reactive, ref, toValue } from 'vue';
import type { MaybeRefOrGetter, Ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance } from 'element-plus';
import type { TableFormConfig } from '@/components/common/config';
import { cloneDefaultValue, getParams } from '@/utils/dataControl';
import { createValidator } from '@/utils/validate';

export type CrudRowKey = string | number;

export interface CrudListData<Row> {
  list?: Row[];
  records?: Row[];
  items?: Row[];
  total?: number;
}

export type CrudListResult<Row> = Row[] | CrudListData<Row>;

export type CrudResponse<T> = T | { data?: T; code?: number; msg?: string; message?: string };

export type CrudQuery = Record<string, unknown>;

export type CrudDeleteTarget<Row> = Partial<Row> | Array<Partial<Row> | CrudRowKey> | CrudRowKey;

export interface CrudApi<Row> {
  list(params: CrudQuery): Promise<CrudResponse<CrudListResult<Row>>>;
  detail?(target: Partial<Row> | CrudRowKey): Promise<CrudResponse<Row>>;
  create?(data: Record<string, unknown>): Promise<unknown>;
  update?(data: Record<string, unknown>): Promise<unknown>;
  remove?(target: CrudDeleteTarget<Row>): Promise<unknown>;
}

export interface UseCrudOptions<Row extends object> {
  tableConfig: TableFormConfig<Row>;
  api: CrudApi<Row>;
  formRefs?: Ref<FormInstance | undefined>;
  isPage?: boolean;
  pageSize?: number;
  immediate?: boolean;
  dict?: MaybeRefOrGetter<Record<string, unknown>>;
  reload?: () => Promise<void>;
  beforeSubmit?: (data: Record<string, unknown>, isEdit: boolean) => Record<string, unknown> | void | Promise<Record<string, unknown> | void>;
}

export interface CrudSubmitOptions {
  validate?: () => boolean | Promise<boolean>;
  submitParams?: Record<string, unknown> | ((data: Record<string, unknown>) => Record<string, unknown> | Promise<Record<string, unknown>>);
  callBack?: (res: unknown) => void | Promise<void>;
  successMsg?: string;
}

export interface CrudDeleteOptions {
  message?: string;
  successMsg?: string;
  callBack?: (res: unknown) => void | Promise<void>;
}

function unwrapResponse<T>(response: CrudResponse<T>): T | undefined {
  if (response && typeof response === 'object' && !Array.isArray(response) && 'data' in response) {
    return (response as { data?: T }).data;
  }
  return response as T;
}

function normalizeListResult<Row>(payload: unknown): { list: Row[]; total: number } {
  if (Array.isArray(payload)) {
    return { list: payload as Row[], total: payload.length };
  }
  if (payload && typeof payload === 'object') {
    const data = payload as Record<string, unknown>;
    const list = (Array.isArray(data.list) ? data.list : Array.isArray(data.records) ? data.records : Array.isArray(data.items) ? data.items : []) as Row[];
    const total = typeof data.total === 'number' ? data.total : list.length;
    return { list, total };
  }
  return { list: [], total: 0 };
}

/**
 * 通用增删改查逻辑，统一处理查询参数、分页、表单弹窗和提交/删除流程
 */
export function useCrud<Row extends object = Record<string, unknown>>(options: UseCrudOptions<Row>) {
  const isPage = options.isPage ?? true;
  const initialPageSize = options.pageSize ?? 20;
  const page = reactive({ pageNum: 1, pageSize: initialPageSize });
  const params = getParams(options.tableConfig);
  const createSearchModel = () => cloneDefaultValue(params.search);
  const createFormModel = () => cloneDefaultValue(params.form);

  const loading = ref(false);
  const dataList = ref<Row[]>([]);
  const total = ref(0);
  const searchParams = ref<Record<string, unknown>>(createSearchModel());
  const formData = ref<Record<string, unknown>>(createFormModel());
  const formRules = ref(createValidator(options.tableConfig));
  const formRefs = options.formRefs ?? ref<FormInstance>();
  const dialogVisible = ref(false);
  const dialogTitle = ref('');
  const isEdit = ref(false);
  const selectedRows = ref<Array<Row | CrudRowKey>>([]);
  const dict = computed(() => toValue(options.dict) ?? {});
  const pagination = computed(() => ({
    currentPage: page.pageNum,
    pageSize: page.pageSize,
    total: total.value
  }));

  const clearFormValidate = () => {
    formRefs.value?.clearValidate?.();
  };

  const getList = async () => {
    loading.value = true;
    try {
      const query: CrudQuery = { ...searchParams.value };
      if (isPage) {
        query.pageNum = page.pageNum;
        query.pageSize = page.pageSize;
      }
      const response = await options.api.list(query);
      const { list, total: count } = normalizeListResult<Row>(unwrapResponse(response));
      dataList.value = list;
      total.value = count;
      return { list, total: count };
    } catch (error) {
      console.error('获取列表失败:', error);
      return { list: dataList.value, total: total.value };
    } finally {
      loading.value = false;
    }
  };

  const reloadList = async () => {
    if (!options.reload) {
      return getList();
    }
    loading.value = true;
    try {
      await options.reload();
    } finally {
      loading.value = false;
    }
  };

  const handleSearch = async (callBack?: () => void | Promise<void>) => {
    if (isPage) page.pageNum = 1;
    if (typeof callBack === 'function') await callBack();
    else await reloadList();
  };

  const resetSearch = async (callBack?: () => void | Promise<void>) => {
    const defaults = createSearchModel();
    Object.entries(defaults).forEach(([key, value]) => {
      searchParams.value[key] = value;
    });
    if (isPage) {
      page.pageNum = 1;
      page.pageSize = initialPageSize;
    }
    if (typeof callBack === 'function') await callBack();
    else await reloadList();
  };

  const openAddDialog = () => {
    formData.value = createFormModel();
    dialogTitle.value = '新增';
    isEdit.value = false;
    dialogVisible.value = true;
    clearFormValidate();
  };

  const openEditDialog = async (target: Partial<Row> | CrudRowKey) => {
    let detail: Record<string, unknown> = typeof target === 'object' && target !== null ? { ...(target as Record<string, unknown>) } : {};

    if (options.api.detail) {
      try {
        const response = await options.api.detail(target);
        const data = unwrapResponse(response);
        if (data && typeof data === 'object' && Object.keys(data).length) {
          detail = data as Record<string, unknown>;
        }
      } catch (error) {
        console.error('获取详情失败:', error);
      }
    }

    const model = createFormModel();
    Object.keys(model).forEach((key) => {
      if (key in detail) {
        model[key] = cloneDefaultValue(detail[key]);
      }
    });
    formData.value = model;
    dialogTitle.value = '编辑';
    isEdit.value = true;
    dialogVisible.value = true;
    clearFormValidate();
    return detail;
  };

  const handleSubmit = async (submitOptions: CrudSubmitOptions = {}) => {
    try {
      const valid = await formRefs.value?.validate?.();
      if (valid === false) return;
    } catch {
      return;
    }

    if (submitOptions.validate) {
      const valid = await submitOptions.validate();
      if (!valid) return;
    }

    const submit = isEdit.value ? options.api.update : options.api.create;
    if (!submit) {
      ElMessage.warning(isEdit.value ? '未配置更新接口' : '未配置新增接口');
      return;
    }

    try {
      let data: Record<string, unknown>;
      if (typeof submitOptions.submitParams === 'function') {
        data = await submitOptions.submitParams(formData.value);
      } else if (submitOptions.submitParams) {
        data = cloneDefaultValue(submitOptions.submitParams);
      } else {
        data = cloneDefaultValue(formData.value);
      }

      if (options.beforeSubmit) {
        const transformed = await options.beforeSubmit(data, isEdit.value);
        if (transformed) data = transformed;
      }

      const res = await submit(data);
      dialogVisible.value = false;
      ElMessage.success(submitOptions.successMsg ?? '操作成功');
      if (submitOptions.callBack) {
        await submitOptions.callBack(res);
      } else {
        await reloadList();
      }
      return res;
    } catch (error) {
      console.error('表单提交失败:', error);
      return;
    }
  };

  const handleDelete = async (target: CrudDeleteTarget<Row>, deleteOptions: CrudDeleteOptions = {}) => {
    const remove = options.api.remove;
    if (!remove) {
      ElMessage.warning('未配置删除接口');
      return;
    }

    try {
      await ElMessageBox.confirm(deleteOptions.message ?? '确定要删除吗？', '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      });
    } catch {
      return;
    }

    try {
      const res = await remove(target);
      ElMessage.success(deleteOptions.successMsg ?? '删除成功');
      if (deleteOptions.callBack) {
        await deleteOptions.callBack(res);
      } else {
        await reloadList();
      }
      return res;
    } catch (error) {
      console.error('删除失败:', error);
      return;
    }
  };

  const handleBatchDelete = async (targets = selectedRows.value) => {
    if (!targets.length) {
      ElMessage.warning('请选择要删除的数据');
      return;
    }
    const res = await handleDelete(targets, {
      message: `确定要删除选中的 ${targets.length} 条数据吗？`
    });
    selectedRows.value = [];
    return res;
  };

  const handleSelectionChange = (selection: Array<Row | CrudRowKey>) => {
    selectedRows.value = selection;
  };

  const handleCurrentChange = async (currentPage: number) => {
    page.pageNum = currentPage;
    return reloadList();
  };

  const handleSizeChange = async (pageSize: number) => {
    page.pageSize = pageSize;
    page.pageNum = 1;
    return reloadList();
  };

  const closeDialog = () => {
    formRefs.value?.resetFields?.();
    formRefs.value?.clearValidate?.();
  };

  onBeforeMount(() => {
    if (options.immediate !== false) {
      reloadList();
    }
  });

  return {
    loading,
    dataList,
    total,
    searchParams,
    formData,
    formRules,
    formRefs,
    dialogVisible,
    dialogTitle,
    isEdit,
    selectedRows,
    pagination,
    dict,
    tableConfig: options.tableConfig,
    tableFields: params.tableConfig,
    searchFields: params.searchConfig,
    formFields: params.formConfig,
    getList,
    reloadList,
    handleSearch,
    resetSearch,
    openAddDialog,
    openEditDialog,
    handleSubmit,
    handleDelete,
    handleBatchDelete,
    handleSelectionChange,
    handleCurrentChange,
    handleSizeChange,
    closeDialog
  };
}
