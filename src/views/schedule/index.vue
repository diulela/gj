<script lang="ts" setup>
import dayjs from "dayjs";
import { ref, reactive, onMounted, nextTick, computed } from "vue";
import { SwipeCell, Button } from "vant";
import HeaderTit from "@/layout/HeaderTit.vue";
import {
  getScheduleByMonthApi,
  getScheduleByDayApi,
  setScheduleReadByTimeApi,
  doScheduleStatusApi,
} from "@/api/schedule";
import type { scheduleByMonthItem, listItem } from "@/api/schedule/model";
import {
  ScheduleRepeatTimeEnum,
  ScheduleStatusEnum,
  ScheduleStatusMap,
} from "@/global/scheduleConfig";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import SchedulerOpenIcon from "@/assets/images/schedule-open.png";
import SchedulerCloseIcon from "@/assets/images/schedule-closed.png";
import { usePromise } from "@/hooks/usePromise";
import { getUTCOffsetFormat, getCurrentTimezone } from "@/utils/localTimeZone";
import Calendar, { type CalendarMarkDateType } from "@/components/Calendar.vue";

import ScheduleItem from "./scheduleItem.vue";

const utcOffset = getUTCOffsetFormat();
const { hkMessage } = useHkToast();
const { userStore } = usePromise();
const { pushName, route } = usePageRoute();
const currDate = new Date();
const minLimt = ref<number>(0);
const activeDay = ref<Date>(new Date());
// 当月有日程的日期
const monthHasSchedule = ref<CalendarMarkDateType[]>([
  {
    color: "transparent",
    date: [],
    type: "circle",
    class: "schedule-custom-style has-schedule-hour-s", // 小时数小于2
  },
  {
    color: "transparent",
    date: [],
    type: "circle",
    class: "schedule-custom-style has-schedule-hour-m", // 小时数大于等于2小于4
  },
  {
    color: "transparent",
    date: [],
    type: "circle",
    class: "schedule-custom-style has-schedule-hour-l", // 小时数大于等于4小于6
  },
  {
    color: "transparent",
    date: [],
    type: "circle",
    class: "schedule-custom-style has-schedule-hour-xl", // 小时数大于等于6小于8
  },
  {
    color: "transparent",
    date: [],
    type: "circle",
    class: "schedule-custom-style has-schedule-hour-xxl", // 小时数大于等于8
  },
  {
    type: "dot", // 是否有未读日程
    color: "transparent",
    date: [],
    class: "has-schedule-no-read",
  },
  {
    color: "#F0F0F0",
    date: [],
    type: "circle",
    class: "schedule-custom-style schedule-all-finish", // 是否所有日程已完成
  },
  {
    color: "transparent",
    date: [],
    type: "circle",
    class: "schedule-custom-style has-schedule-hour-xxxl", // 小时数大于等于10
  },
]);

let timeLocation = getCurrentTimezone();
const dataList = ref<listItem[]|any>(null);
const monthDateList = ref<scheduleByMonthItem[]>([]);
const downRefreshRef = ref<any>(null);
const dateSelectRef = ref<any>(null);
const calendarRef = ref<InstanceType<typeof Calendar>>();

// 日程标记完成相关
const confirmFinishPopRef = ref<any>(null);
const finishItem = ref<any>(null);
const finishConfirmTips = ref("");
const confirmFinishLoading = ref<boolean>(false);

const listLoading = ref(false);
const finishNum = ref(0);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});
const paramsData = reactive({
  selectTime: Date.now(),
  preDays: [] as any[],
  nextDays: [] as any[],
});
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: initPgae,
});
const toChangeActiveDay = (date: Date) => {
  activeDay.value = date;
  let dateStr = dayjs(date).format("YYYY-MM");
  if (dateStr !== dayjs(paramsData.selectTime).format("YYYY-MM")) {
    timeChange(dateStr);
  }
  // 响应时间超过100ms显示loading，
  // 否则不显示loading
  let timer = setTimeout(() => {
    listLoading.value = true;
    dataList.value = null
    clearTimeout(timer);
  }, 200);
  refreshList(() => {
    listLoading.value = false;
    clearTimeout(timer);
  });
};
const isCrrentDay = computed(() => {
  if (!activeDay.value) return false;
  return (
    dayjs(activeDay.value).format("YYYY-MM-DD") === dayjs().format("YYYY-MM-DD")
  );
});
function initPgae() {
  const {
    query: { time },
  } = route;
  paramsData.selectTime = time ? +(time as any) : new Date().getTime();
  const cacheData = sessionStorage.getItem("scheduleCacheData");
  if (cacheData) {
    const { paramsData: cacheParamsData, activeDay: cacheActiveDay } =
      JSON.parse(cacheData);
    paramsData.selectTime = cacheParamsData.selectTime;
    activeDay.value = new Date(cacheActiveDay);
    sessionStorage.removeItem("scheduleCacheData");
  }
  calendarRef.value?.reset(activeDay.value);
  getWorkOvertime();
}
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = (cb?: () => void) => {
  pagination.page = 1;
  getList(cb);
};
const getList = (cb?: () => void) => {
  const startTime = dayjs(activeDay.value).startOf("day").unix();
  const endTime = dayjs(activeDay.value).endOf("day").unix();
  const params = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    // selectTime: dayjs(activeDay.value).unix(),
    startTime: startTime,
    endTime: endTime,
    loc: timeLocation,
  };
  // console.log("==========", dayjs(activeDay.value).format("YYYY-MM-DD"));
  getScheduleByDayApi(params)
    .then((res) => {
      if (res.code === 0) {
        const arr =
          res.data.list.map((item) => ({
            ...item,
            startTime: item.startTime * 1000,
            endTime: item.endTime * 1000,
            expired: dayjs(item.endTime * 1000).isBefore(dayjs()),
          })) || [];
        if (params.page === 1) {
          dataList.value = arr;
        } else {
          dataList.value.push(...arr);
        }
        pagination.total = res.data.total;
        finishNum.value = res.data.finishNum;
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
      cb && cb();

      setScheduleReadByTimeApi({
        startTime: startTime,
        endTime: endTime,
      }).then(() => {
        const fomartDate = dayjs(activeDay.value).format("YYYY/MM/DD");
        const unReadList = monthHasSchedule.value[5].date.filter(
          (item) => item.indexOf(fomartDate) !== -1
        );
        if (unReadList.length && unReadList.includes(fomartDate)) {
          console.log("刷新日历");
          getWorkOvertime();
        }
        // console.log("设置已读成功", monthHasSchedule.value[5]);
      });
    });
};

const cachePageInfo = () => {
  const cacheData = {
    paramsData: paramsData,
    activeDay: activeDay.value?.getTime(),
  };
  sessionStorage.setItem("scheduleCacheData", JSON.stringify(cacheData));
};

const gotoPage = (data: any) => {
  cachePageInfo();
  const qureyData: any = {
    id: data.id,
  };

  // 重复事件，需要添加时间参数
  if (data.repeatTyp !== ScheduleRepeatTimeEnum.ONCE) {
    qureyData.date = data.startTime / 1000;
  }
  pushName("ScheduleDetail", qureyData);
};

const initScheduleMarkData = (list: scheduleByMonthItem[]) => {
  monthHasSchedule.value = monthHasSchedule.value.map((item) => ({
    ...item,
    date: [],
  }));

  list.forEach((item) => {
    if (item.typ && item.date) {
      // fix: 这里的 formatDate 时分秒必须是 00:00:00 格式，否则会导致在utc时区为负数情况下日程组件显示错误
      const formatRule = "YYYY-MM-DD 00:00:00";
      const formatDate = dayjs(item.date * 1000).format(formatRule);
      if (item.isHaveNoRead) {
        monthHasSchedule.value[5].date.push(formatDate);
      }
      const todayStr = dayjs().format(formatRule);
      if (formatDate === todayStr) {
        // 当天日程，不走下面逻辑
        return;
      }
      if (item.isAllFinish) {
        monthHasSchedule.value[6].date.push(formatDate);
        // 日程为全部标记完成，不走下面逻辑
        return;
      }
      if (item.hour < 2) {
        monthHasSchedule.value[0].date.push(formatDate);
      } else if (item.hour >= 2 && item.hour < 4) {
        monthHasSchedule.value[1].date.push(formatDate);
      } else if (item.hour >= 4 && item.hour < 6) {
        monthHasSchedule.value[2].date.push(formatDate);
      } else if (item.hour >= 6 && item.hour < 8) {
        monthHasSchedule.value[3].date.push(formatDate);
      } else if (item.hour >= 8 && item.hour < 10) {
        monthHasSchedule.value[4].date.push(formatDate);
      } else if (item.hour >= 10) {
        monthHasSchedule.value[7].date.push(formatDate);
      }
    }
  });
};

const getWorkOvertime = () => {
  // 获取当月第一天的周的周一
  const startTime = dayjs(paramsData.selectTime)
    .startOf("month")
    .day(0)
    .startOf("day")
    .unix();
  // 获取当月最后一天的周六，并且加一周
  const endTime = dayjs(paramsData.selectTime)
    .endOf("month")
    .day(6)
    .add(1, "week")
    .endOf("day")
    .unix();

  getScheduleByMonthApi({
    startTime,
    endTime,
    loc: timeLocation,
  })
    .then((res) => {
      if (res.code === 0) {
        if (res.data.list.length) {
          monthDateList.value = res.data.list;
          initScheduleMarkData(res.data.list);
        } else {
          monthDateList.value = [];
        }
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      endPageLoading();
    });
};

const handleTimeSelect = () => {
  dateSelectRef.value?.taggleVisible();
};

const timeChange = async (data: string) => {
  paramsData.selectTime = dayjs(data).valueOf();
  const activeDayStr = dayjs(activeDay.value).format("YYYY-MM");
  if (data !== activeDayStr) {
    calendarRef.value?.reset(
      new Date(data + dayjs(activeDay.value).format("-DD"))
    );
  }
  getWorkOvertime();
};

const handleFilter = () => {
  cachePageInfo();
  pushName("ScheduleFilter");
};

const handleManage = () => {
  cachePageInfo();
  pushName("RepeatSchedule");
};

const handleTag = () => {
  cachePageInfo();
  pushName("ScheduleTag");
};

const handleAdd = () => {
  cachePageInfo();
  pushName("ScheduleAdd", {
    defaultTime: dayjs(activeDay.value).format("YYYY-MM-DD"),
  });
};

// 完成/回退日程
const finishSchedule = (data: any) => {
  finishItem.value = data;
  confirmFinishPopRef.value.taggleDialog(true);
  finishConfirmTips.value =
    data.status === ScheduleStatusEnum.FINISHED
      ? "确定回退成未完成？"
      : "确定该日程已完成？";
};

// 确认完成/回退日程
const confirmFinish = () => {
  confirmFinishLoading.value = true;
  doScheduleStatusApi({
    id: finishItem.value.id,
    date: dayjs(finishItem.value.startTime).unix(),
    loc: timeLocation,
    status:
      finishItem.value.status === ScheduleStatusEnum.FINISHED
        ? ScheduleStatusEnum.UNFINISHED
        : ScheduleStatusEnum.FINISHED,
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage(
          finishItem.value.status === ScheduleStatusEnum.FINISHED
            ? "回退成功"
            : "标记完成成功"
        );
        confirmFinishLoading.value = false;
        refreshList();
        getWorkOvertime();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      confirmFinishLoading.value = false;
      confirmFinishPopRef.value.taggleDialog(false);
    });
};

onMounted(async () => {
  initPgae();
  minLimt.value = await userStore.getGreateFirHomeTime;
});
</script>
<template>
  <MainContainer :exitLoading="false" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit title="日程" customBack @onComeBack="pushName('Home')" />
    </template>
    <template #headerScreen>
      <div class="schedule-header-px12">
        <div class="schedule-time-label">
          <MonthSelect
            :value="paramsData.selectTime"
            :isSlice="true"
            :maxLimit="new Date(currDate.getFullYear() + 10, 11, 31)"
            @onTimeChange="timeChange"
          >
            <template #time>
              <span class="schedule-time" @click="handleTimeSelect">
                {{ dayjs(paramsData.selectTime).format("YYYY年MM月") }}
                ({{ utcOffset }})
              </span>
            </template>
          </MonthSelect>

          <!-- <div class="schedule-time-box">
            <span class="schedule-time" @click="handleTimeSelect">
              {{ useDateFormat(paramsData.selectTime, "YYYY年MM月") }}
            </span>
            <SvgIcon iconClass="down-select-svg" size="9" />
          </div> -->

          <span class="manage-schedule-btn" @click="handleFilter">
            导出标签报表
          </span>
        </div>
      </div>
    </template>
    <div class="schedule-box hk-pt-52">
      <div class="schedule-header">
        <Calendar
          ref="calendarRef"
          @timeChange="toChangeActiveDay"
          :mark-date="monthHasSchedule"
          customInit
        >
          <template #switchBtn="{ toggleMode, showWeekView }">
            <div class="schedule-btn">
              <img
                :src="!showWeekView ? SchedulerCloseIcon : SchedulerOpenIcon"
                alt=""
                @click="toggleMode"
              />
            </div>
          </template>
        </Calendar>
      </div>
      <div class="schedule-list-header hk-flex hk-items-center">
        <div>
          {{ isCrrentDay ? "本日行程" : "日程列表"
          }}<template v-if="pagination.total">
            ({{ finishNum }}/{{ pagination.total }})
          </template>
        </div>
      </div>
      <div
        class="schedule-list"
        :class="{ 'schedule-list-empty': dataList?.values?.length === 0 }"
      >
        <DownRefresh
          ref="downRefreshRef"
          :dataList="dataList"
          :pagination="pagination"
          @onRefresh="refreshList"
          @onLoad="loadMoreData"
          :loading="listLoading"
          min-height="245px"
        >
          <template #default="{ data }">
            <SwipeCell>
              <ScheduleItem show-badge :data="data" @click="gotoPage(data)" />
              <template #right>
                <Button
                  square
                  :text="
                    data.status === ScheduleStatusEnum.FINISHED
                      ? '回退'
                      : '标记完成'
                  "
                  type="primary"
                  class="schedule-finish-button"
                  @click="finishSchedule(data)"
                />
              </template>
            </SwipeCell>
          </template>
          <template #empty>
            <div class="schedule-empty-box">
              <img src="@/assets/images/schedule-empty.png" alt="" />
              <div class="schedule-empty-txt">暂无日程</div>
            </div>
          </template>
        </DownRefresh>
      </div>
      <!-- <HandleBtmBtn title="添加日程" @onHandle="handleAdd" borderTop /> -->
      <div class="schedule-footer-aux" />
      <div class="schedule-footer-btn-box">
        <div class="schedule-add-handle-box" @click="handleAdd">
          <img
            src="@/assets/images/add-handle-b.png"
            class="schedule-add-handle-icon"
          />
          添加日程
        </div>
        <div class="schedule-footer-btn-group">
          <div class="schedule-footer-btn-group-item" @click="handleManage">
            管理重复日程
          </div>
          <div class="schedule-footer-btn-group-divider" />
          <div class="schedule-footer-btn-group-item" @click="handleTag">
            管理日程标签
          </div>
        </div>
      </div>
    </div>

    <!-- <DateSelect
      ref="dateSelectRef"
      :maxLimit="new Date(currDate.getFullYear() + 10, 11, 31)"
      :minLimit="new Date(minLimt * 1000)"
      :columnsType="['year', 'month']"
      @onChangeVal="timeChange"
    /> -->
    <ConfrimPopAgain
      ref="confirmFinishPopRef"
      popClass="tips-dialog-box"
      :customFooter="true"
      :loading="confirmFinishLoading"
      @onConfirm="confirmFinish"
    >
      <div class="tips-details-dialog">
        <div class="tips-dialog-content">{{ finishConfirmTips }}</div>
      </div>
    </ConfrimPopAgain>
  </MainContainer>
</template>
<style lang="scss">
.schedule-header-px12 {
  padding: 0 14px;
  height: 48px;
  display: flex;
  align-items: center;
  background-color: #f7f7f7;
  .schedule-time-label {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 500;
    font-size: 14px;
    color: #0d0d0d;
    line-height: 1;
    .schedule-time-box {
      display: flex;
      align-items: center;
    }
    .schedule-time {
      padding-right: 4px;
    }
    .manage-schedule-btn {
      font-size: 13px;
      color: #3d3d3d;
      font-weight: normal;
    }
  }
}
.schedule-box {
  .schedule-header {
    width: 100%;
    background-color: #fff;
    border-bottom: 0.5px solid #f0f0f0;
  }
  .calendar_day_checked {
    border-color: var(--hash-calendar-main-color) !important;
    .schedule-custom-style {
      border: none;
    }
  }
  .calendar_day {
    position: relative;
  }
  .schedule-custom-style {
    position: absolute;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    overflow: hidden;
    &::after {
      position: absolute;
      z-index: -1;
      content: "";
      bottom: 0;
      left: 0;
      right: 0;
    }
  }
  .schedule-all-finish {
    &::after {
      height: 100%;
      background-color: #f0f0f0;
    }
  }
  .has-schedule-no-read {
    &::before {
      content: "";
      position: absolute;
      left: 50%;
      bottom: 3px;
      transform: translateX(-50%);
      height: 4px;
      width: 4px;
      border-radius: 50%;
      z-index: 1;
      background-color: #fcb056;
    }
  }
  .has-schedule-hour-s,
  .has-schedule-hour-m,
  .has-schedule-hour-l,
  .has-schedule-hour-xl,
  .has-schedule-hour-xxl,
  .has-schedule-hour-xxxl {
    &::after {
      height: 13%;
      background-color: #ffe8cd;
    }
  }
  .has-schedule-hour-s::after {
    height: 15%;
  }
  .has-schedule-hour-m::after {
    height: 30%;
  }
  .has-schedule-hour-l::after {
    height: 50%;
  }
  .has-schedule-hour-xl::after {
    height: 70%;
  }
  .has-schedule-hour-xxl::after {
    height: 87%;
  }
  .has-schedule-hour-xxxl::after {
    height: 100%;
  }
  .schedule-btn {
    display: flex;
    justify-content: center;
    > img {
      width: 28px;
      height: 28px;
    }
  }
  .schedule-list-header {
    padding: 24px 14px 12px;
    background-color: #fff;
    div {
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      color: #0d0d0d;
    }
  }
}
.schedule-list {
  background-color: #fff;
  .schedule-finish-button {
    width: 90px;
    height: 100%;
    font-size: 13px;
  }
}
.schedule-list-empty {
  .hk-refresh-empty {
    padding-top: 40px;
  }
}
.schedule-empty-box {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding-top: 66px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  img {
    width: 100px;
    height: 100px;
  }
  .schedule-empty-txt {
    font-size: 13px;
    color: #969696;
    line-height: 1;
    font-weight: 500;
  }
}
.schedule-footer-aux {
  height: 99px;
}
.schedule-footer-btn-box {
  width: 100%;
  height: 99px;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  border-top: $mian-style-border;
  background-color: #fff;
  .schedule-add-handle-box {
    padding: 16px 10px 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 13px;
    line-height: 16px;
    font-weight: 500;
  }
  .schedule-add-handle-icon {
    width: 16px;
    height: 16px;
    margin-right: 6px;
  }
  .schedule-footer-btn-group {
    padding-top: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 28px;
    .schedule-footer-btn-group-divider {
      width: 1px;
      height: 16px;
      background-color: #d8d8d8;
    }
    .schedule-footer-btn-group-item {
      flex: 1;
      text-align: center;
      font-size: 12px;
    }
  }
}
@media (min-width: 750px) {
  .schedule-footer-btn-box {
    max-width: 750px;
    left: 50%;
    transform: translateX(-50%);
  }
}
</style>
