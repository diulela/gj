import { routerKey, type RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const scheduleRouter: RouteRecordRaw[] = [
    {
        path: '/schedule',
        name: 'Schedule',
        meta: {
            title: '日程',
            noFooter: true,
            keepAlive: false,
            bgColor: 'white'
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/schedule/index.vue'))
    },
    {
        path: '/schedule/add',
        name: 'ScheduleAdd',
        meta: {
            title: '添加日程',
            noFooter: true,
            keepAlive: false,
            bgColor: 'white'
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/schedule/edit.vue'))
    },
    {
        path: '/schedule/edit',
        name: 'ScheduleEdit',
        meta: {
            title: '编辑日程',
            noFooter: true,
            keepAlive: false,
            bgColor: 'white'
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/schedule/edit.vue'))
    },
    {
        path: '/schedule/detail',
        name: 'ScheduleDetail',
        meta: {
            title: '日程详情',
            noFooter: true,
            keepAlive: false,
            bgColor: 'white'
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/schedule/details.vue'))
    },
    {
        path: '/schedule/repeat',
        name: 'RepeatSchedule',
        meta: {
            title: '重复日程',
            noFooter: true,
            keepAlive: false,
            bgColor: 'white'
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/schedule/repeat.vue'))
    },
    {
        path: '/schedule/tag',
        name: 'ScheduleTag',
        meta: {
            title: '添加日程标签',
            noFooter: true,
            keepAlive: false,
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/schedule/tag/index.vue'))
    },
    {
        path: '/schedule/tag/add',
        name: 'ScheduleTagAdd',
        meta: {
            title: '添加日程标签',
            editTitle: '编辑日程标签',
            routeKey: 'id',
            noFooter: true,
            keepAlive: false,
            bgColor: 'white'
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/schedule/tag/add.vue'))
    },
    {
        path: '/schedule/filter',
        name: 'ScheduleFilter',
        meta: {
            title: '标签筛选',
            noFooter: true,
            keepAlive: false,
            bgColor: 'white'
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/schedule/filter.vue'))
    }
]

export default scheduleRouter