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
  redirect: { name: 'station' },
  name: 'system',
  meta: { index: '10', title: '系统管理', preload: true }
});
</script>

<style scoped lang="scss">
.home-layout {
  @include size(100%, 100%);
}
</style>
