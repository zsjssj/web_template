//全局请求加载
import NProgress from 'nprogress';
NProgress.configure({ showSpinner: false });
let count = 0;

export function addLoading() {
  count++;
  if (count === 1) showLoading();
}

export function removeLoading() {
  count--;
  NProgress.inc();
  if (count <= 0) {
    count = 0;
    hideLoading();
  }
}

function showLoading() {
  NProgress.start();
}

function hideLoading() {
  // NProgress.set(1);
  NProgress.done();
}
