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
import { useLoading } from "@/hooks/useLoading";

const { t } = useI18n();
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const route = useRoute();
// pageTp 1: 支付， 2：备用金  3：出车
const pageTp = ref<any>(route.query.pageTp);
const userStore = useUserStore();
const dataList = ref<any>([]);
const feePopoverRef = ref<any>(null);
const downRefreshRef = ref<any>(null);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: new Date().getTime(),
  allPayMoney: 0,
  currency: "",
});
const { showLoading, closeLoading } = useLoading();

const changeSelect = async (val: any, key: "home" | "staff" | "type") => {
  screenVal[key] = val;
  pagination.page = 1;
  showLoading();
  await getList();
  closeLoading();
};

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
      expenseTypeId: screenVal.type.value,
    };
    // const api = Number(pageTp.value) === 1?staticPayApi:Number(pageTp.value) === 2?staticImprestApi:staticUseCarApi
    staticPayApi(params)
      .then((res) => {
        if (res.code === 0) {
          const arr = res.data.list.map((item) => ({
            id: item.id,
            title: item.title,
            value: item.payMoney,
            type: "price",
            currencyType: item.currency,
            pic: item.identifyAvatar,
            applyState: item.status,
            active: false,
            homeName: item.homeName,
            identifyName: item.identifyName,
            applicationTime: item.applicationTime,
            status: item.status,
          }));
          if (params.page === 1) {
            dataList.value = arr;
          } else {
            dataList.value.push(...arr);
          }
          pagination.total = res.data.total;
          pagination.allPayMoney = res.data.allPayMoney;
          pagination.currency = res.data.currency;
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
const { hTabData, feeOption, screenVal, curValue, pageLoading } =
  useConfigBaseInfo({
    loadList: async () => {
      pagination.page = 1;
      await getList();
    },
  });

const gotoPage = (data: any) => {
  window.sessionStorage.setItem(
    "statisticDetails",
    JSON.stringify({
      fee: screenVal.type,
      time: pagination.curTime,
      tabVal: curValue.value,
    })
  );
  pushName("StfRecordDetails", {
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
const taggleJobPopover = () => {
  feePopoverRef.value.visiblePopover();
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
        :tabConetnt="hTabData"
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
            <div class="screen-item">
              <HkPopover
                ref="feePopoverRef"
                trigger="manual"
                :options="feeOption"
                :value="screenVal.type.value"
                pannelClass="stic-minw-140"
                placement="bottom-end"
                :offset="[0, 18]"
                :isSplitBorder="[0]"
                :isSelectState="true"
                noDataTips="暂无费用类型"
                @onChange="(val: any) => changeSelect(val, 'type')"
              >
                <template #taggleEle>
                  <div
                    class="hk-flex hk-items-center"
                    @click="taggleJobPopover"
                  >
                    <span class="head-select-value">{{
                      screenVal.type.text
                    }}</span>
                    <SvgIcon
                      iconClass="down-select-svg"
                      size="9"
                      color="#0d0d0d"
                    />
                  </div>
                </template>
              </HkPopover>
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <template #headerStatistic>
      <StatisticTotal
        :total="pagination.total"
        type="number"
        :value="pagination.allPayMoney"
        :currency="pagination.currency"
      />
    </template>
    <template #default>
      <div class="stic-details-list">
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
</style>
