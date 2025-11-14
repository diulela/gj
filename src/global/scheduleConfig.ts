import { ScheduleLevelEnum, ScheduleTimeEnum, ScheduleStatusEnum, ScheduleRepeatTimeEnum } from '@/enum/schedule';
export { ScheduleLevelEnum, ScheduleTimeEnum, ScheduleStatusEnum, ScheduleRepeatTimeEnum };

/**
 * 日程级别
 */
export const ScheduleLevelMap = [
    {
        text: '重要',
        value: ScheduleLevelEnum.IMPORTANT,
        color: '#FF6D76',
    },
    {
        text: '日常',
        value: ScheduleLevelEnum.NORMAL,
        color: '#6794F4',
    },
    {
        text: '次要',
        value: ScheduleLevelEnum.MINOR,
        color: '#12B577',
    }
]

/**
 * 日程级别颜色
 */
export const ScheduleLevelColorMap = ScheduleLevelMap.reduce((acc, cur) => {
    acc[cur.value] = cur.color
    return acc
}, {} as Record<ScheduleLevelEnum, string>)

/**
 * 日程提醒时间
 */
export const ScheduleTimeMap = [
    {
        text: '日程开始时',
        value: ScheduleTimeEnum.START,
    },
    {
        text: '提前5分钟',
        value: ScheduleTimeEnum.FIVE_MINUTE,
    },
    {
        text: '提前15分钟',
        value: ScheduleTimeEnum.FIFTEEN_MINUTE,
    },
    {
        text: '提前30分钟',
        value: ScheduleTimeEnum.THIRTY_MINUTE,
    },
    {
        text: '提前1小时',
        value: ScheduleTimeEnum.ONE_HOUR,
    },
    {
        text: '提前2小时',
        value: ScheduleTimeEnum.TWO_HOUR,
    },
    {
        text: '提前1天',
        value: ScheduleTimeEnum.ONE_DAY,
    },
    {
        text: '提前2天',
        value: ScheduleTimeEnum.TWO_DAY,
    },
    {
        text: '提前1周',
        value: ScheduleTimeEnum.ONE_WEEK,
    }
]

/**
 * 日程重复周期
 */
export const ScheduleRepeatTimeList = [
    {
        text: '不重复',
        value: ScheduleRepeatTimeEnum.ONCE,
    },
    {
        text: '每天',
        value: ScheduleRepeatTimeEnum.DAY,
    },
    {
        text: '每周',
        value: ScheduleRepeatTimeEnum.WEEK,
    },
    {
        text: '每月',
        value: ScheduleRepeatTimeEnum.MONTH,
    },
    {
        text: '每年',
        value: ScheduleRepeatTimeEnum.YEAR,
    }
]


/**
 * @description: 周列表
 */
export const WEEK_LIST = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

/**
 * @description: 日程状态
 */
export const ScheduleStatusList = [
    {
        text: '未完成',
        value: ScheduleStatusEnum.UNFINISHED,
        buttonText: '标记完成',
        color: '#FCB056',
    },
    {
        text: '已完成',
        value: ScheduleStatusEnum.FINISHED,
        buttonText: '回退',
        color: '#808080',
    }
]

export const ScheduleStatusMap = ScheduleStatusList.reduce((acc, cur) => {
    acc[cur.value] = cur
    return acc
}, {} as Record<ScheduleStatusEnum, typeof ScheduleStatusList[number]>)

