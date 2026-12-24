<template>
  <div class="aside-layout" :class="{ isdark: props.isDark }">
    <el-menu :default-active="activeMenu" router :collapse="true" style="width: 100%; height: 100%; background-color: transparent">
      <template v-for="(routeItem, itemIndex) in sidebarRoutes" :key="itemIndex">
        <!-- 有子路由的情况 -->
        <el-sub-menu v-if="routeItem.children && routeItem.children.length > 0" :index="routeItem.path" :popper-offset="0">
          <template #title>
            <div class="side-menu-item">
              <div class="icon">
                <div class="img-lay"><img :src="routeItem.icon" alt="" /></div>
              </div>
              <div class="content">{{ routeItem.title }}</div>
            </div>
          </template>
          <div class="sub-layout">
            <div class="title">
              <div class="icon">
                <div class="img-lay"><img class="subMenu" :src="routeItem.icon" alt="" /></div>
              </div>
              <div class="content">{{ routeItem.title }}</div>
            </div>
            <el-menu-item style="width: 100%" class="subMenu-item" v-for="(child, childIndex) in routeItem.children" :key="`${itemIndex}-${childIndex}`" :index="child.path">{{
              child.title
            }}</el-menu-item>
          </div>
        </el-sub-menu>

        <!-- 无子路由的情况 -->
        <el-menu-item v-else :index="routeItem.path">
          <div class="side-menu-item">
            <div class="icon">
              <div class="img-lay"><img :src="routeItem.icon" alt="" /></div>
            </div>
            <div class="content">{{ routeItem.title }}</div>
          </div>
        </el-menu-item>
      </template>
    </el-menu>
  </div>
</template>

<script lang="ts" setup>
import { CaretBottom, CaretRight } from '@element-plus/icons-vue';
import { type RouteRecordRaw } from 'vue-router';

import { routes } from 'vue-router/auto-routes';
const { getAssetsIcons } = useStaticAssets();
defineOptions({ name: 'Aside' });
type Props = {
  isDark?: boolean;
};
const props = withDefaults(defineProps<Props>(), {
  isDark: false
});
const route = useRoute();
const activeMenu = computed(() => route.path);

const sidebarRoutes = computed(() => {
  console.log('routes', routes);

  let indexRouteIndex = routes.findIndex((route) => route.path == '/');
  let route_1 = route.path.split('/')[1];
  let route_2_list = routes[indexRouteIndex]?.children?.find((r) => route_1 === r.path);
  if (!route_2_list?.children) return [];
  let route_2_menu = transformRoutesForMenu(route_2_list.children);
  return route_2_menu;
});

type MenuItem = { path: string; title: string; index: string; icon: string; children: MenuItem[] };
// 按层级逐段比较 index，例如 '1' < '1-1' < '1-2' < '1-10' < '2'
function compareRouteIndex(a: string, b: string) {
  const aPath = a.split('-').map(Number);
  const bPath = b.split('-').map(Number);
  const length = Math.max(aPath.length, bPath.length);
  for (let i = 0; i < length; i++) {
    const valueA = aPath[i] ?? -1;
    const valueB = bPath[i] ?? -1;
    if (valueA !== valueB) return valueA - valueB;
  }
  return 0;
}
/**
 * 将 vue-router/auto 生成的路由结构转换为 Element-Plus menu 可用的结构
 * @param {Array} routeList - 原始路由数据
 * @returns {Array} 转换后的菜单项数组
 */
function transformRoutesForMenu(routeList: RouteRecordRaw[]): MenuItem[] {
  if (!Array.isArray(routeList)) return [];
  let aa = routeList
    .filter((route) => route.meta?.displayInMenu !== false)
    .map((routeItem) => {
      console.log('routeItem', routeItem);
      const title = routeItem.meta?.title || (typeof routeItem.name === 'string' ? routeItem.name : '');
      const path = (typeof routeItem.name === 'string' ? routeItem.name : '').replace(/\/\//g, '/').replace(/\/$/, '');
      const icon = getAssetsIcons(routeItem.path);
      const index = routeItem.meta?.index ?? '';
      const children = routeItem.children && routeItem.children.length > 0 ? transformRoutesForMenu(routeItem.children) : [];
      return { path, index, title, icon, children };
    })
    .sort((a, b) => compareRouteIndex(a.index, b.index));
  console.log('routeList', aa);
  return aa;
}
</script>

<style scoped lang="scss">
$icon-width: 1.25rem;
.aside-layout {
  width: 100%;
  height: 100%;
  background-color: #41485b;
  &.isdark {
    background-color: #1e232a;
    border-right: 0.0625rem solid #000000;
    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      &:hover,
      &.is-active {
        background-color: rgba(255, 255, 255, 0.1);
        .img-lay {
          img {
            @include size(100%);
            @include img-color(#{$icon-width}, #1686d6);
          }
        }
        .content {
          color: #1686d6;
        }
      }
    }

    :deep(.el-menu--collapse .el-sub-menu.is-active .el-sub-menu__title) {
      background-color: rgba(255, 255, 255, 0.1);
      color: #1686d6;
    }
  }
}

.sub-layout {
  text-align: center;
  @include size(100%, calc(100vh - 4.8rem));
  @include flex(column, start, center);
  @include padding(0.5rem);
  .title {
    @include size(100%, null);
    @include flex(row, start, center);
    .content {
      color: var(--, rgba(0, 0, 0, 0.85));
      font-family: 'Noto Sans SC';
      font-size: 1rem;
      font-weight: 500;
      line-height: 1.25rem; /* 126.7% */
    }
  }
  .subMenu-item {
    @include margin(0.25rem, 0);
    @include padding(0rem, 1rem);
    border-radius: 0.25rem;
    height: 2.5rem;
  }
}

.icon {
  @include flex(row, center, center);
  @include size(2rem, 2rem);
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 0.25rem;
  margin-bottom: 0.25rem;
  .img-lay {
    @include size(#{$icon-width});
    @include flex(row, center, center);
    overflow: hidden;
    img {
      @include size(100%);
      @include img-color(#{$icon-width}, white);
      &.subMenu {
        @include img-color(#{$icon-width}, #1686d6);
      }
    }
  }
}

.el-menu {
  border-right: none;
}

.el-menu-item,
.el-sub-menu__title,
:deep(.el-menu-item),
:deep(.el-sub-menu__title) {
  @include size(100%, fit-content);
  padding: 0.5rem 0rem;
  font-size: 1rem;
  &:hover {
    background-color: rgba(0, 157, 255, 0.8);
    .icon::before {
      transform: translate(150%, -25%) rotateZ(-90deg);
    }
  }
  &.is-active {
    background-color: rgba(0, 157, 255, 1);
  }
  &.subMenu-item:hover,
  &.subMenu-item.is-active {
    color: #fff;
  }
  .side-menu-item {
    @include size(4.5rem, fit-content);
    @include flex(column, center, center);
    color: rgba(255, 255, 255, 1);
    padding: 0;
    font-size: 0.75rem;
    .content {
      @include size(4em, fit-content);
      line-height: 1em;
      font-size: 0.75rem;
      white-space: normal; //文字可换行
      text-align: center;
    }
  }
}
.el-sub-menu {
  &.is-active {
    .icon::before {
      transform: translate(150%, -25%) rotateZ(-90deg);
    }
  }
  .icon {
    position: relative;
    &::before {
      content: '';
      display: block;
      position: absolute;
      width: 0.5rem;
      height: 0.5rem;
      top: 50%;
      right: 0rem;
      transform: translate(150%, -25%);
      background-image: url('@/assets/icons/direction-down.png');
      background-size: contain;
      background-repeat: no-repeat;
      transition: transform 0.3s ease;
      transform-origin: 50% 25%;
    }
  }
}

:deep(.el-menu--collapse .el-sub-menu.is-active .el-sub-menu__title) {
  background-color: rgba(0, 157, 255, 1);
  color: #fff;
}

:deep(.el-menu--popup) {
  border: none;
  border-radius: var(--el-border-radius-small);
  box-shadow: var(--el-box-shadow-light);
  min-width: 9.25rem;
  padding: 0.25rem 0;
  z-index: 100;
}
</style>
