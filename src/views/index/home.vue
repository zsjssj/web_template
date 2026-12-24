<template>
  <div class="home-layout">
    <router-view style="height: 100%; width: 100%" v-slot="{ Component, route }">
      <transition :name="<string>route.meta.transition">
        <component :is="Component" :key="route.matched[2]?.path" />
      </transition>
    </router-view>
  </div>
</template>

<script lang="ts" setup>
definePage({
  redirect: { name: 'smart-cockpit' },
  name: 'home',
  meta: { index: '1', title: '首页大屏', requiresSidebar: true, preload: true }
});
</script>

<style scoped lang="scss">
.home-layout {
  @include size(100%, 100%);
}
</style>
