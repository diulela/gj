import type { BasicPageParams, BasicFetchResult } from '@/api/baseModel';

export interface applyLsParams extends BasicPageParams {
  identifyId?: number;
  homeId?: number;
  selectTime?: number;
  selectTimeTyp?: number;
}

export interface applyImprestParams {
  homeId: number;
  amount: number;
  clientId?: number;
  remark?: string;
  photos?: string[];
}

export interface applyImprestItem {
  applicationId: number;
  identifyId: number;
  identifyName: string;
  identifyAvatar: string;
  homeId: number;
  homeName: string;
  currency: string;
  applicationTime: number;
  amount: number;
  status: number;
  typ: number;
  title: string;
}

export interface useCarParams {
  homeId: number;
  startTime?: number;
  endTime?: number;
  client?: string;
  remark?: string;
  address?: string;
  clientId?: number;
}

export interface useCarInfoRes {
  startTime: number;
  endTime: number;
  client: string;
  remark: string;
  address: string;
  applicationId: number;
  useCarStatus: number;
  attendanceStatus: number;
  clientId: number;
}

export type applyImprestRes = BasicFetchResult<applyImprestItem>;