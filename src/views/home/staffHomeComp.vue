<script setup lang="ts" name="staffHomeComp">
import dayjs from "dayjs";
import { Badge, Button } from "vant";
import { ref, computed, onMounted, reactive, watchEffect } from "vue";
import HomeHeader from "@/views/home/components/HomeHeader.vue";
import { useI18n } from "@/hooks/useI18n";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import payIcon from "@/assets/images/staff-pay-icon10.png";
import clockInIcon from "@/assets/images/staff-clock-in-icon10.png";
import PrepayIcon from "@/assets/images/staff-prepay-icon10.png";
import CarIcon from "@/assets/images/home-car-icon10.png";
import NotificationIcon from "@/assets/images/staff-notification-icon10.png";
import ScheduleIcon from "@/assets/images/home-schedule.png";
import staffHomeBg from "@/assets/images/staff-home-bg.jpg";

import { surplusResource } from "@/api/home";
import { FormatPriceNum, FormatTime } from "@/utils";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageLoading } from "@/hooks/usePageLoading";
import { staffNewsApi } from "@/api/home";
import { baseImgUrl } from "@/api/config";
import { getScheduleByDayApi } from "@/api/schedule";

import TodoItem from "@/views/home/components/todoItem.vue";
import ScheduleItem from "@/views/schedule/scheduleItem.vue";
import DisplayFBox from "./components/DisplayFBox.vue";
import Notice from "./components/Notice/index.vue";
import TodySchedule from "@/views/home/components/todySchedule.vue";
import { useShareCodeLocal } from "@/utils/manageLocal";

const { t } = useI18n();
const userStore = useUserStore();
const { removerShareCode } = useShareCodeLocal();
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: () => {
    initPage();
  },
  deactivatedAction: () => {
    endPageLoading();
    abortControllerRef.value?.abort();
  },
});
const { pushName, payDetailsPage, useCarDetailsPage } = usePageRoute();
const { hkMessage } = useHkToast();
const noticeRef = ref<any>(null);
const sfNewShowNum = ref<any>(0);
const homeHotOffset = [0, 5];
const useCarStatus = ref<number>(1);
const bgImg = ref(staffHomeBg);
const scheduleList = ref<any[]>([]);
const abortControllerRef = ref<AbortController>();

const homeInfo = reactive({
  payMoney: 0,
  useCarTime: 0,
  amount: 0,
  currency: "CNY",
});
const duties = computed(() => {
  return userStore.userInfo.duties;
});

const doItemArr = computed(() => [
  {
    label: t("base.payTxt"),
    icon: payIcon,
    router: "OrgOperation",
    params: {
      type: 0,
    },
  },
  {
    label: useCarStatus.value === 1 ? "打卡" : "打卡中",
    // label: "打卡",
    // icon: useCarStatus.value === 1 ? carActIcon : carIcon,
    icon: clockInIcon,
    // class: useCarStatus.value===1?[]:['icon-other-size'],
    class: "",
    router: "OrgOperation",
    params: {
      type: 1,
    },
  },
  // {
  //   label: "预支",
  //   icon: PrepayIcon,
  //   router: "OrgOperation",
  //   params: {
  //     type: 3,
  //   },
  // },
  {
    label: "车辆",
    icon: CarIcon,
    router: "CarManage",
    params: {
      type: 2,
    },
    permissionls: [1, 2, 3],
  },
  {
    label: "日程",
    icon: ScheduleIcon,
    router: "Schedule",
  },
  {
    label: "消息",
    icon: NotificationIcon,
    router: "news",
  },
]);

const changeNewsBadge = async () => {
  await userStore.putNotifyNum(abortControllerRef.value);
};

/** 今日日程 */
const getTodayScheduleList = () => {
  const startTime = dayjs();
  const params = {
    page: 1,
    pageSize: 999,
    startTime: startTime.startOf("day").unix(),
    endTime: startTime.add(1, "day").endOf("day").unix(),
  };
  getScheduleByDayApi(params, abortControllerRef.value).then((res) => {
    if (res.code === 0) {
      const arr =
        res.data.list.map((item) => ({
          ...item,
          startTime: item.startTime * 1000,
          endTime: item.endTime * 1000,
          lastDay:
            dayjs(item.startTime * 1000)
              .startOf("day")
              .unix() !== dayjs().startOf("day").unix(),
          expired: dayjs(item.endTime * 1000).isBefore(dayjs()),
        })) || [];
      scheduleList.value = arr;
    } else {
      hkMessage(res.msg);
      scheduleList.value = [];
    }
  });
};

async function initPage() {
  abortControllerRef.value = new AbortController();
  const surResData: any = await surplusResource(
    {
      startTime: dayjs().startOf("month").unix(),
      endTime: dayjs().endOf("month").unix(),
    },
    abortControllerRef.value
  );
  homeInfo.amount = surResData?.data?.amount;
  homeInfo.useCarTime = surResData?.data?.useCarTime;
  useCarStatus.value = surResData?.data?.useCarStatus;
  homeInfo.payMoney = surResData?.data?.payMoney;
  homeInfo.currency = surResData?.data?.currency;
  sfNewShowNum.value = userStore.untreatedSelfNum;
  getTodayScheduleList();
  noticeRef.value?.refresh(abortControllerRef.value);
  changeNewsBadge();
  endPageLoading();
}

const changeHomeSelect = (val: any) => {
  initPage();
};

watchEffect(() => {
  if (userStore.userInfo.homeBackground) {
    const img = document.createElement("img");
    img.src = baseImgUrl + userStore.userInfo.homeBackground;
    img.onload = () => {
      bgImg.value = img.src;
    };
    img.onerror = () => {
      bgImg.value = staffHomeBg;
    };
  }
});

const handleClick = (item: any) => {
  // Handle item click
  if (item.type === 1) {
    payDetailsPage(item.id);
  } else {
    useCarDetailsPage(item.id);
  }
};

onMounted(async () => {
  userStore.setUserIdent();
  initPage();
  removerShareCode();
});
</script>

<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading" showContentBg>
    <template #header>
      <HomeHeader
        @changeHomeSelect="changeHomeSelect"
        :abortController="abortControllerRef"
      />
    </template>
    <template #headerScreen>
      <!-- <SecondHeader :noScreen="true" /> -->
    </template>
    <template #default>
      <div class="staff-home-box">
        <div
          class="staff-home-box-top"
          :style="{
            backgroundImage: `url(${bgImg})`,
          }"
        >
          <div class="saff-home-box-top-line">
            <div class="staff-home-box-top-l">
              <div class="n-stf-obj-l">职务:</div>
              <div class="n-stf-obj-r">{{ duties }}</div>
            </div>
            <div class="staff-home-box-top-r">
              <!-- <img src="@/assets/svg/staff-img-icon.svg" alt="" /> -->
            </div>
          </div>
          <div class="staff-home-box-top-info">
            <div>本月支出</div>
            <div
              class="staff-home-box-top-info-value"
              @click="pushName('Report', { type: 1 })"
            >
              <span>{{ FormatPriceNum(homeInfo.payMoney, true) }}</span>
              <span class="staff-home-box-top-info-unit">{{
                homeInfo.currency
              }}</span>
            </div>
            <div class="staff-home-box-top-info-text">
              <div class="n-stf-obj-l" @click="pushName('Report', { type: 2 })">
                本月打卡: {{ FormatTime(homeInfo.useCarTime) }}
              </div>
              <!-- <div class="n-stf-obj-l" @click="pushName('Report', { type: 4 })">
                备用金:
                <span class="n-stf-obj-value">
                  {{ FormatPriceNum(homeInfo.amount, true) }}
                </span>
              </div> -->
            </div>
          </div>
        </div>

        <div class="staff-home-content-box">
          <div
            v-for="(item, index) in doItemArr"
            :key="item.router"
            class="staff-home-content-box-item"
            @click="pushName(item.router, item.params)"
          >
            <div class="staff-home-content-box-item-icon">
              <Badge
                v-if="item.router === 'news'"
                class="sf-content-box-item-badge"
                :content="userStore.notifyNum"
                :show-zero="false"
                :offset="homeHotOffset as any"
              />
              <Badge
                v-if="item.router === 'Schedule'"
                class="sf-content-box-item-badge"
                :content="userStore.untreatedScheduleNum"
                :show-zero="false"
                :offset="homeHotOffset as any"
              />
              <img :src="item.icon" alt="" />
            </div>
            <div class="staff-home-content-box-item-label">
              {{ item.label }}
            </div>
          </div>
        </div>

        <div class="home-display-f-box">
          <Notice ref="noticeRef" />
        </div>

        <div class="home-hk-apply-wrap">
          <div
            class="home-hk-apply"
            @click="pushName('OrgOperation', { type: 3 })"
          >
            <div class="home-hk-apply-header">
              <span class="home-hk-apply-title">备用金</span>
              <div class="home-hk-apply-content">
                <span class="amount-apply-num hk-fw-500">
                  {{ FormatPriceNum(homeInfo.amount, true) }}
                </span>
                <span class="amount-apply-unit hk-fw-500">{{
                  homeInfo.currency
                }}</span>
              </div>
            </div>
            <div class="home-hk-apply-right">
              <Button
                plain
                type="primary"
                @click="pushName('OrgOperation', { type: 3 })"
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
            :key="item.id + item.startTime"
            :data="item"
            :show-day="item.lastDay"
            @click="
              pushName('ScheduleDetail', {
                id: item.id,
                date: item.startTime / 1000,
              })
            "
          /> -->
          <TodySchedule
            :list="scheduleList"
            @refresh-list="getTodayScheduleList"
          />
          <template #static>
            {{
              scheduleList.length === 0
                ? "今明暂无行程"
                : `行程数量 ${scheduleList.length}`
            }}
          </template>
        </DisplayFBox>
      </div>
    </template>
  </MainContainer>
</template>

<style lang="scss">
.staff-home-box {
  // padding: 72px 6px 10px;
  padding: 10px 8px 10px;
  font-size: 12px;
  line-height: 1;
  // background: linear-gradient(180deg, #ffffff 0%, #ffffff 250px, #f7f7f7 280px);
  .staff-home-box-top {
    margin-bottom: 12px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 12px 8px 16px 16px;
    border-radius: 8px;
    height: 148px;
    background-size: cover;
    background-repeat: no-repeat;
    background-position: center;
    color: #fff;
  }
  .saff-home-box-top-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .staff-home-box-top-l {
    display: flex;
    font-weight: 500;
    .n-stf-obj-l {
      padding-right: 4px;
    }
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

  .home-display-f-box {
    overflow: hidden;
    margin-bottom: 12px;
    .display-f-content > div:last-child .schedule-item-content {
      border-bottom: none;
    }
  }
  .home-display-f-box-no-data {
    padding-bottom: 10px;
  }
  .home-display-f-box-todo {
    padding-bottom: 0;
  }
  .staff-home-box-top-r {
    width: 20px;
    height: 20px;
    display: flex;
    img {
      width: 100%;
      height: 100%;
    }
  }
  .staff-home-box-top-info {
    .staff-home-box-top-info-value {
      padding-top: 4px;
      font-size: 24px;
      font-weight: 600;
    }
    .staff-home-box-top-info-unit {
      padding-left: 4px;
      font-size: 12px;
      font-weight: 500;
    }
    .staff-home-box-top-info-text {
      padding-top: 12px;
      display: flex;
      align-items: center;
      gap: 14px;
    }
  }
  .staff-home-content-box {
    margin-bottom: 12px;
    padding: 12px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #fff;
    border-radius: 8px;
    .staff-home-content-box-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0 13px;
    }
    .staff-home-content-box-item-icon {
      width: 44px;
      height: 44px;
      margin-bottom: 6px;
      position: relative;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .staff-home-content-box-item-label {
      color: #0d0d0d;
    }
    .sf-content-box-item-badge {
      position: absolute;
      top: 0;
      right: 2px;
    }
  }
  .staff-home-pay-record {
    margin-top: 12px;
  }
  .staff-home-todo-record {
    margin-top: 12px;
  }
}
.close-app-btnicon {
  width: 24px !important;
  height: 24px !important;
}
</style>
