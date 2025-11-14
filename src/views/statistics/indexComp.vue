<script setup lang="ts">
import { ref, computed, reactive, onMounted, inject, nextTick, onUnmounted, onDeactivated, defineAsyncComponent } from "vue";
import { useRouter } from "vue-router";
// import EchartsItem from "./components/echartsItem.vue";
import { useHkToast } from "@/hooks/useHkToast";
import { rateStatisticsApi, memberTopFiveApi } from "@/api/statistic";
import { getPreviousMonthsStamp, getMonthDifference } from "@/utils";
import { getUTCOffsetFormat } from "@/utils/localTimeZone";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useLoading } from "@/hooks/useLoading";
import { FormatTime, FormatPriceNum, getAdjacentTimestamps } from "@/utils";
import { useHomeHandle } from "@/views/home";
import type { homePayItem } from "@/api/home/model";
import { homeInfoStaApi } from "@/api/home";
import dayjs from "dayjs";
// import DisplayFBox from "@/views/home/components/DisplayFBox.vue";
// import PayTopItem from "@/views/home/components/PayTopItem.vue";
import staticHomeBg from "@/assets/images/static-home-bg.jpg";
import { StaticTimeSelect } from "@/components/TimeSelect";
import HeaderTit from "@/layout/HeaderTit.vue";

const EchartsItem = defineAsyncComponent({
  loader: () => import("./components/echartsItem.vue")
})
const DisplayFBox = defineAsyncComponent({
  loader: () => import("@/views/home/components/DisplayFBox.vue")
})

const PayTopItem = defineAsyncComponent({
  loader: () => import("@/views/home/components/PayTopItem.vue")
})

const utcOffset = getUTCOffsetFormat();
const abortControllerRef = ref<AbortController>();
const { hkMessage } = useHkToast();
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: initPgae,
  deactivatedAction: () => {
    endPageLoading();
    abortControllerRef.value?.abort();
  },
});
const { showLoading, closeLoading } = useLoading();
const startPageLoading = () => {
  pageLoading.value = true;
};
const router = useRouter();
const echartsEleRef = ref<any>(null);
const staticTimeSelectRef = ref<any>(null);
const xVal = ref<any[]>([]);
const curTime = ref(new Date().getTime());

const { staticData, getHomePayStatic, getPayTopFive } = useHomeHandle();

const relatedPayData = reactive<{
  list: homePayItem[];
  staticVal: number;
}>({
  list: [],
  staticVal: 0,
});

const topFiveData = reactive<{
  list: any[];
  staticVal: number;
  loading: boolean;
}>({
  list: [],
  staticVal: 0,
  loading: true
});

const payTopFiveData = reactive<{
  list: {
    id: number;
    name: string;
    payMoney: number;
    ratio: string;
    progress: number;
    icon: string;
  }[];
  staticVal: number;
  loading: boolean,
}>({
  list: [],
  staticVal: 0,
  loading: true,
});

const curValue = ref<number>(2); // 1 年 2 月

const getTimestampFromMonthString = (monthString: string) => {
  // const parts: any = monthString.match(/(\d{1,2})[月]/);
  const year = new Date().getFullYear();
  const month = parseInt(monthString, 10);
  if (month < 10) {
    return `${year}-0${month}`;
  } else {
    return `${year}-${month}`;
  }
};

const initTimeData = () => {
  staticTimeSelectRef.value?.setTimeData({
    type: curValue.value,
    date: curTime.value,
  });
};

const taggleTimeVisible = () => {
  staticTimeSelectRef.value?.taggleVisible();
};

const changeTimes = (data: any) => {
  const dateString = data.data.join("-");
  curTime.value = dayjs(dateString).valueOf();
  if (curValue.value !== data.type) {
    curValue.value = data.type;
  }
  refreshList();
};

const preTime = () => {
  if (curValue.value === 2) {
    curTime.value = getAdjacentTimestamps(curTime.value, "previousMonth");
  } else {
    curTime.value = getAdjacentTimestamps(curTime.value, "previousYear");
  }
  refreshList();
};

const nextTime = () => {
  if (curValue.value === 2) {
    curTime.value = getAdjacentTimestamps(curTime.value, "nextMonth");
  } else {
    curTime.value = getAdjacentTimestamps(curTime.value, "nextYear");
  }
  refreshList();
};

// 获取统计表数据
const getRateStatistics = (abortController?: AbortController) => {
  if (curValue.value !== 2) {
    return;
  }
  return new Promise((resolve) => {
    const maxTime = new Date().getTime();
    const diffMonth = getMonthDifference(curTime.value, maxTime);
    const lastTimeIndex = diffMonth < 3 ? diffMonth : 3;
    const date = new Date(curTime.value);
    date.setMonth(date.getMonth() + lastTimeIndex);
    const list: { startTime: number; endTime: number }[] = [];
    // const timeList = [];
    const currDate = new Date(date.getTime());
    for (let i = 0; i < 6; i++) {
      const startTime = dayjs(currDate).startOf("month").unix();
      const endTime = dayjs(currDate).endOf("month").unix();
      list.push({ startTime, endTime });
      // timeList.push(dayjs(currDate).format("YYYY-MM"));
      currDate.setMonth(currDate.getMonth() - 1);
    }
    // console.log("======= timeList", timeList);
    rateStatisticsApi(
      {
        list,
      },
      abortController
    )
      .then((res) => {
        if (res.code === 0) {
          // console.log(
          //   "======= res",
          //   res.data.list.map((item) =>
          //     dayjs(item.startTime * 1000).format("YYYY-MM")
          //   )
          // );
          if (curValue.value === 2) {
            xVal.value = getPreviousMonthsStamp(date.getTime(), 6, "");
          } else {
            xVal.value = getPreviousMonthsStamp(date.getTime(), 6, "");
          }
          const yVal = res.data.list.map((item) => item.payMoney).reverse();
          nextTick(() => {
            // echartsEleRef.value?.updataEchares({ x: xVal.value, y: yVal });
            updataEchares(yVal)
          });
        } else {
          hkMessage(res.msg);
        }
      })
      .finally(() => {
        resolve(true);
      });
  });
};
let updataEcharesTimer: any = null
const clearUpdataEcharesTimer = () => {
  if(updataEcharesTimer){
    clearTimeout(updataEcharesTimer)
    updataEcharesTimer = null
  }
}
const updataEchares = (yVal: any) => {
  if(echartsEleRef.value){
    clearUpdataEcharesTimer()
    echartsEleRef.value?.updataEchares({ x: xVal.value, y: yVal });
  }else{
    setTimeout(()=>{
      updataEchares(yVal)
    }, 600)
  }
}

let topFiveTimer: any = null
// 首页分类支出TOP5
const getPayExpense = (abortController?: AbortController) => {
  return new Promise((resolve, reject) => {
    let startTime = 0;
    let endTime = 0;
    const date = new Date(curTime.value);
    topFiveTimer = setTimeout(() => {
      topFiveData.loading = true
      clearTimeout(topFiveTimer);
    }, 130);
    if (curValue.value === 1) {
      startTime = dayjs(date).startOf("year").unix();
      endTime = dayjs(date).endOf("year").unix();
    } else {
      startTime = dayjs(date).startOf("month").unix();
      endTime = dayjs(date).endOf("month").unix();
    }
    const query: any = {
      // selectTime: Math.floor(curTime.value / 1000),
      // selectTimeTyp: curValue.value,
      startTime,
      endTime,
    };

    memberTopFiveApi(query, abortController)
      .then((res: any) => {
        if (res.code === 0) {
          const arr = res.data.list.map((item: any) => {
            return {
              ...item,
              ratio: res.data.allPayMoney
                ? ((item.payMoney / res.data.allPayMoney) * 100).toFixed(0) +
                  "%"
                : "0%",
              progress: res.data.maxPayMoney
                ? Math.ceil((item.payMoney / res.data.maxPayMoney) * 100)
                : 0,
            };
          });
          topFiveData.list = arr;
          topFiveData.staticVal = res.data.num;
          resolve({});
        } else {
          hkMessage(res.msg);
          reject();
        }
      })
      .catch(() => {
        reject();
      }).finally(()=>{
        topFiveData.loading = false
        clearTimeout(topFiveTimer);
      });
  });
};

// 获取头部信息卡信息
const getHeaderData = (abortController?: AbortController) => {
  return new Promise((resolve, reject) => {
    let startTime = 0;
    let endTime = 0;
    const date = new Date(curTime.value);
    if (curValue.value === 1) {
      startTime = dayjs(date).startOf("year").unix();
      endTime = dayjs(date).endOf("year").unix();
    } else {
      startTime = dayjs(date).startOf("month").unix();
      endTime = dayjs(date).endOf("month").unix();
    }
    homeInfoStaApi(
      {
        // selectTimeTyp: curValue.value,
        // selectTime: Math.floor(curTime.value / 1000),
        startTime,
        endTime,
      },
      abortController
    )
      .then((res) => {
        if (res.code === 0) {
          staticData.totalPay = res?.data?.payMoney || 0;
          staticData.currency = res?.data?.currency || "CNY";
          staticData.clockIn = res.data.useCarTime;
          staticData.amount = res.data.amount;
        } else {
          hkMessage(res.msg);
        }
      })
      .finally(() => {
        resolve(true);
      });
  });
};
let payTopFiveLoadTimer: any = null
// 分类支出TOP5
const gainTopFiveData = (abortController?: AbortController) => {
  let startTime = 0;
  let endTime = 0;
  payTopFiveLoadTimer = setTimeout(() => {
    payTopFiveData.loading = true
    clearTimeout(payTopFiveLoadTimer);
  }, 130);
  const date = new Date(curTime.value);
  if (curValue.value === 1) {
    startTime = dayjs(date).startOf("year").unix();
    endTime = dayjs(date).endOf("year").unix();
  } else {
    startTime = dayjs(date).startOf("month").unix();
    endTime = dayjs(date).endOf("month").unix();
  }
  getPayTopFive({
    // selectTime: Math.floor(curTime.value / 1000),
    // selectTimeTyp: curValue.value,
    startTime,
    endTime,
    abortController,
  }).then((res: any) => {
    payTopFiveData.list = res.list;
    payTopFiveData.staticVal = res.data.num;
  }).finally(()=>{
      payTopFiveData.loading = false
      clearTimeout(payTopFiveLoadTimer);
  });
};

const gotoPage = (name: string, query?: any) => {
  const params: any = {
    name,
  };
  if (query) {
    params.query = query;
  }
  router.push(params);
};
function refreshList() {
  getPayExpense(abortControllerRef.value);
  getRateStatistics(abortControllerRef.value);
  getHeaderData(abortControllerRef.value);
  gainTopFiveData(abortControllerRef.value);
}

const selectTime = (time: string) => {
  curTime.value = new Date(time).getTime();
  echartsEleRef.value?.changeSelectTime(curTime.value);
  showLoading();
  refreshList();
};
const echartsChangeTime = (time: number) => {
  console.log("======= time", time, dayjs(+time).format("YYYY-MM-DD"));
  if (curValue.value === 2) {
    curTime.value = +time;
    refreshList();
  }
};
async function initPgae() {
  abortControllerRef.value = new AbortController();
  const statisticStorage = window.sessionStorage.getItem("statistic");
  if (statisticStorage) {
    curTime.value = JSON.parse(statisticStorage).time;
    curValue.value = JSON.parse(statisticStorage).tabVal;
    window.sessionStorage.removeItem("statistic");
  }
  refreshList();
}

const jumptoReport = (query: any = {}) => {
  gotoPage("Report", {
    type: 1,
    time:
      curValue.value === 2
        ? dayjs(curTime.value).format("YYYY-MM")
        : dayjs(curTime.value).format("YYYY"),
    timeType: curValue.value,
    ...query,
  });
};

onMounted(async () => {
  initTimeData();
  initPgae();
  endPageLoading();
});

onUnmounted(()=>{
  if(payTopFiveLoadTimer){
    clearTimeout(payTopFiveLoadTimer)
  }
  if(topFiveTimer){
    clearTimeout(topFiveTimer)
  }
  clearUpdataEcharesTimer()
})
onDeactivated(()=>{
  if(payTopFiveLoadTimer){
    clearTimeout(payTopFiveLoadTimer)
  }
  if(topFiveTimer){
    clearTimeout(topFiveTimer)
  }
  clearUpdataEcharesTimer()
})
</script>
<template>
  <MainContainer :exitLoading="false" :pageLoading="pageLoading" showContentBg>
    <template #header>
      <HeaderTit :haveLiftEle="false" centerTitle title="报表"></HeaderTit>
    </template>
    <template #default>
      <div class="statistic-box container-px page-head-bg-linear">
        <div
          class="box-top"
          :style="{
            backgroundImage: `url(${staticHomeBg})`,
          }"
        >
          <div class="saff-home-box-top-line">
            <div class="box-top-l">
              <div class="n-stf-obj-l">
                {{ curValue === 2 ? "本月统计" : "本年统计" }}
              </div>
            </div>
            <div class="box-top-r"></div>
          </div>
          <div class="box-top-info">
            <div class="box-top-info-t">总支出</div>
            <div class="box-top-info-value" @click="jumptoReport">
              <span>{{ FormatPriceNum(staticData.totalPay, true) }}</span>
              <span class="box-top-info-unit">{{ staticData.currency }}</span>
            </div>
            <div class="box-top-info-text" @click="jumptoReport({ type: 4 })">
              <div class="n-stf-obj-l">
                打卡: {{ FormatTime(staticData.clockIn) }}
              </div>
              <div class="n-stf-obj-l">
                预支: {{ FormatPriceNum(staticData.amount, true) }}
              </div>
            </div>
          </div>
        </div>
        <div
          class="statistic-time-select-box hk-flex hk-items-center hk-jcenter"
        >
          <div class="time-select-aux-box" @click="preTime">
            <SvgIcon
              class="time-select-icon"
              iconClass="time-select-l"
              color="#696969"
            />
          </div>
          <div
            class="stat-time-show hk-flex hk-items-center"
            @click="taggleTimeVisible"
          >
            <SvgIcon
              class="time-select-icon"
              iconClass="time-select-b"
              color="#0d0d0d"
            />
            <span
              >{{
                curValue === 2
                  ? dayjs(curTime).format("YYYY年MM月")
                  : dayjs(curTime).format("YYYY年")
              }}
              ({{ utcOffset }})</span
            >
          </div>
          <div class="time-select-aux-box" @click="nextTime">
            <SvgIcon
              class="time-select-icon"
              iconClass="time-select-r"
              color="#696969"
            />
          </div>
        </div>
        <DisplayFBox
          title="分类支出TOP5"
          class="home-display-f-box"
          :length="payTopFiveData.list.length"
          :loading="payTopFiveData.loading"
        >
          <template #static>
            <span>记账笔数 {{ payTopFiveData.staticVal }}</span>
          </template>

          <PayTopItem
            v-for="(item, index) in payTopFiveData.list"
            :data="item"
            :key="item.id"
            :order="index"
            @click="
              jumptoReport({
                type: 1,
                category: item.id,
                categoryName: item.name,
                time: dayjs(curTime).format('YYYY-MM'),
              })
            "
          />
        </DisplayFBox>
        <DisplayFBox
          :title="'成员支出TOP5'"
          class="home-display-f-box static-member-top"
          :length="topFiveData.list.length"
          :loading="topFiveData.loading"
          emptyText="暂无成员支出"
        >
          <PayTopItem
            v-for="(item, index) in topFiveData.list"
            :data="{
              ...item,
              icon: item.avatar,
            }"
            :key="item.id"
            :order="index"
            progressColor="#90BCC6"
            @click="
              jumptoReport({
                identifyId: item.id,
                identifyName: item.name,
              })
            "
            defaultIcon="user"
          >
            <template #tag>
              <span class="member-top-label hk-one-line">
                {{ item.duties }}
              </span>
            </template>
          </PayTopItem>
        </DisplayFBox>

        <EchartsItem
          v-if="curValue === 2"
          class="home-display-f-box"
          ref="echartsEleRef"
          :xTime="curTime"
          :title="`月份对比`"
          @onChangeTime="echartsChangeTime"
        />
      </div>
    </template>
  </MainContainer>
  <StaticTimeSelect
    ref="staticTimeSelectRef"
    :hasCustom="false"
    @onChangeVal="changeTimes"
  />
</template>
<style lang="scss">
@use "@/assets/css/boxTopCard.scss";
.statistic-box {
  padding-top: 8px;
  .home-display-f-box {
    margin-bottom: 12px;
    overflow: hidden;
    .data-empty-fbox {
      position: relative;
      height: 172px;
      .hk-empty-box {
        top: 0;
        transform: translate(-50%, 0);
      }
    }
  }
  .box-top {
    margin-bottom: 8px;
    background-color: #ddd9d8;
  }
  .member-top-label {
    font-size: 10px;
    line-height: 1;
    margin-left: 4px;
    white-space: nowrap; // Prevent status wrap
    display: inline-block;
    padding: 3px 6px;
    border-radius: 10px;
    background-color: #fff3e6;
    vertical-align: middle;
    color: #f58933;
  }
  .static-member-top {
    .pay-top-item-box {
      .ptpi-icon {
        img {
          border-radius: 100%;
        }
      }
    }
  }
}
.statistic-time-select-box {
  padding: 12px 0 20px;
  .time-select-aux-box{
    line-height: 1;
    font-size: 0;
    position: relative;
    &::before{
      display: block;
      height: 200%;
      width: 200%;
      z-index: 1;
      position: absolute;
      content: '';
      transform: translate(-25%, -25%);
      left: 0;
      top: 0;
    }
  }
  .time-select-icon {
    width: 16px !important;
    height: 16px !important;
  }
  .stat-time-show {
    padding: 0 24px;
    .time-select-icon {
      margin-right: 4px;
    }
    span {
      font-size: 12px;
      line-height: 1;
      color: #0d0d0d;
    }
  }
}
.statistic-tab-box {
  padding: 0 20px 12px;
  .van-tabs {
    width: 120px;
  }
  .van-tabs--line {
    .van-tabs__wrap {
      height: 30px;
    }
  }
  .van-tab {
    padding: 0;
    margin-right: 28px;
  }
  .van-tabs__line {
    width: 24px;
    height: 2px;
    background-color: $mian-style-color;
  }
}
</style>
