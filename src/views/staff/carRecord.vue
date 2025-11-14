<script setup lang="ts">
import dayjs from "dayjs";
import { ref, computed, reactive, onMounted } from "vue";
import { useI18n } from "@/hooks/useI18n";
import TabHeader from "@/components/TabHeader.vue";
import { useRoute } from "vue-router";
import StatisticTotal from "@/views/statistics/components/StatisticTotal.vue";
import NewsItem from "@/views/news/components/NewsItem.vue";
import {
  staticPayApi,
  staticImprestApi,
  staticUseCarApi,
} from "@/api/statistic";
import { useConfigBaseInfo } from "@/hooks/useConfigBaseInfo";
import { useHkToast } from "@/hooks/useHkToast";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import { FormatTime } from "@/utils";
import { useLoading } from "@/hooks/useLoading";

const { t } = useI18n();

const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();
const route = useRoute();
// pageTp 1: 支付， 2：备用金  3：出车
const pageTp = ref<any>(route.query.pageTp);
const userStore = useUserStore();
const dataList = ref<any>([]);
const downRefreshRef = ref<any>(null);
const staffCarWorkOvertime = ref<any>(null);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: new Date().getTime(),
  allPayMoney: 0,
  currency: "",
});
const { showLoading, closeLoading } = useLoading();
const getList = () => {
  return new Promise((resolve) => {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      homeId: userStore.userInfo.homeId,
      selectTime: Math.floor(pagination.curTime / 1000),
      selectTimeTyp: curValue.value,
      startTime: dayjs(pagination.curTime).startOf("day").unix(),
      endTime: dayjs(pagination.curTime).endOf("day").unix(),
      identifyId: userStore.userInfo.identifyId,
      expenseTypeId: 0,
    };
    // const api = Number(pageTp.value) === 1?staticPayApi:Number(pageTp.value) === 2?staticImprestApi:staticUseCarApi
    staticUseCarApi(params)
      .then((res) => {
        if (res.code === 0) {
          const arr = res.data.list.map((item) => ({
            id: item.id,
            title: item.title,
            value: item.useCarTime,
            type: "time",
            currencyType: item.currency,
            pic: item.identifyAvatar,
            applyState: item.status,
            active: false,
            homeName: item.homeName,
            identifyName: item.identifyName,
            applicationTime: item.applicationTime,
            endTime: item.endTime,
            startTime: item.startTime,
            typ: item.typ,
            status: item.status,
          }));
          if (params.page === 1) {
            dataList.value = arr;
          } else {
            dataList.value.push(...arr);
          }
          pagination.total = res.data.total;
          pagination.allPayMoney = res.data.allUseCarTime;
          pagination.currency = res.data.currency;
          staffCarWorkOvertime.value = res.data.overtimeUseCarTime;
        } else {
          hkMessage(res.msg);
        }
      })
      .finally(() => {
        downRefreshRef.value?.taggleRefreshState("isLoading", false);
        downRefreshRef.value?.taggleRefreshState("loading", false);
        resolve(true);
      });
  });
};
const refreshList = async () => {
  pagination.page = 1;
  await getList();
};
const { carTabData, curValue, pageLoading } = useConfigBaseInfo({
  loadList: async () => {
    pagination.page = 1;
    await getList();
  },
});
const gotoWordOvertimeStatic = () => {
  window.sessionStorage.setItem(
    "statisticDetails",
    JSON.stringify({
      staff: { text: "", value: userStore.userInfo.identifyId },
      home: { text: "", value: userStore.userInfo.homeId },
      time: pagination.curTime,
      tabVal: curValue.value,
    })
  );
  pushName("WorkOvertime");
};
const gotoPage = (data: any) => {
  window.sessionStorage.setItem(
    "statisticDetails",
    JSON.stringify({
      time: pagination.curTime,
      tabVal: curValue.value,
    })
  );
  pushName("UseCarDeatils", {
    id: data.id,
  });
};
const changeTab = async (val: number) => {
  curValue.value = val;
  showLoading();
  await refreshList();
  closeLoading();
};
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const selectTime = async (time: string) => {
  pagination.curTime = new Date(time).getTime();
  pagination.page = 1;
  showLoading();
  await getList();
  closeLoading();
};
onMounted(() => {
  const sticDetailsSession = window.sessionStorage.getItem("statisticDetails");
  if (sticDetailsSession) {
    const sticDetailsSessionObj = JSON.parse(sticDetailsSession);
    if (sticDetailsSessionObj.time) {
      pagination.curTime = sticDetailsSessionObj.time;
    }
    if (sticDetailsSessionObj.tabVal) {
      curValue.value = sticDetailsSessionObj.tabVal;
    }
  }
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <TabHeader
        :curValue="curValue"
        :tabConetnt="carTabData"
        @onChange="changeTab"
      />
    </template>
    <template #headerScreen>
      <div class="stic-details-box">
        <SecondHeader :exitStatistic="true">
          <div class="screen-box hk-flex hk-jbetween hk-w-full">
            <div class="screen-item">
              <MonthSelect
                @onTimeChange="selectTime"
                :value="pagination.curTime"
                :dateType="curValue"
              />
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <template #headerStatistic>
      <div class="stic-details-box">
        <StatisticTotal
          :total="pagination.total"
          type="time"
          :value="pagination.allPayMoney"
          :currency="pagination.currency"
        >
          <template #desc v-if="staffCarWorkOvertime && curValue === 2">
            <span class="statistic-total-desc"
              >(加班：<span @click="gotoWordOvertimeStatic">{{
                FormatTime(staffCarWorkOvertime)
              }}</span>
              >)</span
            >
          </template>
        </StatisticTotal>
      </div>
    </template>
    <template #default>
      <div class="stic-details-list sticp-details-list">
        <DownRefresh
          ref="downRefreshRef"
          :dataList="dataList"
          :pagination="pagination"
          @onRefresh="refreshList"
          @onLoad="loadMoreData"
        >
          <template #default="{ data }">
            <NewsItem :data="data" @click="gotoPage(data)"></NewsItem>
          </template>
        </DownRefresh>
      </div>
    </template>
  </MainContainer>
</template>
<style lang="scss">
.stic-minw-140 {
  min-width: 140px;
}
.stic-details-box {
  .screen-box {
    padding: 0 20px;
    .screen-item {
      display: flex;
      display: -webkit-flex;
      align-items: center;
      justify-content: center;

      .item-mr-28 {
        margin-right: 28px;
      }

      .item-mr-20 {
        margin-right: 20px;
      }

      .item-mr-16 {
        margin-right: 16px;
      }

      .head-select-value {
        font-size: 12px;
        line-height: 1.1;
        margin-right: 4px;
      }
    }
  }
  .second-header-btm {
    display: none;
  }
}
// .stic-details-list{
//   padding-top: 228px;
// }
.sticp-details-list {
  .hk-empty-box {
    transform: translate(-50%, 0);
  }
}
.statistic-total-desc {
  font-size: 12px;
  font-weight: 400;
  color: #fff;
  margin-top: 7px;
}
</style>
