<script lang="ts" setup>
import dayjs from "dayjs";
import { ref, reactive, onMounted } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import NewsItem from "@/views/news/components/NewsItem.vue";
import { carWorkOvertimeApi, staticUseCarApi } from "@/api/statistic";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useHkToast } from "@/hooks/useHkToast";
import { FormatTime } from "@/utils";
import { getUTCOffsetFormat } from "@/utils/localTimeZone";
import { useDateFormat } from "@vueuse/core";
import { usePageRoute } from "@/hooks/usePageRoute";

const utcOffset = getUTCOffsetFormat();
const { hkMessage } = useHkToast();
const { pushName, route } = usePageRoute();
const weekStr = ["日", "一", "二", "三", "四", "五", "六"];
const dayArr = ref<any[]>([]);
const activeDay = ref<number>(-1);
const currencyDay = ref<number>(-1);
const dataList = ref<any>(null);
const downRefreshRef = ref<any>(null);
const listLoading = ref<boolean>(false)
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});
const paramsData = reactive({
  homeId: 0,
  identifyInfo: {
    text: "",
    value: 0,
  },
  selectTime: 0,
  selectTimeTyp: 2,
  overUseCarTime: 0,
  useCarTime: 0,
  preDays: [] as any[],
  nextDays: [] as any[],
});
const getCurrDate = () => {
  return {
    year: new Date(paramsData.selectTime).getFullYear(),
    month: new Date(paramsData.selectTime).getMonth(),
  };
};
const isLeapYear = () => {
  const year = getCurrDate().year;
  return year % 400 === 0 || (year % 100 !== 0 && year % 4 === 0);
};
const getMonthCount = (year: number, month: number) => {
  let arr = [31, null, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let count = arr[month] || (isLeapYear() ? 29 : 28);
  return Array.from(new Array(count), (item, value) => value + 1);
};
const getWeekDay = () => {
  // 转换为 dayjs 对象
  const date = dayjs(paramsData.selectTime);
  // 获取当月第一天
  const startOfMonth = date.startOf("month");
  // 获取当月第一天的时间戳
  const startOfMonthTimestamp = startOfMonth.valueOf();
  return new Date(startOfMonthTimestamp).getDay();
};
// 获得上个月的天数
const getPreMonthCount = () => {
  const { month, year } = getCurrDate();
  if (month === 0) {
    return getMonthCount(year - 1, 11);
  } else {
    return getMonthCount(year, month - 1);
  }
};
// 获得下个月的天数
const getNextMonthCount = () => {
  const { month, year } = getCurrDate();
  if (month === 11) {
    return getMonthCount(year + 1, 0);
  } else {
    return getMonthCount(year, month + 1);
  }
};
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: initPgae,
});
const getMonthBeforeAfter = () => {
  const whereMonday = getWeekDay();
  paramsData.preDays = whereMonday
    ? getPreMonthCount().slice(-1 * whereMonday)
    : [];
  const nextArrDay = getNextMonthCount();
  const lastLestNum = 42 - dayArr.value.length - whereMonday;
  paramsData.nextDays = lastLestNum ? nextArrDay.slice(0, lastLestNum) : [];
};
const changeCurrency = () => {
  const { month, year } = getCurrDate();
  const currYear = new Date().getFullYear();
  const currMonth = new Date().getMonth();
  if (year === currYear) {
    if (month === currMonth) {
      currencyDay.value = new Date().getDate() - 1;
    }
  }
  changeActiveDay(currencyDay.value === -1 ? 0 : currencyDay.value);
};
const changeActiveDay = (num: number) => {
  activeDay.value = num;
};
const toChangeActiveDay = (num: number) => {
  changeActiveDay(num);
  pagination.page = 1;
  let timer = setTimeout(() => {
    dataList.value = null
    listLoading.value = true;
    clearTimeout(timer);
  }, 200);
  getList(()=>{
    listLoading.value = false;
    clearTimeout(timer);
  });
};
function initPgae() {
  const {
    query: { time, id },
  } = route;
  paramsData.selectTime = +(time as any);
  paramsData.identifyInfo.value = +(id as any);
  changeCurrency();
  // 响应时间超过100ms显示loading，
  // 否则不显示loading
  let timer = setTimeout(() => {
    listLoading.value = true;
    clearTimeout(timer);
  }, 100);
  getWorkOvertime(()=>{
    listLoading.value = false;
    clearTimeout(timer);
  });
}
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = () => {
  pagination.page = 1;
  getList();
};
const getList = (cb?: any) => {
  return new Promise((resolve) => {
    const currDataTime = dayArr.value[activeDay.value]?.date;
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      homeId: paramsData.homeId,
      selectTime: currDataTime, // 必传
      selectTimeTyp: 3, // 必传
      startTime: dayjs(currDataTime * 1000)
        .startOf("day")
        .unix(),
      endTime: dayjs(currDataTime * 1000)
        .endOf("day")
        .unix(),
      identifyId: paramsData.identifyInfo.value,
    };
    staticUseCarApi(params)
      .then((res) => {
        if (res.code === 0) {
          const arr = res.data.list.map((item) => ({
            id: item.id,
            title: item.title,
            value: item.useCarTime,
            type: "time",
            currencyType: item.currency,
            pic: item.icon,
            applyState: item.status,
            active: false,
            homeName: item.homeName,
            identifyName: item.identifyName,
            applicationTime: item.applicationTime,
            status: item.status,
            useCarTime: item.useCarTime,
            endTime: item.endTime,
            startTime: item.startTime,
            typ: item.typ,
          }));
          if (params.page === 1) {
            dataList.value = arr;
          } else {
            dataList.value.push(...arr);
          }
          pagination.total = res.data.total;
        } else {
          hkMessage(res.msg);
        }
      })
      .finally(() => {
        downRefreshRef.value?.taggleRefreshState("isLoading", false);
        downRefreshRef.value?.taggleRefreshState("loading", false);
        resolve(true);
        cb?.()
      });
  });
};
const gotoPage = (data: any) => {
  pushName("HandleCarDetails", {
    id: data.id,
  });
};
const getWorkOvertime = (cb?:any) => {
  carWorkOvertimeApi({
    // homeId: paramsData.homeId,
    identifyId: paramsData.identifyInfo.value,
    // selectTime: Math.floor(paramsData.selectTime / 1000),
    // selectTimeTyp: paramsData.selectTimeTyp,
    startTime: dayjs(paramsData.selectTime).startOf("month").unix(),
    endTime: dayjs(paramsData.selectTime).endOf("month").unix(),
  })
    .then((res) => {
      if (res.code === 0) {
        dayArr.value = (res.data.list as any[]).map((item) => ({
          ...item,
          day: new Date(item.date * 1000).getDate(),
        }));
        paramsData.overUseCarTime = res.data.overUseCarTime;
        paramsData.useCarTime = res.data.useCarTime;
        getMonthBeforeAfter();
        getList(cb);
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      endPageLoading();
    });
};
onMounted(() => {
  initPgae();
});
</script>
<template>
  <MainContainer :exitLoading="false" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit title="时长统计" />
    </template>
    <div class="work-overtime-box hk-pt-52">
      <div class="wot-header">
        <div class="wot-header-px12">
          <div class="wot-time-label">
            {{ useDateFormat(paramsData.selectTime, "YYYY年MM月") }} ({{
              utcOffset
            }})
          </div>
          <div class="wot-time-static-box">
            <div class="wot-time-static hk-flex">
              <div class="value">{{ FormatTime(paramsData.useCarTime) }}</div>
              <div class="label">工作时长</div>
            </div>
            <div class="wot-time-static hk-flex">
              <div class="value">
                {{ FormatTime(paramsData.overUseCarTime) }}
              </div>
              <div class="label">加班时长</div>
            </div>
          </div>
        </div>
        <div class="wot-calendar-box hk-flex">
          <div
            class="wot-calendar-item"
            v-for="(item, index) in weekStr"
            :key="index"
          >
            {{ item }}
          </div>
          <div
            class="wot-calendar-item after-before-month"
            v-for="(item, index) in paramsData.preDays"
            :key="index"
          >
            {{ item }}
          </div>
          <div
            class="wot-calendar-item"
            v-for="(item, index) in dayArr"
            :key="item.date"
            @click="toChangeActiveDay(index)"
          >
            <div
              class="wot-calendar-act"
              :class="{
                active: index === activeDay,
                'cur-day': currencyDay === index,
                'user-car-tag': item.useCarTime,
                'work-overtime-tag': item.overTime,
              }"
            >
              {{ item.day }}
            </div>
          </div>
          <div
            class="wot-calendar-item after-before-month"
            v-for="(item, index) in paramsData.nextDays"
            :key="index"
          >
            {{ item }}
          </div>
        </div>
      </div>
      <div class="wot-list-header hk-flex hk-items-center">
        <div>打卡记录</div>
      </div>
      <div
        class="wot-list"
        :class="{ 'wot-list-empty': dataList?.values?.length === 0 }"
      >
        <DownRefresh
          ref="downRefreshRef"
          :dataList="dataList"
          :pagination="pagination"
          @onRefresh="refreshList"
          @onLoad="loadMoreData"
          :loading="listLoading"
        >
          <template #default="{ data }">
            <NewsItem
              :data="data"
              :exitBaseStatus="false"
              :exitBaseName="false"
              :exitBaseOrg="false"
              :valColorClass="
                data.typ === 7 || data.typ === 6
                  ? ['val-color-yellow']
                  : data.typ === 5
                    ? ['val-color-blue']
                    : []
              "
              @click="gotoPage(data)"
            >
            </NewsItem>
          </template>
          <template #empty><div /></template>
        </DownRefresh>
      </div>
      <div class="wot-list-empty-box" v-if="dataList?.length === 0">
        <hk-empty />
      </div>
    </div>
  </MainContainer>
</template>
<style lang="scss">
.work-overtime-box {
  .wot-header {
    width: 100%;
    background-color: #fff;
    padding-bottom: 8px;
  }
  .wot-header-px12 {
    padding-left: 12px;
    padding-right: 12px;
  }
  .wot-time-label {
    font-weight: 500;
    font-size: 14px;
    color: #0d0d0d;
    padding-top: 20px;
    line-height: 1;
  }
  .wot-time-static-box {
    display: flex;
    width: 100%;
    height: 80px;
    display: flex;
    display: -webkit-flex;
    background-color: #f5f5f5;
    border-radius: 6px;
    margin-top: 20px;
  }
  .wot-time-static {
    width: 50%;
    flex-direction: column;
    -ms-flex-direction: column;
    justify-content: center;
    align-items: center;
    .value {
      font-size: 16px;
      line-height: 1;
      color: #0d0d0d;
      font-weight: 500;
    }
    .label {
      line-height: 1;
      font-size: 12px;
      color: #595959;
      margin-top: 12px;
    }
  }
  .wot-calendar-box {
    width: 100%;
    flex-wrap: wrap;
    margin-top: 12px;
    .wot-calendar-item {
      width: calc(100% / 7);
      height: 32px;
      text-align: center;
      font-size: 12px;
      color: #595959;
      line-height: 32px;
      margin-bottom: 12px;
      font-weight: 500;
      &.after-before-month {
        color: #d9d9d9;
      }
      div {
        height: 100%;
        width: 32px;
        margin: 0 auto;
        text-align: center;
        border-radius: 100%;
        font-size: 12px;
        color: #595959;
        line-height: 32px;
        position: relative;
        &::after {
          content: "";
          display: block;
          position: absolute;
          height: 4px;
          width: 4px;
          border-radius: 100%;
          bottom: 4px;
          left: 50%;
          margin-left: -2px;
        }
        &.wot-calendar-act {
          &.active {
            background-color: #fcb056;
            color: #fff;
          }
          &.work-overtime-tag {
            &::after {
              background-color: #0081eb;
            }
          }
        }
        &.cur-day {
          background-color: rgb(255, 247, 238);
          color: #fcb056;
        }
        &.user-car-tag {
          &::after {
            background-color: #fcb056;
          }
        }
      }
    }
  }
  .wot-list-header {
    padding: 24px 14px 12px;
    .wot-ls-tag {
      height: 8px;
      width: 8px;
      border-radius: 100%;
      background-color: #8c8c8c;
      margin-right: 4px;
    }
    div {
      font-size: 13px;
      font-weight: 500;
      line-height: 1;
      color: #0d0d0d;
    }
  }
}
.wot-list {
  &.wot-list-empty {
    .hk-van-refresh {
      min-height: 10px;
    }
  }
  .hk-van-refresh {
    min-height: calc(100vh - 443px);
  }
}
.wot-list-empty-box {
  height: 150px;
  width: 100%;
  .hk-empty-box {
    position: relative;
    transform: translate(-50%, -70%);
  }
}
</style>
