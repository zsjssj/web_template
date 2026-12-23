const func_systemStore = () => {
  //菜单列表
  const menuList = ref<Array<string>>([]);
  const sidebarMenus = computed(() => menuList.value);
  const hasMenu = computed(() => menuList.value.length > 0);
  function setMenuList(menus: Array<string>) {
    menuList.value = menus;
  }

  // 当前激活的菜单
  const activeMenu = ref<string>('');
  function setActiveMenu(menuPath: string) {
    activeMenu.value = menuPath;
  }

  // 打开的菜单列表
  const openedMenus = ref<Array<string>>([]);
  function addOpenedMenu(menu: string) {
    if (!openedMenus.value.includes(menu)) openedMenus.value.push(menu);
  }
  function removeOpenedMenu(menu: string) {
    const index = openedMenus.value.indexOf(menu);
    if (index > -1) openedMenus.value.splice(index, 1);
  }
  function clearOpenedMenus() {
    openedMenus.value = [];
  }

  // 菜单折叠状态
  const isCollapsed = ref<boolean>(false);
  function toggleCollapsed() {
    isCollapsed.value = !isCollapsed.value;
  }
  function setCollapsed(collapsed: boolean) {
    isCollapsed.value = collapsed;
  }
  return {
    menuList,
    sidebarMenus,
    hasMenu,
    setMenuList,
    activeMenu,
    setActiveMenu,
    openedMenus,
    addOpenedMenu,
    removeOpenedMenu,
    clearOpenedMenus,
    isCollapsed,
    toggleCollapsed,
    setCollapsed
  };
};

export const useStoreMenu = defineStore('menu', func_systemStore, {
  persist: [
    // {
    //   pick: ['root_size'],
    //   storage: sessionStorage
    // },
    {
      pick: [],
      storage: localStorage
    }
  ]
});
