import type { App } from 'vue'

import 'virtual:svg-icons-register' // 注册svg图标插件
import registerGlobComp from '@/components' // 自定义组件自动引入

export function globalRegister(app: App) {
  app.use(registerGlobComp)
}