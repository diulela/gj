import type { BasicPageParams, BasicFetchResult } from '@/api/baseModel';

export interface staticParams extends BasicPageParams {
  homeId: number;
  selectTime?: number;
  selectTimeTyp?: number;
  identifyId: number;
  startTime: number;
  endTime: number;
}

export interface staticItem {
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
  useCarTime: number;
  amount: any;
  startTime: any;
  endTime: any;
  icon: string;
}

export interface statisticsParams {
  selectTime?: number;
  selectTimeTyp?: number;
  startTime: number;
  endTime: number;
}

export interface statisticsItem {
  homeId: any;
  name: string;
  amount: number;
  currencyId: number;
  currency: string;
  payMoney: number;
  useCarTime: number;

}

export interface staticRes extends BasicPageParams {
  list: staticItem[];
  total: number;
  allPayMoney: number;
  currency: string;
  allUseCarTime: number;
  allAmount: number;
  overtimeUseCarTime: number;
}

export interface rateItem {
  startTime: number
  endTime: number
  payMoney: number
}

export interface homeSticRes {
  homeId: number,
  nickname: string,
  avatar: string,
  country: string,
  currency: string,
  area: string,
  address: string,
  countryId: number,
  currencyId: number,
  payMoney: string,
  useCarTime: number,
  amount: string
}

export type rateRes = BasicFetchResult<rateItem>;
export type statisticsRes = BasicFetchResult<statisticsItem>;
