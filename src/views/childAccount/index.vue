<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { ref, onMounted, reactive } from "vue";
import { useRoute } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import Item from "./components/accountItem.vue";
import type { staffLsItem } from "@/api/set/model";
import { memberLs } from "@/api/set";
import InvitePopup from "@/views/childAccount/components/invitePopup.vue";
import { usePromise } from "@/hooks/usePromise";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageLoading } from "@/hooks/usePageLoading";

const { auth } = usePromise();
const { pageLoading, endPageLoading } = usePageLoading({});

const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const invitePopup = ref<InstanceType<typeof InvitePopup>>();
const downRefreshRef = ref<any>();
const list = ref<staffLsItem[]>([]);
const pagination = reactive<any>({
  page: 1,
  pageSize: 10,
  typ: 2,
  total: 0,
});
onMounted(() => {});

const handleDetail = (data: staffLsItem) => {
  pushName("ChildAccountDetail", {
    id: data.identifyId,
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

const getList = (cb?: () => void) => {
  downRefreshRef.value?.taggleRefreshState("loading", true);
  memberLs({
    page: pagination.page,
    pageSize: pagination.pageSize,
    typ: 2,
  })
    .then((res) => {
      if (res.code === 0) {
        if (pagination.page === 1) {
          list.value = res.data.list;
        } else {
          list.value = list.value.concat(res.data.list);
        }
        pagination.total = res.data.total;
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      cb && cb();
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
    });
};

onMounted(() => {
  getList(endPageLoading);
});
</script>

<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    containerClass="child-manage-main"
  >
    <template #header>
      <HeaderTit
        title="子账号管理"
        :customBack="true"
        @on-come-back="pushName('UserCenter')"
      />
    </template>
    <div class="child-manage-content">
      <DownRefresh
        ref="downRefreshRef"
        :dataList="list"
        :pagination="pagination"
        @onRefresh="refreshList"
        @onLoad="loadMoreData"
        minHeight="calc(100vh - 172px)"
      >
        <template #default="{ data }">
          <Item
            :data="data"
            @click="handleDetail(data)"
            class="child-manage-item"
          />
        </template>
      </DownRefresh>
    </div>
    <div class="child-manage-footer">
      <div
        class="child-manage-footer-btn"
        @click="invitePopup?.taggleVisible(true)"
      >
        <img src="@/assets/images/add-handle-b.png" alt="" />
        添加子账号
      </div>
    </div>
    <InvitePopup ref="invitePopup" />
  </MainContainer>
</template>

<style lang="scss">
.child-manage-main {
  .header-aux-box {
    flex-shrink: 0;
  }
  .child-manage-content {
    padding: 8px 7px;
    flex: 1;
    overflow-y: auto;
    padding-bottom: 82px;
  }
  .child-manage-item {
    margin-bottom: 8px;
  }
  .child-manage-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 82px;
    background-color: #fff;
    padding-bottom: 34px;
  }
  .child-manage-footer-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #0d0d0d;
    > img {
      width: 16px;
      height: 16px;
      margin-right: 4px;
    }
    text-align: center;
    font-size: 13px;
    line-height: 48px;
    font-weight: 500;
  }
}
</style>
