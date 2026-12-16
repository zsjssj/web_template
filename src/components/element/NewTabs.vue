<template>
  <el-tabs v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="scopedData"> <slot :name="name" v-bind="scopedData"></slot> </template>
  </el-tabs>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
:deep(.el-tabs__item) {
  align-items: center;
  box-sizing: border-box;
  color: rgb(255, 255, 255);
  display: flex;
  font-size: var(--el-font-size-base);
  font-weight: 500;
  height: var(--el-tabs-header-height);
  justify-content: center;
  list-style: none;
  padding: 0 1.25rem;
  position: relative;
}

:deep(.el-tabs__item.is-active),
:deep(.el-tabs__item:hover) {
  color: var(--el-color-primary);
}
</style>
