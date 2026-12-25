import 'vue-router';

export {};

declare module 'vue-router' {
  interface _RouteRecordBase {
    fullPath: string;
  }

  interface RouteMeta {
    /** 路由层级，用 "-" 分隔，例如一级 '1'、'2'，二级 '1-1'、'1-2'，三级 '1-1-1' */
    index: string;
    /** 路由标题 */
    title: string;
    /** 路由名称 */
    name?: string;
    /** 是否需要权限访问 */
    requiresAuth?: boolean;
    /** 是否需要显示侧边栏 */
    requiresSidebar?: boolean;
    /** 是否在菜单中显示，默认为 true */
    displayInMenu?: boolean;
    /** 是否预加载 */
    preload?: boolean;
    /** 页面切换动画方向，由路由守卫自动设置 */
    transition?: 'left' | 'right' | 'top' | 'bottom';
  }
}
