import type { BasicPageParams, BasicFetchResult } from '@/api/baseModel';

export type { BasicPageParams }

export interface addScheduleParams {
    title: string;
    startTime: number;
    endTime: number;
    level: number;
    remark: string;
    notifyTime: number[];
    relationIdentifyIds: number[];
    /** 重复类型 0 单次 1 每日 2 每周 3 每月 4 每年 */
    repeatTyp: number;
    labelId?: number;
    pics?: string[];
}

export interface getListParams extends BasicPageParams {
    selectTime?: number;
    startTime?: number;
    endTime?: number;
    /**  0: 今日日程 1: 包含第二天的日程 */
    typ?: number;
    loc?: string;
}

export interface listItem {
    id: number;
    title: string;
    startTime: number;
    endTime: number;
    level: number;
    remark: string;
    isRead: boolean;
    status: number;
    /** 重复类型 0 单次 1 每日 2 每周 3 每月 4 每年 */
    repeatTyp: number;
    /** 月重复的天 */
    day: number[];
    /** 年重复的月 */
    month: number[];
    /** 每周重复的周 */
    dayOnWeek: number[];
}

export type ListRes = BasicFetchResult<listItem>;


export interface infoResModel extends listItem {
    notifyTime: number[];
    creatorName: string;
    creatorIdentifyId: number;
    // 操作人
    modifyStatusIdentifyName: string;
    // 关联人
    relationList: { identifyId: number; name: string }[];
    /** 是否过期 */
    isOverdue: boolean;
    labelId: number;
    label: string;
    amount: number;
    currency: string;
    payNum: number;
    pics: string[];
}

export interface scheduleByMonthItem {
    date: number;
    typ: number;
    hour: number;
    /** 是否全部完成 */
    isAllFinish: boolean;
    /** 是否有未读 */
    isHaveNoRead: boolean;
}
export interface scheduleByMonthResModel {
    list: scheduleByMonthItem[]
}

export interface scheduleTagItem {
    id: number;
    title: string;
    icon: string;
}

export interface scheduleTagListResModel {
    list: scheduleTagItem[]
}

export interface FilterListReq extends BasicPageParams {
    startTime: number;
    endTime: number;
    labelId?: number;
    labelIds?: number[];
}

export interface FilterListItem extends listItem {
    amount: number;
    currency: string;
}

export type FilterListRes = BasicFetchResult<FilterListItem>;


export interface schedulePayItem {
    id: number;
    identifyId: number;
    identifyName: string;
    identifyAvatar: string;
    homeId: number;
    homeName: string;
    currency: string;
    applicationTime: number;
    payMoney: number;
    status: number;
    typ: number;
    expenseTypeId: number;
    expenseType: string;
    title: string;
    icon: string;
}


export type schedulePayListResModel = BasicFetchResult<schedulePayItem>