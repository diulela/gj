<script setup lang="ts">
import dayjs from "dayjs";
import { Button } from "vant";
import { ref, reactive, onMounted, computed, defineAsyncComponent, onUnmounted, onDeactivated } from "vue";

import { usePageLoading } from "@/hooks/usePageLoading";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePromise } from "@/hooks/usePromise";
import { useUserStore } from "@/stores/modules/user";
import type { homePayItem } from "@/api/home/model";
import { useShareCodeLocal } from "@/utils/manageLocal";
import { FormatPriceNum } from "@/utils";

import { useHomeHandle } from "@/views/home";
// import ScheduleItem from "@/views/schedule/scheduleItem.vue";
import HomeHeader from "./components/HomeHeader.vue";
// import DisplayFBox from "./components/DisplayFBox.vue";
// import PayTopItem from "./components/PayTopItem.vue";
// import OnDutyItem from "./components/OnDutyItem.vue";
// import CurrentData from "./components/currentData.vue";
import HomeCardView from "./components/HomeCardView.vue";
import HomeHandle from "./components/HomeHandle.vue";
// import TodySchedule from "./components/todySchedule.vue";
// import Notice from "./components/Notice/index.vue";

// const HomeHeader = defineAsyncComponent({
//   loader: () => import('./components/HomeHeader.vue')
// })
const DisplayFBox = defineAsyncComponent({
  loader: () => import("./components/DisplayFBox.vue"),
});
const PayTopItem = defineAsyncComponent({
  loader: () => import("./components/PayTopItem.vue"),
});
const OnDutyItem = defineAsyncComponent({
  loader: () => import("./components/OnDutyItem.vue"),
});
const CurrentData = defineAsyncComponent({
  loader: () => import("./components/currentData.vue"),
});
// const HomeCardView = defineAsyncComponent({
//   loader: () => import('./components/HomeCardView.vue')
// })
const TodySchedule = defineAsyncComponent({
  loader: () => import("./components/todySchedule.vue"),
});
const Notice = defineAsyncComponent({
  loader: () => import("./components/Notice/index.vue"),
});

// const HomeHandle = defineAsyncComponent({
//   loader: () => import("./components/HomeHandle.vue"),
// });

const { pushName, replacePath } = usePageRoute();
const { removerShareCode } = useShareCodeLocal();
const userStore = useUserStore();

const { isHk, auth, isAdmin } = usePromise();

defineOptions({
  name: "Home",
});
const {
  staticData,
  getPayTopFive,
  getHomeWorkListApi,
  getHomeStatic,
  getTodayScheduleList,
} = useHomeHandle();
const currentDataRef = ref<any>(null);
const noticeRef = ref<any>(null);
const onDutyData = ref<any[]>([]);
const onDutyDataLoading = ref<boolean>(false)
let onDutyDataTimer: any = null
const scheduleList = ref<any[]>([]);
const topFiveData = reactive<{
  list: {
    id: number;
    name: string;
    payMoney: number;
    ratio: string;
    progress: number;
    icon: string;
  }[];
  staticVal: number;
  loading: boolean
}>({
  list: [],
  staticVal: 0,
  loading: false
});
const relatedPayData = reactive<{
  list: homePayItem[];
  staticVal: number;
}>({
  list: [],
  staticVal: 0,
});
const pagination = reactive({
  page: 1,
  pageSize: 999,
  total: 0,
  curTime: new Date().getTime(),
});
const abortControllerRef = ref<AbortController>();

const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: initPage,
  deactivatedAction: () => {
    endPageLoading();
    abortControllerRef.value?.abort();
  },
});

// 获取今日在岗数据
const gainOnDutyData = () => {
  onDutyDataTimer = setTimeout(() => {
    onDutyDataLoading.value = true
    clearTimeout(onDutyDataTimer);
  }, 130);
  getHomeWorkListApi({
    page: pagination.page,
    pageSize: pagination.pageSize,
    abortController: abortControllerRef.value,
  }).then((res) => {
    onDutyData.value = res.list;
    pagination.total = res.total;
  }).finally(()=>{
    onDutyDataLoading.value = false
    clearTimeout(onDutyDataTimer);
  });
};

let topFiveTimer: any = null
// 分类支出TOP5
const gainTopFiveData = () => {
  topFiveTimer = setTimeout(() => {
    topFiveData.loading = true
    clearTimeout(topFiveTimer);
  }, 130);
  getPayTopFive({
    abortController: abortControllerRef.value,
    startTime: dayjs().startOf("month").unix(),
    endTime: dayjs().endOf("month").unix(),
  }).then((res: any) => {
    topFiveData.list = res.list;
    topFiveData.staticVal = res.data.num;
  }).finally(()=>{
    topFiveData.loading = false
    clearTimeout(topFiveTimer);
  });
};

//  获取日程数据
const getScheduleData = () => {
  getTodayScheduleList(abortControllerRef.value).then((res) => {
    scheduleList.value = res;
  });
};

const changeNewsBadge = async () => {
  await userStore.putNotifyNum(abortControllerRef.value);
};

const gainHomeData = () => {
  abortControllerRef.value = new AbortController();
  gainTopFiveData();
  gainOnDutyData();
  getHomeStatic(abortControllerRef.value);
  getScheduleData();
  currentDataRef.value?.refresh(abortControllerRef.value);
  noticeRef.value?.refresh(abortControllerRef.value);
  changeNewsBadge();
};

function initPage() {
  const pageSession = window.sessionStorage.getItem("toStatic");
  if (pageSession) {
    pagination.curTime = JSON.parse(pageSession).time;
    window.sessionStorage.removeItem("toStatic");
  }
  gainHomeData();
}

const changeHomeSelect = (val: any) => {
  initPage();
};

onMounted(async () => {
  const pageSession = window.sessionStorage.getItem("toStatic");
  if (pageSession) {
    pagination.curTime = JSON.parse(pageSession).time;
    window.sessionStorage.removeItem("toStatic");
  }
  userStore.setUserIdent();
  gainHomeData();
  endPageLoading();
  removerShareCode();
});
onUnmounted(()=>{
  if(onDutyDataTimer){
    clearTimeout(onDutyDataTimer)
  }
  if(topFiveTimer){
    clearTimeout(topFiveTimer)
  }
})
onDeactivated(()=>{
  if(onDutyDataTimer){
    clearTimeout(onDutyDataTimer)
  }
  if(topFiveTimer){
    clearTimeout(topFiveTimer)
  }
})
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HomeHeader
        @changeHomeSelect="changeHomeSelect"
        :abortController="abortControllerRef"
      />
    </template>
    <template #default>
      <div class="home-box">
        <HomeCardView
          :bgValue="userStore.userInfo.homeBackground"
          :staticData="staticData"
          @onJumpChangeBg="pushName('CardBgList')"
          @onJumpReport="(params) => pushName('Report', params)"
        />

        <HomeHandle />
        <div class="pay-record">
          <!-- <PayRecord :homeId="userStore.userInfo.homeId" /> -->
        </div>
        <div class="home-display-f-box">
          <Notice ref="noticeRef" />
        </div>

        <div v-if="isHk" class="home-hk-apply-wrap">
          <div
            class="home-hk-apply"
            @click="pushName('OrgOperation', { onlyType: 3 })"
          >
            <div class="home-hk-apply-header">
              <span class="home-hk-apply-title">备用金</span>
              <div class="home-hk-apply-content">
                <span class="amount-apply-num hk-fw-500">
                  {{ FormatPriceNum(staticData.manageAmount, true) }}
                </span>
                <span class="amount-apply-unit hk-fw-500">{{
                  staticData.currency
                }}</span>
              </div>
            </div>
            <div class="home-hk-apply-right">
              <Button
                plain
                type="primary"
                @click="pushName('OrgOperation', { onlyType: 3 })"
              >
                申请
              </Button>
            </div>
          </div>
          <div class="home-hk-apply" @click="pushName('TodoList')">
            <div class="home-hk-apply-header">
              <span class="home-hk-apply-title">待处理事项</span>
              <div class="home-hk-apply-content">
                <template v-if="userStore.untreatedSelfNum">
                  <span class="home-hk-apply-num-text"> 数量:</span>
                  <span class="reated-num hk-fw-500">
                    {{ userStore.untreatedSelfNum }}
                  </span>
                </template>
                <template v-else>
                  <span class="reated-empty">暂无待处理事项</span>
                </template>
              </div>
            </div>
            <div class="home-hk-apply-right">
              <Button
                plain
                type="primary"
                @click="pushName('TodoList')"
                :class="{
                  'home-hk-apply-btn-disable': !userStore.untreatedSelfNum,
                }"
              >
                处理
              </Button>
            </div>
          </div>
        </div>

        <DisplayFBox
          title="今明行程"
          class="home-display-f-box"
          :class="{
            'home-display-f-box-no-data': scheduleList.length === 0,
          }"
          :length="1"
        >
          <!-- <ScheduleItem
            v-for="item in scheduleList"
            :key="item.id"
            :data="item"
            :show-day="item.lastDay"
            @click="
              pushName('ScheduleDetail', {
                id: item.id,
                date: item.startTime / 1000,
              })
            "
          /> -->

          <TodySchedule :list="scheduleList" @refresh-list="getScheduleData" />
          <template #static>
            {{
              scheduleList.length === 0
                ? "今明暂无行程"
                : `行程数量 ${scheduleList.length}`
            }}
          </template>
        </DisplayFBox>

        <CurrentData
          v-if="isAdmin"
          ref="currentDataRef"
          class="home-display-f-box"
        />

        <!-- <DisplayFBox
          :title="isHk ? '我支出的' : '相关支出'"
          class="home-display-f-box"
          :length="relatedPayData.list.length"
        >
          <template #static>
            <span>记账笔数 {{ relatedPayData.staticVal }}</span>
          </template>
          <RelatedPayItem
            v-for="(item, index) in relatedPayData.list"
            :data="item"
            :key="item.homeId"
            :order="index"
            :isShowPortion="!isHk"
            :payTxt="isHk ? '支出' : '总支出'"
            @click="handleRelatedPayClick(item)"
          />
        </DisplayFBox> -->

        <DisplayFBox
          title="在岗人员"
          class="home-display-f-box"
          :class="{
            'home-display-f-box-no-data': onDutyData.length === 0,
          }"
          :length="1"
        >
          <OnDutyItem
            v-for="item in onDutyData"
            :key="item.identifyId"
            :data="item"
            @click="
              pushName('ImpOperation', {
                id: item.identifyId,
                homeId: userStore.userInfo.homeId,
                currency: staticData.currency,
              })
            "
          />
          <template #static>
            {{
              onDutyData.length === 0
                ? "暂无在岗人员"
                : `在岗人员 ${onDutyData.length}`
            }}
          </template>
        </DisplayFBox>

        <DisplayFBox
          title="分类支出TOP5"
          class="home-display-f-box"
          :length="topFiveData.list.length"
        >
          <template #static>
            <span>记账笔数 {{ topFiveData.staticVal }}</span>
          </template>
          <PayTopItem
            v-for="(item, index) in topFiveData.list"
            :data="item"
            :key="item.id"
            :order="index"
            @click="
              pushName('Report', {
                type: 1,
                category: item.id,
                categoryName: item.name,
                time: dayjs(pagination.curTime).format('YYYY-MM'),
              })
            "
          />
        </DisplayFBox>
      </div>
    </template>
  </MainContainer>
</template>
<style lang="scss" scoped>
.home-box {
  // padding: 72px 6px 10px;
  padding: 10px 8px 10px;
  font-size: 12px;
  line-height: 1;
  background: linear-gradient(180deg, #ffffff 0%, #ffffff 250px, #f7f7f7 280px);

  .pay-record {
    margin-top: 12px;
  }

  .home-hk-apply-wrap {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 12px;
  }
  .home-hk-apply {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 11px;
    height: 65px;
    border-radius: 8px;
    background-color: #fff;
    .home-hk-apply-header {
      display: flex;
      width: 100%;
      flex-direction: column;

      line-height: 1;
    }
    .home-hk-apply-right {
      flex-shrink: 0;
      .home-hk-apply-btn-disable,
      .home-hk-apply-btn-disable:active {
        background-color: #fff;
        color: #c2c2c2;
        border-color: #d4d4d4;
        &::before {
          content: none;
        }
      }
      button {
        margin-left: 1px;
        box-sizing: border-box;
        padding: 4px 7px;
        height: 19px;
        border-radius: 4px;
        font-size: 11px;
        border-width: 0.5px;
        &:active {
          color: #e29e4d;
          background-color: #fff;
          background-image: none;
          border: 0.5px solid #e29e4d;
          &::before {
            content: none;
          }
        }
      }
    }
    .home-hk-apply-title {
      font-size: 14px;
    }
    .amount-apply-num {
      font-size: 15px;
      color: #2e869a;
    }
    .amount-apply-unit {
      line-height: 15px;
      padding-left: 3px;
      font-size: 12px;
      color: #c2c2c2;
    }
    .home-hk-apply-num-text {
      font-size: 12px;
      color: #969696;
    }
    .reated-num {
      padding-left: 4px;
      font-size: 12px;
      line-height: 15px;
      color: #ff6d76;
    }
    .reated-empty {
      font-size: 12px;
      line-height: 15px;
      color: #c2c2c2;
    }
    .home-hk-apply-content {
      margin-top: 8px;
      width: 100%;
    }
  }
}
.home-display-f-box {
  margin-bottom: 12px;
  overflow: hidden;
  :deep(.data-empty-fbox) {
    position: relative;
    height: 172px;
    .hk-empty-box {
      top: 0;
      transform: translate(-50%, 0);
    }
  }
  :deep(.display-f-content > div:last-child .schedule-item-content) {
    border-bottom: none;
  }
}
.home-display-f-box-no-data {
  padding-bottom: 10px;
}

.home-box-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 70vh;
  font-weight: 500;
}

.home-board-info-desc {
  max-width: 234px;
  font-size: 14px;
  color: #fff;
  font-weight: 400;
  line-height: 20px;
  padding: 12px;
}
.home-board-info-value {
  white-space: nowrap;
  span {
    margin-left: 4px;
  }
}
.home-board-info-icon {
  width: 14px;
  height: 14px;
  margin-left: 4px;
  display: block;
}
</style>
