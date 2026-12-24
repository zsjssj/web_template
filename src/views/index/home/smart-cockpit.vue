<template>
  <div class="layout">
    <NewButton @click="handleClick">点击发送请求</NewButton>
  </div>
</template>

<script lang="ts" setup>
import * as httpUser from '@/api/modules/user';
definePage({
  name: 'smart-cockpit',
  meta: { index: '1-1', title: '智能驾驶舱', name: 'smart-cockpit', requiresAuth: false, preload: true }
});
function handleClick() {
  httpUser.getUser();
}
</script>

<style scoped lang="scss">
.layout {
  @include size(100%, 100%);
  @include flex-center();
}
</style>
