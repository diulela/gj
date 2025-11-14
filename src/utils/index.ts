import imprestStatePass from '@/assets/images/imprest-app-pass.png'
import imprestStateWait from '@/assets/images/imprest-app-wait.png'
import imprestStateReject from '@/assets/images/imprest-app-reject.png'
import imprestStateUnpass from '@/assets/images/imprest-unpass-icon.png'
import staffReject from '@/assets/images/app-reject-icon.png'
import staffWaitUpdata from '@/assets/images/app-wait-updata.png'
import impBohui from '@/assets/images/apply-bohui-icon.png'
import impZuofei from '@/assets/images/apply-zuofei-icon.png'
import impDelete from '@/assets/images/apply-del-icon.png'
// import secApply from '@/assets/images/apply-sec-icon.png'
import secApply from '@/assets/images/apply-cel-icon.png'
import { ExpenseStatus } from '@/enum/configEnum'
import dayjs from 'dayjs'


export function getImprestState(tp: any) {
  const stateObj: any = {
    pass: imprestStatePass,
    unpass: imprestStateUnpass,
    wait: imprestStateWait,
    reject: imprestStateReject,
    stfReject: staffReject,
    stfWaitUpd: staffWaitUpdata,
    zuofei: impZuofei,
    bohui: impBohui,
    delete: impDelete,
    secApply: secApply
  }
  return stateObj[tp]
}

const mapKey = {
  1: 'wait',
  2: 'pass',
  3: 'bohui',
  4: 'stfWaitUpd',
  5: 'delete',
  6: 'zuofei',
  7: 'secApply'
} as const
export function getImprestStateToTp(tp: keyof typeof mapKey) {
  const stateObj: any = {
    pass: imprestStatePass,
    unpass: imprestStateUnpass,
    wait: imprestStateWait,
    reject: imprestStateReject,
    stfReject: staffReject,
    stfWaitUpd: staffWaitUpdata,
    bohui: impBohui,
    zuofei: impZuofei,
    delete: impDelete,
    secApply: secApply
  }
  return stateObj[mapKey[tp]]
}

export function getImprestStateInfo(tp: keyof typeof mapKey): {
  color: string,
  name: string
} {
  const stateObj: any = {
    pass: {
      color: '#13BA7A',
      name: '审核通过'
    },
    unpass: {
      color: '#FF7171',
      name: '被驳回'
    },
    wait: {
      color: '#F58933',
      name: '待审核'
    },
    reject: {
      color: '#FF7171',
      name: '拒绝'
    },
    stfReject: {
      color: '#FF7171',
      name: '被驳回'
    },
    stfWaitUpd: {
      color: '#FF7171',
      name: '修改待审'
    },
    zuofei: {
      color: '#E5626A',
      name: '已作废'
    },
    bohui: {
      color: '#FF7171',
      name: '已拒绝'
    },
    delete: {
      color: '#FF7171',
      name: '删除'
    },
    secApply: {
      color: '#5D85DB',
      name: '申请作废'
    },
  }
  return stateObj[mapKey[tp]]
}

export const payStatus = (tp: number) => {
  const status = tp === ExpenseStatus.PENDING ?
    'wait' : tp === ExpenseStatus.APPROVED ?
      'pass' : tp === ExpenseStatus.EXPENDED ?
        'zuofei' : tp === ExpenseStatus.VOIDED ?
          'comeback' : 'unknow'
  const statusMap = {
    wait: {
      txt: '待审核',
      class: 'pay-status-wait-color',
      color: '#F7931E'
    },
    pass: {
      txt: '审核通过',
      class: 'pay-status-pass-color',
      color: '#12B577'
    },
    zuofei: {
      txt: '已拒绝',
      class: 'pay-status-pass-color',
      color: '#FF6D76'
    },
    comeback: {
      txt: '已取消申请',
      class: 'pay-status-zuofei-color',
      color: '#FF6D76'
    },
    unknow: {
      txt: 'unknow',
      class: 'pay-status-zuofei-color',
      color: '#FF6D76'
    }
  }
  return statusMap[status]
}

export const statusToNum: any = {
  1: {
    label: '待审核',
    color: '#FCB056'
  },
  2: {
    label: '审核通过',
    color: '#12B577'
  },
  3: {
    label: '驳回修改',
    color: '#FF6D76'
  },
  4: {
    label: '修改待审',
    color: '#6794F4'
  },
  5: {
    label: '已取消申请',
    color: '#FF6D76'
  },
  6: {
    label: '已作废',
    color: '#FF6D76'
  },
  7: {
    label: '申请作废',
    color: '#FF6D76'
  }
}

// 传入字符串或数字，强制保留2位小数，如：2，会在2后面补上00.即2.00
export function toDecimal(x: any) {
  var f = parseFloat(x);
  if (isNaN(f)) {
    return false;
  }
  var f = Math.round(x * 100) / 100;
  var s = f.toString();
  var rs = s.indexOf(".");
  if (rs < 0) {
    rs = s.length;
    s += ".";
  }
  while (s.length <= rs + 2) {
    s += "0";
  }
  return s;
}
//  金额处理（分隔）
export function FormatPrice(val: number) {
  // if (val) {
  //   let priceNum = toDecimal(val) + "";
  //   return "￥" + priceNum.replace(/(?!^)(?=(\d{3})+$)/g, ",");
  // } else {
  //   return 0;
  // }

  if (!val) return "￥ 0.00";
  const parts = toDecimal(val).toString().split(".");

  // 分割整数部分和小数部分
  const integerPart = parts[0];
  const decimalPart = parts[1] || ""; // 如果没有小数部分，则设为空字符串

  // 添加逗号分隔符到整数部分
  const formattedIntegerPart = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  const num = decimalPart
    ? `${formattedIntegerPart}.${decimalPart}`
    : formattedIntegerPart;
  // 返回格式化后的金额，保留小数部分
  return "￥" + num;
}

export function FormatPriceNum(val: number | string, isDecimal = false) {
  const cacheVal = val;
  if (!val) return "0.00";
  val = `${val}`.replace(/[^0-9.]/g, '');
  const parts = isDecimal ? toDecimal(val).toString().split(".") : val.toString().split(".");
  // 分割整数部分和小数部分
  const integerPart = parts[0];
  const decimalPart = parts[1] || ""; // 如果没有小数部分，则设为空字符串

  // 添加逗号分隔符到整数部分
  const formattedIntegerPart = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  const num = decimalPart
    ? `${formattedIntegerPart}.${decimalPart}`
    : formattedIntegerPart;
  if (Number(cacheVal) < 0) {
    return '-' + num;
  }
  // 返回格式化后的金额，保留小数部分
  return num;
}

export function FormatTime(timestamp: any) {

  // 计算小时数和分钟数
  const hours = Math.floor(timestamp / 3600);
  const minutes = Math.floor((timestamp % 3600) / 60);
  const txt = `${hours > 0 ? hours + '时' : ''}${minutes > 0 ? '  ' + minutes + '分' : ''}`
  return txt ? txt : '0分'
}

export const dealToServeTime = (time: string) => {
  const dealTimeStr = `${time.split(' ')[0]}T${time.split(' ')[1]}`
  return Math.floor((new Date(dealTimeStr).getTime()) / 1000)
}

export function getPreviousMonths(currentMonth: number, count: number, txt?: string) {
  // 确保当前月份在1到12之间
  currentMonth = (currentMonth % 12) - 1;
  const months = [];

  // 计算并填充月份数组
  for (let i = 0; i < count; i++) {
    // 当前月份减去i，如果小于1则加上12
    const monthIndex = (currentMonth - i + 12) % 12;
    months.push(monthIndex + 1 + (txt || '')); // 月份从1开始
  }

  return months.reverse();
}

export function getPreviousMonthsStamp(currentStamp: number, count: number, txt?: string) {
  const currentDate = new Date(currentStamp);
  const timestamps = [];

  for (let i = 0; i < count; i++) {
    const date = new Date(currentDate);
    date.setMonth(date.getMonth() - i);
    timestamps.push(date.getTime());
  }

  return timestamps.reverse();
}

export function getMonthDifference(timestamp1: number, timestamp2: number) {
  const date1 = new Date(timestamp1);
  const date2 = new Date(timestamp2);

  const year1 = date1.getFullYear();
  const month1 = date1.getMonth();
  const year2 = date2.getFullYear();
  const month2 = date2.getMonth();

  let months = (year2 - year1) * 12 + (month2 - month1);
  if (date2 < date1) months = -months; // 确保正确的方向

  return months;
}

export function getNextMonthsStamp(currentStamp: number, count: number, txt?: string) {
  const currentDate = new Date(currentStamp);
  const timestamps = [];

  for (let i = 0; i < count; i++) {
    const date = new Date(currentDate);
    date.setMonth(date.getMonth() + i);
    timestamps.push(date.getTime());
  }

  return timestamps;
}

export function getPreviousNumber(num: number, count: number, txt?: string) {
  const numbersArray = Array.from({ length: count + 1 }, (_, index) => num - index);
  return numbersArray.reverse().map(item => item.toString().slice(-2) + (txt || ''));
}

export function formatMoneyUtil(amount: any) {
  // 定义单位数组
  if (amount < 1000) {
    return amount
  }
  const units = ['', 'k', 'w', '亿'];
  let formattedAmount: any = parseFloat((amount / 1000).toFixed(2)) + 'k';

  // 确定使用哪个单位
  // for (let i = 0; i < units.length; i++) {
  //   if (amount >= 1000 && amount < 10000) {
  //     formattedAmount = parseFloat((amount / 1000).toFixed(2)) + 'k'; // 千
  //     break;
  //   } else if (amount >= 10000 && amount < 100000000) {
  //     formattedAmount = parseFloat((amount / 10000).toFixed(2)) + 'w'; // 万
  //     break;
  //   } else if (amount >= 100000000) {
  //     formattedAmount = parseFloat((amount / 100000000).toFixed(2)) + '亿'; // 亿
  //     break;
  //   }
  // }

  return formattedAmount;
}

export function formatString(str: string, num?: number) {
  if (!str) {
    return ''
  }
  if (str.length > (num || 10)) {
    return str.substring(0, 4) + '...' + str.substring(str.length - 4);
  } else {
    return str; // 如果字符串长度不超过num，直接返回原字符串
  }
}

export function stringSubstring(str: string = '', num?: number) {
  const currNum = num ? num * 2 : 10
  let length = 0
  let result = ''

  for (let i = 0; i < str.length; i++) {
    const char = str.charAt(i)

    // 中文字符算作两个长度
    if (/[\u4E00-\u9FA5]/.test(char))
      length += 2
    else
      length += 1

    if (length <= currNum - 2)
      result += char
    else
      break
  }

  return str !== result ? result + '...' : result
}

export function inputSubstring(str: string, num?: number) {
  const currNum = num ? num * 2 : 16
  let length = 0
  let result = ''

  for (let i = 0; i < str.length; i++) {
    const char = str.charAt(i)

    // 中文字符算作两个长度
    if (/[\u4E00-\u9FA5]/.test(char))
      length += 2
    else
      length += 1

    if (length <= currNum)
      result += char
    else
      break
  }

  return result
}

// 获取当前季度开始和结束时间
export const getQuarterDates = (date?: number) => {
  if (!date) date = dayjs().unix()
  const currentMonth = dayjs(date).month(); // 获取当前月份（0-11）
  const startMonth = Math.floor(currentMonth / 3) * 3; // 计算季度起始月份
  const endMonth = startMonth + 2; // 计算季度结束月份

  // 生成开始时间（季度首月第一天00:00:00）
  const start = dayjs().month(startMonth).startOf('month');
  // 生成结束时间（季度末月最后一天23:59:59）
  const end = dayjs().month(endMonth).endOf('month')
  return {
    start: start.unix() * 1000,
    end: end.unix() * 1000
  }
}

// 获取上个季度开始和结束时间
export const getLastQuarterDates = (date?: number) => {
  if (!date) date = dayjs().unix()

  const currentMonth = dayjs(date).month(); // 获取当前月份 (0-11)
  const currentQuarterStart = Math.floor(currentMonth / 3) * 3; // 当前季度的起始月份
  const lastQuarterStart = currentQuarterStart - 3; // 上季度的起始月份（可能为负数）
  const lastQuarterEnd = lastQuarterStart + 2; // 上季度的结束月份

  // 生成上季度的开始时间（首月第一天 00:00:00）
  const start = dayjs().month(lastQuarterStart).startOf('month');
  // 生成上季度的结束时间（末月最后一天 23:59:59）
  const end = dayjs().month(lastQuarterEnd).endOf('month');

  return { start: start.unix() * 1000, end: end.unix() * 1000 };
}

// 
//  获取相邻时间戳的工具函数
//  @param {number} timestamp - 基准时间戳（默认当前时间）
//  @returns {Object} 包含相邻时间戳的对象
//  
export function getAdjacentTimestamps(timestamp: any, key: string) {
  const date = dayjs(timestamp);
  const timeMap: any = {
    // 上一年（自动处理闰年）
    previousYear: date.subtract(1, 'year').startOf('year').valueOf(),

    // 下一年（自动处理闰年）
    nextYear: date.add(1, 'year').startOf('year').valueOf(),

    // 上个月（自动处理月末）
    previousMonth: date.subtract(1, 'month').startOf('month').valueOf(),

    // 下个月（自动处理月末）
    nextMonth: date.add(1, 'month').startOf('month').valueOf(),
  }
  return timeMap[key]
}

export function isPc() {
  const ua = navigator.userAgent;
  const agents = [
    "Android",
    "iPhone",
    "iPad",
    "iPod",
    "Windows Phone",
    "SymbianOS",
    "HarmonyOS",
    "OpenHarmony",
  ];
  return !agents.some((agent) => ua.includes(agent));
}

export function iosAdaScrollToTop(num: number = 0) {
  // 优先使用视觉视口，回退到传统方式
  const el: any = document.querySelector('.to-examine-content');
  el.classList.add('ios-fix');
  el.scrollTop = num;
}

export function getScrollToTop(cls: string) {
  // 优先使用视觉视口，回退到传统方式
  const el: any = document.querySelector('.' + cls);
  return el.scrollTop;
}