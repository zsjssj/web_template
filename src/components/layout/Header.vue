<template>
  <div class="LayoutHeader">
    <div class="header-title">
      <div class="title" @click="goHome">
        <img :src="title_icon" alt="logo" style="height: 2rem; margin-right: 0.5rem" />
        <span>智慧能源管理</span>
      </div>
    </div>
    <div class="header-menu">
      <el-menu :default-active="activeIndex" class="el-menu-demo" mode="horizontal" router>
        <template v-for="(item, index) in menuList" :key="index">
          <el-menu-item :index="item.router" v-if="item.show">
            <div class="icon"><img :src="getAssetsIcons(item.icon)" alt="" /></div>
            <div class="content">{{ item.name }}</div>
          </el-menu-item>
        </template>
      </el-menu>
    </div>
    <div class="header-weather">
      <!-- <weatherInfo /> -->
    </div>
    <div class="header-time">{{ timedate }}</div>
    <div class="header-warn"><headerAramList /></div>
    <div class="heade-line"></div>
    <div class="header-user">
      <el-dropdown trigger="click" class="header-dropdown" placement="bottom-end" @visible-change="userDropdownChange">
        <el-space wrap size="small">
          <span
            v-if="headerImg"
            :style="{ background: `url(${headerImg}) center center no-repeat` }"
            style="width: 1.5rem; height: 1.5rem; border-radius: 1rem; background-size: contain"
          ></span>
          <span v-else class="user-img">
            <el-icon style="font-size: 2vh"><UserFilled /> </el-icon>
          </span>
          <!-- <span class="UserNameClass">{{ userInfo?.nickName ?? '用户' }}</span> -->
          <el-icon color="#666E80">
            <component :is="userDropdownIcon ? CaretTop : CaretBottom"></component>
          </el-icon>
        </el-space>
        <template #dropdown>
          <el-dropdown-menu style="z-index: inherit">
            <!-- <el-dropdown-item>{{ userInfo?.nickName ?? '用户' }}</el-dropdown-item> -->
            <hr />
            <!-- <el-dropdown-item
              v-for="(item, index) in userCompanyRoles"
              :key="index"
              :class="{
                'role-active': item.company.ID === selectedRole?.company.ID && item.role.ID === selectedRole?.role.ID
              }"
              @click="handleChangeRole(item)"
            >
              {{ item.company.name }} / {{ item.role.roleName }}
            </el-dropdown-item>
            <hr v-if="userCompanyRoles.length" /> -->

            <template v-if="ledgerOptions?.length">
              <li class="dropdown-group-title">选择台账</li>
              <el-dropdown-item v-for="item in ledgerOptions" :key="item.value" :class="{ 'item-active': item.value === ledgerId }" @click="ledgerId = item.value">
                <span class="ledger-name" :title="item.label">{{ item.label }}</span>
              </el-dropdown-item>
              <hr />
            </template>
            <el-dropdown-item v-if="isAdminCompanyUrl" @click="backToApplicationList"> 返回应用列表 </el-dropdown-item>
            <el-dropdown-item @click="logout"> 退出登录 </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { CaretTop, CaretBottom, UserFilled } from '@element-plus/icons-vue';
import { dayjs } from 'element-plus';
// import { req_logout, req_selectLoginRole, req_getCurrentUser, req_getCurrentRelation } from '@/api/modules/user';
// import { getLedgerFromParentId } from '@/api/modules/ledger';
// const weatherInfo = defineAsyncComponent(() => import('@/components/weather/weatherInfo.vue'));
const router = useRouter();
const route = useRoute();
// const storeUser = useStoreUser();
const storeSys = useStoreSystem();
const { getAssetsImages, getAssetsIcons } = useStaticAssets();
let title_icon = getAssetsImages('title-icon');

const props = defineProps({
  userName: { type: String, default: '' }
});
// const weatherInfoShow = ref<boolean>(false); //微气象信息弹窗

const isSHow = ref(false);
const menuList = computed(() => [
  { name: '首页大屏', router: '/home', icon: 'home', show: true }
  // { name: '数字孪生', router: '/digital-twin', icon: 'digital-twin', show: true },
  // { name: '能耗监测', router: '/energy-monitoring', icon: 'energy-monitoring', show: true },
  // { name: '智能控制', router: '/intelligent-control', icon: 'intelligent-control', show: true },
  // { name: '节能控制', router: '/energy-saving-control', icon: 'energy-saving-control', show: true },
  // { name: '安全预警', router: '/safety-warning', icon: 'safety-warning', show: true },
  // { name: '监控图片', router: '/video-monitoring', icon: 'video-monitoring', show: true },
  // { name: '数据分析', router: '/data-analysis', icon: 'data-analysis', show: true },
  // { name: '统计报表', router: '/statistical-reports', icon: 'statistical-reports', show: true },
  // { name: '管理中心', router: '/management-center', icon: 'management-center', show: isSHow.value }
]);

const activeIndex = computed(() => {
  let i = menuList.value.findIndex((ele) => route.path.includes(ele.router));
  if (i == -1) return route.path;
  else return menuList.value[i]!.router;
});

function goHome() {
  location.replace('/home');
}

const timedate = ref(dayjs().format('YYYY-MM-DD HH:mm:ss'));
const { clear: clearTime } = useInterval(
  () => {
    timedate.value = dayjs().format('YYYY-MM-DD HH:mm:ss');
  },
  1000,
  { immediate: true }
);

let headerImg = getAssetsImages('user');
// const userInfo = computed(() => storeUser.user_info);
// const userCompanyRoles = computed(() => storeUser.user_company_roles);
// const selectedRole = computed(() => storeUser.selected_role);
// type type_user_company_roles = (typeof storeUser.user_company_roles)[0];

const isAdminCompanyUrl = location.href.includes(ADMIN_URL);

const userDropdownIcon = ref(false);
function userDropdownChange(val: boolean) {
  userDropdownIcon.value = val;
}
async function handleChangeRole(item: any) {
  // async function handleChangeRole(item: type_user_company_roles) {
  // let condition = item.company.ID !== selectedRole.value?.company.ID || item.role.ID !== selectedRole.value?.role.ID;
  // if (condition) {
  //   const res = await req_selectLoginRole({
  //     userId: userInfo.value!.ID ?? '',
  //     companyId: item.company.ID,
  //     roleId: item.role.ID
  //   });
  //   const { user, role, company } = res.data || {};
  //   if (user) storeUser.setUserInfo(user);
  //   if (role && company) storeUser.setSelectedRole({ role, company });
  //   window.location.reload();
  // }
}

function backToApplicationList() {
  window.location.href = USER_CENTER_URL;
}

async function logout() {
  // await req_logout();
  // storeUser.logout();
  // router.replace('/login');
}

async function getUserCompanyKey() {
  try {
    // const res = await req_getCurrentUser();
    // const data_userInfo = res.data?.Data?.UserInfo;
    // let main_company_key = data_userInfo?.MasterCompany?.key;
    // let main_role_key = data_userInfo?.MasterRole?.roleKey;
    // if (data_userInfo && main_company_key) storeUser.setUserCompanyKey(main_company_key);
    // if (data_userInfo && main_role_key) storeUser.setUserRoleKey(main_role_key);
    // isSHow.value = storeUser.isAdminCompany || storeUser.isAdmin;
    // if (!userCompanyRoles?.value?.length) {
    //   const res = await req_getCurrentRelation([{ id: userInfo.value!.ID }]);
    //   storeUser.setUserCompanyRoles(res.data);
    // }
  } catch (error) {}
}

const ledgerId = computed({
  get: () => storeSys.ledgerId,
  set: (val: number) => {
    storeSys.setLedgerId(val);
  }
});
const ledgerOptions = ref<{ label: string; value: number }[]>();
async function getLedgerOptions() {
  try {
    // const res = await getLedgerFromParentId(0);
    // ledgerOptions.value = res.data.map((item) => ({ label: item.name, value: item.ID }));
    // storeSys.setLedgerId(ledgerOptions.value[0]?.value);
  } catch (error) {}
}

onBeforeMount(() => {
  getUserCompanyKey();
  getLedgerOptions();
});

onBeforeUnmount(() => {
  clearTime();
});
</script>

<style scoped lang="scss">
$header-title-width: 13rem;
$header-weather-width: 11rem;
$header-time-width: 11rem;
$header-warn-width: 4rem;
$header-user-width: 9rem;

.LayoutHeader {
  @include flex(row, space-between, center);
  @include padding(0, 0.5rem);
  @include size(100%, 100%);
  box-sizing: border-box;
  overflow: hidden;
  .header-menu {
    width: calc(100% - #{$header-title-width} - #{$header-weather-width} - #{$header-time-width} - #{$header-warn-width} - #{$header-user-width});
    flex: 1;
  }
  .header-weather {
    width: $header-weather-width;
  }
  .header-time {
    @include flex(row, center, center);
    width: $header-time-width;
    font-size: 1rem;
    color: #a5a7aa;
  }
  .heade-line {
    @include size(0.125rem, 1.25rem);
    border-radius: 0.125rem;
    background-color: #616569;
  }
}
.header-title {
  @include flex(row, space-between, center);
  width: $header-title-width;
  .title {
    @include flex(row, center, center);
    margin-right: 1.5rem;
    span {
      @include fontStyle(1.5rem, 1.5rem, 1.5rem, 500, 0);
      color: #fff;
      font-family: Noto Sans SC;
    }
  }
}

.header-warn {
  @include flex(row, center, center);
  width: $header-warn-width;
  cursor: pointer;
  .warnLayout {
    @include flex(row, center, center);
    .warnImage {
      cursor: pointer;
      margin-right: 0.125rem;
      @include size(1.2rem);
      @include useImage('../../assets/icons/warn.png', cover);
    }
    .item {
      @include flex(row, center, center);
    }
  }
}
.warn-item {
  @include padding(0.25rem, 0.5rem);
  cursor: pointer;
  &:hover {
    background-color: rgba(22, 134, 214, 0.1);
  }
  span {
    @include margin(0, 0.125rem);
  }
}

.header-user {
  width: $header-user-width;
  @include flex(row, center, center);
  .user-img {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 3vh;
    height: 3vh;
    border-radius: 2vh;
    background-color: #3aa288;
  }
  .UserNameClass {
    @include text-ellipsis;
    max-width: 5rem;
    font-size: 0.875rem;
    color: #fff;
    font-family: Noto Sans SC;
  }
}
</style>

<style scoped lang="scss">
$icon-width: 1rem;

.el-menu {
  height: 100%;
  background-color: transparent;
  box-sizing: border-box;
  list-style: none;
  margin: 0;
  padding-left: 0;
  position: relative;
  &.el-menu--horizontal {
    border-bottom: none;
  }
}

.el-menu-item {
  align-items: center;
  box-sizing: border-box;
  color: var(--el-menu-text-color);
  cursor: pointer;
  display: flex;
  font-size: var(--el-menu-item-font-size);
  height: var(--el-menu-item-height);
  line-height: var(--el-menu-item-height);
  list-style: none;
  padding: 0 0.75rem;
  position: relative;
  transition:
    border-color var(--el-transition-duration),
    background-color var(--el-transition-duration),
    color var(--el-transition-duration);
  white-space: nowrap;
}

.el-menu--horizontal {
  .el-menu-item {
    align-items: center;
    border-bottom: none;
    color: #61666d;
    display: inline-flex;
    height: 100%;
    justify-content: center;
    margin: 0;
    &.is-active {
      color: var(--el-menu-active-color) !important;
      img {
        @include img-color($icon-width);
      }
    }
    &:not(.is-disabled):focus,
    &:not(.is-disabled):hover {
      background-color: transparent;
      color: var(--el-menu-active-color, var(--el-menu-hover-text-color));
      outline: none;
      img {
        @include img-color($icon-width);
      }
    }
    .icon {
      @include flex(row, center, center);
      margin-right: 0.0625rem;
      overflow: hidden;
      img {
        width: $icon-width;
      }
    }
    .content {
      font-size: 0.9375rem;
    }
  }
}
// .el-dropdown-menu {
//   background-color: #2c303c;
//   border: none;
//   border-radius: var(--el-border-radius-base);
//   box-shadow: none;
//   left: 0;
//   list-style: none;
//   margin: 0;
//   padding: 5px 0;
//   position: relative;
//   top: 0;
//   z-index: var(--el-dropdown-menu-index);
// }

:deep(.el-dropdown-menu__item.role-active),
:deep(.el-dropdown-menu__item.item-active) {
  color: rgba(22, 134, 214, 1);
  background-color: rgba(22, 134, 214, 0.1);
}

.dropdown-group-title {
  @include padding(0.25rem, 1rem);
  font-size: 0.75rem;
  line-height: 1.5;
  color: #909399;
  list-style: none;
  cursor: default;
  user-select: none;
}

.ledger-name {
  @include text-ellipsis;
  display: inline-block;
  max-width: 10rem;
}
</style>

<style lang="scss">
.weatherInfoLayout {
  @include position(absolute, 50%, null, null, 50%);
  @include size(29.5rem, auto);
  z-index: 1000;
  transform: translate(-50%, -50%);
}
</style>
