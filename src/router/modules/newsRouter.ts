import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

export const newsRouter: RouteRecordRaw[] = [
  {
    path: '/news',
    name: 'news',
    meta: {
      title: '系统消息',
      headerTp: 'tab',
      noFooter: true,
      keepAlive: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "news" */ '@/views/news/index.vue'))
  },
  {
    path: '/newsDetails',
    name: 'NewsDetails',
    meta: {
      title: '系统消息',
      titleObj: {
        '1': "",
        '2': '打卡',
        '3': '',
        '4': '',
        '5': '划拨备用金',
        '6': '收到备用金',
        '7': '收回备用金',
        '8': '备用金被收回',
        '9': '发放备用金',
        '10': '备用金用磬',
      },
      routeKey: 'tp',
      noFooter: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "news" */ '@/views/news/details.vue'))
  },
]

export default newsRouter