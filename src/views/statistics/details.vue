<script setup lang="ts">
import dayjs from "dayjs";
import { ref, computed, reactive, onMounted, onActivated } from "vue";
import { useI18n } from "@/hooks/useI18n";
import TabHeader from "@/components/TabHeader.vue";
import { useRoute } from "vue-router";
import StatisticTotal from "./components/StatisticTotal.vue";
import NewsItem from "@/views/news/components/NewsItem.vue";
import {
  staticPayApi,
  staticImprestApi,
  staticUseCarApi,
} from "@/api/statistic";
import { useConfigBaseInfo } from "@/hooks/useConfigBaseInfo";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { stringSubstring, FormatTime } from "@/utils";
import { useLoading } from "@/hooks/useLoading";

defineOptions({
  name: "StatisticDetails",
});
const { t } = useI18n();
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const route = useRoute();
// pageTp 1: 支付， 2：备用金  3：出车
const pageTp = ref<any>(route.query.pageTp);
const feePopoverRef = ref<any>(null);
const feeSecPopoverRef = ref<any>(null);
const carNoPopRef = ref<any>(null);
const staffPopoverRef = ref<any>(null);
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
const changeSelect = async (
  val: any,
  key: "home" | "staff" | "type" | "member" | "secType" | "carNo"
) => {
  screenVal[key] = val;
  if (key === "home") {
    screenVal.staff = {
      text: t("base.screen.allStaff"),
      value: 0,
    };
    screenVal.member = {
      text: "人员",
      value: 0,
    };
    screenVal.type = {
      text: t("base.screen.allType"),
      value: 0,
      type: 0,
    };
    screenVal.secType = {
      text: "二级费用",
      value: 0,
    };
    screenVal.carNo = {
      text: "车牌",
      value: 0,
    };
    if (pageTp.value === "1") {
      getMemberList();
    } else {
      getStaffList();
    }
    getFeeOption(screenVal[key].value);
    feeSecOption.value = [
      {
        text: "二级费用",
        value: 0,
      },
    ];
    carNoOption.value = [
      {
        text: "车牌",
        value: 0,
      },
    ];
  }
  if (key === "type") {
    getSecClassily(screenVal.home.value, val.value);
    screenVal.secType = {
      text: "二级费用",
      value: 0,
    };
    screenVal.carNo = {
      text: "车牌",
      value: 0,
    };
    feeSecOption.value = [
      {
        text: "二级费用",
        value: 0,
      },
    ];
    carNoOption.value = [
      {
        text: "车牌",
        value: 0,
      },
    ];
    if (val.type === 1) {
      getCarNoLs(screenVal.home.value);
    }
  }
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
      homeId: screenVal.home.value,
      selectTime: Math.floor(pagination.curTime / 1000),
      selectTimeTyp: curValue.value,
      startTime: dayjs(pagination.curTime).startOf("day").unix(),
      endTime: dayjs(pagination.curTime).endOf("day").unix(),
      expenseDetailId: screenVal.secType.value,
      identifyId:
        pageTp.value === "1" ? screenVal.member.value : screenVal.staff.value,
    };
    if (Number(pageTp.value) === 1) {
      params.expenseTypeId = screenVal.type.value;
    }
    if (screenVal.type.type === 1) {
      params.carId = screenVal.carNo.value;
    }
    const api =
      Number(pageTp.value) === 1
        ? staticPayApi
        : Number(pageTp.value) === 2
          ? staticImprestApi
          : staticUseCarApi;
    api(params)
      .then((res) => {
        if (res.code === 0) {
          const arr = res.data.list.map((item) => ({
            id: item.id,
            title: item.title,
            value:
              Number(pageTp.value) === 3
                ? item.useCarTime
                : Number(pageTp.value) === 2
                  ? item.amount
                  : item.payMoney,
            type: Number(pageTp.value) === 3 ? "time" : "price",
            currencyType: item.currency,
            pic: item.identifyAvatar,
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
          pagination.allPayMoney =
            Number(pageTp.value) === 3
              ? res.data.allUseCarTime
              : Number(pageTp.value) === 2
                ? res.data.allAmount
                : res.data.allPayMoney;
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
const {
  homeSelectData,
  hTabData,
  feeOption,
  screenVal,
  curValue,
  carTabData,
  imprestTabData,
  staffOption,
  feeSecOption,
  carNoOption,
  getMemberList,
  getStaffList,
  getFeeOption,
  getSecClassily,
  getCarNoLs,
  memberOption,
  pageLoading,
} = useConfigBaseInfo({
  loadList: async () => {
    pagination.page = 1;
    await getList();
  },
  type: pageTp.value,
});

const gotoPage = (data: any) => {
  window.sessionStorage.setItem(
    "statisticDetails",
    JSON.stringify({
      staff: pageTp.value === "1" ? screenVal.member : screenVal.staff,
      fee: screenVal.type,
      home: screenVal.home,
      carNo: screenVal.carNo,
      secType: screenVal.secType,
      time: pagination.curTime,
      tabVal: curValue.value,
    })
  );
  if (Number(pageTp.value) === 1 || Number(pageTp.value) === 3) {
    pushName("PayDetails", {
      id: data.id,
    });
  } else if (Number(pageTp.value) === 2) {
    // pushName('ImpDetails', {
    //   id: data.id
    // })
    pushName("NewsDetails", {
      id: data.id,
      tp: data.typ,
      pgTp: 1,
    });
  }
};
const gotoWordOvertimeStatic = () => {
  window.sessionStorage.setItem(
    "statisticDetails",
    JSON.stringify({
      staff: screenVal.staff,
      home: screenVal.home,
      carNo: screenVal.carNo,
      secType: screenVal.secType,
      time: pagination.curTime,
      tabVal: curValue.value,
    })
  );
  pushName("WorkOvertime");
};
const changeTab = async (val: number) => {
  curValue.value = val;
  pagination.page = 1;
  showLoading();
  await refreshList();
  closeLoading();
};
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = async () => {
  pagination.page = 1;
  await getList();
};
const selectTime = async (time: string) => {
  pagination.curTime = new Date(time).getTime();
  pagination.page = 1;
  showLoading();
  await getList();
  closeLoading();
};
const taggleFeePopover = () => {
  feePopoverRef.value.visiblePopover();
};
const taggleFeeSecPopover = () => {
  feeSecPopoverRef.value.visiblePopover();
};
const taggleCarNoPopover = () => {
  carNoPopRef.value.visiblePopover();
};
const taggleStaffPopover = () => {
  staffPopoverRef.value.visiblePopover();
};
onActivated(() => {
  if (route.query.qtime) {
    pagination.curTime = Number(route.query.qtime);
  }
  if (route.query.qtab) {
    curValue.value = Number(route.query.qtab);
  }
  const currPageTp = route.query.pageTp;
  if (currPageTp !== pageTp.value) {
    pageTp.value = currPageTp;
    pageLoading.value = true;
  }
  const sticDetailsSession = window.sessionStorage.getItem("statisticDetails");
  if (sticDetailsSession) {
    const sticDetailsSessionObj = JSON.parse(sticDetailsSession);
    if (sticDetailsSessionObj.tabVal) {
      curValue.value = sticDetailsSessionObj.tabVal;
    }
  }
  pageTp.value = route.query.pageTp;
});
onMounted(() => {
  if (route.query.qtime) {
    pagination.curTime = Number(route.query.qtime);
  }
  if (route.query.qtab) {
    curValue.value = Number(route.query.qtab);
  }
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
onActivated(() => {
  if (route.query.qtime) {
    pagination.curTime = Number(route.query.qtime);
  }
  if (route.query.qtab) {
    curValue.value = Number(route.query.qtab);
  }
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
        :tabConetnt="
          pageTp === '3'
            ? carTabData
            : pageTp === '2'
              ? imprestTabData
              : hTabData
        "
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
              <div class="item-mr-24">
                <HkPopover
                  :options="homeSelectData"
                  :value="screenVal.home.value"
                  pannelClass="stic-minw-140"
                  placement="bottom-end"
                  :offset="[0, 18]"
                  :isSelectState="true"
                  @onChange="(val: any) => changeSelect(val, 'home')"
                >
                  <template #taggleEle>
                    <div class="hk-flex hk-items-center">
                      <!-- <span class="head-select-value">{{ stringSubstring(screenVal.home.text) }}</span> -->
                      <SubstringTxt
                        :txtCls="['head-select-value']"
                        :txtVal="screenVal.home.text"
                      />
                      <SvgIcon
                        iconClass="down-select-svg"
                        size="9"
                        color="#ffffff"
                      />
                    </div>
                  </template>
                </HkPopover>
              </div>
              <!-- <div :class="{ 'item-mr-24': pageTp==='1' }">
                <HkPopover 
                  ref="staffPopoverRef"
                  trigger="manual" 
                  :options="pageTp==='1'?memberOption:staffOption" 
                  :value="screenVal[pageTp==='1'?'member':'staff'].value" 
                  pannelClass="stic-minw-140"
                  placement="bottom-end" 
                  :offset="[0, 18]" 
                  :isSplitBorder="pageTp==='1'?memberOption.length<=1?[]:[0]:staffOption.length<=1?[]:[0]" 
                  :isSelectState="true"
                  :noDataTips="`暂无${pageTp==='1'?'人员':'成员'}`"
                  @onChange="(val: any)=>changeSelect(val, pageTp==='1'?'member':'staff')">
                  <template #taggleEle>
                    <div class="hk-flex hk-items-center" @click="taggleStaffPopover">
                      <SubstringTxt :txtCls="['head-select-value']" :txtVal="screenVal[pageTp==='1'?'member':'staff'].text" />
                      <SvgIcon iconClass="down-select-svg" size="9" color="#ffffff" />
                    </div>
                  </template>
                </HkPopover>
              </div> -->
              <!-- <div v-if="pageTp==='1'">
                <HkPopover 
                  ref="feePopoverRef"
                  :options="feeOption" 
                  trigger="manual" 
                  :value="screenVal.type.value" 
                  pannelClass="stic-minw-140"
                  placement="bottom-end" 
                  :offset="[0, 18]" 
                  :isSplitBorder="[0]" 
                  :isSelectState="true"
                  noDataTips="暂无费用类型"
                  @onChange="(val: any)=>changeSelect(val, 'type')">
                  <template #taggleEle>
                    <div class="hk-flex hk-items-center" @click="taggleFeePopover">
                      <SubstringTxt :txtCls="['head-select-value']" :txtVal="screenVal.type.text" />
                      <SvgIcon iconClass="down-select-svg" size="9" color="#ffffff" />
                    </div>
                  </template>
                </HkPopover>
              </div> -->
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <template #headerStatistic>
      <StatisticTotal
        :total="pagination.total"
        :type="
          Number(pageTp) === 1
            ? 'number'
            : Number(pageTp) === 2
              ? 'imprest'
              : 'time'
        "
        :value="pagination.allPayMoney"
        :currency="pagination.currency"
        @onDescHandle="gotoWordOvertimeStatic"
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
    </template>
    <template #default="{ headerHeight }">
      <div
        class="hk-flex hk-item-center sticp-screen-box"
        :style="{ top: headerHeight + 'px' }"
      >
        <div class="sticp-screen-item hk-flex hk-items-center hk-jcenter">
          <HkPopover
            ref="staffPopoverRef"
            trigger="manual"
            :options="pageTp === '1' ? memberOption : staffOption"
            :value="screenVal[pageTp === '1' ? 'member' : 'staff'].value"
            pannelClass="stic-minw-140 sticp-screen-pop"
            placement="bottom-start"
            :offset="[0, 10]"
            :isSplitBorder="
              pageTp === '1'
                ? memberOption.length <= 1
                  ? []
                  : [0]
                : staffOption.length <= 1
                  ? []
                  : [0]
            "
            :isSelectState="true"
            :noDataTips="`暂无${pageTp === '1' ? '人员' : '成员'}`"
            @onChange="
              (val: any) =>
                changeSelect(val, pageTp === '1' ? 'member' : 'staff')
            "
          >
            <template #taggleEle>
              <div class="hk-flex hk-items-center" @click="taggleStaffPopover">
                <SubstringTxt
                  :txtCls="['head-select-value']"
                  :txtVal="screenVal[pageTp === '1' ? 'member' : 'staff'].text"
                />
                <SvgIcon
                  class="sticp-down-select-icon"
                  iconClass="down-select-svg"
                  color="#595959"
                />
              </div>
            </template>
          </HkPopover>
        </div>
        <div
          class="sticp-screen-item hk-flex hk-items-center hk-jcenter"
          v-if="pageTp === '1'"
        >
          <HkPopover
            ref="feePopoverRef"
            :options="feeOption"
            trigger="manual"
            :value="screenVal.type.value"
            pannelClass="stic-minw-140"
            placement="bottom"
            :offset="[0, 10]"
            :isSplitBorder="[0]"
            :isSelectState="true"
            noDataTips="暂无费用类型"
            @onChange="(val: any) => changeSelect(val, 'type')"
          >
            <template #taggleEle>
              <div class="hk-flex hk-items-center" @click="taggleFeePopover">
                <SubstringTxt
                  :txtCls="['head-select-value']"
                  :txtVal="screenVal.type.text"
                />
                <SvgIcon
                  class="sticp-down-select-icon"
                  iconClass="down-select-svg"
                  color="#595959"
                />
              </div>
            </template>
          </HkPopover>
        </div>
        <div
          class="sticp-screen-item hk-flex hk-items-center hk-jcenter"
          v-if="pageTp === '1'"
        >
          <HkPopover
            ref="feeSecPopoverRef"
            :options="feeSecOption"
            trigger="manual"
            :value="screenVal.secType.value"
            pannelClass="stic-minw-140"
            placement="bottom-end"
            :offset="[0, 10]"
            :isSplitBorder="[0]"
            :isSelectState="true"
            noDataTips="暂无二级费用类型"
            @onChange="(val: any) => changeSelect(val, 'secType')"
          >
            <template #taggleEle>
              <div class="hk-flex hk-items-center" @click="taggleFeeSecPopover">
                <SubstringTxt
                  :txtCls="['head-select-value']"
                  :txtVal="screenVal.secType.text"
                />
                <SvgIcon
                  class="sticp-down-select-icon"
                  iconClass="down-select-svg"
                  color="#595959"
                />
              </div>
            </template>
          </HkPopover>
        </div>
        <div
          class="sticp-screen-item hk-flex hk-items-center hk-jcenter"
          v-if="screenVal.type.type === 1"
        >
          <HkPopover
            ref="carNoPopRef"
            :options="carNoOption"
            trigger="manual"
            :value="screenVal.carNo.value"
            pannelClass="stic-minw-140"
            placement="bottom-end"
            :offset="[0, 10]"
            :isSplitBorder="[0]"
            :isSelectState="true"
            noDataTips="暂无车牌"
            @onChange="(val: any) => changeSelect(val, 'carNo')"
          >
            <template #taggleEle>
              <div class="hk-flex hk-items-center" @click="taggleCarNoPopover">
                <SubstringTxt
                  :txtCls="['head-select-value']"
                  :txtVal="screenVal.carNo.text"
                />
                <SvgIcon
                  class="sticp-down-select-icon"
                  iconClass="down-select-svg"
                  color="#595959"
                />
              </div>
            </template>
          </HkPopover>
        </div>
      </div>
      <div class="stic-details-list sticp-details-list stic-details-list-pt">
        <DownRefresh
          ref="downRefreshRef"
          :dataList="dataList"
          :pagination="pagination"
          @onRefresh="refreshList"
          @onLoad="loadMoreData"
        >
          <template #default="{ data }">
            <NewsItem
              :data="data"
              :valColorClass="
                data.typ === 7 || data.typ === 6
                  ? ['val-color-yellow']
                  : data.typ === 5
                    ? ['val-color-blue']
                    : []
              "
              @click="gotoPage(data)"
            ></NewsItem>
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
      .item-mr-24 {
        margin-right: 8px;
      }
      .item-mr-20 {
        margin-right: 20px;
      }

      .item-mr-16 {
        margin-right: 16px;
      }

      .head-select-value {
        font-size: 13px;
        line-height: 1;
        color: #fff;
        margin-right: 2px;
        display: inline-block;
        width: 63px;
        max-width: 63px;
        white-space: nowrap;
        text-align: right;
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
.stic-details-list-pt {
  padding-top: 44px;
}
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
.sticp-screen-box {
  position: fixed;
  max-width: calc($main-max-w - 16px);
  width: calc(100% - 16px);
  z-index: 99;
  left: 50%;
  border-radius: 8px;
  height: 36px;
  margin-bottom: 8px;
  transform: translateX(-50%);
  background-color: #fff;
  .sticp-screen-item {
    flex: 1;
    max-width: 33.33%;
  }
}
.sticp-screen-pop {
  &.hk-popover-content {
    .hk-popover-ul {
      max-height: 215px;
    }
  }
}
.sticp-down-select-icon {
  width: 8px !important;
  height: 8px !important;
  margin-left: 4px;
}
</style>
