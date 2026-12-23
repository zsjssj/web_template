const func_systemStore = () => {
  const root_size = ref<number>(DEFAULT_ROOT_SIZE);
  const root_size_scale = computed(() => root_size.value / 16);
  function setRootSize(val: any) {
    root_size.value = val;
  }

  //面包屑：记录点击的路由链路，每个元素包含path和title，title从路由元属性中获取
  type BreadcrumbItem = { path: string; title: string };
  const breadcrumb = ref<BreadcrumbItem[]>([]);
  const breadcrumb_active = computed(() => breadcrumb.value[breadcrumb.value.length - 1] || { path: '/', title: '首页' });
  function setBreadcrumb(data: Record<string, any>) {
    breadcrumb.value = data.matched.filter((item: any) => item.meta && item.meta.title).map((item: any) => ({ path: item.path, title: item.meta.title }));
  }

  const loadForecast_saveCheck = ref<boolean>(false);
  function setLoadForecastSaveCheck(val: boolean) {
    loadForecast_saveCheck.value = val;
  }
  //负荷预测筛选项
  type LoadForecast = { preTime: string; dataTime: number };
  const loadForecast = ref<LoadForecast | null>();
  function setLoadForecast(data: LoadForecast | null) {
    loadForecast.value = data;
  }

  //全局台账的根目录id，对于某些页面进入时，页面没有台账选择，但是相关接口需要传递台账id【例如首页】
  const ledgerId = ref<number | null>();
  function setLedgerId(val?: number) {
    ledgerId.value = val ?? null;
  }

  return {
    root_size,
    root_size_scale,
    setRootSize,
    breadcrumb,
    breadcrumb_active,
    setBreadcrumb,
    loadForecast_saveCheck,
    setLoadForecastSaveCheck,
    loadForecast,
    setLoadForecast,
    ledgerId,
    setLedgerId
  };
};

export const useStoreSystem = defineStore('system', func_systemStore, {
  persist: [
    {
      pick: ['root_size'],
      storage: sessionStorage
    },
    {
      pick: ['loadForecast_saveCheck', 'loadForecast'],
      storage: localStorage
    }
  ]
});
