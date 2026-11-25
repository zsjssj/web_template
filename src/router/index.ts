import { createRouter, createWebHashHistory } from 'vue-router';
import eventBus from '@u/eventBus/index';
import { routes } from 'vue-router/auto-routes';

/*
  目前路由元属性包括一下：
  title: string //路由标题
  name: string //路由名称
  requiresAuth: boolean //是否需要权限访问
  requiresSidebar: boolean //是否需要显示侧边栏
  index: number //路由层级，用于动画效果判断，数值越大层级越深，子集菜单根据父级菜单递增位数：例如一：1、10，二：11、12、101、102，三：1021等
  displayInMenu: boolean //是否在菜单中显示，默认为true
  preload:boolean //是否预加载
*/

const router = createRouter({
  history: createWebHashHistory(import.meta.env.VITE_BASE_URL),
  routes: [...routes, { path: '/:pathMatch(.*)*', redirect: '/error/404' }]
});

// 登录白名单：无需登录即可访问的页面
const WHITE_LIST = ['/login', '/oauth2', '/selectRole', '/error/401', '/error/403', '/error/404'];
function isInWhiteList(path: string) {
  return WHITE_LIST.some((p) => path === p || path.startsWith(`${p}/`));
}

router.beforeEach((to) => {
  const storeUser = useStoreUser();
  // 白名单页面直接放行
  if (isInWhiteList(to.path)) return true;
  // 未登录：重定向到登录页，并携带原目标地址以便登录后回跳
  // if (!storeUser.isLoggedIn) {
  //   return { path: '/login', query: to.fullPath === '/' ? undefined : { redirect: to.fullPath } };
  // }
  // 已登录但无权限访问：需要鉴权的路由且非管理员则拦截至首页
  const noPermission = !storeUser.isAdmin && !storeUser.isAdminCompany;
  if (to.meta.requiresAuth && noPermission) return { path: '/home' };
  return true;
});

function parsePath(index: number): number[] {
  const str = String(index);
  const path: number[] = [];
  // 根节点判断：如果前两位 <= 10，则取两位，否则取一位
  let rootLen = 1;
  if (str.length >= 2 && Number(str.slice(0, 2)) <= 10) rootLen = 2;
  path.push(Number(str.slice(0, rootLen))); // 一级
  // 后续每次 +1 位
  for (let i = rootLen + 1; i <= str.length; i++) path.push(Number(str.slice(0, i)));
  return path;
}
// 关键点：通过比较 toPath 和 fromPath 的关系，来判断导航类型，从而决定动画效果
function getCommonDepth(a: number[], b: number[]) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}
// 判断是否同父级：即除了最后一位，其他部分完全相同
function isSameParent(a: number[], b: number[]) {
  if (a.length !== b.length) return false;
  return a.slice(0, -1).every((v, i) => v === b[i]);
}
type NavType = 'ROOT_CHANGE' | 'DRILL_DOWN' | 'GO_BACK' | 'SIBLING' | 'CROSS_BRANCH';
function getNavType(toPath: number[], fromPath: number[]): NavType {
  const toLen = toPath.length;
  const fromLen = fromPath.length;
  const rootChanged = toPath[0] !== fromPath[0];
  if (rootChanged) return 'ROOT_CHANGE'; // 根节点变动
  const commonDepth = getCommonDepth(toPath, fromPath);
  if (commonDepth === toLen && commonDepth === fromLen) return 'SIBLING'; // 完全同路径（极端情况）
  if (commonDepth === fromLen && toLen > fromLen) return 'DRILL_DOWN'; // 下钻
  if (commonDepth === toLen && fromLen > toLen) return 'GO_BACK'; // 回退
  if (isSameParent(toPath, fromPath)) return 'SIBLING'; // 同级变化
  return 'CROSS_BRANCH'; // 同 root 但不同分支（中间级的路由变化）
}
function resolveTransition(navType: NavType, toPath: number[], fromPath: number[]) {
  let toPathL = toPath.length;
  let fromPathL = fromPath.length;
  const condition1 = toPath[0]! < fromPath[0]!;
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
    目前一级菜单10个，子集菜单根据父级菜单index递增位数：例如一：1、10，二：11、12、101、102，三：1021等，
    若后续更新一级菜单超过10个！！！，则需要重新规划index的规则，或者增加一个字段来区分一级菜单和子集菜单，
    否则一级菜单会被误判为子集菜单，导致动画效果不正确
  */
  const toIndex = Number(to.meta.index) || 0;
  const fromIndex = Number(from.meta.index) || 0;
  const fromPath = parsePath(fromIndex);
  const toPath = parsePath(toIndex);
  const navType = getNavType(toPath, fromPath);
  to.meta.transition = resolveTransition(navType, toPath, fromPath);
  useStoreSystem().setBreadcrumb(to);
});

//监听全局事件，如用户未登录、无权限、路由跳转等
eventBus.on('API:ERROR_401', () => {
  router.push({ path: '/login' });
});
eventBus.on('API:ERROR_403', () => {
  router.push({ name: 'error403' });
});
eventBus.on('ROUTER:PUSH', (val: string) => {
  router.push({ path: val });
});

export default router;
