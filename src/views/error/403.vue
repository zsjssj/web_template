<template>
  <div class="error-router">
    <p class="error-text">403</p>
    <p>无访问权限，请联系系统管理员</p>
    <el-button class="error-button" type="primary" @click="toUserCenter">返回授权中心</el-button>
  </div>
</template>

<script lang="ts" setup>
definePage({
  name: "error403",
});
const router = useRouter();

let toUserCenter = () => {
  router.replace({ path: "/" });
};
</script>

<style scoped lang="scss"></style>
