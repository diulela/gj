<script setup lang="ts" name="ScheduleItem">
import { computed } from "vue";
import { Badge } from "vant";
import {
  ScheduleLevelMap,
  ScheduleStatusMap,
  ScheduleStatusEnum,
  ScheduleRepeatTimeEnum,
  WEEK_LIST,
} from "@/global/scheduleConfig";
import dayjs from "dayjs";
type ScheduleItemProps = {
  title: string;
  startTime: number;
  endTime: number;
  remark: string;
  level?: number;
  label?: string;
  /** 是否过期 */
  expired?: boolean;
  /** 是否已读 */
  isRead?: boolean;
  status?: ScheduleStatusEnum;
  repeatTyp?: ScheduleRepeatTimeEnum;
  /** 金额 */
  amount?: number;
  /** 金额单位 */
  currency?: string;
};
const props = withDefaults(
  defineProps<{
    data: ScheduleItemProps;
    showBadge?: boolean;
    showDay?: boolean;
    /** 是否显示重复时间 */
    showRepeat?: boolean;
    /** 是否显示金额 */
    showAmount?: boolean;
  }>(),
  {
    showBadge: true,
    showDay: false,
    showRepeat: false,
    showAmount: false,
    data: () => ({
      title: "",
      startTime: 0,
      endTime: 0,
      remark: "",
      level: 0,
      label: "",
      expired: false,
      isRead: false,
      status: 0,
      repeatTyp: 0,
    }),
  }
);

const renderTime = (time: number, repeatType: ScheduleRepeatTimeEnum = 0) => {
  switch (repeatType) {
    case ScheduleRepeatTimeEnum.DAY:
      return "每日";
    case ScheduleRepeatTimeEnum.WEEK:
      return `每周${WEEK_LIST[dayjs(time).day()]}`;
    case ScheduleRepeatTimeEnum.MONTH:
      return `每月${dayjs(time).format("DD日")}`;
    case ScheduleRepeatTimeEnum.YEAR:
      return `每年${dayjs(time).format("MM月DD日")}`;
    default:
      return "";
  }
};

const tag = computed(() => {
  if (props.data.status) {
    return ScheduleStatusMap[props.data.status];
  }
  return (
    props.data.level
      ? (ScheduleLevelMap.find((item) => item.value === props.data.level) ?? {})
      : {}
  ) as any;
});
</script>

<template>
  <div :class="$style.scheduleItem" class="hk-active">
    <div :class="$style.iconWrap">
      <Badge
        v-if="
          showBadge &&
          !data.isRead &&
          data.status !== ScheduleStatusEnum.FINISHED
        "
        :class="$style.scheduleItemBadge"
        :show-zero="false"
        dot
      />
      <img
        :class="$style.icon"
        src="@/assets/images/ask-for-leave.png"
        alt="icon"
      />
    </div>
    <div :class="$style.content" class="schedule-item-content">
      <div :class="$style.contentLeft">
        <div class="hk-one-line" :class="$style.title">
          <p class="hk-one-line">
            {{ data.title }}
          </p>
          <span
            :style="{
              '--tag-color': tag.color,
            }"
          >
            {{ tag.text }}
          </span>
          <span
            v-if="data.label"
            :style="{
              '--tag-color': '#f58933',
            }"
            class="hk-one-line"
          >
            {{ data.label }}
          </span>
        </div>
        <div class="hk-one-line" :class="$style.remark">
          备注:{{ data.remark || "无" }}
        </div>
      </div>
      <div
        class="hk-fw-500"
        :class="[$style.contentRight, data.expired ? $style.expired : '']"
      >
        <span v-if="showDay || showRepeat" class="hk-one-line">
          <slot
            name="dayTime"
            :time="data.startTime"
            :repeatTyp="data.repeatTyp"
          >
            <template v-if="showRepeat">
              {{ renderTime(data.startTime, data.repeatTyp) }}
            </template>
            <template v-else>
              {{ dayjs(data.startTime).format("YYYY-MM-DD") }}
            </template>
          </slot>
        </span>
        <span>
          {{ dayjs(data.startTime).format("HH:mm") }} ~
          {{ dayjs(data.endTime).format("HH:mm") }}
        </span>
        <span v-if="showAmount">
          {{ data.amount }}
          {{ data.currency }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss" module>
.scheduleItem {
  display: flex;
  align-items: center;
  padding-left: 14px;
  line-height: 1;
}
.iconWrap {
  position: relative;
  margin-right: 8px;
}
.scheduleItemBadge {
  position: absolute;
  right: 2px;
  top: 4px;
}
.icon {
  width: 24px;
  height: 24px;
  border-radius: 4px;
}
.content {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 71px;
  padding-right: 14px;
  border-bottom: $mian-style-border;
  .title {
    font-size: 14px;
    line-height: 1.2;
    display: flex;
    align-items: center;
    max-width: 200px;
    > span {
      display: inline-block;
      border-radius: 99px;
      padding: 3px 6px;
      margin-left: 4px;
      font-size: 10px;
      color: var(--tag-color);
      background-color: color-mix(in srgb, var(--tag-color) 10%, transparent);
    }
  }
  .remark {
    margin-top: 4px;
    font-size: 11px;
    line-height: 15px;
    color: #969696;
    max-width: 220px;
    min-height: 15px;
  }

  .contentRight {
    display: flex;
    align-items: end;
    justify-content: center;
    flex-direction: column;
    font-size: 15px;
    color: #4b6cb2;
    font-weight: normal;
    &.expired {
      color: #969696;
    }
  }
}
</style>
