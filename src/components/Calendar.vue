<template>
  <div class="calendar-container">
    <!-- 日历组件 -->
    <vue-hash-calendar
      ref="calendarRef"
      :class="{
        'custom-month-calendar': !showWeekView,
        'custom-week-calendar': showWeekView && isFirstInit,
        'custom-calendar-animation-class': animationClassShow,
        'custom-calendar-noanimation-class': noAnimationClass,
      }"
      today-class-name="custom-calendar-today"
      :default-datetime="selectedDate"
      :show-action="false"
      :scroll-change-date="true"
      :show-week-view="showWeekView"
      :scrollDirection="'horizontal'"
      :showMonthTooltip="false"
      @change="handleDateChange"
      @calendarTypeChange="calendarTypeChange"
      :theme-color="themeColor"
      :mark-date="markDate"
    >
      <template #day="scope">
        <div
          :class="
            classMap[
              new Date(
                scope.date.year,
                scope.date.month,
                scope.date.day,
                0,
                0,
                0
              ).valueOf()
            ]
          "
          @click="handleDayClick(scope.date)"
        >
          {{ scope.date.day }}
        </div>
      </template>
    </vue-hash-calendar>
    <!-- 切换按钮 -->
    <slot
      name="switchBtn"
      :toggleMode="toggleMode"
      :showWeekView="showWeekView"
    >
      <button @click="toggleMode" class="mode-toggle-btn">
        {{ showWeekView ? "切换到周视图" : "切换到月视图" }}
      </button>
    </slot>
  </div>
</template>

<script setup lang="ts">
import dayjs from "dayjs";
import { ref, computed, onMounted } from "vue";
import VueHashCalendar from "vue3-hash-calendar";
import type { MarkDateType } from "vue3-hash-calendar/lib/types";
import "vue3-hash-calendar/es/index.css";

export type CalendarMarkDateType = Exclude<MarkDateType, string> & {
  class?: string;
};

const props = withDefaults(
  defineProps<{
    defaultWeek?: boolean;
    selectedDate?: Date;
    markDate?: CalendarMarkDateType[];
    /**
     * 是否自定义初始化，
     * 重要‼️‼️‼️
     * 在外部调用reset方法重置，必须为true，同理为true时，必须外部调用 rest 初始化值，否则不会抛出日期改变事件
     * 否则会导致初始化时日期变化事件触发两次 一次是初始值一次是外部重置的值
     */
    customInit?: boolean;
  }>(),
  {
    defaultWeek: false,
    // selectedDate: () => new Date("2025-06-26"),
    markDate: () => [],
    customInit: false,
  }
);
const calendarRef = ref<any>(null);
const isFirstInit = ref<boolean>(false);
const firstDateChange = ref<boolean>(false);
const cacheSelectedDate = ref<Date | undefined>();
/**
 * 是否可以触发日期变化事件
 */
const canEmit = ref<boolean>(false);

const emit = defineEmits(["modeChange", "timeChange"]);

const themeColor = ref({
  "main-color": "#FCB056",
  "bg-color": "#fff7ee",
  "main-font-color": "#0d0d0d",
  "vice-font-color": "green",
  "disabled-bg-color": "black",
  "disabled-font-color": "#D4D4D4",
});

const showWeekView = ref<boolean>(props.defaultWeek);
// 插件补丁 fix：修复周月视图切换时 动画偶然会失效问题
const animationClassShow = ref<boolean>(false);
const noAnimationClass = ref<boolean>(false);

const classMap = computed(() => {
  const map: Record<string, string> = {};
  for (let i = 0; i < props.markDate.length; i++) {
    const element = props.markDate[i];
    if (element.class) {
      element.date.forEach((item) => {
        const date = dayjs(item).valueOf();
        if (map[date]) {
          map[date] += ` ${element.class}`;
        } else {
          map[date] = element.class as string;
        }
      });
    }
  }
  return map;
});

// 切换月/周视图
const toggleMode = () => {
  showWeekView.value = !showWeekView.value;
  if (showWeekView.value) {
    setTimeout(() => {
      animationClassShow.value = false;
    }, 300);
  } else {
    animationClassShow.value = true;
  }
};

// 日期变化事件
const handleDateChange = (date: Date) => {
  // console.log("日期变化事件", date);
  if (props.customInit && !canEmit.value) {
    return;
  }
  if (!firstDateChange.value) {
    // 插件补丁 1 fix: 初始化加载时日期变化事件会触发两次
    firstDateChange.value = true;
    return;
  }
  // 插件补丁 2 修复：周视图切换跨月时会出现触发两次日期变化回调，周视图切换天数不可能大于7天，过滤掉切换大于7天的效果
  if (
    cacheSelectedDate.value &&
    showWeekView.value &&
    Math.abs(cacheSelectedDate.value.getTime() - date.getTime()) >
      1000 * 60 * 60 * 24 * 7
  ) {
    console.log("周视图切换跨月过滤");
    return;
  }
  cacheSelectedDate.value = date;
  emit("timeChange", date);
};

const handleDayClick = (date: any) => {
  if (
    showWeekView.value &&
    cacheSelectedDate.value?.getMonth() !== date.month
  ) {
    // 表示是切换月份暂时关闭动画
    noAnimationClass.value = true;
    setTimeout(() => {
      noAnimationClass.value = false;
    }, 300);
  }
};

// 模式切换事件
const calendarTypeChange = (mode: "month" | "week") => {
  if (mode === "week") {
    showWeekView.value = true;
    setTimeout(() => {
      animationClassShow.value = false;
    }, 300);
  } else {
    showWeekView.value = false;
    animationClassShow.value = true;
  }
  emit("modeChange", mode);
};

defineExpose({
  /**
   * 重置日期
   */
  reset(date: Date) {
    canEmit.value = true;
    calendarRef.value?.reset(date);
    // 插件补丁 2 fix: 外部调用 reset 方法重置时，需要重置缓存日期
    cacheSelectedDate.value = date;
  },
});

onMounted(() => {
  // noAnimationClass.value = true;
  setTimeout(() => {
    isFirstInit.value = true;
    // noAnimationClass.value = false;
  }, 300);
});
</script>

<style lang="scss">
.calendar-container {
  padding-top: 8px;
  .custom-week-calendar {
    .calendar_content {
      transition: height 0.3s;
    }
    .calendar_group {
      height: 36px !important;
    }
  }
  // .calendar_content {
  //   transition: 0.3s;
  // }
  .hash-calendar .calendar_group {
    top: 36px;
  }
  .custom-calendar-animation-class .calendar_group {
    > ul li {
      transition-duration: 0.3s !important;
    }
  }
  .custom-calendar-noanimation-class .calendar_group {
    > ul li {
      transition-duration: 0s !important;
    }
  }
  .hash-calendar .calendar_first_today {
    color: #0d0d0d;
  }
  .calendar_week .calendar_item .calendar_day {
    font-size: 12px;
    font-weight: normal;
  }
  .hash-calendar {
    .calendar_day {
      font-size: 12px;
      width: 30px;
      height: 30px;
      margin-bottom: 6px;
    }
    .calendar_day_checked {
      color: #fff;
      background-color: #fcb056;
    }
    .calendar_dot {
      bottom: 9px;
      width: 4px;
      height: 4px;
      left: 50%;
      transform: translateX(-50%);
    }
  }
  .calendar_group .calendar_day {
    font-weight: 500;
    // height: 32px;
  }
}
.hash-calendar .custom-calendar-today {
  color: #fcb056;
  border: 1px solid #fcb056;
  background-color: #fff7ee;
}
.mode-toggle-btn {
  margin-top: 16px;
  width: 100%;
  height: 44px;
  background: #165dff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
}
</style>
