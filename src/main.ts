import './assets/main.css'

import { createApp } from 'vue'
import { Lazyload } from 'vant';
import pinia from '@/stores'
import { globalRegister } from '@/global'

import App from './App.vue'
import router from './router'
import { setupI18n } from '@/locales/setupI18n';
import '@vant/touch-emulator';
// import { PerfectScrollbarPlugin } from 'vue3-perfect-scrollbar';
// import 'vue3-perfect-scrollbar/style.css';
import 'vant/lib/index.css';
import '@/lib/flexible.js'
// @ts-ignore
import { vFastTap } from '@/directives/fast-tap.js';

const initApp = async () => {
  const app = createApp(App)
  await setupI18n(app)
  // app.use(PerfectScrollbarPlugin)
  app.directive('fast-tap', vFastTap)
  app.use(globalRegister)
  app.use(pinia)
  app.use(router)
  app.use(Lazyload, {
    lazyComponent: true,
  });
  app.mount('#app')
}

if((window as any).chat){
  (window as any).chat.onReady((response: any) => {
    console.log('----可在此事件的回调中初始化前端项目----', response)
    //可在此事件的回调中初始化前端项目
    initApp()
  })
}else{
  initApp()
}


