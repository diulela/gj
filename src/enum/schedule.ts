/**
 * @description: 日程提醒等级枚举
 */
export enum ScheduleLevelEnum {
    /**
     * @description: 重要
     */
    IMPORTANT = 1,
    /**
     * @description: 一般
     */
    NORMAL = 2,
    /**
     * @description: 次要
     */
    MINOR = 3,
}

/**
 * @description: 日程提醒时间枚举
 */
export enum ScheduleTimeEnum {
    /**
     * @description: 日程开始时
     */
    START = 0,
    /**
     * @description: 提前5分钟
     */
    FIVE_MINUTE = 5,
    /**
     * @description: 提前15分钟
     */
    FIFTEEN_MINUTE = 15,
    /**
     * @description: 提前30分钟
     */
    THIRTY_MINUTE = 30,
    /**
     * @description: 提前1小时
     */
    ONE_HOUR = 60,
    /**
     * @description: 提前2小时
     */
    TWO_HOUR = 2 * 60,
    /**
     * @description: 提前1天
     */
    ONE_DAY = 24 * 60,
    /**
     * @description: 提前2天
     */
    TWO_DAY = 2 * 24 * 60,
    /**
     * @description: 提前1周
     */
    ONE_WEEK = 7 * 24 * 60,
}

/**
 * @description: 日程重复周期枚举
 */
export enum ScheduleRepeatTimeEnum {
    ONCE = 0,
    DAY = 1,
    WEEK = 2,
    MONTH = 3,
    YEAR = 4,
}


export enum ScheduleStatusEnum {
    UNFINISHED = 0,
    FINISHED = 1,
}
