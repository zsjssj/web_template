import type { App } from 'vue';
import { nextTick } from 'vue';

function applyGray(el: HTMLElement) {
  el.style.filter = 'grayscale(100%)';
  el.style.opacity = '0.6';
  el.style.pointerEvents = 'none';
  el.style.cursor = 'not-allowed';
}

// 将元素灰掉、禁止交互
const disabled = {
  mounted(el: HTMLElement, binding: { value: boolean }) {
    nextTick(() => {
      if (typeof binding.value == 'boolean' && !binding.value) {
        el.style.filter = '';
        el.style.opacity = '';
        el.style.pointerEvents = 'all';
        el.style.cursor = '';
      } else applyGray(el);
    });
  },
  updated(el: HTMLElement, binding: { value: boolean }) {
    if (typeof binding.value == 'boolean' && !binding.value) {
      el.style.filter = '';
      el.style.opacity = '';
      el.style.pointerEvents = 'all';
      el.style.cursor = '';
    } else applyGray(el);
  }
};

export function setupDirectives(app: App) {
  app.directive('disabled', disabled);
}
