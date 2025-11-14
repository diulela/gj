import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

export const orgOperationRouter: RouteRecordRaw[] = [
  {
    path: '/orgOperation',
    name: 'OrgOperation',
    meta: {
      title: '记一笔',
      noFooter: true,
      keepAlive: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "orgOperation" */ '@/views/orgOperation/index.vue'))
  },
]

export default orgOperationRouter