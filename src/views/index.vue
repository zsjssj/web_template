<template>
  <el-container class="layoutMain" :class="{ showSidebar: !showSidebar, isdark: isDark }">
    <el-header><Header /></el-header>
    <el-container>
      <el-aside><Aside :isDark="isDark" /></el-aside>
      <el-main>
        <router-view style="height: 100%; width: 100%; box-sizing: border-box" :style="{ padding: isDark ? '0' : '1rem' }" v-slot="{ Component }">
          <transition :name="<string>route.meta.transition">
            <component :is="Component" :key="route.matched[1]?.path" />
          </transition>
        </router-view>
        <!-- <TopAramInfo style="position: fixed; bottom: 1rem; right: 1rem; z-index: 9999" /> -->
      </el-main>
    </el-container>
  </el-container>
</template>

<script lang="ts" setup>
import { useStoreSystem } from '@s/system';
// import { req_getCurrentUser } from '@/api/modules/user';

definePage({ redirect: '/home' });
// const { getLedgerType } = useGetLedgerType({ immediate: false });
// const { getEnergyPowerType } = useGetEnergyPowerType({ immediate: false });
// const { getAlarmLevel } = useGetAlarmLevel({ immediate: false });
// const { getSensorType } = useGetSensorType({ immediate: false });
// const { getDataTypeField } = useGetDataTypeField({ immediate: false });
// const { getAlarmType } = useGetAlarmType({ immediate: false });
// const { getActivityType } = useGetActivityType({ immediate: false });
// const { getAramNotify } = useGetAramNotify({ immediate: false }); //获取用户消息通知路径
// const { getEnergyCategory } = useGetEnergyCategory({ immediate: false });
// const { getMonitorObject } = useGetMonitorObjectList({ immediate: false });
// const { getSuggestionTypes } = useGetSuggestionTypes({ immediate: false }); //获取优化建议类型

const route = useRoute();
const router = useRouter();
const store_system = useStoreSystem();
// const store_user = useStoreUser();
let showSidebar = computed(() => route.meta?.requiresSidebar);
let isDark = computed(() => {
  let condition = route.path.startsWith('/home') || route.path.startsWith('/digital-twin');
  if (condition) return true;
  return false;
});

function getRatio() {
  let rem = 0;
  const deviceWidth = window.screen.width || document.documentElement.clientWidth || window.innerWidth;
  let p = deviceWidth / 1920;
  rem = 16 * p;
  // if (deviceWidth <= 1280) rem = 10;
  // else if (deviceWidth <= 2080) rem = 16;
  // else if (deviceWidth <= 2560) rem = 24;
  // else if (deviceWidth <= 3200) rem = 30;
  // else rem = 32;

  let confirmedRem = Math.round(rem);
  document.documentElement.style.fontSize = confirmedRem + 'px';
  store_system.setRootSize(confirmedRem);
}
getRatio();

//判断用户有无登录，无登录则将返回至登录页面
// async function isLogin() {
//   try {
//     const res = await req_getCurrentUser();
//     const data_userInfo = res.data?.Data?.UserInfo;
//     // 会话失效或未获取到用户信息，视为未登录
//     if (!data_userInfo) throw new Error('未登录');
//     // 会话有效，同步用户信息到 store
//     const main_company_key = data_userInfo?.MasterCompany?.key;
//     const main_role_key = data_userInfo?.MasterRole?.roleKey;
//     if (main_company_key) store_user.setUserCompanyKey(main_company_key);
//     if (main_role_key) store_user.setUserRoleKey(main_role_key);
//     return true;
//   } catch {
//     // 未登录或会话过期，清空用户信息并跳转至登录页
//     store_user.logout();
//     router.replace('/login');
//     return false;
//   }
// }

function preLoadRouter() {
  router
    .getRoutes()
    .filter((r) => r.meta.preload)
    .forEach((r: any) => {
      if (typeof r.component === 'function') r.component();
    });
}

onBeforeMount(async () => {
  preLoadRouter();
  // 先校验登录态，未登录则不再拉取业务字典数据
  // const logged = await isLogin();
  // if (!logged) return;
});

onMounted(() => {
  // getLedgerType();
  // getEnergyPowerType();
  // getAlarmLevel();
  // getSensorType();
  // getDataTypeField();
  // getAlarmType();
  // getActivityType();
  // getAramNotify();
  // getEnergyCategory();
  // getMonitorObject();
  // preLoadRouter();
  // getSuggestionTypes(); //获取优化建议类型
});
</script>

<style scoped lang="scss">
$header-height: 4rem;
$aside-width: 4.5rem;

.layoutMain {
  @include size(100vw, 100vh);
  transition: transform 0.3s ease;
  .el-main {
    --el-main-padding: 0;
    position: relative;
    height: calc(100vh - #{$header-height});
    width: calc(100vw - #{$aside-width});
    background-color: #ecebf1;
  }
  .el-header {
    width: 100vw;
    height: $header-height;
    background-color: #1e232a;
  }
  .el-aside {
    width: $aside-width;
    transition: transform 0.3s ease;
    transform-origin: left;
  }
  &.showSidebar {
    .el-main {
      width: 100vw !important;
    }
    .el-aside {
      width: 0;
    }
  }
  &.isdark {
    .el-main {
      background-color: #2c303c;
      box-shadow: inset 0 0 0.625rem rgba(0, 0, 0, 0.94);
    }
  }
}
</style>

<style>
.right-leave-active,
.left-leave-active,
.bottom-leave-active,
.top-leave-active {
  transition: all 0.2s ease-in;
}
.right-enter-active,
.left-enter-active,
.bottom-enter-active,
.top-enter-active {
  transition: all 0.2s ease-out 0.2s;
}

.left-leave-to,
.right-enter-from {
  transform: translate(100%, 0);
  opacity: 0;
}
.left-enter-from,
.right-leave-to {
  transform: translate(-100%, 0);
  opacity: 0;
}

.left-enter-to,
.left-leave-from,
.right-leave-from,
.right-enter-to {
  transform: translate(0, 0);
  opacity: 1;
}

.top-leave-to,
.bottom-enter-from {
  transform: translate(0, 100%);
  opacity: 0;
}
.top-enter-from,
.bottom-leave-to {
  transform: translate(0, -100%);
  opacity: 0;
}

.top-enter-to,
.top-leave-from,
.bottom-leave-from,
.bottom-enter-to {
  transform: translate(0, 0);
  opacity: 1;
}
</style>
