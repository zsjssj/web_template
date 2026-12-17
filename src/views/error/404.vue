<template>
  <div class="error-router">
    <p class="error-text">404</p>
    <p>您所寻找的页面不存在。点击下面的按钮返回主页。</p>
    <router-link to="/" style="text-decoration: none">
      <el-button class="error-button" type="primary" @click="toUserCenter">返回首页</el-button>
    </router-link>
  </div>
</template>

<script lang="ts" setup>
definePage({
  name: 'error404'
})
const router = useRouter()
let toUserCenter = () => {
  router.replace({ path: '/' })
}
</script>

<style lang="scss" scoped></style>
