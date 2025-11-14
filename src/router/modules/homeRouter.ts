import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'
import Report from '@/views/report/index.vue'
import StaffHome from '@/views/home/staffHome.vue'

const homeRouter: RouteRecordRaw[] = [
  {
    path: '/staffHome',
    name: 'StaffHome',
    meta: {
      title: '管家系统',
      headerTp: 'tab',
      keepAlive: true
    },
    component: StaffHome
  },
  {
    path: '/report',
    name: 'Report',
    meta: {
      title: '统计',
      headerTp: 'tab',
      noFooter: false,
      keepAlive: true,
      bgColor: 'white'
    },
    // component: () => dealRouterModule(import(/* webpackChunkName: "report" */ '@/views/report/index.vue'))
    component: Report
  },
  {
    path: '/bgPreview',
    name: 'BgPreview',
    meta: {
      title: '预览',
      noFooter: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "report" */ '@/views/home/bgPreview.vue'))
  },
  {
    path: '/cardBgList',
    name: 'CardBgList',
    meta: {
      title: '背景图',
      noFooter: true,
      bgColor: 'white',
      keepAlive: true,
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "report" */ '@/views/home/cardBgList.vue'))
  },
  {
    path: '/notice',
    name: 'Notice',
    meta: {
      title: '组织公告',
      noFooter: true,
      bgColor: 'white',
      keepAlive: false,
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "notice" */ '@/views/notice/index.vue'))
  },
]

export default homeRouter