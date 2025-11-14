<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { staffNewsApi } from "@/api/home";
import { usePageRoute } from "@/hooks/usePageRoute";

import { Empty } from "@/components/HkEmpty";
import TodoItem from "./todoItem.vue";

const { pushName, payDetailsPage, useCarDetailsPage } = usePageRoute();

const dataList = ref<any[]>([]);

const getList = (abortController?: AbortController) => {
  staffNewsApi(
    {
      page: 1,
      pageSize: 9999,
      selectTime: Math.floor(Date.now() / 1000),
      selectNotifyType: 0,
    },
    abortController
  ).then((res) => {
    if (res.code === 0) {
      dataList.value = res.data.list.map((item: any) => ({
        id: item.applicationId,
        name: item.title,
        type: item.typ,
        status: item.status,
        homeName: item.homeName,
        time: item.applicationTime,
        amount: item.amount,
        unit: item.currency,
        useCarTime: item.useCarTime ? item.useCarTime : 0,
        icon: item.icon,
      }));
    }
  });
};

const handleClick = (item: any) => {
  // Handle item click
  if (item.type === 1) {
    payDetailsPage(item.id);
  } else {
    useCarDetailsPage(item.id);
  }
};

defineExpose({
  refresh: (abortController?: AbortController) => {
    getList(abortController);
  },
});
</script>

<template>
  <div
    class="staff-home-pay-record"
    :class="{
      ['staff-home-pay-record-empty']: dataList.length === 0,
    }"
  >
    <TodoItem
      v-for="item in dataList"
      :key="item.id"
      :data="item"
      @click="handleClick(item)"
    />
    <Empty v-if="dataList.length === 0" tips="暂无待处理事项" />
  </div>
</template>

<style lang="scss" scoped>
.staff-home-pay-record {
  background-color: #fff;
  border-radius: 8px;
  .staff-home-pay-record-title {
    font-size: 14px;
    color: #0d0d0d;
    padding: 14px 14px 8px;
    font-weight: 500;
  }
  :deep(.custom-empty-box) {
    padding-top: 2px;
    padding-bottom: 52px;
  }
}
.staff-home-pay-record-empty {
  margin-top: 0 !important;
}
</style>
