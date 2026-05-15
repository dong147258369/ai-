import Vue from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';

Vue.config.productionTip = false;

/** 官方 Cubism Core 须先于 pixi-live2d-display/cubism4 执行 */
function ensureCubismCore() {
  if (typeof window !== 'undefined' && window.Live2DCubismCore) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const src = `${process.env.BASE_URL}cubism/live2dcubismcore.min.js`;
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Cubism Core 加载失败')), {
        once: true,
      });
      if (window.Live2DCubismCore) resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.onload = () => {
      if (window.Live2DCubismCore) resolve();
      else reject(new Error('Cubism Core 已加载但未找到 Live2DCubismCore'));
    };
    script.onerror = () =>
      reject(
        new Error(
          '无法加载 Cubism Core，请确认 public/cubism/live2dcubismcore.min.js 存在'
        )
      );
    document.head.appendChild(script);
  });
}

ensureCubismCore()
  .then(() => import(/* webpackChunkName: "live2d" */ './live2d-bootstrap'))
  .then(() => {
    new Vue({
      router,
      store,
      render: (h) => h(App),
    }).$mount('#app');
  })
  .catch((err) => {
    console.error('[jarvis-ui]', err);
    document.getElementById('app').innerHTML =
      '<p style="color:#ff6b6b;padding:24px;font-family:sans-serif;">' +
      '珞珞 Live2D 初始化失败：' +
      (err && err.message ? err.message : String(err)) +
      '</p>';
  });
