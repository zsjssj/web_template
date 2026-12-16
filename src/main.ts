import 'element-plus/es/components/message/style/css'; // 导入 CSS 样式
import 'element-plus/es/components/notification/style/css'; // 导入 CSS 样式
import 'element-plus/es/components/message-box/style/css'; // 导入 CSS 样式
import './assets/styles/index.scss';
import '@a/styles/base.scss';
import './assets/styles/element/index.scss';
import 'nprogress/nprogress.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { setupDirectives } from '@/directive';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';

import App from './App.vue';
import router from './router';

const app = createApp(App);
const pinia = createPinia();
setupDirectives(app);
pinia.use(piniaPluginPersistedstate);

app.use(pinia).use(router);
app.mount('#app');
