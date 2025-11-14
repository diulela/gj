<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  reactive,
  onUnmounted,
  inject,
  onActivated,
} from "vue";
import { useRouter, useRoute } from "vue-router";
import HomeHeader from "@/layout/header.vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import HomeItem from "../home/components/HomeItem.vue";
import { useUserStore } from "@/stores/modules/user";
import { useI18n } from "@/hooks/useI18n";
import { homeInfoStaApi, homeAllInfoApi, staffStaLsApi } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { baseImgUrl } from "@/api/config";
import { untreatedNum } from "@/api/news";
import { ActionSheet } from "vant";
import { usePromise } from "@/hooks/usePromise";
import { stringSubstring } from "@/utils";
import { FormatPriceNum } from "@/utils/index";
import { usePageRoute } from "@/hooks/usePageRoute";
import HDetailsOptions from "@/components/HDetailsOptions.vue";
import { useLoading } from "@/hooks/useLoading";
import PayClassView from "@/components/PayClassView.vue";

defineOptions({
  name: "homeDetails",
});
const { t } = useI18n();
const { auth } = usePromise();
const pageLoading = ref<boolean>(true);
const endPageLoading = () => {
  pageLoading.value = false;
};
const router = useRouter();
const route = useRoute();
const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();
const { showLoading, closeLoading } = useLoading();
let homeId = route.query?.homeId;
const userStore = useUserStore();
const contentNumber = ref<number>(0);
const paySort = ref<number>(0);
const isShowComeBack = ref<boolean>(false);
const curTime = ref<any>(new Date().getTime());
const homeData = ref<any>();
interface jobModel {
  label: string;
  value: string;
  type: string;
  doLabel?: boolean;
}
const staffData = ref<
  | {
      picture: string;
      name: string;
      jop: jobModel;
      residueImprest: jobModel;
      doTask: jobModel;
    }[]
  | any
>([]);
const payData = reactive<{
  list: any[];
  currency: string;
}>({
  list: [],
  currency: "",
});
let actionData: any = null;
const actionShow = ref<boolean>(false);
const actionsOption = ref<any>([
  {
    name: auth.value === 3 ? "划拨备用金" : "发放备用金",
    value: 5,
  },
  {
    name: auth.value === 3 ? "收回备用金" : "收回备用金",
    value: 7,
  },
  {
    name: "成员备用金详情",
    value: "StatisticDetails",
  },
]);
const buildHomeData = (res: any) => {
  homeData.value = {
    title: res.data.nickname,
    pic: res.data.avatar,
    currency: res.data.currency,
    id: res.data.homeId,
    statistic: [
      {
        label: "homeItem.payMoney",
        value: res.data.payMoney,
        type: "price",
        haveInfoArrow: true,
        routeName: "StatisticDetails",
        otherQuery: {
          homeId: homeId,
          qtime: curTime.value,
          pageTp: 1,
          fee: 0,
        },
        setSession: {
          time: curTime.value,
        },
      },
      {
        label: "homeItem.carTime",
        value: res.data.useCarTime,
        type: "time",
        haveInfoArrow: true,
        routeName: "StatisticDetails",
        otherQuery: {
          homeId: homeId,
          qtime: curTime.value,
          pageTp: 3,
          fee: 0,
        },
        setSession: {
          time: curTime.value,
        },
      },
      {
        label: "homeItem.carManage",
        value: res.data.carNum,
        type: "text",
        haveInfoArrow: true,
        routeName: "CarManage",
        otherQuery: {
          homeId: homeId,
          // qtime: curTime.value,
          // pageTp: 2,
          // fee: 0,
        },
        setSession: {
          time: curTime.value,
        },
      },
      {
        label: "homeItem.staffNum",
        value: res.data.employeesNum,
        type: "people",
        haveInfoArrow: true,
        routeName: "StaffManage",
        otherQuery: {
          homeId: homeId,
        },
      },
    ],
  };
};
const getHomeInfo = () => {
  return new Promise((resolve) => {
    homeInfoStaApi({
      homeId: homeId as any,
      selectTime: Math.floor(curTime.value / 1000),
    })
      .then((res) => {
        if (res.code === 0) {
          buildHomeData(res);
        }
      })
      .finally(() => {
        resolve(true);
      });
  });
};
const buildPayData = (data: any) => {
  payData.currency = data.currency;
  payData.list = (data.list as any[]).map((item) => ({
    type: "number",
    label: item.expenseType,
    value: item.payMoney,
    expenseTypeId: item.expenseTypeId,
  }));
};
const getHomeAllInfo = () => {
  return new Promise((resolve) => {
    homeAllInfoApi({
      homeId: homeId as any,
      selectTime: Math.floor(curTime.value / 1000),
      selectTimeTyp: 2,
      sort: paySort.value,
    })
      .then((res) => {
        if (res.code === 0) {
          buildPayData(res.data);
        }
      })
      .finally(() => {
        resolve(true);
      });
  });
};
const changeSort = () => {
  paySort.value = paySort.value === 0 ? 1 : 0;
  getHomeAllInfo();
};
const buildStaffData = (data: any) => {
  staffData.value = (data.list as any[]).map((item) => ({
    picture: baseImgUrl + item.avatar,
    name: item.nickname,
    id: item.identifyId,
    amount: item.amount,
    identifyType: item.identifyType,
    currency: (item as any).currency,
    jop: {
      label: "homeItem.jop",
      value: item.duties,
      type: "text",
    },
    residueImprest: {
      value: "",
      type: "price",
      label: "homeItem.residueImprest",
    },
    doTask: {
      value: item.useCarTime,
      type: "time",
      label: "homeItem.carTime",
    },
  }));
};
const getStaffStaLs = () => {
  return new Promise((resolve) => {
    staffStaLsApi({
      page: 1,
      pageSize: 999,
      homeId: homeId as any,
      selectTime: Math.floor(curTime.value / 1000),
    })
      .then((res) => {
        if (res.code === 0) {
          buildStaffData(res.data);
        }
      })
      .finally(() => {
        resolve(true);
      });
  });
};
const getAllData = () => {
  const sessionData = window.sessionStorage.getItem("homeDetailsData");
  if (sessionData) {
    const sessionDataObj = JSON.parse(sessionData);
    buildHomeData({ data: sessionDataObj.homeStatisticsInfo });
    buildPayData(sessionDataObj.payStatisticsInfo);
    buildStaffData(sessionDataObj.staffStatisticsList);
    window.sessionStorage.removeItem("homeDetailsData");
    endPageLoading();
  } else {
    Promise.all([getHomeInfo(), getHomeAllInfo(), getStaffStaLs()]).then(() => {
      endPageLoading();
      closeLoading();
    });
  }
  if (
    userStore.userInfo.identifyType === 1 ||
    userStore.userInfo.identifyType === 2
  ) {
    getUntreatedNum();
  }
};
const getUntreatedNum = () => {
  untreatedNum({
    homeId: homeId,
  }).then((res) => {
    if (res.code === 0) {
      contentNumber.value = res.data.untreatedNum;
    }
  });
};
const selectTime = (time: string) => {
  curTime.value = new Date(time).getTime();
  showLoading();
  getAllData();
};
const comeBack = () => {
  router.go(-1);
};
const gotoPage = (name: string, query?: any) => {
  // const params:any = {
  //   name
  // }
  // if(query){
  //   params.query = query
  // }
  // router.push(params)
  pushName(name, query);
};
const gotoPayPage = () => {
  gotoPage("Pay", {
    homeId,
    currency: payData.currency,
  });
};
const gotoStaticPage = (data: any) => {
  window.sessionStorage.setItem(
    "toStatic",
    JSON.stringify({
      time: curTime.value,
    })
  );
  gotoPage("StatisticDetails", {
    homeId,
    // member: '',
    qtime: curTime.value,
    pageTp: 1,
    fee: data.expenseTypeId,
  });
};
const gotoApplyLsPage = () => {
  gotoPage("DataReview", {
    homeId,
  });
};
const showActionHandle = (data: any) => {
  actionData = data;
  actionShow.value = true;
};
const toUseCarPage = (tp: number, id: any, name: string) => {
  window.sessionStorage.setItem(
    "toStatic",
    JSON.stringify({
      time: curTime.value,
    })
  );
  window.sessionStorage.setItem(
    "statisticDetails",
    JSON.stringify({
      staff: {
        text: name,
        value: id,
      },
    })
  );
  gotoPage("StatisticDetails", {
    homeId,
    pageTp: tp,
    qtime: curTime.value,
    fee: 0,
  });
};
const onCancel = () => {
  actionShow.value = false;
  actionData = null;
};
const confirmSelectJob = (action: any) => {
  if (action.value === "StatisticDetails") {
    window.sessionStorage.setItem(
      "toStatic",
      JSON.stringify({
        time: curTime.value,
      })
    );
    gotoPage("StatisticDetails", {
      homeId,
      pageTp: 2,
      fee: 0,
      qtime: curTime.value,
      stfId: actionData.id,
    });
  } else {
    gotoPage("ImpOperation", {
      homeId,
      id: actionData.id,
      currency: actionData.currency,
      doType: action.value,
    });
  }
  onCancel();
};
const initPage = async () => {
  const pageSession = window.sessionStorage.getItem("toStatic");
  if (pageSession) {
    curTime.value = JSON.parse(pageSession).time;
    window.sessionStorage.removeItem("toStatic");
  }
  getAllData();
  const homeNum = await userStore.getUseInfoHomeNum;
  isShowComeBack.value = homeNum > 1;
};
onActivated(() => {
  const currHomeId = route.query?.homeId;
  if (homeId !== currHomeId) {
    pageLoading.value = true;
  }
  homeId = currHomeId;
  initPage();
});
onMounted(async () => {
  initPage();
});
onUnmounted(() => {
  actionData = null;
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading" :isBg="true">
    <template #header>
      <div>
        <HeaderTit title="管家系统" :haveLiftEle="isShowComeBack"></HeaderTit>
        <HomeHeader @onSelectTime="selectTime" :timeValue="curTime">
          <template #title><span></span></template>
        </HomeHeader>
      </div>
    </template>
    <template #headerScreen>
      <SecondHeader :noScreen="true" />
    </template>
    <template #default>
      <div class="home-details-box hk-pt-noScreen">
        <div class="home-header-info">
          <HomeItem :data="homeData" :haveInfoArrow="false" />
        </div>
        <!-- <div class="home-details-btn-box" v-if="userStore.userInfo.identifyType===1||userStore.userInfo.identifyType===2">
          <BaseHandleBtn firBtnTxt="我要支出" secBtnTxt="费用审核" @onFirBtnHandle="()=>gotoPayPage()" @onSecBtnHandle="()=>gotoApplyLsPage()" :contentNumber="contentNumber" />
        </div> -->
        <HDetailsOptions
          @onFirBtnHandle="() => gotoPayPage()"
          @onSecBtnHandle="() => gotoApplyLsPage()"
          :contentNumber="contentNumber"
        />
        <!-- <div class="home-pay-class-box">
          <div class="hdetails-card-header hdetails-card-p hk-flex hk-jbetween hk-items-center">
            <span class="hdetails-card-tit">支出分类({{ payData.currency }})</span>
            <span class="hdetails-card-more"></span>
          </div>
          <div class="home-pay-class-content hk-flex">
            <div class="pay-class-item" v-for="(item, index) in payData.list" :key="index">
              <DataInfoItem :valData="item" :haveArrow="true" @onHandle="gotoStaticPage" />
            </div>
            <div class="data-empty-fbox" v-if="payData.list.length === 0">
              <hk-empty />
            </div>
          </div>
        </div> -->
        <PayClassView
          :currency="payData.currency"
          :list="payData.list"
          :sort="paySort"
          @onHandleItem="gotoStaticPage"
          @onChangeSort="changeSort"
        />
        <div class="home-staff-box">
          <div
            class="hdetails-card-header hdetails-card-p hk-flex hk-jbetween hk-items-center"
          >
            <span class="hdetails-card-tit">成员</span>
            <span class="hdetails-card-more"></span>
          </div>
          <div class="home-staff-content">
            <div
              class="home-staff-item"
              v-for="(item, index) in staffData"
              :key="index"
              @click="gotoPage('StaffDetails', { id: item.id, homeId })"
            >
              <div class="home-staff-t hk-flex hk-jbetween">
                <div class="home-staff-tl">
                  <img
                    class="home-staff-img"
                    :src="item.picture"
                    loading="lazy"
                    alt=""
                  />
                  <div class="home-staff-name">
                    {{ stringSubstring(item.name, 6) }}
                  </div>
                </div>
                <div class="home-staff-tr">
                  <DataInfoItem
                    :valData="item.jop"
                    :haveArrow="true"
                    @onHandle="
                      gotoPage('StaffDetails', { id: item.id, homeId })
                    "
                  />
                </div>
              </div>
              <div class="home-staff-b hk-flex hk-jbetween">
                <div class="home-staff-bl">
                  <DataInfoItem
                    :haveArrow="true"
                    :valData="item.residueImprest"
                    @onHandle="
                      showActionHandle({ id: item.id, currency: item.currency })
                    "
                  >
                    <div class="hdetails-member-item hk-flex hk-items-center">
                      <span class="hk-fw-600">{{
                        FormatPriceNum(item.amount)
                      }}</span>
                      <span>{{ item.currency }}</span>
                    </div>
                  </DataInfoItem>
                </div>
                <div class="home-staff-br" v-if="item.identifyType !== 3">
                  <DataInfoItem
                    :valData="item.doTask"
                    :haveArrow="true"
                    @onHandle="toUseCarPage(3, item.id, item.name)"
                  />
                </div>
              </div>
            </div>
            <div class="data-empty-fbox" v-if="staffData.length === 0">
              <hk-empty />
            </div>
          </div>
        </div>
      </div>
      <ActionSheet
        class="hk-action-sheet"
        v-model:show="actionShow"
        :actions="actionsOption"
        cancel-text="取消"
        close-on-click-action
        @cancel="onCancel"
        @select="confirmSelectJob"
      />
    </template>
  </MainContainer>
</template>
<style lang="scss">
.left-arrow-box {
  margin-right: 10px;
}
.home-details-header {
  .home-header-content {
    padding-left: 20px;
  }
}
.home-details-box {
  padding-bottom: 40px;

  .hdetails-card-p {
    padding: 16px 20px;
  }

  .hdetails-card-header {
    border-bottom: $mian-style-border;

    .hdetails-card-tit {
      font-size: 14px;
      font-weight: 500;
      color: #0d0d0d;
      line-height: 1.1;
    }

    .hdetails-card-more {
      font-size: 13px;
      color: #8c8c8c;
      line-height: 1.1;
    }
  }

  .home-details-btn-box {
    margin-top: 20px;
    padding: 0 6px;
  }

  .home-pay-class-box {
    background-color: #fff;
    margin-top: 8px;
    border-radius: 8px;

    .home-pay-class-content {
      padding: 20px 0 4px 8px;
      flex-wrap: wrap;
      -ms-flex-wrap: wrap;

      .pay-class-item {
        width: calc(100% / 3);
        margin-bottom: 16px;
        padding-left: 20px;
      }
    }
  }

  .home-staff-box {
    background-color: #fff;
    margin-top: $mian-content-px;
    border-radius: 8px;

    .home-staff-content {
      .home-staff-item {
        padding: 20px 28px 20px 34px;
        border-bottom: $mian-style-border;

        &:last-child {
          border-bottom: 0;
        }

        .home-staff-tr,
        .home-staff-br {
          min-width: 40%;
          width: 40%;
        }

        .home-staff-tl,
        .home-staff-bl {
          min-width: 60%;
          width: 60%;
        }

        .home-staff-t {
          align-items: flex-end;

          .home-staff-img {
            width: 28px;
            height: 28px;
            display: block;
            object-fit: cover;
            -o-object-fit: cover;
            border-radius: 100%;
          }

          .home-staff-name {
            font-size: 15px;
            line-height: 1.1;
            font-weight: 600;
            margin-top: 8px;
            color: #0d0d0d;
          }
        }

        .home-staff-b {
          margin-top: 16px;
        }
      }
    }
  }

  .hdetails-member-item {
    span {
      &:nth-child(1) {
        color: #0d0d0d;
        font-size: 15px;
      }
      &:nth-child(2) {
        font-size: 11px;
        color: #999999;
        font-weight: 600;
        float: left;
        margin-left: 4px;
        margin-top: 1px;
      }
    }
  }
}
</style>
