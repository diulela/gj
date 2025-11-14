import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'
import Statistics from '@/views/statistics/index.vue'

const statisticRouter: RouteRecordRaw[] = [
  {
    path: '/statistic',
    name: 'Statistic',
    meta: {
      title: '报表',
      headerTp: 'tab',
      keepAlive: true
    },
    // component: () => dealRouterModule(import(/* webpackChunkName: "statistics" */ '@/views/statistics/index.vue'))
    component: Statistics
  },
  {
    path: '/statisticDetails',
    name: 'StatisticDetails',
    meta: {
      title: '报表详情',
      headerTp: 'tab',
      noFooter: true,
      keepAlive: true
    },
    component: () => dealRouterModule(import(/* webpackChunkName: "statistics" */ '@/views/statistics/details.vue'))
  },
]

export default statisticRouter