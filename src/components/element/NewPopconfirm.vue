<template>
  <div class="selectLayout">
    <el-popconfirm v-bind="$attrs">
      <template v-for="(_, name) in $slots" :key="name" #[name]="scopedData">
        <slot :name="name" v-bind="scopedData"></slot>
      </template>
    </el-popconfirm>
  </div>
</template>

<script lang="ts" setup></script>

<style scoped></style>
