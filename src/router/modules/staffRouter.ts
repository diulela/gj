import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const staffRouter: RouteRecordRaw[] = [
  {
    path: '/staffEdit',
    name: 'StaffEdit',
    meta: {
      title: '员工资料',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "staff" */ '@/views/staff/editDetails.vue'))
  },
  {
    path: '/staffDetails',
    name: 'StaffDetails',
    meta: {
      title: '员工资料',
      titleObj: {
        'staff': '个人资料',
        'other': '成员资料'
      },
      routeKey: 'tp',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "staff" */ '@/views/staff/details.vue'))
  },
  {
    path: '/stfImprestRecord',
    name: 'StfImprestRecord',
    meta: {
      title: '备用金记录',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "staff" */ '@/views/staff/imprestRecord.vue'))
  },
  // 成员记录
  {
    path: '/useCarDeatils',
    name: 'UseCarDeatils',
    meta: {
      title: '打卡详情',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "useCar" */ '@/views/useCar/details.vue'))
  },
]

export default staffRouter