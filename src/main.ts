import 'element-plus/es/components/message/style/css'; // 导入 CSS 样式
import 'element-plus/es/components/notification/style/css'; // 导入 CSS 样式
import './style.css';

import { createApp } from 'vue';
import App from './App.vue';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import { createPinia } from 'pinia';
import router from './router';
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

createApp(App).use(pinia).use(router).mount('#app');
