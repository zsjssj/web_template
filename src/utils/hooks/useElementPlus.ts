import { type FormInstance } from 'element-plus';

/**
 * useDialog hook dialog状态管理
 * @returns dialog对象，openDialog函数，closeDialog函数
 * @example
 * const { dialog, openDialog, closeDialog } = useDialog();
 * openDialog('弹窗标题');
 * closeDialog();
 */
export const useDialog = () => {
  let dialog = ref<{ title: string; visible: boolean }>({ title: '', visible: false });
  function openDialog(title: string) {
    dialog.value.title = title;
    dialog.value.visible = true;
  }
  function closeDialog(resetTitle = false) {
    dialog.value.visible = false;
    if (resetTitle) dialog.value.title = '';
  }
  return { dialog, openDialog, closeDialog };
};

/**
 * useLoading hook loading状态管理
 * @param title loading标题，默认为'加载中...'
 * @param initialValue loading初始状态，默认为false
 * @return isLoading对象，setLoading函数
 * @example
 * const { isLoading, setLoading } = useLoading();
 * setLoading(true, '正在加载数据...');
 * setLoading(true); //使用默认标题
 * setLoading(false);
 */
export function useLoading(title = '加载中...', initialValue = false) {
  type LoadInfo = { title: string; visible: boolean };
  const isLoading = ref<LoadInfo>({ title: title, visible: initialValue });
  function setLoading(state: boolean, title1: string = title) {
    isLoading.value.visible = state;
    if (state) isLoading.value.title = title1;
  }
  return { isLoading, setLoading };
}
// const { isLoading, setLoading } = useLoading();

/**
 * useForm hook 表单校验问题，实例化问题
 * @param refName 表单ref名称，默认为'elFormRef'
 * @return elFormRef对象，onSubmit函数
 * @example
 * const { elFormRef, onSubmit } = useForm();
 * onSubmit(() => {
 *   //表单验证通过后的逻辑
 * });
 */
useTemplateRef;
export function useForm(refName: string) {
  const elFormRef = useTemplateRef<FormInstance>(refName);

  async function validate(): Promise<boolean> {
    if (!elFormRef.value) {
      console.warn('[useForm] 表单实例尚未挂载');
      return false;
    }
    try {
      await elFormRef.value.validate();
      return true;
    } catch {
      return false;
    }
  }

  async function onSubmit<T = void>(callback: (form: FormInstance) => T | Promise<T>): Promise<T | undefined> {
    if (!(await validate())) return;
    return callback(elFormRef.value!);
  }

  function resetFields() {
    elFormRef.value?.resetFields();
  }

  function clearValidate() {
    elFormRef.value?.clearValidate();
  }

  return { elFormRef, validate, onSubmit, resetFields, clearValidate };
}
