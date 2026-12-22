import { req_getPowerType, req_getLedgerNodeDictionary } from '@/api/modules/constant';

const defaultOption = { immediate: true }; //默认值为true,即使用hooks时候自动获取常量数据;
type DefaultOption = typeof defaultOption;
type UseHookOption = Partial<DefaultOption>; //定义hooks的一些配置,如immediate是否立即执行

type ConstantStore = ReturnType<typeof useStoreConstant>;
type ConstantResourceConfig<TRes, TData, TStore = ConstantStore> = {
  request: () => Promise<Api.Res<TRes>>;
  read: (store: TStore) => TData | undefined;
  write: (store: TStore, data: TData) => void;
  transform?: (data: TRes) => TData; //接口数据类型与store类型不一致时，进行数据处理
};
// 剥离 Promise<Api.Res<>>，得到 T
type UnwrapPromiseApi<P> = P extends Promise<Api.Res<infer R>> ? R : never;

function useConstantResource<TRes, TData = TRes>({ request, read, write, transform }: ConstantResourceConfig<TRes, TData>, option: UseHookOption = defaultOption) {
  const store = useStoreConstant();
  const data = ref<TData>();
  async function refresh() {
    try {
      const res = await request();
      write(store, transform ? transform(res.data) : (res.data as unknown as TData));
      data.value = read(store);
    } catch {}
  }
  const immediate = option.immediate ?? defaultOption.immediate;
  const cached = read(store);
  if (!cached && immediate) void refresh();
  else data.value = cached;
  return { data, refresh };
}

type ConstantHookResult<TData, K extends string, F extends string> = {
  [P in K]: Ref<TData | undefined>;
} & {
  [P in F]: () => Promise<void>;
};

function createConstantHook<const K extends string, const F extends string, TRes, TData = TRes>(config: ConstantResourceConfig<TRes, TData> & { key: K; getter: F }) {
  return (option: UseHookOption = defaultOption) => {
    const { data, refresh } = useConstantResource(config, option);
    return { [config.key]: data, [config.getter]: refresh } as ConstantHookResult<TData, K, F>;
  };
}

/**
 * 获取台账类型常量信息
 * @return ledgerType:台账类型信息列表,getLedgerType:获取台账类型信息的函数
 * */
type ResGetLedgerNodeDictionary = UnwrapPromiseApi<ReturnType<typeof req_getLedgerNodeDictionary>>;
export const useGetLedgerType = createConstantHook<'ledgerType', 'getLedgerType', ResGetLedgerNodeDictionary, Record<string, any>>({
  key: 'ledgerType',
  getter: 'getLedgerType',
  request: req_getLedgerNodeDictionary,
  read: (s) => s.spaceAssetTypes,
  write: (s, v) => s.setSpaceAssetTypes(v)
});

/**
 * 获取电力类型常量信息
 * @return energyPowerType:电力类型信息列表,getEnergyPowerType:获取电力类型信息的函数
 * */
type ResGetPowerType = UnwrapPromiseApi<ReturnType<typeof req_getLedgerNodeDictionary>>;
export const useGetEnergyPowerType = createConstantHook<'energyPowerType', 'getEnergyPowerType', ResGetPowerType, ResGetPowerType>({
  key: 'energyPowerType',
  getter: 'getEnergyPowerType',
  request: req_getPowerType,
  read: (s) => s.energyPowerTypes,
  write: (s, v) => s.setEnergyPowerTypes(v)
});
