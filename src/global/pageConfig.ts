import { LeaveTyp } from '@/enum/configEnum'

export const bgWhitePage: any[] = [
  'UpdatePwd',
  'PersonalInfo',
  'PersonalInfoEdit',
  'SetPwd',
  'ImpDetails',
  'NewsDetails',
  'PayDetails',
  'BossRecordEdit',
  'CostAdd',
  'JobAdd',
  'HomeEditDetails',
  'AddHome',
  'ImpOperation',
  'StfRecordDetails',
  'StaffImpDetails',
  'PayStfDetails',
  'StaffDetails',
  'UseCarDeatils',
  'AccountCenter',
  'FamiDetails',
  'FamiEdit',
  'HandleCar',
  'CarDetails',
  'CostSecAdd',
  'PayStfDetailsMd',
  'SecUpdDetails',
  'StaffEdit'
]

export const askForLeaveTp = [
  {
    value: LeaveTyp.LEAVE_PERSONAL,
    text: '事假'
  }, {
    value: LeaveTyp.LEAVE_SICK,
    text: '病假'
  }, {
    value: LeaveTyp.LEAVE_MARRIAGE,
    text: '婚假'
  }, {
    value: LeaveTyp.LEAVE_MATERNITY,
    text: '产假'
  }, {
    value: LeaveTyp.LEAVE_PATERNITY,
    text: '陪产假'
  }, {
    value: LeaveTyp.LEAVE_BEREAVEMENT,
    text: '丧假'
  }, {
    value: LeaveTyp.LEAVE_NURSING,
    text: '哺乳假'
  }
]

export const askForLeaveTpMap = {
  [LeaveTyp.LEAVE_PERSONAL]: '事假',
  [LeaveTyp.LEAVE_SICK]: '病假',
  [LeaveTyp.LEAVE_MARRIAGE]: '婚假',
  [LeaveTyp.LEAVE_MATERNITY]: '产假',
  [LeaveTyp.LEAVE_PATERNITY]: '陪产假',
  [LeaveTyp.LEAVE_BEREAVEMENT]: '丧假',
  [LeaveTyp.LEAVE_NURSING]: '哺乳假',
}