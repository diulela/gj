import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const homeDetailsRouter: RouteRecordRaw[] = [
  {
    path: '/homeDetails',
    name: 'homeDetails',
    meta: {
      title: '管家系统',
      headerTp: 'tab',
      keepAlive: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "index" */ '@/views/homeDetails/index.vue'))
  },
  {
    path: '/addHome',
    name: 'AddHome',
    meta: {
      title: '添加组织',
      editTitle: '编辑组织',
      routeKey: 'id',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/homeDetails/addHome.vue'))
  },
  {
    path: '/homeEditDetails',
    name: 'HomeEditDetails',
    meta: {
      title: '组织详情',
      headerTp: 'tab',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "setup" */ '@/views/homeDetails/editDetails.vue'))
  },
  {
    path: '/addOrganize',
    name: 'AddOrganize',
    meta: {
      title: '新建组织',
      editTitle: '编辑组织',
      routeKey: 'id',
      headerTp: 'tab',
      noFooter: true,
      bgColor: 'white'
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "index" */ '@/views/homeDetails/addOrganize.vue'))
  },
]

export default homeDetailsRouter