import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const payDetailsRouter: RouteRecordRaw[] = [
  {
    path: '/stfRecordDetails',
    name: 'StfRecordDetails',
    meta: {
      title: '支出记录',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "payDetails" */ '@/views/payDetails/staffRecord.vue'))
  },
  {
    path: '/bossRecordEdit',
    name: 'BossRecordEdit',
    meta: {
      title: '支出修改',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "payDetails" */ '@/views/payDetails/bossRecord.vue'))
  },
  // 已作废
  {
    path: '/payDetails',
    name: 'PayDetails',
    meta: {
      title: '支出详情',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "pay" */ '@/views/payDetails/index.vue'))
  },
  // 成员消息详情/记录详情(已作废)
  {
    path: '/payStfDetails',
    name: 'PayStfDetails',
    meta: {
      title: '支出详情',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "pay" */ '@/views/payDetails/staffIndex.vue'))
  },
  // 二次修改(已作废)
  {
    path: '/payStfDetailsMd',
    name: 'PayStfDetailsMd',
    meta: {
      title: '支出详情',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "pay" */ '@/views/payDetails/staffModify.vue'))
  },
  // 二次修改详情(已作废)
  {
    path: '/secUpdDetails',
    name: 'SecUpdDetails',
    meta: {
      title: '支出详情',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "pay" */ '@/views/payDetails/secUpdDetails.vue'))
  },
  // {
  //   path: '/pay',
  //   name: 'Pay',
  //   meta: {
  //     title: '支出',
  //     noFooter: true
  //   },
  //   component: () => dealRouterModule(import(/* webpackChunkName: "pay" */ '@/views/pay/index.vue'))
  // },
  {
    path: '/todoList',
    name: 'TodoList',
    meta: {
      title: '待处理',
      noFooter: true,
      bgColor: 'white'

    },
    component: () => dealRouterModule(import(/* webpackChunkName: "todoList" */ '@/views/payDetails/todoList.vue'))
  }
]

export default payDetailsRouter