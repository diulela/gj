import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const LogsRouter: RouteRecordRaw[] = [

    {
        path: '/logs',
        name: 'Logs',
        meta: {
            title: '日志',
            noFooter: true
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "logs" */ '@/views/logs/index.vue'))
    },
]

export default LogsRouter
