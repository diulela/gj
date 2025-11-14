<script lang="ts" setup>
import dayjs from "dayjs";
import { ref, computed, reactive, onMounted } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";

import { useHkToast } from "@/hooks/useHkToast";
import { usePageLoading } from "@/hooks/usePageLoading";
import { usePageRoute } from "@/hooks/usePageRoute";
import { getScheduleRepeatListApi } from "@/api/schedule";
import type { listItem } from "@/api/schedule/model";
import { ScheduleRepeatTimeEnum } from "@/global/scheduleConfig";
import { getUTCOffsetFormat } from "@/utils/localTimeZone";

import scheduleItem from "./scheduleItem.vue";

const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();

const { pageLoading, endPageLoading } = usePageLoading();
const utcOffset = getUTCOffsetFormat();
let timeLocation = "";
try {
  timeLocation = Intl.DateTimeFormat().resolvedOptions().timeZone;
} catch (error) {
  timeLocation = "Asia/Tokyo";
}
const downRefreshRef = ref<any>(null);
const dataList = ref<any>([]);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

const getList = async (cb?: () => void) => {
  getScheduleRepeatListApi({
    page: pagination.page,
    pageSize: pagination.pageSize,
    loc: timeLocation,
  })
    .then((res) => {
      if (res.code === 0) {
        const arr =
          res.data.list.map((item) => ({
            ...item,
            startTime: item.startTime * 1000,
            endTime: item.endTime * 1000,
          })) || [];
        if (pagination.page === 1) {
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

const gotoPage = (data: any) => {
  pushName("ScheduleDetail", {
    id: data.id,
  });
};

onMounted(() => {
  getList(endPageLoading);
});
</script>

<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <!--  containerClass="header-aux-box-gray" -->
    <template #header>
      <HeaderTit :title="`重复日程 (${utcOffset})`" />
    </template>
    <template #default>
      <div class="repeat-schedule-main-box">
        <DownRefresh
          ref="downRefreshRef"
          :dataList="dataList"
          :pagination="pagination"
          @onRefresh="refreshList"
          @onLoad="loadMoreData"
        >
          <template #default="{ data }">
            <scheduleItem :data="data" showRepeat @click="gotoPage(data)" />
          </template>
        </DownRefresh>
      </div>
    </template>
  </MainContainer>
</template>
