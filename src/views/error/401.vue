<template>
  <div class="error-router">
    <p class="error-text">401</p>
    <p>抱歉，登陆过期或未登陆</p>
    <el-button class="error-button" type="primary" @click="toUserCenter">立即登陆</el-button>
  </div>
</template>

<script lang="ts" setup>
definePage({
  name: 'error401'
})
const router = useRouter()
function toUserCenter() {
  // window.location.href = proxy.UserCenterUrl + '#/login?redirect=' + window.location.origin
  router.push({ path: '/login' })
}
</script>

<style scoped lang="scss"></style>
