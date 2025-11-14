import type { BasicPageParams, BasicFetchResult } from '@/api/baseModel';

export interface leaveLsParams extends BasicPageParams {
  startTime?: number;
  endTime?: number;
  typ?: number;
}

export interface handleLeaveParams {
  typ: number;
  startTime: number;
  endTime: number;
  clientId: number;
  leaveTyp: number;
  remark?: string;
} 

export interface infoResModel {
  id: number;
  leaveTyp: number;
  status: number;
  hour: number;
  identifyId: number;
  name: string;
  applicationTime: number;
  days: number;
  startTime: number;
  endTime: number;
  typ: number;
  remark: string;
  auditIdentifyName: string;
  homeName: string;
}

export type leaveListRes = BasicFetchResult<infoResModel>;