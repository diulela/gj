<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from "vue";
import LogItem from "./components/LogItem.vue";
import FilterDraw from "./components/FilterDraw.vue";
import { getListApi, clearLogApi } from "@/api/logs";
import dayjs from "dayjs";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageLoading } from "@/hooks/usePageLoading";
import { usePromise } from "@/hooks/usePromise";
import { getTimezoneOffset } from "@/utils/localTimeZone";
import { WEEK_LIST } from "@/global/scheduleConfig";

const { hkMessage } = useHkToast();
const { isSupperStockholder } = usePromise();
const { pageLoading, endPageLoading } = usePageLoading({});

const confirmClearPopRef = ref<any>(null);
const filterDrawRef = ref<any>(null);
const clearLoading = ref<boolean>(false);
const selectTimeOption = ref<{
  type?: 1 | 2 | 3;
  date?: number;
  startDate?: number;
  endDate?: number;
  startDateTxt?: string;
  endDateTxt?: string;
}>({
  type: 2,
  date: Date.now(),
  startDate: undefined,
  endDate: undefined,
});
const dataList = ref<any[]>([]);
const formatDataList = computed(() => {
  const _list: any = [];
  let lastDate = "";
  dataList.value.forEach((item) => {
    const currentDate = dayjs(item.time).format("YYYY-MM-DD");
    if (currentDate !== lastDate) {
      if (_list[_list.length - 1]) {
        _list[_list.length - 1].className = "page-logs-item-noborder";
      }
      // 插入日期
      _list.push({
        id: currentDate,
        type: 10000, // 使用特殊类型标识日期
        time: currentDate,
      });
      lastDate = currentDate;
    }
    _list.push(item);
  });
  return _list;
});
const downRefreshRef = ref<any>(null);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: Date.now(),
  allPayMoney: 0,
  currency: "",
  type: 1 as any,
});

const filterInfo = ref<{
  accountId?: number;
  [key: string]: any;
}>({
  accountId: 0,
});

const confirmFilter = (val: any) => {
  console.log("-----confirmFilter-----", val);
  if (val.timeTpye === 3) {
    selectTimeOption.value.startDate = dayjs(val.time[0]).valueOf();
    selectTimeOption.value.endDate = dayjs(val.time[1]).valueOf();
    selectTimeOption.value.startDateTxt = dayjs(val.time[0]).format(
      "YYYY.MM.DD"
    );
    selectTimeOption.value.endDateTxt = dayjs(val.time[1]).format("YYYY.MM.DD");
  } else {
    selectTimeOption.value.date = val.time;
  }
  selectTimeOption.value.type = val.timeTpye;
  filterInfo.value.accountId = val.memberId;
  pagination.page = 1;
  getList();
};

const refreshList = () => {
  pagination.page = 1;
  getList();
};

const loadMoreData = () => {
  pagination.page++;
  getList();
};

const getList = (cb?: () => void) => {
  let startTime: any = 0,
    endTime: any = Date.now();
  if (selectTimeOption.value.type !== 3 && selectTimeOption.value.date) {
    const dateType = selectTimeOption.value.type === 1 ? "year" : "month";
    startTime = dayjs(selectTimeOption.value.date).startOf(dateType).unix();
    endTime = dayjs(selectTimeOption.value.date).endOf(dateType).unix();
  } else {
    startTime = dayjs(selectTimeOption.value.startDate).startOf("day").unix();
    endTime = dayjs(selectTimeOption.value.endDate).endOf("day").unix();
  }
  const params = {
    startTime: startTime,
    endTime: endTime,
    page: pagination.page,
    pageSize: pagination.pageSize,
    identifyId: filterInfo.value.accountId,
  };

  getListApi(params)
    .then((res) => {
      // console.log("-----getList-----", res);
      if (res.code === 0) {
        const timezoneOffset = getTimezoneOffset();
        const list =
          res.data.list?.map((i) => ({
            ...i,
            time: i.time ? i.time * 1000 : 0,
            desc: i.desc
              .replace(/\[T:(\d+)\]/g, (match, timestamp) => {
                return dayjs(Number(timestamp) * 1000).format(
                  "YYYY-MM-DD HH:mm"
                );
              })
              .replace(/\[T1:(\d+)\]/g, (match, timestamp) => {
                return dayjs(Number(timestamp) * 1000).format("YYYY-MM-DD");
              })
              .replace(/\[T2:(\d+)\]/g, (match, timestamp) => {
                return (
                  dayjs(Number(timestamp) * 1000).format("YYYY-MM-DD HH:mm") +
                  `(${timezoneOffset})` +
                  `(${WEEK_LIST[dayjs(timestamp * 1000).day()]})`
                );
              })
              .replace(/\[T3:(\d+)\]/g, (match, timestamp) => {
                return (
                  dayjs(Number(timestamp) * 1000).format("YYYY-MM") +
                  ` (${timezoneOffset})`
                );
              }), // 时间戳
          })) ?? [];
        if (params.page === 1) {
          dataList.value = list;
        } else {
          dataList.value = [...dataList.value, ...list];
        }
        pagination.total = res.data.total;
      }
    })
    .finally(() => {
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
      cb && cb();
    });
};

const toClear = () => {
  confirmClearPopRef.value?.taggleDialog(true);
};

const confirmClear = () => {
  clearLogApi().then((res) => {
    if (res.code === 0) {
      hkMessage("清除成功");
      confirmClearPopRef.value?.taggleDialog(false);
      pagination.page = 1;
      getList();
    } else {
      hkMessage(res.msg);
    }
  });
};
onMounted(() => {
  getList(endPageLoading);
});
</script>

<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #headerScreen>
      <div class="page-logs-header hk-flex hk-items-center">
        <img
          v-if="isSupperStockholder"
          class="page-logs-header-icon"
          src="@/assets/images/icon-log-clear.png"
          @click="toClear"
        />
        <img
          class="page-logs-header-icon"
          src="@/assets/images/icon-log-screen.png"
          @click="filterDrawRef.taggleVisible(true)"
        />
      </div>
    </template>
    <div class="page-logs-box">
      <DownRefresh
        :key="pagination.type"
        ref="downRefreshRef"
        :dataList="formatDataList"
        :pagination="pagination"
        @onRefresh="refreshList"
        @onLoad="loadMoreData"
        emptyTxt="暂无操作日志"
      >
        <template #default="{ data }">
          <div
            v-if="data.type === 10000"
            class="page-logs-time"
            :key="'time-' + data.id"
          >
            <span>{{ dayjs(data.time).format("YYYY年MM月DD日") }}</span>
          </div>
          <LogItem v-else :key="data.id" :data="data" />
        </template>
      </DownRefresh>
    </div>
  </MainContainer>
  <FilterDraw ref="filterDrawRef" @confirm="confirmFilter" />
  <ConfrimPopAgain
    ref="confirmClearPopRef"
    popClass="short-tips-pop"
    :loading="clearLoading"
    :customFooter="true"
    @onConfirm="confirmClear"
  >
    <div class="short-tips-dialog">
      <div class="pd-dialog-content">确定清除操作日志吗？</div>
      <div class="oper-log-desc">请谨慎操作，清除后无法恢复！</div>
    </div>
  </ConfrimPopAgain>
</template>

<style lang="scss">
.page-logs-header {
  width: 100%;
  height: 28px;
  justify-content: end;
  align-items: start;
  padding: 0 20px;
  gap: 12px;
  .page-logs-header-icon {
    width: 20px !important;
    height: 20px !important;
  }
}
.page-logs-time {
  padding: 12px 20px;
  line-height: 1;
  color: #969696;
  background-color: #f7f7f7;
  span {
    font-size: 13px;
  }
}
.page-logs-box {
  .page-logs-content {
    background-color: #fff;
  }
  .page-logs-item-noborder {
    .page-logs-item::after {
      content: none;
    }
  }
}
.short-tips-dialog {
  .oper-log-desc {
    font-size: 12px;
    line-height: 1;
    text-align: center;
    color: #ea0000;
    margin-top: 4px;
  }
}
</style>
