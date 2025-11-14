import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const examineRouter: RouteRecordRaw[] = [
  {
    path: '/toExaminePay',
    name: 'ToExaminePay',
    meta: {
      title: '审核',
      headerTp: '',
      noFooter: true,
      keepAlive: true,
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "toExamine" */ '@/views/toExamine/index.vue'))
  },
]

export default examineRouter