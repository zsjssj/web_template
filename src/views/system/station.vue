<template>
  <div class="station-page">
    <div class="station-page__toolbar">
      <ComForm
        v-model:form="searchParams"
        class="station-page__search"
        :config="tableConfig"
        :dict="dict"
        mode="search"
        show-actions
        @search="onSearch"
        @reset="onReset"
      />
      <el-button type="primary" @click="() => openAddDialog()">新增电站</el-button>
    </div>

    <div class="station-page__table">
      <ComTable
        :config="tableConfig"
        :data="dataList"
        :dict="dict"
        :loading="loading"
        :total="total"
        :current-page="pagination.currentPage"
        :page-size="pagination.pageSize"
        show-index
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
        <template #stationType="{ row }">
          {{ getDictLabel('station_type', row.stationType) }}
        </template>
        <template #stationStage="{ row }">
          <el-tag :type="row.stationStage === 0 ? 'success' : 'info'">{{ getDictLabel('station_stage', row.stationStage) }}</el-tag>
        </template>
        <template #operation="{ row }">
          <el-button link type="primary" @click="() => openEditDialog({ id: row.id })">编辑</el-button>
          <el-button link type="primary" @click="() => openSetting(row)">配置</el-button>
          <el-button link type="danger" @click="() => handleDelete({ id: row.id })">删除</el-button>
        </template>
      </ComTable>
    </div>

    <NewDialog v-model="dialogVisible" :title="dialogTitle" width="760px">
      <ComForm ref="formRefs" v-model:form="formData" :config="tableConfig" :dict="dict" :rules="formRules" mode="form" label-width="110px">
        <template #deptIdList="{ form }">
          <el-select v-model="form.deptIdList" multiple collapse-tags filterable placeholder="请选择所属组织" style="width: 100%">
            <el-option v-for="item in deptOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </template>
        <template #snCodeList="{ form }">
          <div class="slot-list">
            <div v-for="(item, index) in form.snCodeList" :key="index" class="slot-row">
              <el-input v-model="item.snCode" placeholder="SN码" />
              <el-input v-model="item.snName" placeholder="所在位置" />
              <el-button link type="danger" @click="() => form.snCodeList.splice(index, 1)">删除</el-button>
            </div>
            <el-button size="small" @click="() => form.snCodeList.push({ snCode: '', snName: '' })">添加 SN</el-button>
          </div>
        </template>
        <template #transNum="{ form }">
          <el-input-number v-model="form.transNum" :min="0" :max="10" style="width: 100%" />
        </template>
        <template #transList="{ form }">
          <div class="slot-list">
            <div v-for="(item, index) in form.transList" :key="index" class="slot-row">
              <el-input v-model="item.transName" placeholder="名称" />
              <el-input v-model="item.usage" placeholder="用途" />
              <el-input v-model="item.transCapacity" placeholder="容量" />
              <el-button link type="danger" @click="() => form.transList.splice(index, 1)">删除</el-button>
            </div>
            <el-button size="small" @click="() => form.transList.push({ transName: '', usage: '', transCapacity: '' })">添加变压器</el-button>
          </div>
        </template>
      </ComForm>
      <template #footer>
        <el-button @click="() => (dialogVisible = false)">取消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </template>
    </NewDialog>

    <NewDialog v-model="settingVisible" title="电站配置" width="620px">
      <ComForm ref="settingRef" v-model:form="settingForm" :config="stationConfig" :dict="dict" :rules="settingRules" mode="form" label-width="110px" />
      <template #footer>
        <el-button @click="() => (settingVisible = false)">取消</el-button>
        <el-button type="primary" @click="submitSetting">保存</el-button>
      </template>
    </NewDialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import ComForm from '@/components/common/comForm.vue';
import ComTable from '@/components/common/comTable.vue';
import NewDialog from '@/components/element/NewDialog.vue';
import { stationConfig, tableConfig, type StationRow } from './config/station';
import { useCrud } from '@/utils/hooks/useCrud';
import type { CrudApi } from '@/utils/hooks/useCrud';
import { getParams } from '@/utils/dataControl';
import { createValidator } from '@/utils/validate';

type DictItem = { dictLabel: string; dictValue: string | number };

const dict: Record<string, DictItem[]> = {
  grid_level: [
    { dictLabel: '10kV', dictValue: 1 },
    { dictLabel: '35kV', dictValue: 2 }
  ],
  station_type: [
    { dictLabel: '光伏', dictValue: 1 },
    { dictLabel: '储能', dictValue: 2 }
  ],
  station_stage: [
    { dictLabel: '运行中', dictValue: 0 },
    { dictLabel: '停运', dictValue: 1 }
  ],
  statistic_flag: [
    { dictLabel: '是', dictValue: 1 },
    { dictLabel: '否', dictValue: 0 }
  ],
  station_topo: [
    { dictLabel: '组串式', dictValue: 1 },
    { dictLabel: '集中式', dictValue: 2 }
  ],
  voltage_level: [
    { dictLabel: '10kV', dictValue: 1 },
    { dictLabel: '35kV', dictValue: 2 }
  ],
  customer_type: [{ dictLabel: '工业', dictValue: 1 }],
  region_location: [{ dictLabel: '华南', dictValue: 1 }],
  electric_type: [{ dictLabel: '两部制', dictValue: 1 }],
  station_data: [{ dictLabel: '采集', dictValue: 1 }],
  charging_data: [{ dictLabel: '采集', dictValue: 1 }],
  live_alarm: [{ dictLabel: '开启', dictValue: 1 }],
  ec_data: [{ dictLabel: '开启', dictValue: 1 }],
  operate_curve: [{ dictLabel: '开启', dictValue: 1 }]
};

const deptOptions = [
  { label: '集团总部', value: 'dept-1' },
  { label: '华南分公司', value: 'dept-2' },
  { label: '华东分公司', value: 'dept-3' }
];

const getDictLabel = (key: string, value: unknown) => {
  const matched = dict[key]?.find((item) => String(item.dictValue) === String(value));
  if (matched) return matched.dictLabel;
  return value === null || value === undefined || value === '' ? '--' : String(value);
};

const mockStations: StationRow[] = [
  {
    id: '1',
    stationName: '华南光伏一站',
    deptIdList: ['dept-1'],
    gridTime: '2025-06-01 10:00:00',
    gridLevel: 1,
    stationType: 1,
    stationStage: 0,
    address: '深圳市南山区',
    longitude: 113.93,
    latitude: 22.53,
    cabinNum: 2,
    ratedPower: 500,
    installCapacity: 1000,
    contactName: '张三',
    contactMobile: '13800000000',
    statisticFlag: 1,
    topoType: 1,
    snCodeList: [{ snCode: 'SN-001', snName: 'A区' }],
    voltageLevel: 1,
    pvCapacity: 800,
    pvRatedPower: 500,
    customerType: 1,
    regionDivide: 1,
    electricType: 1,
    gridPrice: 0.45,
    isMechanismPrice: 0,
    isGrid: 0,
    transCapacity: 630,
    transNum: 1,
    transList: [{ transName: '1#主变', usage: '主用', transCapacity: 630 }],
    shipmentNo: 'SH-001',
    planVersion: 'V1.0',
    cardNo: 'C-001',
    packageType: '标准',
    inverterNum: 8,
    stationLogo: ''
  },
  {
    id: '2',
    stationName: '华东储能二站',
    deptIdList: ['dept-2'],
    gridTime: '2025-08-15 09:30:00',
    gridLevel: 2,
    stationType: 2,
    stationStage: 1,
    address: '苏州市工业园区',
    longitude: 120.62,
    latitude: 31.32,
    cabinNum: 4,
    ratedPower: 300,
    installCapacity: 600,
    contactName: '李四',
    contactMobile: '13900000000',
    statisticFlag: 0,
    topoType: 2,
    snCodeList: [{ snCode: 'SN-002', snName: 'B区' }],
    voltageLevel: 2,
    pvCapacity: 400,
    pvRatedPower: 300,
    customerType: 1,
    regionDivide: 1,
    electricType: 1,
    gridPrice: 0.42,
    isMechanismPrice: 0,
    isGrid: 0,
    transCapacity: 800,
    transNum: 2,
    transList: [
      { transName: '1#主变', usage: '主用', transCapacity: 400 },
      { transName: '2#主变', usage: '备用', transCapacity: 400 }
    ],
    shipmentNo: 'SH-002',
    planVersion: 'V1.1',
    cardNo: 'C-002',
    packageType: '标准',
    inverterNum: 6,
    stationLogo: ''
  }
];

const stationApi: CrudApi<StationRow> = {
  async list(params) {
    const keyword = String(params.stationName ?? '').trim();
    const pageNum = Number(params.pageNum ?? 1);
    const pageSize = Number(params.pageSize ?? 20);
    const filtered = mockStations.filter((row) => !keyword || (row.stationName ?? '').includes(keyword));
    const start = (pageNum - 1) * pageSize;
    return {
      code: 200,
      msg: 'ok',
      data: { records: filtered.slice(start, start + pageSize), total: filtered.length }
    };
  },
  async detail(target) {
    const id = typeof target === 'object' ? target.id : target;
    const row: StationRow = mockStations.find((item) => item.id === id) ?? {};
    return { code: 200, msg: 'ok', data: row };
  },
  async create(data) {
    mockStations.unshift({ ...(data as unknown as StationRow), id: `ST-${Date.now()}` });
    return { code: 200, msg: 'ok', data: null };
  },
  async update(data) {
    const next = data as unknown as StationRow;
    const index = mockStations.findIndex((item) => item.id === next.id);
    if (index !== -1) mockStations[index] = { ...mockStations[index], ...next };
    return { code: 200, msg: 'ok', data: null };
  },
  async remove(target) {
    const targets = Array.isArray(target) ? target : [target];
    const ids = targets.map((item) => (typeof item === 'object' ? (item as StationRow).id : item));
    for (let i = mockStations.length - 1; i >= 0; i--) {
      if (ids.includes(mockStations[i].id)) mockStations.splice(i, 1);
    }
    return { code: 200, msg: 'ok', data: null };
  }
};

const formRefs = ref<any>();
const {
  loading,
  dataList,
  total,
  searchParams,
  formData,
  formRules,
  dialogVisible,
  dialogTitle,
  pagination,
  handleSearch,
  resetSearch,
  openAddDialog,
  openEditDialog,
  handleSubmit,
  handleDelete,
  handleCurrentChange,
  handleSizeChange
} = useCrud<StationRow>({
  tableConfig,
  api: stationApi,
  formRefs,
  dict
});

const onSearch = () => handleSearch();
const onReset = () => resetSearch();
const submitForm = () => handleSubmit();

const settingVisible = ref(false);
const settingRef = ref<any>();
const settingForm = ref<Record<string, any>>(getParams(stationConfig).form);
const settingRules = computed(() => createValidator(stationConfig));

const openSetting = (row: StationRow) => {
  settingForm.value = { ...getParams(stationConfig).form, id: row.id ?? '' };
  settingVisible.value = true;
};

const submitSetting = async () => {
  try {
    await settingRef.value?.validate?.();
  } catch {
    return;
  }
  settingVisible.value = false;
  ElMessage.success('电站配置已保存（示例）');
};
</script>

<style scoped lang="scss">
.station-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  box-sizing: border-box;
  background-color: #ecebf1;

  &__toolbar {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    flex-shrink: 0;
  }

  &__search {
    flex: 1;
    min-width: 0;
  }

  &__table {
    flex: 1;
    min-height: 0;
    padding: 12px;
    box-sizing: border-box;
    background-color: #fff;
    border-radius: 4px;
  }
}

.slot-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.slot-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>