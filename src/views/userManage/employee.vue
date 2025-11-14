<script setup lang="ts">
import { ref, onMounted, reactive } from "vue";
import EmployeeItem from "@/views/userManage/components/employeeItem.vue";
import AccountItem from "@/views/childAccount/components/accountItem.vue";
import type { staffLsItem } from "@/api/set/model";
import { staffLs } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useUserStore } from "@/stores/modules/user";
import { UserIdentity } from "@/enum/configEnum";

const userStore = useUserStore();

const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const downRefreshRef = ref<any>();
const employeeList = ref<staffLsItem[]>([]);
const pagination = reactive<any>({
  page: 1,
  pageSize: 10,
  typ: 2,
  total: 0,
});

const emit = defineEmits<{
  (e: "jumpItem"): void;
  (e: "endLoading"): void;
}>();

const currency = ref<string>("CNY");

const refreshList = () => {
  pagination.page = 1;
  getList();
};

const loadMoreData = () => {
  pagination.page++;
  getList();
};

const getList = () => {
  downRefreshRef.value?.taggleRefreshState("loading", true);
  staffLs({
    page: pagination.page,
    pageSize: pagination.pageSize,
  })
    .then((res) => {
      if (res.code === 0) {
        if (pagination.page === 1) {
          employeeList.value = res.data.list;
        } else {
          employeeList.value = employeeList.value.concat(res.data.list);
        }
        pagination.total = res.data.total;
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      emit("endLoading");
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
    });
};

const handleRecharge = (data: staffLsItem) => {
  emit("jumpItem");
  pushName("ImpOperation", {
    id: data.identifyId,
    homeId: userStore.userInfo.homeId,
    currency: data.currency,
  });
};

const handleDetail = (data: staffLsItem) => {
  emit("jumpItem");
  pushName("StaffDetails", {
    id: data.identifyId,
    homeId: userStore.userInfo.homeId,
  });
};

const handleAccountDetail = (data: staffLsItem) => {
  emit("jumpItem");
  pushName("ChildAccountDetail", {
    id: data.identifyId,
  });
};

onMounted(() => {
  getList();
});
</script>

<template>
  <div class="employee-list">
    <DownRefresh
      ref="downRefreshRef"
      :dataList="employeeList"
      :pagination="pagination"
      @onRefresh="refreshList"
      @onLoad="loadMoreData"
      minHeight="calc(100vh - 172px)"
    >
      <template #default="{ data }">
        <AccountItem
          v-if="data.identifyType === UserIdentity.SUPER_ADMIN"
          :data="data"
          class="employee-item"
          @click="handleAccountDetail(data)"
        />
        <EmployeeItem
          v-else
          :data="data"
          @recharge="handleRecharge(data)"
          @handle-detail="handleDetail(data)"
          @click="handleDetail(data)"
          class="employee-item"
        />
      </template>
    </DownRefresh>
  </div>
</template>

<style lang="scss" scoped>
.employee-list {
  .employee-item {
    margin-bottom: 8px;
  }
}
</style>
