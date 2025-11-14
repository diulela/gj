import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'
import { NotifyType } from "@/enum/configEnum";

const imprestRouter: RouteRecordRaw[] = [
  {
    path: '/imprest',
    name: 'Imprest',
    meta: {
      title: '申请列表',
      headerTp: 'tab',
      keepAlive: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "imprest" */ '@/views/imprest/index.vue'))
  },
  {
    path: '/impDetails',
    name: 'ImpDetails',
    meta: {
      title: '备用金审核',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "imprest" */ '@/views/imprest/details.vue'))
  },
  {
    path: '/impOperation',
    name: 'ImpOperation',
    meta: {
      title: '备用金',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "imprest" */ '@/views/imprest/operation.vue'))
  },
  {
    path: '/impApply',
    name: 'ImpApply',
    meta: {
      title: '申请备用金',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "imprest" */ '@/views/imprest/apply.vue'))
  },
  {
    path: '/staffImpDetails',
    name: 'StaffImpDetails',
    meta: {
      title: '备用金记录',
      titleObj: {
        'NOTIFY_TYPE_AMOUNT_APPLICATION': '申请备用金',
        'NOTIFY_TYPE_AMOUNT_TRANSFER': '划拨备用金',
        'NOTIFY_TYPE_AMOUNT_RECEIVE': '收到备用金',
        'NOTIFY_TYPE_AMOUNT_RECOVERY': '收回备用金',
        'NOTIFY_TYPE_AMOUNT_BE_RECOVERY': '备用金被收回',
        'NOTIFY_TYPE_AMOUNT_GRANT': '发放备用金',
      },
      routeKey: 'applyTp',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "imprest" */ '@/views/imprest/staffDeatils.vue'))
  },
  {
    path: '/handleCarDetails',
    name: 'HandleCarDetails',
    meta: {
      title: '打卡记录',
      headerTp: 'tab',
      noFooter: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "payDetails" */ '@/views/payDetails/useCarDetails.vue'))
  },
]

export default imprestRouter