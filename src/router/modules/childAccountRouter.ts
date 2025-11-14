import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const scheduleRouter: RouteRecordRaw[] = [
    {
        path: '/childAccount',
        name: 'ChildAccount',
        meta: {
            title: '子账号管理',
            noFooter: true,
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/childAccount/index.vue'))
    },
    {
        path: '/childAccount/edit',
        name: 'ChildAccountEdit',
        meta: {
            title: '编辑子账号',
            noFooter: true,
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/childAccount/edit.vue'))
    },
    {
        path: '/childAccount/detail',
        name: 'ChildAccountDetail',
        meta: {
            title: '子账号详情',
            noFooter: true,
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/childAccount/details.vue'))
    }
]

export default scheduleRouter