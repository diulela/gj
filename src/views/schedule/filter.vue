<script lang="ts" setup>
import dayjs from "dayjs";
import { ref, computed, reactive, onMounted, nextTick } from "vue";
import { baseImgUrl } from "@/api/config";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageLoading } from "@/hooks/usePageLoading";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useGlobalData } from "@/hooks/useGlobalData";
import { scheduleFilterListApi, exportScheduleData } from "@/api/schedule";
import FilterDraw from "@/views/schedule/components/filterDraw.vue";
import { PopupSelect } from "@/components/Popup";
import CloseIcon from "@/assets/svg/close-icon.svg";
import { stringSubstring } from "@/utils";
import { getUTCOffsetFormat, getCurrentTimezone } from "@/utils/localTimeZone";
import { DateSelect } from "@/components/TimeSelect";
// import { useUserStore } from "@/stores/modules/user";

import scheduleItem from "./scheduleItem.vue";

const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();
const { pageLoading, endPageLoading } = usePageLoading();
// const userStore = useUserStore();
const { getTagList, getHomeId } = useGlobalData();
const timeDrawRef = ref<InstanceType<typeof DateSelect>>();
const homeId = getHomeId();
const PAGE_CACHE_KEY = homeId + "_scheduleFilterCacheData";

const tagRef = ref<InstanceType<typeof PopupSelect>>();
const offset = getUTCOffsetFormat();
const currDate = new Date();
const currYear = currDate.getFullYear();
const filterInfo = ref<{
  filterTime: number;
  tagValue: number;
  tagText?: string;
}>({
  filterTime: Date.now(),
  tagValue: 0,
  tagText: "全部",
});
const tagList = ref<any[]>([]);

// const filterList = computed(() => {
//   let list = [];
//   if (filterInfo.value.tagValue) {
//     list.push({
//       type: "tag",
//       label: filterInfo.value.tagText,
//       value: filterInfo.value.tagValue,
//     });
//   }
//   return list;
// });

const downRefreshRef = ref<any>(null);
const listLoading = ref<boolean>(false);
const filterDrawRef = ref<InstanceType<typeof FilterDraw>>();
const dataList = ref<any>(null);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

// const homeId = computed(() => {
//   return userStore.userInfo.homeId;
// });

// const removeFilter = (item: any) => {
//   if (item.type === "tag") {
//     filterInfo.value.tagValue = 0;
//     filterInfo.value.tagText = "";
//     filterDrawRef.value?.taggleResetTag({ value: 0, text: "" });
//   }
//   getList();
// };

// const resetFilter = () => {
//   filterInfo.value = {
//     filterTime: Date.now(),
//     tagValue: 0,
//     tagText: "",
//   };
//   filterDrawRef.value?.taggleReset();
//   pagination.page = 1;
//   getList(endPageLoading);
// };

const getList = async (cb?: () => void) => {
  const startTime = dayjs(filterInfo.value.filterTime).startOf("month").unix();
  const endTime = dayjs(filterInfo.value.filterTime).endOf("month").unix();
  const params = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    startTime,
    endTime,
    // labelId: filterInfo.value.tagValue,
    labelIds: filterInfo.value.tagValue ? [filterInfo.value.tagValue] : [],
  };
  scheduleFilterListApi(params)
    .then((res) => {
      if (res.code === 0) {
        const arr =
          res.data.list.map((item) => ({
            ...item,
            startTime: item.startTime * 1000,
            endTime: item.endTime * 1000,
          })) || [];
        if (params.page === 1) {
          dataList.value = arr;
        } else {
          dataList.value.push(...arr);
        }
        pagination.total = res.data.total;
      } else {
      }
    })
    .finally(() => {
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
      cb?.();
    });
};

const refreshList = () => {
  pagination.page = 1;
  getList();
};

const loadMoreData = () => {
  pagination.page++;
  getList();
};

const exportList = async () => {
  // hkMessage("导出报表");
  // if (!filterInfo.value.tagValue) {
  //   hkMessage("请选择标签");
  //   return;
  // }
  const res = await exportScheduleData({
    // labelId: filterInfo.value.tagValue,
    labelIds: filterInfo.value.tagValue ? [filterInfo.value.tagValue] : [],
    startTime: dayjs(filterInfo.value.filterTime).startOf("month").unix(),
    endTime: dayjs(filterInfo.value.filterTime).endOf("month").unix(),
    loc: getCurrentTimezone(),
  });
  if (res.code === 0) {
    window.location.href = baseImgUrl + res.data.url;
  } else {
    hkMessage(res.msg);
  }
};

const catchPage = () => {
  sessionStorage.setItem(PAGE_CACHE_KEY, JSON.stringify(filterInfo.value));
};

const gotoPage = (data: any) => {
  catchPage();
  pushName("ScheduleDetail", {
    id: data.id,
    isShowPay: 1,
  });
};

const handleTimeSelect = () => {
  timeDrawRef.value?.taggleVisible();
};

const handleTagSelect = () => {
  tagRef.value?.taggleVisible(true);
};

const changeTime = (val: any) => {
  filterInfo.value.filterTime = new Date(
    `${val[0]}-${val[1]}-01 00:00:00`
  ).getTime();
  refreshList();
};

const handleTagConfirm = (val: any) => {
  // console.log("-----handleTagConfirm-----", val);
  filterInfo.value.tagValue = val.value;
  filterInfo.value.tagText = val.text;
  pagination.page = 1;
  let timer = setTimeout(() => {
    listLoading.value = true;
    clearTimeout(timer);
  }, 100);
  getList(() => {
    listLoading.value = false;
    clearTimeout(timer);
  });
};

// const handleFilterConfirm = (val: any) => {
//   filterInfo.value = {
//     ...filterInfo.value,
//     tagText: val.tagText,
//     tagValue: val.tagValue,
//     filterTime: val.time ? val.time : Date.now(),
//   };
//   refreshList();
// };

const initPage = async () => {
  const _tagList = await getTagList(homeId);
  tagList.value = [
    {
      value: 0,
      text: "全部",
    },
    ..._tagList,
  ];
  const _option = tagList.value[0];
  const filter = sessionStorage.getItem(PAGE_CACHE_KEY);
  if (_option) {
    filterInfo.value.tagValue = _option.value;
    filterInfo.value.tagText = _option.text;
  }
  if (filter) {
    filterInfo.value = JSON.parse(filter);
    const __tagValue = filterInfo.value.tagValue;
    if (
      __tagValue &&
      tagList.value.findIndex((item) => item.value === __tagValue) !== -1
    ) {
      filterDrawRef.value?.taggleResetTag({
        value: filterInfo.value.tagValue,
        text: filterInfo.value.tagText || "",
      });
    }
    if (filterInfo.value.filterTime) {
      filterDrawRef.value?.taggleResetTime(filterInfo.value.filterTime);
    }
    // sessionStorage.removeItem(PAGE_CACHE_KEY);
  }
};
let timer = setTimeout(() => {
  listLoading.value = true;
  clearTimeout(timer);
}, 100);
onMounted(async () => {
  await initPage();
  getList(()=>{
    listLoading.value = false;
    clearTimeout(timer);
    endPageLoading()
  });
});
</script>

<template>
  <MainContainer :exitLoading="false" :pageLoading="pageLoading">
    <template #headerScreen>
      <div class="schedule-header-px12">
        <div class="schedule-filter-time-label" @click="handleTimeSelect">
          <span>
            {{ dayjs(filterInfo.filterTime).format("YYYY年MM月") }}
            ({{ offset }})
          </span>
          <SvgIcon iconClass="home-down-select-svg" size="16" />
        </div>

        <div class="schedule-filter-time-label" @click="handleTagSelect">
          <span class="hk-one-line ellipsis">
            {{ filterInfo.tagText }}
          </span>
          <SvgIcon iconClass="home-down-select-svg" size="16" />
        </div>
        <!-- <FilterDraw ref="filterDrawRef" @confirm="handleFilterConfirm" /> -->
      </div>
      <!-- <div
        v-if="filterList.length > 0"
        class="schedule-filter"
        :style="{
          display: 'flex',
        }"
      >
        <div class="schedule-filter-list">
          <div
            v-for="item in filterList"
            :key="item.label"
            class="schedule-filter-item"
          >
            {{ stringSubstring(item.label, 12) }}
            <img :src="CloseIcon" alt="" @click="removeFilter(item)" />
          </div>
        </div>
        <div class="schedule-filter-reset" @click="resetFilter">重置</div>
      </div> -->
    </template>
    <template #default>
      <div class="repeat-schedule-main-box">
        <DownRefresh
          ref="downRefreshRef"
          :dataList="dataList"
          :pagination="pagination"
          @onRefresh="refreshList"
          @onLoad="loadMoreData"
          minHeight="50vh"
          :loading="listLoading"
        >
          <template #default="{ data }">
            <scheduleItem
              :data="data"
              showDay
              @click="gotoPage(data)"
              showAmount
            />
          </template>
        </DownRefresh>
        <div class="schedule-filter-export-aux" />
        <div class="schedule-filter-export" @click="exportList">
          <img src="@/assets/images/export-icon.png" alt="" />
          导出报表
        </div>
      </div>
    </template>
  </MainContainer>
  <PopupSelect
    title="选择标签"
    :screen-val="{
      text: '',
      value: filterInfo.tagValue,
    }"
    ref="tagRef"
    :categoryOptions="
      tagList.length
        ? [
            {
              list: tagList,
            },
          ]
        : []
    "
    @update:screen-val="handleTagConfirm"
    :showBtn="false"
    show-search
    empty-text="暂无标签"
    height="80vh"
  >
  </PopupSelect>
  <DateSelect
    ref="timeDrawRef"
    :maxLimit="new Date(currYear + 10, 11, 31)"
    :minLimit="new Date(currYear - 10, 0, 1)"
    @onChangeVal="changeTime"
    teleport="body"
    :columnsType="['year', 'month']"
  />
</template>

<style lang="scss">
.schedule-header-px12 {
  padding: 0 14px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #f7f7f7;
  .schedule-filter-time-label {
    display: flex;
    align-items: center;
    font-weight: 500;
    font-size: 14px;
    color: #0d0d0d;
    line-height: 1;
    .ellipsis {
      display: inline-block;
      max-width: 110px;
    }
    > svg {
      width: 16px;
      height: 16px;
      margin-left: 2px;
    }
  }
}
.schedule-filter-export-aux {
  height: 84px;
}
.schedule-filter-export {
  background-color: #fff;
  height: 84px;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: $mian-style-border;
  padding-bottom: 32px;
  font-size: 13px;
  line-height: 16px;
  font-weight: 500;
  > img {
    width: 16px;
    height: 16px;
    margin-right: 4px;
  }
}
.empty-handle {
  font-size: 12px;
  color: #6794f4;
}
// .schedule-filter {
//   background-color: #fff;
//   padding: 12px 14px 8px 14px;
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   .schedule-filter-list {
//     display: flex;
//     flex-wrap: wrap;
//     line-height: 1;
//     gap: 14px;
//   }
//   .schedule-filter-item {
//     display: flex;
//     align-items: center;
//     font-size: 11px;
//     padding: 4px 6px;
//     line-height: 1;
//     color: #8c8c8c;
//     border: 0.5px solid #e5e5e5;
//     border-radius: 10px;
//     > img {
//       width: 12px;
//       height: 12px;
//       margin-left: 4px;
//     }
//   }
//   .schedule-filter-reset {
//     margin-top: 6px;
//     align-self: flex-start;
//     flex-shrink: 0;
//     font-size: 12px;
//     line-height: 1;
//     color: #468ef7;
//   }
// }
</style>
