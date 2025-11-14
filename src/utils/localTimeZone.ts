import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone';

// 扩展dayjs的时区功能
dayjs.extend(utc);
dayjs.extend(timezone);

import TIMEZONE_LOCAL from '@/global/timeZoneLocal.json'

/**
 * 获取 UTC 偏移格式（如 UTC+8）
 * @returns {string} 格式化的时区字符串
 */
export function getUTCOffsetFormat(): string {
    const offsetMinutes = new Date().getTimezoneOffset();
    const offsetHours = Math.abs(offsetMinutes / 60);
    const sign = offsetMinutes <= 0 ? '+' : '-';
    return `UTC${sign}${offsetHours}`;
}

/**
 * 获取包含分钟的 UTC 偏移格式（如 UTC+3:30）
 * @returns {string} 格式化的时区字符串
 */
export function getUTCOffsetWithMinutes(): string {
    const offsetMinutes = new Date().getTimezoneOffset();
    const hours = Math.abs(Math.floor(offsetMinutes / 60));
    const minutes = Math.abs(offsetMinutes % 60);
    const sign = offsetMinutes <= 0 ? '+' : '-';

    const hoursStr = hours.toString().padStart(2, '0');
    const minutesStr = minutes > 0 ? `:${minutes.toString().padStart(2, '0')}` : '';

    return `UTC${sign}${hoursStr}${minutesStr}`;
}

/** 
 * 获取当前时区
 * @returns 当前时区字符串
*/
export function getCurrentTimezone(): string {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (error) {
        return "Asia/Tokyo";
    }
}

/** 
 * 获取当前时区的偏移量
 * @returns 当前时区偏移量
*/
export function getCurrentTimezoneOffset(tz: string = getCurrentTimezone()): number {
    return dayjs().tz(tz).utcOffset();
}

/**
 * 获取时区的偏移量
 * @param tz 时区字符串
 * @returns 时区偏移量 +8 / +5:30
 */
export function getTimezoneOffset(tz: string = getCurrentTimezone()): string {
    const offset = dayjs().tz(tz).utcOffset();
    const hours = Math.floor(offset / 60);
    const minutes = offset % 60;
    const sign = hours >= 0 ? '+' : '-';

    // 格式化UTC偏移字符串 (如 UTC+8)
    const offsetStr = `UTC${sign}${Math.abs(hours).toString()}${minutes ? `:${Math.abs(minutes).toString()}` : ''}`;
    return offsetStr;
}

/**
 * 时间时区转换
 * @param timestamp 时间戳 或者 时间字符串
 * @param timezone 目标时区
 * @returns 转换后的时间戳 单位秒
 */
export function timestampToTimezone(timestamp: number | string, timezone: string): number {
    // 获取转换后的时间戳
    return dayjs.tz(timestamp, timezone).unix();
}

/**
 * 获取时区时间的lastTime
 * @param timestamp 时间戳 或者 时间字符串
 * @param timezone 目标时区
 * @returns 转换后的时间戳 单位秒
 */
export function getTimezoneLastTime(timestamp: number | string, timezone: string): number {
    // 获取转换后的时间戳
    return dayjs.tz(timestamp, timezone).endOf('day').unix();
}

/**
 * 获取动态时区列表
 * @returns 格式化的时区选项数组
 */

export function getDynamicTimezoneList() {
    // 获取所有IANA时区
    // const timezones = moment.tz.names().filter(i => !i.includes('GMT'));

    // .filter(i => !i.includes('GMT'));


    // 转换为时区选项格式并按UTC偏移排序
    return TIMEZONE_LOCAL.map(item => {
        const { label, value } = item;
        let offset = 0;
        try {
            offset = dayjs().tz(value).utcOffset();
        } catch (error) {
            return {
                text: value,
                value,
                offset: 0,
                del: true
            }
        }

        // 格式化UTC偏移字符串 (如 UTC+8)
        const offsetStr = getTimezoneOffset(value);

        // 尝试从映射中获取中文名称，若没有则使用原提取方式
        const cityName = label || value.split('/').slice(1).join(' ').replace(/_/g, ' ') || value;

        return {
            text: `${offsetStr}（${cityName}）`,
            value: value,
            offset
        };
    }).filter(i => !i.del).sort((a, b) => {
        // 按UTC偏移值排序
        return a.offset - b.offset
    });
}