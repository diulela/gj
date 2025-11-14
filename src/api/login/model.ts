export interface regParams {
  phone: string;
  password?: string;
  code: string;
  shareCode?: string;
}

export interface createIdParams {
  shareCode: string
}

export interface userBaseInfoRes {
  accountID: number;
  identifyId: number;
  avatar: string;
  birthday: string;
  contactInformation: string;
  nickname: string;
  joinTime: number;
}

export interface userInfoRes {
  accountID: number;
  identifyId: number;
  nickname: string;
  avatar: string;
  duties: string;
  homeName: string;
  homeId: number;
  contactInformation: string;
  identifyMsgId: string;
  birthday: string;
  status: 1 | 2; // 1在职、2离职
  identifyType: 1 | 2 | 3 | 4; //身份类型 1、老板 2、老板家属 3、管家 4 员工
  joinTime?: number;
  country?: string;
  countryId?: number;
}

export interface updataIdentParam {
  identifyId?: number;
  nickname: string;
  avatar: string;
  birthday: string;
  contactInformation?: string;
  identifyMsgId?: string;
  dutiesId?: number;
  countryId?: number;
}