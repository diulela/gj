<script lang="ts" setup>
import { ref, reactive, onMounted } from "vue";
import { staffNewsApi } from "@/api/home";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageLoading } from "@/hooks/usePageLoading";
import TodoItem from "@/views/home/components/todoItem.vue";

const { pushName, payDetailsPage, useCarDetailsPage } = usePageRoute();
const { hkMessage } = useHkToast();
const { pageLoading, endPageLoading } = usePageLoading();
const downRefreshRef = ref<any>(null);

const dataList = ref<any[]>([]);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});
const getList = (cb?: () => void) => {
  staffNewsApi({
    page: pagination.page,
    pageSize: pagination.pageSize,
    selectTime: Math.floor(Date.now() / 1000),
    selectNotifyType: 0,
  })
    .then((res) => {
      if (res.code === 0) {
        let arr = res.data.list.map((item: any) => ({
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
        if (pagination.page === 1) {
          dataList.value = arr;
        } else {
          dataList.value.push(...arr);
        }
        pagination.total = res.data.total;
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
      cb && cb();
    });
};
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = () => {
  pagination.page = 1;
  getList();
};
const handleClick = (item: any) => {
  // Handle item click
  if (item.type === 1) {
    payDetailsPage(item.id);
  } else {
    useCarDetailsPage(item.id);
  }
};

onMounted(() => {
  getList(endPageLoading);
});
</script>

<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    containerClass="header-aux-box-gray"
  >
    <template #default>
      <DownRefresh
        ref="downRefreshRef"
        :dataList="dataList"
        :pagination="pagination"
        @onRefresh="refreshList"
        @onLoad="loadMoreData"
        class="todo-list-box"
      >
        <template #default="{ data }">
          <TodoItem
            class="todo-item-box"
            :data="data"
            @click="handleClick(data)"
          />
        </template>
      </DownRefresh>
    </template>
  </MainContainer>
</template>

<style lang="scss" scoped>
.todo-list-box {
  :deep(.van-list .hk-van-list-item .todo-record-item-right) {
    border-bottom: $mian-style-border !important;
  }
}
.todo-item-box {
  background-color: #fff;
}
</style>
