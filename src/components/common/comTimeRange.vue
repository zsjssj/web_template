<template>
  <div ref="rootRef" class="tr-wrap">
    <!-- 触发器：Element 风格输入框 -->
    <div :class="['tr-input', { 'is-open': open, 'is-disabled': disabled }]" @click="toggle">
      <span :class="['tr-text', { placeholder: !displayText }]">
        {{ displayText || placeholder }}
      </span>
      <i v-if="clearable && hasValue" class="tr-suffix tr-clear" @click.stop="handleClear">
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.45" />
          <path d="M9 9l6 6M15 9l-6 6" stroke="#0a162c" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      </i>
      <i v-else class="tr-suffix tr-clock">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" stroke-linecap="round" />
        </svg>
      </i>
    </div>

    <!-- 面板：左右两列，每列「时 / 分」两个滚动选择列 -->
    <transition name="tr-fade">
      <div v-if="open" class="tr-panel">
        <span class="tr-tri"></span>

        <div class="tr-cols">
          <div v-for="col in COLS" :key="col.key" class="tr-col">
            <div class="tr-col-title">{{ col.title }}</div>
            <div class="tr-scrolls">
              <!-- 小时 -->
              <div class="tr-scroll" @wheel.prevent="onWheel(col.key, 'h', $event)">
                <button type="button" class="tr-arrow" @click="shift(col.key, 'h', -1)">
                  <svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg>
                </button>
                <span class="tr-row side" @click="shift(col.key, 'h', -1)">
                  {{ pad(hourSide(col.key, -1)) }}
                </span>
                <span class="tr-row active">{{ pad(draft[col.key].h) }}</span>
                <span class="tr-row side" @click="shift(col.key, 'h', 1)">
                  {{ pad(hourSide(col.key, 1)) }}
                </span>
                <button type="button" class="tr-arrow" @click="shift(col.key, 'h', 1)">
                  <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                </button>
              </div>

              <!-- 分钟（按 step 生成，如 00 / 30） -->
              <div class="tr-scroll" @wheel.prevent="onWheel(col.key, 'm', $event)">
                <button type="button" class="tr-arrow" @click="shift(col.key, 'm', -1)">
                  <svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg>
                </button>
                <span class="tr-row side" @click="shift(col.key, 'm', -1)">
                  {{ minuteSide(col.key, -1) }}
                </span>
                <span class="tr-row active">{{ minutes[draft[col.key].m] }}</span>
                <span class="tr-row side" @click="shift(col.key, 'm', 1)">
                  {{ minuteSide(col.key, 1) }}
                </span>
                <button type="button" class="tr-arrow" @click="shift(col.key, 'm', 1)">
                  <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="tr-footer">
          <button type="button" class="tr-btn" @click="handleCancel">取消</button>
          <button type="button" class="tr-btn primary" @click="handleConfirm">确定</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, withDefaults, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';

type Props = {
  modelValue: Array<any>; //已选区间：['08:00', '18:00']；未选为 null
  step?: number; //分钟步长（单边间隔）：30 → 00 / 30
  placeholder?: string; //未选时的提示文案
  clearable?: boolean;
  disabled?: boolean;
};
const props = withDefaults(defineProps<Props>(), {
  step: 30,
  placeholder: '开始时间 至 结束时间',
  clearable: true,
  disabled: false
});
const emit = defineEmits(['update:modelValue', 'change']);

const pad = (n: number) => String(n).padStart(2, '0');

// 分钟档位：step=30 → ['00','30']；step=15 → ['00','15','30','45']
const minutes = computed(() => {
  const step = props.step > 0 ? props.step : 30;
  const list = [];
  for (let m = 0; m < 60; m += step) list.push(pad(m));
  return list;
});

const rootRef = ref<HTMLDivElement | null>(null);
const open = ref(false);

type DraftTime = { h: number; m: number };
type DraftTimeKey = keyof DraftTime;
type Draft = { start: DraftTime; end: DraftTime };
type DraftKey = keyof Draft;
const draft = ref<Draft>({ start: { h: 0, m: 0 }, end: { h: 0, m: 0 } });
const COLS: Array<{ key: DraftKey; title: string }> = [
  { key: 'start', title: '开始时间' },
  { key: 'end', title: '结束时间' }
];

const hasValue = computed(() => Array.isArray(props.modelValue) && props.modelValue.length === 2 && !!props.modelValue[0]);
const displayText = computed(() => (hasValue.value ? `${props.modelValue[0]} 至 ${props.modelValue[1]}` : ''));

const timeToParts = (time: string) => {
  const [h, m] = String(time || '').split(':');
  const hour = Math.min(23, Math.max(0, Number(h) || 0));
  const step = props.step > 0 ? props.step : 30;
  const minute = Math.min(minutes.value.length - 1, Math.max(0, Math.round((Number(m) || 0) / step)));
  return { h: hour, m: minute };
};

const syncDraft = () => {
  const value = props.modelValue;
  if (Array.isArray(value) && value.length === 2 && value[0]) {
    draft.value = { start: timeToParts(value[0]), end: timeToParts(value[1]) };
  } else {
    draft.value = { start: { h: 8, m: 0 }, end: { h: 18, m: 0 } };
  }
};

const toggle = () => {
  if (props.disabled) return;
  if (!open.value) syncDraft();
  open.value = !open.value;
};

// 上下相邻值（循环）
const hourSide = (key: DraftKey, dir: number) => (draft.value[key].h + dir + 24) % 24;
const minuteSide = (key: DraftKey, dir: number) => {
  const len = minutes.value.length;
  return minutes.value[(draft.value[key].m + dir + len) % len];
};

const shift = (key: DraftKey, part: DraftTimeKey, dir: number) => {
  const item = draft.value[key];
  if (part === 'h') item.h = (item.h + dir + 24) % 24;
  else {
    const len = minutes.value.length;
    item.m = (item.m + dir + len) % len;
  }
};

const onWheel = (key: DraftKey, part: DraftTimeKey, event: WheelEvent) => {
  shift(key, part, event.deltaY > 0 ? 1 : -1);
};

const buildTime = (parts: DraftTime) => `${pad(parts.h)}:${minutes.value[parts.m]}`;

const handleConfirm = () => {
  const start = buildTime(draft.value.start);
  const end = buildTime(draft.value.end);
  if (start >= end) {
    ElMessage.warning('结束时间需晚于开始时间');
    return;
  }
  emit('update:modelValue', [start, end]);
  emit('change', [start, end]);
  open.value = false;
};

const handleCancel = () => {
  open.value = false;
  syncDraft();
};

const handleClear = () => {
  emit('update:modelValue', null);
  emit('change', null);
};

// 点击外部关闭
const onDocMouseDown = (event: MouseEvent) => {
  if (!rootRef.value || rootRef.value.contains(event.target as any)) return;
  open.value = false;
};

watch(open, (val) => {
  if (val) document.addEventListener('mousedown', onDocMouseDown);
  else document.removeEventListener('mousedown', onDocMouseDown);
});

onBeforeUnmount(() => document.removeEventListener('mousedown', onDocMouseDown));
</script>

<style lang="scss" scoped>
.tr-wrap {
  position: relative;
  display: inline-block;
  vertical-align: middle;
}

/* ==================== 触发器 ==================== */
/* 深蓝底 + 1px 淡蓝描边，与「选择计划日期」日期控件保持同一套外观 */
.tr-input {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  min-width: 196px;
  padding: 0 28px 0 10px;
  position: relative;
  font-size: 13px;
  cursor: pointer;
  background: rgba(98, 123, 242, 0.2);
  border: 1px solid rgba(98, 123, 242, 0.15);
  box-shadow: 0px 0px 10px 0px rgba(98, 123, 242, 0.5) inset;
  border-radius: 4px;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;

  &:hover {
    border-color: rgba(110, 170, 255, 0.85);
  }

  &.is-open {
    border-color: #5b8dff;
    box-shadow: 0 0 0 2px rgba(72, 128, 255, 0.18);
  }

  &.is-disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  .tr-text {
    flex: 1;
    overflow: hidden;
    color: #cfdcf3;
    white-space: nowrap;
    text-overflow: ellipsis;

    &.placeholder {
      color: #8fa9cc;
    }
  }

  .tr-suffix {
    position: absolute;
    top: 50%;
    right: 9px;
    display: inline-flex;
    width: 12px;
    height: 12px;
    transform: translateY(-50%);
    color: #9fb6d8;

    svg {
      width: 100%;
      height: 100%;
    }
  }

  .tr-clear:hover {
    color: #b9d0ee;
  }
}

/* ==================== 面板 ==================== */
.tr-panel {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 3000;
  width: 268px;
  padding: 12px 12px 0;
  background: rgba(10, 22, 48, 0.98);
  border: 1px solid rgba(90, 140, 220, 0.55);
  border-radius: 6px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55);
}

/* 指向输入框的小三角 */
.tr-tri {
  position: absolute;
  top: -6px;
  left: 22px;
  width: 10px;
  height: 10px;
  background: rgba(10, 22, 48, 0.98);
  border-top: 1px solid rgba(90, 140, 220, 0.55);
  border-left: 1px solid rgba(90, 140, 220, 0.55);
  transform: rotate(45deg);
}

.tr-cols {
  display: flex;
  gap: 10px;
}

.tr-col {
  flex: 1;
  min-width: 0;
}

.tr-col-title {
  margin-bottom: 8px;
  font-size: 11px;
  color: #9db8d8;
  text-align: center;
}

.tr-scrolls {
  display: flex;
  gap: 6px;
}

.tr-scroll {
  flex: 1;
  min-width: 0;
  padding: 4px 0;
  background: rgba(14, 28, 54, 0.92);
  border: 1px solid rgba(70, 120, 200, 0.28);
  border-radius: 4px;
}

.tr-arrow {
  display: block;
  width: 100%;
  height: 18px;
  padding: 0;
  color: #6f8cb8;
  cursor: pointer;
  background: transparent;
  border: none;

  svg {
    width: 12px;
    height: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:hover {
    color: #7fe9ff;
  }
}

.tr-row {
  display: block;
  height: 26px;
  font-size: 12px;
  line-height: 26px;
  text-align: center;
  user-select: none;

  &.side {
    color: #6f8cb8;
    cursor: pointer;

    &:hover {
      color: #b9d0ee;
    }
  }

  &.active {
    font-weight: 700;
    color: #7fe9ff;
    background: rgba(47, 109, 246, 0.22);
    border-top: 1px solid rgba(127, 233, 255, 0.22);
    border-bottom: 1px solid rgba(127, 233, 255, 0.22);
  }
}

.tr-footer {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 10px;
  padding: 10px 0 12px;
  border-top: 1px solid rgba(90, 140, 220, 0.2);
}

.tr-btn {
  height: 26px;
  padding: 0 12px;
  font-size: 12px;
  color: #a8c4e8;
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: 4px;

  &:hover {
    color: #fff;
    background: rgba(60, 110, 200, 0.35);
  }

  &.primary {
    color: #7fe9ff;

    &:hover {
      color: #fff;
      background: #2f6df6;
    }
  }
}

/* 展开动画 */
.tr-fade-enter-active,
.tr-fade-leave-active {
  transition:
    opacity 0.16s ease,
    transform 0.16s ease;
}

.tr-fade-enter-from,
.tr-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
