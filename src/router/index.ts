import { createRouter, createWebHashHistory } from 'vue-router';
import eventBus from '@u/eventBus/index';
import { routes } from 'vue-router/auto-routes';

/*
  目前路由元属性包括一下：
  title: string //路由标题
  name: string //路由名称
  requiresAuth: boolean //是否需要权限访问
  requiresSidebar: boolean //是否需要显示侧边栏
  index: string //路由层级，用 "-" 分隔，用于动画效果判断，例如一级：'1'、'2'，二级：'1-1'、'1-2'，三级：'1-1-1'
  displayInMenu: boolean //是否在菜单中显示，默认为true
  preload:boolean //是否预加载
*/

function generateFullPaths(routes: any[], parentPath = '') {
  routes.forEach((route) => {
    // 关键：子路由 path 不以 / 开头时，才与父路径拼接
    const currentFullPath = parentPath ? `${parentPath}/${route.path}`.replace(/\/+/g, '/') : route.path;
    route.fullPath = currentFullPath;
    if (route.children?.length) generateFullPaths(route.children, currentFullPath);
  });
}
generateFullPaths(routes);

const router = createRouter({
  history: createWebHashHistory(import.meta.env.VITE_BASE_URL),
  routes: [...routes, { path: '/:pathMatch(.*)*', redirect: '/error/404' } as any]
});

// 拼接父子路由路径，并规范为以 / 开头的完整路径
function joinRoutePath(parentPath: string, childPath: string) {
  const path = `${parentPath}/${childPath}`.replace(/\/+/g, '/');
  return path.length > 1 ? path.replace(/\/$/, '') : path;
}

// 按 index 逐段比较，例如 '1' < '1-1' < '1-2' < '1-10' < '2'
function compareRouteIndex(a?: string, b?: string) {
  const aPath = parsePath(a);
  const bPath = parsePath(b);
  const length = Math.max(aPath.length, bPath.length);
  for (let i = 0; i < length; i++) {
    const valueA = aPath[i] ?? -1;
    const valueB = bPath[i] ?? -1;
    if (valueA !== valueB) return valueA - valueB;
  }
  return 0;
}

//获取/下第一层路由组成菜单
export type RouterLevel1 = { name: string; router: string; icon: string; show: boolean };
export function getRouterLevel1(): Array<RouterLevel1> {
  const rootRoute = routes.find((route) => route.path === '/');
  if (!rootRoute?.children?.length) return [];

  return [...rootRoute.children]
    .sort((a, b) => compareRouteIndex(a.meta?.index, b.meta?.index))
    .map((route) => {
      const router = joinRoutePath(rootRoute.path, route.path);
      const name = route.meta?.title || (typeof route.name === 'string' ? route.name : '');
      const icon = typeof route.name === 'string' && route.name ? route.name : (router.split('/').filter(Boolean)[0] ?? '');
      return { name, router, icon, show: true };
    });
}

// 登录白名单：无需登录即可访问的页面
const WHITE_LIST = ['/login', '/oauth2', '/selectRole', '/error'];
function isInWhiteList(path: string) {
  return WHITE_LIST.some((p) => path === p || path.startsWith(`${p}/`));
}

router.beforeEach((to) => {
  // const storeUser = useStoreUser();
  // // 白名单页面直接放行
  // if (isInWhiteList(to.path)) return true;
  // // 未登录：重定向到登录页，并携带原目标地址以便登录后回跳
  // // if (!storeUser.isLoggedIn) {
  // //   return { path: '/login', query: to.fullPath === '/' ? undefined : { redirect: to.fullPath } };
  // // }
  // // 已登录但无权限访问：需要鉴权的路由且非管理员则拦截至首页
  // const noPermission = !storeUser.isAdmin && !storeUser.isAdminCompany;
  // if (to.meta.requiresAuth && noPermission) return { path: '/home' };
  return true;
});

function parsePath(index?: string): number[] {
  if (!index?.trim()) return [0];
  const segments = index.trim().split('-');
  if (segments.some((segment) => !/^\d+$/.test(segment))) return [0];
  return segments.map(Number);
}
// 关键点：通过比较 toPath 和 fromPath 的关系，来判断导航类型，从而决定动画效果
// 判断是哪一层开始不同
function getCommonDepth(to: number[], from: number[]) {
  let i = 0;
  while (i < to.length && i < from.length && to[i] === from[i]) i++;
  return i;
}
// 判断是否同父级：即除了最后一位，其他部分完全相同
function isSameParent(to: number[], from: number[]) {
  if (to.length !== from.length) return false;
  return to.slice(0, -1).every((v, i) => v === from[i]);
}
type NavType = 'ROOT_CHANGE' | 'DRILL_DOWN' | 'GO_BACK' | 'SIBLING' | 'CROSS_BRANCH';
function getNavType(toPath: number[], fromPath: number[]): NavType {
  const toLen = toPath.length;
  const fromLen = fromPath.length;
  const rootChanged = toPath[0] !== fromPath[0];
  if (rootChanged) return 'ROOT_CHANGE'; // 根节点变动
  const d = getCommonDepth(toPath, fromPath);
  if (d === toLen && d === fromLen) return 'SIBLING'; // 完全同路径（极端情况）
  if (d === fromLen && toLen > fromLen) return 'DRILL_DOWN'; // 下钻
  if (d === toLen && fromLen > toLen) return 'GO_BACK'; // 回退
  if (isSameParent(toPath, fromPath)) return 'SIBLING'; // 同级变化
  return 'CROSS_BRANCH'; // 同 root 但不同分支（中间级的路由变化）
}
function resolveTransition(navType: NavType, toPath: number[], fromPath: number[]) {
  let toPathL = toPath.length;
  let fromPathL = fromPath.length;
  const condition1 = toPath[0]! < fromPath[0]!; //根节点大小
  const condition2 = toPath[Math.min(toPathL, fromPathL) - 1]! < fromPath[Math.min(toPathL, fromPathL) - 1]!;
  switch (navType) {
    case 'ROOT_CHANGE':
      return condition1 ? 'left' : 'right';
    case 'DRILL_DOWN':
      return 'bottom';
    case 'GO_BACK':
      return 'top';
    default:
      return condition2 ? 'top' : 'bottom';
  }
}

router.afterEach((to, from) => {
  /*
    路由 index 通过 "-" 分隔层级：例如一级 '1'、'2'，二级 '1-1'、'1-2'，三级 '1-1-1'，
    parsePath 会将其解析为 [1]、[1, 1] 这样的层级路径，用于判断导航类型和动画方向
  */
  const fromPath = parsePath(from.meta.index);
  const toPath = parsePath(to.meta.index);
  const navType = getNavType(toPath, fromPath);
  to.meta.transition = resolveTransition(navType, toPath, fromPath);
  // useStoreSystem().setBreadcrumb(to);
});

//监听全局事件，如用户未登录、无权限、路由跳转等
eventBus.on('API:ERROR_401', () => {
  if (router.currentRoute.value.path === '/login') return;
  router.replace({ path: '/login' });
});
eventBus.on('API:ERROR_403', () => {
  router.push({ name: 'error403' });
});
eventBus.on('ROUTER:PUSH', (val: string) => {
  router.push({ path: val });
});

export default router;
