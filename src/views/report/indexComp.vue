<script lang="ts" setup>
import { ref, computed, reactive, onMounted, nextTick } from "vue";
import { useRoute } from "vue-router";
import dayjs from "dayjs";
import { useI18n } from "@/hooks/useI18n";
import { useUserStore } from "@/stores/modules/user";
import { useHkToast } from "@/hooks/useHkToast";
import {
  staticPayApi,
  staticImprestApi,
  staticUseCarApi,
} from "@/api/statistic";
import { leaveListAPi } from "@/api/leave";

import { stringSubstring } from "@/utils";
import { usePageRoute } from "@/hooks/usePageRoute";
import HeaderTit from "@/layout/HeaderTit.vue";
import { usePageLoading } from "@/hooks/usePageLoading";
import { FormatPriceNum, FormatTime } from "@/utils";
import ReportFilterIcon from "@/assets/svg/report-filter-icon.svg";
import ReportFilterActiveIcon from "@/assets/svg/report-filter-active-icon.svg";
import CloseIcon from "@/assets/svg/close-icon.svg";
import ReportItem from "./components/item.vue";
import FilterDraw, { type FilterItem } from "./components/filterDraw.vue";
import { useGlobalData } from "@/hooks/useGlobalData";
import { usePromise } from "@/hooks/usePromise";

const { isStaff, /** gainIsPromise, isSupperStockholder, */ isHk } =
  usePromise();
const { t } = useI18n();
const downRefreshRef = ref<any>(null);
const filterDrawRef = ref<InstanceType<typeof FilterDraw>>();
const reportMainContentPosiRef = ref<any>(null);
const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();
const userStore = useUserStore();
const isJump = ref<boolean>(false);
const scrollTop = ref<number>(0);
const dataList = ref<any>({
  1: null,
  2: null,
  3: null,
});
const listLoadingMap = ref<any>({
  1: false,
  2: false,
  3: false,
});
const typeList = computed(() => {
  return [
    {
      name: "支出",
      value: 1,
    },
    {
      name: "打卡",
      value: 2,
    },
    // {
    //   name: "请假",
    //   value: 3,
    // },
    {
      name: "备用金",
      value: 4,
    },
  ];
});
const route = useRoute();
const staticData = reactive({
  num: 0,
  val: 0,
});
const staffCarWorkOvertime = ref<any>(null);
const normalUseCarTime = ref<number>(0);
const totalInfo = computed(() => {
  switch (pagination.type) {
    case 1:
      return {
        api: staticPayApi,
        totalNum: `共支出${staticData.num}笔， 合计`,
        totalSecondNum: FormatPriceNum(staticData.val, true),
        totalValueKey: "allPayMoney",
        routeName: "StfRecordDetails",
        otherQuery: {
          tp: 1,
        },
      };
    case 2:
      return {
        api: staticUseCarApi,
        totalNum: `共打卡${staticData.num}次， 合计`,
        totalSecondNum: FormatTime(staticData.val),
        totalValueKey: "allUseCarTime",
        routeName: "HandleCarDetails",
      };
    case 3:
      return {
        api: leaveListAPi,
        totalNum: `请假合计`,
        totalSecondNum: `${staticData.num}次`,
        totalValueKey: "",
        routeName: "ImpLeaveDetails",
      };
    case 4:
      return {
        api: staticImprestApi,
        totalNum: `共预支${staticData.num}笔， 合计`,
        totalSecondNum: FormatPriceNum(staticData.val, true),
        totalValueKey: "allAmount",
        routeName: "StaffImpDetails",
      };
    default:
      return {
        api: null,
        totalNum: 0,
        totalSecondNum: 0,
        totalValueKey: "",
        routeName: "",
      };
  }
});
const cacheTotalNum = ref<{
  [key: number]: {
    num: number;
    val: number;
    currency: string;
  };
}>({});

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: Date.now(),
  allPayMoney: 0,
  currency: "JPY",
  type: 1 as any,
});

const selectTimeOption = ref<{
  type?: 1 | 2 | 3;
  date?: number;
  startDate?: number;
  endDate?: number;
}>({
  type: 2,
  date: Date.now(),
  startDate: undefined,
  endDate: undefined,
});

const filterInfo = ref<{
  categoryDesc?: number;
  carId?: number;
  identifyId?: number;
  [key: string]: any;
}>({
  categoryDesc: 0,
});

const filterList = computed(() => {
  let list = [];
  if (filterInfo.value.categoryDesc) {
    let firstCategory = "";
    if (filterInfo.value.categoryName && filterInfo.value.categoryDescName) {
      firstCategory = filterInfo.value.categoryName + " - ";
    }
    list.push({
      label: firstCategory + filterInfo.value.categoryDescName,
      value: filterInfo.value.categoryDesc,
      type: "category",
    });
  }
  if (filterInfo.value.carId) {
    list.push({
      label: filterInfo.value.carName,
      value: filterInfo.value.carId,
      type: "car",
    });
  }
  if (filterInfo.value.identifyId) {
    list.push({
      label: filterInfo.value.identifyName,
      value: filterInfo.value.identifyId,
      type: "member",
    });
  }
  return list;
});

const showFilter = computed(() => {
  const baseFilter = ["time"];

  if (isStaff.value) {
    baseFilter.push("category");
  } else {
    if (pagination.type === 1) {
      baseFilter.push("category", "member");
    } else {
      baseFilter.push("member");
    }
  }
  return baseFilter as FilterItem[];
});

const removeFilter = (item: any) => {
  if (item.type === "category") {
    filterInfo.value.categoryDesc = 0;
    filterInfo.value.categoryDescName = "";
    filterDrawRef.value?.taggleResetCategory();
  }
  if (item.type === "car") {
    filterInfo.value.carId = 0;
    filterInfo.value.carName = "";
    filterDrawRef.value?.taggleResetCarNo();
  }
  if (item.type === "member") {
    filterInfo.value.identifyId = 0;
    filterInfo.value.identifyName = "";
    filterDrawRef.value?.taggleResetMember();
  }
  getList();
};
const abortControllerRef = ref<AbortController>();
const listAbortControllerRef = ref<AbortController>();

const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: async () => {
    await initData();
    if (isJump.value) {
      if (scrollTop.value) {
        const target = reportMainContentPosiRef.value as HTMLDivElement;
        nextTick(() => {
          // target.scrollTop = 1;
          // // ② 再触发一次同步重排，让 WebKit 重建滚动缓存
          // target.style.overflow = "hidden";
          // target.offsetHeight; // 强制重排
          // target.style.overflow = "auto";
          setTimeout(() => {
            target.scrollTop = scrollTop.value;
          }, 0);
          target.classList.add("ios-fix");
          // target.addEventListener(
          //   "touchstart",
          //   () => {
          //     target.scrollTop ||= 1;
          //   },
          //   { passive: true, once: true }
          // );
        });
        setTimeout(() => {
          if (target.scrollTop !== scrollTop.value) {
            target.scrollTop = scrollTop.value;
          }
        }, 80);
      }
      return;
    }
    pagination.page = 1;
    getList(() => {
      nextTick(() => {
        endPageLoading();
      });
    });
    filterDrawRef.value?.initOptions(abortControllerRef.value);
  },
  deactivatedAction: () => {
    endPageLoading();
    abortControllerRef.value?.abort();
    listAbortControllerRef.value?.abort();
  },
});
const changeType = async (val: any) => {
  if (pagination.type === val) return;
  cacheTotalNum.value[pagination.type] = {
    num: staticData.num,
    val: staticData.val,
    currency: pagination.currency,
  };
  listAbortControllerRef.value?.abort();
  listAbortControllerRef.value = new AbortController();
  pagination.type = val;
  pagination.page = 1;
  staticData.num = cacheTotalNum.value[val]?.num || 0;
  staticData.val = cacheTotalNum.value[val]?.val || 0;
  pagination.currency = cacheTotalNum.value[val]?.currency || "";
  if (pagination.type !== 1) {
    filterInfo.value.categoryDesc = 0;
    filterInfo.value.categoryDescName = "";
    filterInfo.value.carId = 0;
    filterInfo.value.carName = "";
    filterDrawRef.value?.taggleResetCategory();
    filterDrawRef.value?.taggleResetCarNo();
  }
  getList();
};

const getList = (cb?: any) => {
  let startTime, endTime;
  if (selectTimeOption.value.type === 1) {
    startTime = dayjs(selectTimeOption.value.date).startOf("year").unix();
    endTime = dayjs(selectTimeOption.value.date).endOf("year").unix();
  } else if (selectTimeOption.value.type === 2) {
    startTime = dayjs(selectTimeOption.value.date).startOf("month").unix();
    endTime = dayjs(selectTimeOption.value.date).endOf("month").unix();
  } else if (selectTimeOption.value.type === 3) {
    startTime = selectTimeOption.value.startDate
      ? dayjs(selectTimeOption.value.startDate).startOf("day").unix()
      : undefined;
    endTime = selectTimeOption.value.endDate
      ? dayjs(selectTimeOption.value.endDate).endOf("day").unix()
      : undefined;
  }
  const params: any = {
    expenseTypeId: filterInfo.value.categoryDesc, // 支出类型ID
    startTime,
    endTime,
    page: pagination.page,
    pageSize: pagination.pageSize,
    selectTime: Math.floor(pagination.curTime / 1000),
    selectTimeTyp: selectTimeOption.value.type,
    identifyId: filterInfo.value.identifyId,
    carId: filterInfo.value.carId,
  };
  if (pagination.type === 3) {
    params.typ = isStaff.value ? 1 : 2;
  }
  const _type = pagination.type;
  const api = totalInfo.value.api;
  if (api) {
    if (pagination.page === 1) {
      iosAdaScrollToTop();
      listLoadingMap.value[_type] = true;
    }
    api(params, {
      abortController: listAbortControllerRef.value,
      await: 300,
    })
      .then((res) => {
        if (res.code !== 0) {
          hkMessage(res.msg);
          return;
        }
        const arr = res.data.list.map((item: any) => ({
          id: item.id,
          title: item.title,
          amount: _type === 1 ? item.payMoney : item.amount,
          currency: item.currency,
          status: item.status,
          by: item.identifyName,
          company: item.homeName,
          time: item.applicationTime,
          startTime: item.startTime,
          endTime: item.endTime,
          clockTime: item.useCarTime,
          icon: item.icon,
          type: item.typ,
        }));
        if (params.page === 1) {
          dataList.value[_type] = arr;
        } else {
          dataList.value[_type].push(...arr);
        }
        staticData.num = res.data.total;
        staticData.val = (res.data as any)[totalInfo.value.totalValueKey];
        pagination.currency = (res.data as any).currency ?? "";
        pagination.total = res.data.total;
        if (_type === 2) {
          staffCarWorkOvertime.value = (res.data as any).overtimeUseCarTime;
          normalUseCarTime.value = (res.data as any).normalUseCarTime;
        }
      })
      .finally(() => {
        downRefreshRef.value?.taggleRefreshState("isLoading", false);
        downRefreshRef.value?.taggleRefreshState("loading", false);
        listLoadingMap.value[_type] = false;
        cb && cb();
      });
  } else {
    cb && cb();
    downRefreshRef.value?.taggleRefreshState("isLoading", false);
    downRefreshRef.value?.taggleRefreshState("loading", false);
  }
};
const cacheFilterInfo = (isJump: boolean = false) => {
  if (isJump) {
    scrollTop.value = reportMainContentPosiRef.value.scrollTop;
    console.log("===== scrollTop", scrollTop.value);
  } else {
    scrollTop.value = 0;
  }
  window.sessionStorage.setItem(
    "report",
    JSON.stringify({
      time: pagination.curTime,
      type: pagination.type,
      filterInfo: filterInfo.value,
      selectTimeOption: selectTimeOption.value,
      isJump: isJump,
      scrollTop: scrollTop.value,
    })
  );
};
const gotoPage = (data: any) => {
  cacheFilterInfo(true);
  let param: any = {
    id: data.id,
  };
  if (totalInfo.value.otherQuery) {
    param = { ...param, ...totalInfo.value.otherQuery };
  }
  if (totalInfo.value.routeName === "StaffImpDetails") {
    param = { ...param, applyTp: data.typ };
  }
  pushName(totalInfo.value.routeName, param);
};
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = () => {
  pagination.page = 1;
  getList();
};
const toListRefresh = () => {
  refreshList();
};
const changeTime = (val: {
  type?: 1 | 2 | 3;
  date?: number;
  startDate?: number;
  endDate?: number;
}) => {
  selectTimeOption.value = val;
  pagination.page = 1;

  getList(() => {
    endPageLoading();
  });
};
const resetFilter = () => {
  filterInfo.value = {};
  filterDrawRef.value?.taggleReset();
  pagination.page = 1;
  getList(() => {
    endPageLoading();
  });
};

// 初始化数据
const initData = async () => {
  abortControllerRef.value = new AbortController();
  listAbortControllerRef.value = new AbortController();
  pagination.type = Number(route.query.type || 1);
  filterInfo.value = {};
  filterDrawRef.value?.taggleReset();
  if (route.query.org) {
    // const groupAll = await getGroupAndChildAll();
    const groupAll: any[] = [];
    const orgList = groupAll.reduce((acc: any, curr: any) => {
      if (curr.list) {
        acc.push(...curr.list);
      } else {
        acc.push(curr);
      }
      return acc;
    }, []);
    const org = orgList.find(
      (item: any) => item.value === Number(route.query.org)
    );

    filterInfo.value.org = Number(route.query.org);
    filterInfo.value.orgName = org?.text;
  }
  if (route.query.time) {
    selectTimeOption.value.type = route.query.timeType
      ? (+route.query.timeType as 1 | 2)
      : 2;
    selectTimeOption.value.date =
      dayjs(route.query.time as string).unix() * 1000;
  } else {
    selectTimeOption.value.type = 2;
    selectTimeOption.value.date = Date.now();
  }

  if (route.query.startTime && route.query.endTime) {
    selectTimeOption.value.type = 3;
    selectTimeOption.value.startDate =
      dayjs(route.query.startTime as string).unix() * 1000;
    selectTimeOption.value.endDate =
      dayjs(route.query.endTime as string).unix() * 1000;
  }

  if (route.query.category) {
    filterInfo.value.categoryDesc = +route.query.category;
    filterInfo.value.categoryDescName = route.query.categoryName;
  }
  if (route.query.identifyId) {
    filterInfo.value.identifyId = +route.query.identifyId;
    filterInfo.value.identifyName = route.query.identifyName;
  }
  let newsStorage: any = window.sessionStorage.getItem("report");
  if (newsStorage) {
    newsStorage = JSON.parse(newsStorage);
    pagination.curTime = newsStorage.time;
    pagination.type = newsStorage.type;
    filterInfo.value = newsStorage.filterInfo;
    selectTimeOption.value = newsStorage.selectTimeOption;

    window.sessionStorage.removeItem("report");
  }
  isJump.value = !!newsStorage?.isJump;
  scrollTop.value = newsStorage?.scrollTop || 0;
  initFilterDraw();
};

// 初始化筛选器
const initFilterDraw = async () => {
  if (selectTimeOption.value.date && selectTimeOption.value.type) {
    filterDrawRef.value?.taggleSetTime(
      selectTimeOption.value.type === 3
        ? {
            type: 3,
            date: [
              selectTimeOption.value.startDate || 0,
              selectTimeOption.value.endDate || 0,
            ],
          }
        : {
            type: selectTimeOption.value.type as 1 | 2,
            date: selectTimeOption.value.date as number,
          }
    );
  }
  if (filterInfo.value.categoryDesc) {
    filterDrawRef.value?.taggleResetCategory({
      value: filterInfo.value.categoryDesc,
      text: filterInfo.value.categoryDescName,
      fText: filterInfo.value.categoryName,
      fValue: filterInfo.value.category,
    });
  }
  if (filterInfo.value.carId) {
    filterDrawRef.value?.taggleResetCarNo({
      value: filterInfo.value.carId,
      text: filterInfo.value.carName,
    });
  }
  if (filterInfo.value.identifyId) {
    filterDrawRef.value?.taggleResetMember({
      value: filterInfo.value.identifyId,
      text: filterInfo.value.identifyName,
    });
  }
};

const gotoWordOvertimeStatic = () => {
  cacheFilterInfo();
  pushName("WorkOvertime", {
    time: selectTimeOption.value.date,
    id: filterInfo.value.identifyId,
  });
};

const iosAdaScrollToTop = () => {
  // 优先使用视觉视口，回退到传统方式
  // const el: any = document.querySelector(".report-main-content-posi");
  // el.scrollTop = 0;
  reportMainContentPosiRef.value.scrollTop = 0;
};

onMounted(async () => {
  await initData();
  getList(endPageLoading);
});

const confirmFilter = (val: any) => {
  console.log("-----confirmFilter-----", val);
  selectTimeOption.value = val.payTime;
  filterInfo.value = val;
  pagination.page = 1;
  getList();
};
</script>
<template>
  <MainContainer
    :exitLoading="false"
    :pageLoading="false"
    containerClass="report-container"
  >
    <template #header>
      <div class="report-header-tit-box">
        <HeaderTit comebackColor="#ffffff">
          <div class="report-header-title">统计</div>
        </HeaderTit>
        <Transition name="opacity" mode="out-in" appear>
          <div class="report-header-content" :key="pagination.type">
            <div>{{ totalInfo.totalNum }}</div>
            <div class="report-header-content-price">
              <span class="report-header-content-price-num">{{
                totalInfo.totalSecondNum
              }}</span>
              <span>{{ pagination.currency }}</span>
              <span
                v-if="
                  staffCarWorkOvertime &&
                  pagination.type === 2 &&
                  selectTimeOption.type === 2
                "
                class="statistic-total-desc"
                >(正常：<span style="padding-right: 4px">{{
                  FormatTime(normalUseCarTime)
                }}</span>
                加班：<span @click.stop="gotoWordOvertimeStatic">
                  {{ FormatTime(staffCarWorkOvertime) }}
                </span>
                >)</span
              >
            </div>
          </div>
        </Transition>
        <div class="report-main-content-tab">
          <div
            class="report-main-content-tab-left"
            @click="
              filterDrawRef?.taggleTimeVisible(true, {
                type: selectTimeOption.type as any,
                date: (selectTimeOption.date as any) || [
                  selectTimeOption.startDate,
                  selectTimeOption.endDate,
                ],
              })
            "
          >
            <!-- start 时间选择 -->
            <div v-if="selectTimeOption.type === 1">
              <div class="report-main-content-tab-left-time-top">
                {{ dayjs(selectTimeOption.date).format("YYYY") }}年
              </div>
              <div class="report-main-content-tab-left-time-bottom"></div>
            </div>
            <div v-else-if="selectTimeOption.type === 2">
              <div class="report-main-content-tab-left-time-top">
                {{ parseInt(dayjs(selectTimeOption.date).format("MM")) }}月
              </div>
              <div class="report-main-content-tab-left-time-bottom">
                {{ dayjs(selectTimeOption.date).format("YYYY") }}
              </div>
            </div>
            <div
              v-else-if="selectTimeOption.type === 3"
              class="report-main-content-tab-left-time-range"
            >
              <div
                v-if="selectTimeOption.startDate === selectTimeOption.endDate"
              >
                <div class="report-main-content-tab-left-time-top">
                  {{
                    parseInt(dayjs(selectTimeOption.startDate).format("DD"))
                  }}日
                </div>
                <div class="report-main-content-tab-left-time-bottom">
                  {{ dayjs(selectTimeOption.startDate).format("YYYY.MM") }}
                </div>
              </div>
              <template v-else>
                <div>
                  <div class="report-main-content-tab-left-time-top">
                    {{
                      parseInt(dayjs(selectTimeOption.startDate).format("DD"))
                    }}日
                  </div>
                  <div class="report-main-content-tab-left-time-bottom">
                    {{ dayjs(selectTimeOption.startDate).format("YYYY.MM") }}
                  </div>
                </div>
                <div class="report-main-content-tab-left-time-range-line">
                  ~
                </div>
                <div>
                  <div class="report-main-content-tab-left-time-top">
                    {{
                      parseInt(dayjs(selectTimeOption.endDate).format("DD"))
                    }}日
                  </div>
                  <div class="report-main-content-tab-left-time-bottom">
                    {{ dayjs(selectTimeOption.endDate).format("YYYY.MM") }}
                  </div>
                </div>
              </template>
            </div>
            <SvgIcon
              iconClass="home-down-select-svg"
              class="static-down-select-icon"
            />
            <!-- end 时间选择 -->
          </div>
          <div class="report-main-content-tab-right">
            <!-- start 类型选择 -->
            <div
              v-for="item in typeList"
              :key="item.value"
              class="report-main-content-tab-right-item"
              @click="changeType(item.value)"
            >
              <div
                class="border-bottom-line"
                :class="{
                  active: pagination.type === item.value,
                }"
              >
                {{ item.name }}
              </div>
            </div>
            <!-- end 类型选择 -->

            <!-- start 筛选 -->
            <div
              class="report-main-content-tab-right-filter"
              @click="filterDrawRef?.taggleVisible(true)"
              :style="{
                visibility:
                  pagination.type !== 1 && isStaff ? 'hidden' : 'visible',
              }"
            >
              <img
                :src="
                  filterList.length > 0
                    ? ReportFilterActiveIcon
                    : ReportFilterIcon
                "
              />
            </div>
            <!-- end 筛选 -->
          </div>
        </div>
      </div>
    </template>
    <template #headerScreen>
      <div
        v-if="filterList.length > 0"
        class="report-header-filter"
        :style="{
          display: pagination.type !== 1 && isStaff ? 'none' : 'flex',
        }"
      >
        <div class="report-header-filter-list">
          <div
            v-for="item in filterList"
            :key="item.label"
            class="report-header-filter-item"
          >
            {{ stringSubstring(item.label, 6) }}
            <img :src="CloseIcon" alt="" @click="removeFilter(item)" />
          </div>
        </div>
        <div class="report-header-filter-reset" @click="resetFilter">重置</div>
      </div>
    </template>
    <template #default="{ headerHeight }">
      <div
        class="report-main-content-posi"
        ref="reportMainContentPosiRef"
        :style="{ '--header-height': headerHeight + 'px' }"
      >
        <div class="report-main-content sf-report-main">
          <div class="report-main-box">
            <Transition name="opacity" mode="out-in">
              <DownRefresh
                ref="downRefreshRef"
                :key="pagination.type"
                :dataList="dataList[pagination.type]"
                :pagination="pagination"
                @onRefresh="toListRefresh"
                @onLoad="loadMoreData"
                :minHeight="'50vh'"
                :loading="listLoadingMap[pagination.type]"
              >
                <template #default="{ data }">
                  <ReportItem
                    :data="data"
                    @click="gotoPage(data)"
                    :type="pagination.type"
                    :showStatus="pagination.type !== 4"
                  >
                  </ReportItem>
                </template>
              </DownRefresh>
            </Transition>
          </div>
        </div>
      </div>
    </template>
  </MainContainer>

  <FilterDraw
    ref="filterDrawRef"
    @changeTime="changeTime"
    :showBtn="false"
    @confirm="confirmFilter"
    :showFilter="showFilter"
  />
</template>
<style lang="scss" scoped>
.report-container {
  transition: all 0.3s;
  .report-header-tit-box {
    background-image: url("@/assets/images/report-title-bg.jpg");
    background-size: 130%;
    background-position: center 110%;
    background-repeat: no-repeat;
  }
  .header-aux-box {
  }
  :global(.main-layout-content) {
    display: flex;
    flex-direction: column;
  }
}
.report-header-title {
  font-size: 14px;
  font-weight: 500;
  color: #fff;
}
.report-header-content {
  padding: 8px 0 18px 16px;
  font-size: 12px;
  line-height: 1;
  color: #fff;
}
.report-header-content-price {
  padding-top: 4px;
  font-weight: 500;
  .report-header-content-price-num {
    font-size: 24px;
    margin-right: 4px;
  }
}
.report-main-content-tab {
  border-radius: 8px 8px 0 0;
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  height: 51px;
  padding: 16px 20px 13px 20px;
  border-bottom: 0.5px solid #f0f0f0;
}
.report-main-content-tab-left {
  display: flex;
  align-items: center;
  justify-content: center;
}
.report-main-content-tab-left-time-range {
  display: flex;
}
.report-main-content-tab-left-time-range-line {
  color: var(--minor-text-color);
  margin: 0 4px;
}
.report-main-content-tab-left-time-top {
  font-size: 14px;
  line-height: 1;
  font-weight: 500;
}
.report-main-content-tab-left-time-bottom {
  margin-top: 2px;
  font-size: 10px;
  line-height: 1;
  color: var(--minor-text-color);
}
.report-main-content-tab-right {
  display: flex;
  gap: 20px;
  font-size: 12px;
}
.report-main-content-tab-right-item {
  padding: 4px 0 8px;
  line-height: 1;
  transition: all 0.3s;
}
.report-main-content-tab-right-item .border-bottom-line {
  padding-bottom: 8px;
  position: relative;
  font-weight: 400;
  font-size: 14px;
  &::after {
    content: "";
    display: block;
    height: 2px;
    background-color: transparent;
    border-radius: 5px;
    position: absolute;
    bottom: 0;
    width: 24px;
    left: 50%;
    transform: translateX(-50%);
    transition: background-color 0.3s;
  }
}
.report-main-content-tab-right-item .active {
  font-weight: 500;
  &::after {
    background-color: #fcb056;
  }
}
.report-main-content-tab-right-filter {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  margin-top: -2px;
  > img {
    width: 100%;
    height: 100%;
  }
}
.report-header-filter {
  background-color: #fff;
  padding: 12px 14px 8px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .report-header-filter-list {
    display: flex;
    flex-wrap: wrap;
    line-height: 1;
    gap: 14px;
  }
  .report-header-filter-item {
    display: flex;
    align-items: center;
    font-size: 11px;
    padding: 4px 6px;
    line-height: 1;
    color: #8c8c8c;
    border: 0.5px solid #e5e5e5;
    border-radius: 10px;
    > img {
      width: 12px;
      height: 12px;
      margin-left: 4px;
    }
  }
  .report-header-filter-reset {
    margin-top: 6px;
    align-self: flex-start;
    flex-shrink: 0;
    font-size: 12px;
    line-height: 1;
    color: #468ef7;
  }
}
.report-main-content {
  background-color: #fff;
  font-size: 12px;
  line-height: 16px;
  position: relative;
  &.sf-report-main {
    .screen-box {
      .screen-item {
        width: 50%;
      }
    }
  }
  .screen-box {
    .screen-item {
      display: flex;
      display: -webkit-flex;
      align-items: center;
      justify-content: center;

      .report-select-value {
        font-size: 13px;
        line-height: 1.1;
        // color: #fff;
        margin-right: 4px;
      }

      .month-select-value {
        font-size: 13px;
        font-weight: 400;
      }
    }
  }
  .msg-state-img {
    height: 36px;
    width: 36px;
    display: block;
  }
}
.report-header-read-btn {
  font-size: 12px;
  // color: #fff;
}
.static-down-select-icon {
  margin-bottom: 4px;
  width: 16px !important;
  height: 16px !important;
}

.report-main-content-posi {
  position: fixed;
  top: var(--header-height);
  left: 0;
  width: 100%;
  max-width: 750px;
  bottom: 83px;
  overflow-y: auto;
  .hk-refresh-empty {
    padding-top: 187px;
  }
}
@media (min-width: 750px) {
  .report-main-content-posi {
    left: 50%;
    margin-left: -375px;
  }
}
</style>
