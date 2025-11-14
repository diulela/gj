import type { BasicPageParams, BasicFetchResult } from '@/api/baseModel';

export interface homeLsStaParam extends BasicPageParams {
  selectTime?: number
  selectTimeTyp?: number
};

export interface examineLsParams extends BasicPageParams {
  selectTime: number;
  selectTimeTyp: number;
  typ: number;
  identifyId: number;
  homeId: number;
};

export interface homeAllInfoParams {
  homeId: number;
  selectTime: number;
  selectTimeTyp: number;
  sort: number;
}

export interface homeInfoRes extends addHomeParam {
  homeId: number;
  country: string;
  currency: string;
  overTime: number;
  managerName?: string;
  createAt: number;
  salaryDay?: number;
  isCanModify: boolean;
}

export interface homeInfoStaRes extends homeInfoRes {
  payMoney: number;
  useCarTime: number;
  amount: number;
  employeesNum: number;
  carNum: number;
}

export interface addHomeParam {
  nickname: string;
  avatar: string;
  area?: string;
  address?: string;
  countryId?: number;
  currencyId?: number;
  exemptionReviewAmount?: any
  managerId?: number;
  rootList?: { id: number, rate: number, name: string }[]
}

export interface updataHomeParam {
  nickname?: string;
  avatar?: string;
  area?: string;
  address?: string;
  homeId?: number;
  managerId?: number;
  background?: any;
  rootList?: { id: number, rate: number, name: string }[]
}

export interface homeStaItem {
  homeId: number;
  nickname: string;
  avatar: string;
  country: string;
  currency: string;
  area: string;
  address: string;
  countryId: number;
  currencyId: number;
  payMoney: number;
  useCarTime: number;
  amount: number;
  employeesNum: number;
  carNum: number;
}

export interface getShareParam {
  dutiesId?: number; // 职位ID
  identifyType: 1 | 2 | 3 | 4;
  homeIds?: number[]
}

export interface memberInfoRes {
  identifyId: number;
  nickname: string;
  avatar: string;
  duties: string;
  homeName: string;
  homeId: number;
  contactInformation: string;
  identifyMsgId: string;
  birthday: string;
  status: number;
  identifyType: number;
  joinTime: number;
  removeTime: number;
  country: string;
  countryId: number;
  dutiesId: number;
  currency: string;
  number: string;
  baseSalary: number;
  workBonus: number;
  birthdayBonus: number;
  workHourForDay: number;
  workDayForMouth: number;
  isNeedBonus: boolean;
  isNeedAttendance: boolean;
  createTime: number;
  schedulePermission: boolean;
  carPermission: boolean;
  clockInNotify: boolean;
  familyMemberHomeList: {
    homeId: number;
    homeName: string;
    isInHome: boolean;
  }[];
}

export interface staffStaParams extends BasicPageParams {
  homeId: number;
  selectTime: number;
}

export interface staffStaItem {
  identifyId: number;
  nickname: string;
  avatar: string;
  useCarTime: number;
  amount: number;
  identifyType: number;
  duties: string;
}

export interface addPayRecordParam {
  homeId: number;
  amount: number;
  expenseTypeId: number;
  client?: string;
  remark: string;
  payTime: number;
  photos: string[];
}

export interface applyRes {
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
  identifyDuties: string;
  identifyType: number;
  clientId: number;
  expenseDetailTitle: string;
  licensePlate: string;
  expenseDetailId: number;
  carTime: number;
  insuranceTime: number;
  lastMaintenanceTime: number;
  motTime: number;
  lastMaintenanceKilometers: number;
  expenseTyp: number;
  carId: number;
  updateResult: string;
  successToUpdateInfo: applyRes;
  relationApplicationId: number;
  modifyResult: string;
  consigner: string;
  scheduleTitle: string;
  scheduleId: number;
}

export type examineLsRes = BasicFetchResult<applyRes>;
export type homeStaRes = BasicFetchResult<homeStaItem>;
export interface homeAllInfoRes {
  list: {
    expenseTypeId: number;
    expenseType: string;
    payMoney: number;
    currency: string;
  }[],
  currencyId: number;
  currency: string;
}
export type staffStaRes = BasicFetchResult<staffStaItem>;

export type expenseRes = BasicFetchResult<{
  expenseTypeId: number;
  expenseType: string;
  payMoney: number;
}> & { currencyId: number; currency: string; allPayMoney: number; maxPayMoney: number; num: number; };

export type homeWorkItem = {
  identifyId: number;
  nickname: string;
  avatar: string;
  amount: number;
  identifyType: number;
  duties: string;
}

export type homeWorkRes = BasicFetchResult<homeWorkItem>;

export type homePayItem = {
  homeId: number;
  nickname: string;
  avatar: string;
  payMoney: number;
  portionPayMoney: number;
  typ: number;
}

export type homePayRes = BasicFetchResult<homePayItem> & { num: number };


export type applyLeaveItem = {
  id: number,
  identifyId: number,
  identifyName: string,
  identifyAvatar: string,
  identifyDuties: string,
  applicationTime: number,
  status: number,
  leaveTyp: number,
  hour: number,
  days: number,
  typ: number
}

export type applyLeaveLsRes = BasicFetchResult<applyLeaveItem>;

export interface MemberListParams {
  /** 查询类型 1、股东 2、成员 3、待入职 4 已离职 */
  typ: 1 | 2 | 3 | 4;
  page: number;
  pageSize: number;
}

export interface MemberListItem {
  identifyId: number;
  homeName: string;
  nickname: string;
  avatar: string;
  duties: string;
  amount: number;
  currency: string;
  joinTime: number;
  /** 状态 0 正常 1 在岗 2 休假 */
  status: number;
}

export type memberListRes = BasicFetchResult<MemberListItem> & { currency: string };

export interface dutiesItem {
  id: number;
  title: string;
  identifyType: number;
  num: number;
}

export type dutiesRes = {
  list: dutiesItem[];
};

export type payStatisticeRes = {
  list: {
    id: number,
    payMoney: number,
    startTime: number,
    endTime: number,
  }[]
}