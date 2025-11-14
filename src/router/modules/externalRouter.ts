import type { RouteRecordRaw } from 'vue-router'
import { dealRouterModule } from '../config'

const scheduleRouter: RouteRecordRaw[] = [
    {
        path: '/pay/img/review',
        name: 'ImgReview',
        meta: {
            title: '图片预览',
            noFooter: true,
            keepAlive: false,
            bgColor: 'white'
        },
        component: () => dealRouterModule(import(/* webpackChunkName: "schedule" */ '@/views/external/imgReview.vue'))
    }
]

export default scheduleRouter