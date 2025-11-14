import type { BasicPageParams, BasicFetchResult } from '@/api/baseModel';


export interface LogListParams extends BasicPageParams {
    identifyId?: number;
    startTime: number;
    endTime: number
}

export interface LogListItem {
    id: number,
    title: string,
    desc: string,
    time: number,
    name: string,
    avatar: string
}

export type logListRes = BasicFetchResult<LogListItem>;