<script setup lang="ts">
import { ref, onMounted, reactive, inject } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useI18n } from "@/hooks/useI18n";
import CarItem from "./components/carItem.vue";
import { usePageRoute } from "@/hooks/usePageRoute";
import { carLsApi } from "@/api/set";
import { usePromise } from "@/hooks/usePromise";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useLoading } from "@/hooks/useLoading";

defineOptions({
  name: "CarManage",
});
const { t } = useI18n();
const { pushName } = usePageRoute();
const downRefreshRef = ref<any>(null);
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: async () => {
    refreshList();
  },
});
const { showLoading, closeLoading } = useLoading();
const { carPermission } = usePromise();
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});
const dataList = ref<any>([]);
const getList = (cb?: any) => {
  const params = {
    page: pagination.page,
    pageSize: pagination.pageSize,
  };
  carLsApi(params)
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list;
        if (params.page === 1) {
          dataList.value = arr;
        } else {
          dataList.value.push(...arr);
        }
        pagination.total = res.data.total;
      }
    })
    .finally(() => {
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
      cb && cb();
      closeLoading();
    });
};
const loadMoreData = () => {
  pagination.page++;
  getList();
};
function refreshList() {
  pagination.page = 1;
  getList();
}
onMounted(async () => {
  getList(endPageLoading);
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit title="车辆管理"></HeaderTit>
    </template>
    <template #default>
      <div class="staff-m-main-box car-manage-list container-px">
        <DownRefresh
          ref="downRefreshRef"
          :dataList="dataList"
          :pagination="pagination"
          @onRefresh="refreshList"
          @onLoad="loadMoreData"
        >
          <template #default="{ data }">
            <CarItem :data="data" />
          </template>
        </DownRefresh>
      </div>
      <HandleBtmBtn
        v-if="carPermission"
        title="添加车辆"
        routeName="HandleCar"
      />
    </template>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/peopleManageItem.scss";
.car-manage-list {
  padding-top: 8px;
}
</style>
