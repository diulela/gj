import type { BasicPageParams, BasicFetchResult } from '@/api/baseModel';
export interface notifyNumRes {
  unReadNum: number;
  untreatedAmountNum: number;
  untreatedSelfNum: number;
  untreatedLeaveNum: number;
  untreatedPayNum: number;
  untreatedScheduleNum: number;
  untreatedAttendanceNum: number;
  untreatedNum: number;
}

export interface notifyLsParams extends BasicPageParams {
  selectTime: number;
  selectNotifyType: number;
}

export interface notifyLsItem {
  notifyId: number;
  identifyId: number;
  identifyAvatar: string;
  identifyName: string;
  title: string;
  homeId: string;
  homeName: string;
  notifyTime: number;
  typ: number;
  status: number;
  isRead: boolean;
  amount: string;
  currency: string;
  useCarTime: number;
  expenseTypeId: number;
  expenseType: string;
}

export interface notifyInfoRes {
  applicationId: number;
  identifyId: number;
  identifyName: string;
  identifyAvatar?: string;
  homeId: number;
  currency: string;
  homeName: string;
  applicationTime: number;
  status: number;
  typ: number;
  client: string;
  remark: string;
  auditTime: number;
  auditIdentifyId: number;
  auditIdentifyName: string;
  auditIdentifyAvatar: string;
  reason: string;
  amount: number;
  expenseTypeId: number;
  expenseType: string;
  startTime: number;
  endTime: number;
  photos: string[];
  useCarTime: number;
  relationIdentifyId: number;
  relationIdentifyName: string;
  relationIdentifyAvatar: string;
  title: string;
  address: string;
}

export type notifyLsRes = BasicFetchResult<notifyLsItem>;