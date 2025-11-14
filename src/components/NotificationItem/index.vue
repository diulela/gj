<script setup lang="ts" name="NotificationItem">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { Badge } from "vant";
import dayjs from "dayjs";
import { NotifyType, ExpenseStatus } from "@/enum/configEnum";
import { FormatPriceNum } from "@/utils/index";
import { stringSubstring, FormatTime } from "@/utils";
import { ScheduleLevelMap, ScheduleStatusMap } from "@/global/scheduleConfig";
import { useHkToast } from "@/hooks/useHkToast";

const emits = defineEmits(["onUpdataReadStatus"]);
const { hkMessage } = useHkToast();

interface NotificationData {
  applicationId: number | string; // ID for navigation
  typ: NotifyType;
  title: string; // Main title/action (e.g., "购物-食材")
  identifyName?: string; // Name of the person/entity involved (e.g., "傅运昊")
  homeName?: string; // Organization/group name (e.g., "厦门的家")
  notifyTime: number; // Unix timestamp
  amount?: number; // Numeric value (price, duration)
  currency?: string; // Currency code (e.g., "CNY")
  identifyAvatar?: string; // Icon filename
  active?: boolean; // Red dot indicator
  extraData?: any; // Any other data needed for specific types
  status: number;
  leaveTimeTyp: number;
  identify: string;
  identifyId: string;
  duties?: string;
  notifyId?: number;
  useCarTime?: number;
  isRead?: boolean;
  remark?: string;
  level?: number;
  endTime?: any;
  startTime?: any;
  homeId?: number;
  state?: number; // 0:正常 1: 已离职
}

const props = defineProps<{
  data: NotificationData;
}>();

const router = useRouter();

const formattedTimestamp = computed(() => {
  return dayjs.unix(props.data.notifyTime).format("YYYY-MM-DD HH:mm");
});

const isToday = computed(() => {
  const now = new Date();
  const date = new Date(props.data.endTime * 1000);
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // 获取当天的结束时间戳（23:59:59）
  const endOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  );
  return date >= startOfDay && date < endOfDay;
});

const isEndSchedule = computed(() => {
  const now = new Date().getTime();
  return now > props.data.endTime * 1000;
});

const tag = computed(() => {
  if (props.data.typ === NotifyType.SCHEDULE_FINISH) {
    const statusKey = 1;
    return ScheduleStatusMap[statusKey];
  }
  return (
    props.data.level
      ? (ScheduleLevelMap.find((item) => item.value === props.data.level) ?? {})
      : {}
  ) as any;
});

const formattedAmount = computed(() => {
  if (props.data.amount === undefined || props.data.amount === null) return "";
  // Adjust formatting based on type if needed (e.g., duration vs. price)
  if (isPriceType(props.data.typ)) {
    const prefix = props.data.status === ExpenseStatus.VOIDED ? "-" : ""; // Assuming negative means refund/deduction
    return prefix + FormatPriceNum(props.data.amount);
  } else if (isDurationType(props.data.typ)) {
    // Example: format duration (e.g., from hours to "X时")
    return FormatTime(props.data.useCarTime);
  }
  return props.data.amount.toString(); // Default formatting
});

const currencyText = computed(() => {
  return isPriceType(props.data.typ) ? props.data.currency || "CNY" : "";
});

const showName = computed(() => {
  return [
    NotifyType.BULLETIN,
    NotifyType.START_USE_CAR,
    // Add other types that display amount/duration
  ].includes(props.data.typ);
});

const showAmount = computed(() => {
  // Define which types should show an amount/duration
  return [
    NotifyType.NOTIFY_TYPE_PAY,
    NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION,
    NotifyType.NOTIFY_TYPE_AMOUNT_TRANSFER,
    NotifyType.NOTIFY_TYPE_AMOUNT_RECEIVE,
    NotifyType.NOTIFY_TYPE_AMOUNT_RECOVERY,
    NotifyType.NOTIFY_TYPE_AMOUNT_BE_RECOVERY,
    NotifyType.NOTIFY_TYPE_AMOUNT_GRANT,
    NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION_FAIL,
    // Add other types that display amount/duration
  ].includes(props.data.typ);
});

const showTime = computed(() => {
  // Define which types should show an amount/duration
  return [
    NotifyType.END_USE_CAR, // Duration
    // Add other types that display amount/duration
  ].includes(props.data.typ);
});

const isJoin = computed(() => {
  // Define which types should show an amount/duration
  return [
    NotifyType.NOTIFY_TYPE_JOIN_JOB,
    NotifyType.NOTIFY_TYPE_LEAVE_JOB,
    // Add other types that display amount/duration
  ].includes(props.data.typ);
});

const subtitle = computed(() => {
  let parts = [];

  if (showName.value) {
    parts.push(...[stringSubstring(props.data.identifyName, 10)]);
  }

  if (showAmount.value) {
    parts.push(...[stringSubstring(props.data.identifyName, 10)]);
  }
  if (showTime.value) {
    parts.push(...[stringSubstring(props.data.identifyName, 10)]);
  }
  if (isJoin.value) {
    parts.push(...[`${stringSubstring(props.data.duties, 10)}`]);
  }
  // parts.push(formattedTimestamp.value);
  parts.push(stringSubstring(props.data.homeName, 10));
  // if(isSchedule.value){
  //   parts.push(...[`备注: ${stringSubstring(props.data.remark, 10)}`])
  // }
  return parts; // Use spaces for separation
});
// 不可点击
const isClickable = computed(() => {
  // Based on comments in NotifyType enum
  return ![
    NotifyType.NOTIFY_TYPE_AMOUNT_WILL_EMPTY,
    // NotifyType.START_USE_CAR,
    // Add any other non-clickable types
  ].includes(props.data.typ);
});

// --- Helper functions for type checking ---

function isPriceType(type: NotifyType): boolean {
  return [
    NotifyType.NOTIFY_TYPE_PAY,
    NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION,
    NotifyType.NOTIFY_TYPE_AMOUNT_TRANSFER,
    NotifyType.NOTIFY_TYPE_AMOUNT_RECEIVE,
    NotifyType.NOTIFY_TYPE_AMOUNT_RECOVERY,
    NotifyType.NOTIFY_TYPE_AMOUNT_BE_RECOVERY,
    NotifyType.NOTIFY_TYPE_AMOUNT_GRANT,
    NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION_FAIL,
    // Add others if applicable
  ].includes(type);
}

function isDurationType(type: NotifyType): boolean {
  return [
    NotifyType.END_USE_CAR,
    // Add others if applicable
  ].includes(type);
}

function exitStatusTxt(type: NotifyType): boolean {
  return [
    NotifyType.NOTIFY_TYPE_PAY,
    NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION,
    // Add others if applicable
  ].includes(type);
}

const isSchedule = computed(() => {
  return [
    NotifyType.NEW_SCHEDULE,
    NotifyType.SCHEDULE_NOTIFY,
    NotifyType.SCHEDULE_CHANGE,
    NotifyType.SCGEDULE_CANCEL,
    NotifyType.SCHEDULE_FINISH,
    NotifyType.SCHEDULE_FINISH_BACK,
  ].includes(props.data.typ);
});

// --- Navigation Logic ---

const handleClick = () => {
  emits("onUpdataReadStatus", props.data);
  if (!isClickable.value) return;

  let id: any = "";
  let routeName = "";
  let query: Record<string, any> = { id };

  switch (props.data.typ) {
    // 开始打卡
    case NotifyType.START_USE_CAR:
      props.data.isRead = true
      break;
    // --- Expense/Payment ---
    case NotifyType.NOTIFY_TYPE_PAY:
      // Assuming a route like 'ExpenseDetail' exists
      routeName = "StfRecordDetails"; // 支出详情
      query.id = props.data.applicationId;
      break;
    case NotifyType.END_USE_CAR:
      routeName = "HandleCarDetails"; // 打卡详情
      query.id = props.data.applicationId;
      break;
    // --- Imprest/Funds ---
    case NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION:
    case NotifyType.NOTIFY_TYPE_AMOUNT_TRANSFER:
    case NotifyType.NOTIFY_TYPE_AMOUNT_RECEIVE:
    case NotifyType.NOTIFY_TYPE_AMOUNT_RECOVERY:
    case NotifyType.NOTIFY_TYPE_AMOUNT_BE_RECOVERY:
    case NotifyType.NOTIFY_TYPE_AMOUNT_GRANT:
    case NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION_FAIL:
      // Assuming a route like 'ImprestDetail' exists
      routeName = "StaffImpDetails"; // 备用金详情
      query.id = props.data.applicationId;
      query.applyTp = props.data.typ;
      break;

    case NotifyType.NEW_SCHEDULE:
    case NotifyType.SCHEDULE_NOTIFY:
    case NotifyType.SCHEDULE_CHANGE:
    case NotifyType.SCGEDULE_CANCEL:
    case NotifyType.SCHEDULE_FINISH:
    case NotifyType.SCHEDULE_FINISH_BACK:
      routeName = "ScheduleDetail"; // 日程详情
      query.id = props.data.identifyId;
      if (
        props.data.startTime &&
        [
          NotifyType.SCHEDULE_FINISH_BACK,
          NotifyType.SCHEDULE_FINISH,
          NotifyType.SCHEDULE_NOTIFY,
        ].includes(props.data.typ)
      ) {
        query.date = props.data.startTime;
      }
      break;

    case NotifyType.NOTIFY_TYPE_JOIN_JOB:
    case NotifyType.NOTIFY_TYPE_LEAVE_JOB:
      // if (props.data.state === 1) {
      //   hkMessage("成员已离职");
      //   return;
      // }
      routeName = "StaffDetails"; // 员工详情
      query.id = props.data.identifyId;
      query.homeId = props.data.homeId;
      query.newsStatus = props.data.typ;
      break;

    case NotifyType.NOTIFY_TYPE_CAR_EXPIRED:
    case NotifyType.NOTIFY_TYPE_CAR_LAST:
      routeName = "CarDetails"; // 车辆详情
      query.id = props.data.identifyId;
      break;
    case NotifyType.BULLETIN:
      routeName = "Notice"; // 公告详情
      break;
    default:
      routeName = "NewsDetails"; // 消息详情
      query.id = props.data.notifyId;
      query.tp = props.data.typ;
      break; // Don't navigate if no route is defined
  }
  if (routeName) {
    router.push({ name: routeName, query });
  }
};

const defaultIconTp = computed(() => {
  if (
    [
      NotifyType.NOTIFY_TYPE_LEAVE_JOB,
      NotifyType.NOTIFY_TYPE_JOIN_JOB,
    ].includes(props.data.typ)
  ) {
    return "user";
  } else if (
    [
      NotifyType.NOTIFY_TYPE_CAR_EXPIRED,
      NotifyType.NOTIFY_TYPE_CAR_LAST,
    ].includes(props.data.typ)
  ) {
    return "car";
  } else if (
    [
      NotifyType.NEW_SCHEDULE,
      NotifyType.SCHEDULE_NOTIFY,
      NotifyType.SCHEDULE_CHANGE,
      NotifyType.SCGEDULE_CANCEL,
      NotifyType.SCHEDULE_FINISH,
      NotifyType.SCHEDULE_FINISH_BACK,
      NotifyType.START_USE_CAR,
    ].includes(props.data.typ)
  ) {
    return "time";
  } else if ([NotifyType.BULLETIN].includes(props.data.typ)) {
    return "bulletin";
  } else {
    return undefined;
  }
});
</script>

<template>
  <div class="notification-item hk-active" @click="handleClick">
    <div class="icon-area">
      <Badge
        dot
        :offset="['-3px', '4px']"
        :color="data.isRead ? 'transparent' : '#FF4938'"
      >
        <Picture
          class="icon"
          :defaultImg="defaultIconTp"
          :baseUrl="
            data.identifyAvatar
              ? data.identifyAvatar.includes('?')
                ? data.identifyAvatar + '&spec=small&org=avatar'
                : data.identifyAvatar + '?spec=small&org=avatar'
              : ''
          "
        />
      </Badge>
    </div>

    <div class="content-area">
      <div class="title-line">
        <span class="title">{{ data.title }}</span>
        <span
          class="title-label"
          v-if="isSchedule"
          :style="{ '--tag-color': tag.color }"
        >
          {{ tag.text }}
        </span>
      </div>
      <div class="subtitle-line">
        <div class="subtitle-line-t">
          <span v-for="(item, index) in subtitle" :key="index">{{ item }}</span>
        </div>
        <div class="subtitle-line-m" v-if="isSchedule">
          备注：{{ data.remark }}
        </div>
        <div>{{ formattedTimestamp }}</div>
      </div>
    </div>

    <div
      class="value-area"
      :class="{ 'schedule-date-active': !isEndSchedule }"
      v-if="isSchedule"
    >
      <div class="schedule-date hk-fw-500" v-if="!isToday">
        {{ dayjs.unix(props.data.startTime).format("YYYY-MM-DD") }}
      </div>
      <div class="schedule-time-range hk-fw-500">
        {{ dayjs.unix(props.data.startTime).format("HH:mm") }} ~
        {{ dayjs.unix(props.data.endTime).format("HH:mm") }}
      </div>
    </div>
    <!-- 支出/备用金显示金额 -->
    <div class="value-area" v-if="showAmount">
      <div class="hk-flex hk-items-center">
        <div
          class="amount hk-fw-500"
          :class="{
            negative: data.amount && data.status === ExpenseStatus.VOIDED,
          }"
        >
          <s v-if="data.status === ExpenseStatus.CANCEL">{{
            formattedAmount
          }}</s>
          <span v-else>{{ formattedAmount }}</span>
        </div>
        <div class="currency" v-if="currencyText">
          {{ currencyText }}
        </div>
      </div>
    </div>
    <!-- 显示打卡时间 -->
    <div class="value-area" v-if="showTime">
      <div class="amount amount-time hk-fw-500">
        <s v-if="data.status === ExpenseStatus.CANCEL">{{ formattedAmount }}</s>
        <span v-else>{{ formattedAmount }}</span>
      </div>
    </div>
    <div class="value-area" v-else-if="isDurationType(data.typ) && data.amount">
      <!-- Display duration differently if needed, maybe already handled by formattedAmount -->
      <div class="amount">
        <s v-if="data.status === ExpenseStatus.CANCEL">{{ formattedAmount }}</s>
        <span v-else>{{ formattedAmount }}</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.notification-item {
  display: flex;
  background-color: #fff;
  padding: 20px 17px; // Add padding
  padding-top: 19px;
  position: relative;
  &::after {
    content: "";
    display: block;
    position: absolute;
    left: 46px;
    right: 0;
    bottom: 0;
    height: 1px; /* 逻辑1px */
    background-color: #f0f0f0;
    z-index: 9;
    transform: scaleY(0.75); /* 缩放到0.75物理高度 */
    transform-origin: 0 bottom;
  }

  &.clickable {
    cursor: pointer;
    &:hover {
      background-color: #f9f9f9;
    }
  }

  .icon-area {
    margin-right: 10px;
    flex-shrink: 0;

    .icon {
      width: 24px; // Slightly larger icon? Adjust as needed
      height: 24px;
      border-radius: 50%;
    }
  }

  .content-area {
    flex-grow: 1;
    overflow: hidden; // Prevent long text overflowing
    margin-right: 10px; // Space before value area

    .title-line {
      display: flex;
      align-items: baseline; // Align title and status nicely
      line-height: 1;

      .title {
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        line-clamp: 2;
        -webkit-line-clamp: 2;
        font-size: 14px;
        color: #0d0d0d;
        line-height: 16px;
      }

      .status {
        font-size: 11px;
        margin-left: 8px;
        white-space: nowrap; // Prevent status wrap
      }

      .title-label {
        font-size: 10px;
        line-height: 1;
        margin-left: 8px;
        white-space: nowrap; // Prevent status wrap
        display: inline-block;
        padding: 3px 6px;
        border-radius: 10px;
        color: var(--tag-color);
        background-color: color-mix(in srgb, var(--tag-color) 10%, transparent);
      }
    }

    .subtitle-line {
      font-size: 11px;
      color: #999;
      line-height: 1.1;
      margin-top: 7px;
      .subtitle-line-t {
        margin-bottom: 6px;
      }
      .subtitle-line-m {
        display: -webkit-box;
        overflow: hidden;
        -webkit-box-orient: vertical;
        line-clamp: 1;
        -webkit-line-clamp: 1;
        margin-bottom: 6px;
      }
      span {
        margin-right: 6px;
      }
    }
  }

  .value-area {
    flex-shrink: 0;
    text-align: right;
    line-height: 1.2;
    &.schedule-date-active {
      .schedule-time-range,
      .schedule-date {
        color: #4b6cb2;
      }
    }
    .amount {
      font-size: 15px;
      color: #2e869a;
      &.negative {
        color: #ff6d76;
      }
      &.amount-time {
        color: #4b6cb2;
      }
    }

    .currency {
      font-size: 11px;
      color: #999;
      margin-left: 4px; // Space between amount and currency
    }

    .schedule-time-range,
    .schedule-date {
      font-size: 15px;
      line-height: 15px;
      text-align: right;
      letter-spacing: normal;
      color: #969696;
    }
    .schedule-time-range {
      margin-top: 4px;
    }
  }
}
</style>
