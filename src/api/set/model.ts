import type { BasicPageParams, BasicFetchResult } from '@/api/baseModel';

export interface dutiesItem {
  id: number;
  title: string;
  permission: any
  typ: number
  icon: string;
  child: any[]
}

export interface staffLsParam extends BasicPageParams {
  homeId?: number
};

export interface memberLsParam extends BasicPageParams {
  typ: number
};

export interface memberParam {
  identifyId?: number;
  nickname?: string;
  avatar?: string;
  birthday?: string;
  contactInformation?: string;
  identifyMsgId?: string;
  dutiesId?: number;
  countryId?: number;
  homeIds?: number;
  schedulePermission?: boolean;
  carPermission?: boolean;
  clockInNotify?: boolean;
}
export interface staffLsItem {
  identifyId: number;
  identifyType: number;
  nickname: string;
  avatar: string;
  homeName: string;
  homeId: number;
  joinTime: number;
  duties: string;
  amount: number;
  currency: string;
}

export interface carParams {
  carId?: number;
  homeId: number;
  vehicleModel: string;
  photo: string;
  motTime: number;
  insuranceTime: number;
  lastMaintenanceTime: number;
  lastMaintenanceKilometers: number;
  licensePlate: string;
  pic: string[];
}

export interface carLsItem {
  carId: number;
  licensePlate: string;
  photo: string;
  homeName: string;
  homeId: number;
  status: number;
  createTime: number;
}

export type dutiesRes = BasicFetchResult<dutiesItem>;

export type staffLsRes = BasicFetchResult<staffLsItem>;

export type carLsRes = BasicFetchResult<carLsItem>;

export type carNoLsRes = BasicFetchResult<{ carId: number; licensePlate: string, photo: string }>;