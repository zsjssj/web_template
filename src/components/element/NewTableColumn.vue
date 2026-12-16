<template>
  <el-table-column class="new-table-column" v-bind="attrsWithoutWidth" :width="widthRem">
    <template v-for="(_, name) in $slots" #[name]="scopedData">
      <slot :name="name" v-bind="scopedData"></slot>
    </template>
  </el-table-column>
</template>

<script lang="ts" setup>
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
const storeSystem = useStoreSystem()
const FONT_SIZE_SCALE = storeSystem.root_size_scale
// 用 computed 保持响应性，同时排除 width 避免重复传入
const attrsWithoutWidth = computed(() => {
  const { width, ...rest } = attrs
  return rest
})

const widthRem = computed(() => {
  const width = attrs.width as string | number | undefined
  return width ? `${FONT_SIZE_SCALE * Number(width)}` : ''
})
</script>

<style scoped lang="scss">
.new-table-column {

}
</style>
