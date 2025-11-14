/**
 * @description：请求配置
 */
export enum ClockInStatus {
  CLOCKIN = 2,
  UNCLOCKIN = 1,
}

export enum LeaveTimeTyp {
  LEAVE_TIME_HOUR = 0, // 按小时请假
  LEAVE_TIME_DAY = 1 // 按天请假
}

export enum LeaveTyp {
  LEAVE_PERSONAL = 0, // 事假
  LEAVE_SICK = 1, // 病假
  LEAVE_MARRIAGE = 2, // 婚假
  LEAVE_MATERNITY = 3, // 产假
  LEAVE_PATERNITY = 4, // 陪产假
  LEAVE_BEREAVEMENT = 5, // 丧假
  LEAVE_NURSING = 6 // 哺乳假
}

export enum UserIdentity {
  SUPER_ADMIN = 2,
  ADMIN = 1,
  STAFF = 4,
  MANAGER = 3
}

export enum ExpenseStatus {
  // 待审核
  PENDING = 1,
  // 审核通过
  APPROVED = 2,
  // 审核不通过
  EXPENDED = 3,
  // 修改后待审核
  APPLY_VOID = 4,
  // 删除
  VOIDED = 5,
  // 作废
  CANCEL = 6,
  // 申请作废
  APPLYTOCANCEL = 7,
}

/** 备用金 申请状态*/
export enum AmountType {
  /** 支出 */
  EXPENSE = 1,
  /**开始打卡 */
  START_USE_CAR = 2,
  /** 结束打卡 */
  END_USE_CAR = 3,
  /** 备用金申请 成员 */
  AMOUNT_APPLICATION = 4,
  /** 备用金划拨 管理员划拨给成员 */
  AMOUNT_TRANSFER = 5,
  /** 收到备用金 管理员或者成员收到备用金 */
  AMOUNT_RECEIVE = 6,
  /** 收回备用金 管理者收回备用金 */
  AMOUNT_RECOVERY = 7,
  /** 备用金被收回 成员备用金被收回 */
  AMOUNT_BE_RECOVERY = 8,
  /** 备用金发放 老板发放给成员 */
  AMOUNT_GRANT = 9,
}

// 通知类型枚举
// 数值含义：
// 0-空状态 | 1-支出 | 4-备用金申请 | 5-备用金划拨 | 6-备用金接收 
// 7-备用金收回 | 8-备用金被收 | 9-备用金发放 | 10-备用金预警
// 11-申请失败 | 12-入职 | 13-离职 | 14-车辆到期 | 15-车辆续期
// 16-请假申请 | 17-请假通过 | 18-请假驳回 | 19-待入职
// 20-升职 | 21-降职 | 22-工资到账 | 23-工资发放
export enum NotifyType {
  // 待审核
  NOTIFY_TYPE_EMPTY = 0,

  // 支出 点击进入支出详情
  NOTIFY_TYPE_PAY = 1,

  // 开始打卡
  START_USE_CAR = 2,

  // 结束打卡 
  END_USE_CAR = 3,

  // 备用金申请 成员 点击进入备用金详情
  NOTIFY_TYPE_AMOUNT_APPLICATION = 4,

  // 备用金划拨 管理员划拨给成员 点击进入备用金详情
  NOTIFY_TYPE_AMOUNT_TRANSFER = 5,

  // 收到备用金 管理员或者成员收到备用金 点击进入备用金详情
  NOTIFY_TYPE_AMOUNT_RECEIVE = 6,

  // 收回备用金 管理者收回备用金 点击进入备用金详情
  NOTIFY_TYPE_AMOUNT_RECOVERY = 7,

  // 备用金被收回 成员备用金被收回 点击进入备用金详情
  NOTIFY_TYPE_AMOUNT_BE_RECOVERY = 8,

  // 备用金发放 老板发放给成员 点击进入备用金详情
  NOTIFY_TYPE_AMOUNT_GRANT = 9,

  // 备用金即将用罄 不能点击
  NOTIFY_TYPE_AMOUNT_WILL_EMPTY = 10,

  // 备用金申请未通过 点击进入备用金详情
  NOTIFY_TYPE_AMOUNT_APPLICATION_FAIL = 11,

  // 入职 不能点击
  NOTIFY_TYPE_JOIN_JOB = 12,

  // 离职 不能点击
  NOTIFY_TYPE_LEAVE_JOB = 13,

  // 车辆到期通知 不能点击
  NOTIFY_TYPE_CAR_EXPIRED = 14,

  // 车辆上次时间通知 不能点击
  NOTIFY_TYPE_CAR_LAST = 15,

  // 新增日程
  NEW_SCHEDULE = 16,

  // 日程提醒
  SCHEDULE_NOTIFY = 17,

  // 日程变更
  SCHEDULE_CHANGE = 18,

  // 日程取消
  SCGEDULE_CANCEL = 19,

  // 日程完成
  SCHEDULE_FINISH = 20,

  // 日程完成回退
  SCHEDULE_FINISH_BACK = 21,

  // 公告
  BULLETIN = 22,
}