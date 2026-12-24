<template>
  <div class="home-layout">
    <router-view style="height: 100%; width: 100%" v-slot="{ Component, route }">
      <transition :name="<string>route.meta.transition">
        <component :is="Component" :key="route.matched[3]?.path" />
      </transition>
    </router-view>
  </div>
</template>

<script lang="ts" setup>
definePage({
  redirect: { name: 'aaf' },
  name: 'map',
  meta: { index: '1-2', title: '地图大屏', name: 'map', requiresAuth: false, preload: true }
});
</script>

<style scoped lang="scss">
.layout {
  @include flex-center;
  @include size(100%, 100%);
}
</style>
