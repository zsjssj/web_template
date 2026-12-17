<template>
  <div class="page__crumb" @click="handlePush">
    <template v-for="value in routeList" :key="value.path">
      <span class="crumb__plain" :data-path="value.path">{{ value.title }}</span>
      <i class="crumb__sep">/</i>
    </template>
  </div>
</template>

<script lang="ts" setup>
const router = useRouter();
const storeSystem = useStoreSystem();
const routeList = computed(() => storeSystem.breadcrumb);

function handlePush(e: Event) {
  let path = (e.target as HTMLElement).dataset.path;
  let condtion = path && routeList.value[routeList.value.length - 1]?.path !== path;
  if (condtion) router.push({ path });
}
</script>

<style scoped lang="scss">
// ── 变量 ─────────────────────────────────────────────────────────────────────
$cm: #1a2b45;
$cs: #c0c4cc;
$ca: #1677ff;

.page__crumb {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 1rem;
  font-family: 'Noto Sans SC';
}
.crumb__plain {
  color: $cs;
  font-weight: 700;
  cursor: pointer;
  &:last-of-type {
    color: $cm;
  }
}
.crumb__sep {
  color: $cs;
  font-style: normal;
  &:last-of-type {
    display: none;
  }
}
.crumb__active {
  color: $cm;
  font-weight: 600;
}
</style>
