<script lang="ts" setup>
import {
  ref,
  computed,
  reactive,
  onMounted,
  inject,
  onUnmounted,
  onBeforeUnmount,
} from "vue";
import { useI18n } from "@/hooks/useI18n";
import NewsItem from "@/views/news/components/NewsItem.vue";
import { useHkToast } from "@/hooks/useHkToast";
import { notifyLsApi, notifyReadApi, readAllApi } from "@/api/news";
import { getImprestState, stringSubstring } from "@/utils";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useUserStore } from "@/stores/modules/user";
import HeaderTit from "@/layout/HeaderTit.vue";
import { usePromise } from "@/hooks/usePromise";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useLoading } from "@/hooks/useLoading";
import NotificationItem from "@/components/NotificationItem/index.vue";

// defineOptions({
//   name: "news",
// });
const { t } = useI18n();
const downRefreshRef = ref<any>(null);
const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();
const { showLoading, closeLoading } = useLoading();
const userStore = useUserStore();
const dataList = ref<any>([]);
const readAllRef = ref<any>(null);
const { auth } = usePromise();
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: initPage,
});
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  // curTime: new Date().getTime(),
  curTime: 0,
  allPayMoney: 0,
  currency: "",
});
const optionsData = computed(() => [
  {
    text: t("base.screen.news.all"),
    value: 0,
  },
  {
    text: "未读消息",
    value: 1,
  },
  {
    text: t("base.screen.news.pay"),
    value: 2,
  },
  {
    text: t("base.screen.news.start"),
    value: 3,
  },
  {
    text: t("base.screen.news.end"),
    value: 4,
  },
  {
    text: t("base.screen.news.imprest"),
    value: 5,
  },
  {
    text: "车辆维保提醒",
    value: 6,
  },
]);
const homeOptionsData = ref<any[]>([
  {
    text: t("base.screen.home.all"),
    value: 0,
  },
]);
const screenVal = ref({
  text: t("base.screen.news.all"),
  value: 0,
});
const homeScreenVal = ref({
  text: t("base.screen.home.all"),
  value: 0,
});
const changeSelect = (val: any) => {
  screenVal.value = val;
  pagination.page = 1;
  showLoading();
  getList(closeLoading);
};
const changeHomeSelect = (val: any) => {
  homeScreenVal.value = val;
  pagination.page = 1;
  showLoading();
  getList(closeLoading);
};
const getList = (cb?: any) => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    // selectTime: Math.floor(pagination.curTime / 1000),
    // selectNotifyType: screenVal.value.value,
    homeId: homeScreenVal.value?.value,
  };
  notifyLsApi(params)
    .then((res) => {
      if (res.code === 0) {
        const arr = (res.data.list as any[]).map((item) => ({
          ...item,
        }));
        if (params.page === 1) {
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
const updataReadStatus = (data: any) => {
  if (!data.isRead) {
    notifyReadApi({ notifyId: data.notifyId }).then((res) => {
      if (res.code === 0) {
      }
    });
  }
};
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = () => {
  pagination.page = 1;
  getList();
};
const selectTime = (time: string) => {
  pagination.curTime = new Date(time).getTime();
  pagination.page = 1;
  showLoading();
  getList(closeLoading);
};
const readAllTaggle = () => {
  readAllRef.value.taggleDialog(true);
};
const confirmReadAll = () => {
  readAllApi().then((res) => {
    if (res.code === 0) {
      getList();
      hkMessage("已成功标记所有消息");
      readAllRef.value.taggleDialog(false);
    } else {
      hkMessage(res.msg);
    }
  });
};
const readMsgAll = () => {
  readAllApi().then((res) => {
    if (res.code === 0) {
      console.log("---clear-news--");
      userStore.clearReadNum();
    }
  });
};
async function initPage() {
  pagination.page = 1;
  getList(endPageLoading);
}
onMounted(async () => {
  // const homeList = await userStore.getSimpleHomeLs
  // await userStore.setHomeSimpleLs();
  // const homeList: any[] = await userStore.homeSimple;
  // if (auth === 3 || auth === 4) {
  //   homeOptionsData.value = homeList;
  //   homeScreenVal.value = homeList[0];
  // } else {
  //   homeOptionsData.value.push(...homeList);
  // }
  initPage();
});

onUnmounted(() => {
  readMsgAll();
});
</script>
<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    containerClass="header-aux-box-gray"
  >
    <template #header>
      <HeaderTit title="系统消息"></HeaderTit>
    </template>
    <template #default>
      <div class="news-main-content hk-pt-104">
        <div class="news-main-box">
          <DownRefresh
            ref="downRefreshRef"
            :dataList="dataList"
            :pagination="pagination"
            @onRefresh="refreshList"
            @onLoad="loadMoreData"
          >
            <template #default="{ data }">
              <NotificationItem
                :data="data"
                @onUpdataReadStatus="updataReadStatus"
              />
            </template>
          </DownRefresh>
        </div>
      </div>
      <ConfrimPopAgain
        ref="readAllRef"
        popClass="short-tips-pop"
        :customFooter="true"
        @onConfirm="confirmReadAll"
      >
        <div class="short-tips-dialog">
          <div class="pd-dialog-content">标记所有消息为已读？</div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
.news-minw-168 {
  min-width: 168px;
}
.news-minw-140 {
  min-width: 140px;
}

.news-main-content {
  .screen-box {
    .screen-item {
      width: calc(100% / 3);
      display: flex;
      display: -webkit-flex;
      align-items: center;
      justify-content: center;

      .head-select-value {
        font-size: 13px;
        line-height: 1.1;
        color: #fff;
        margin-right: 4px;
      }

      .news-select-value {
        font-size: 13px;
        line-height: 1.1;
        color: #fff;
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
.news-header-read-btn {
  font-size: 12px;
  color: #fff;
}
</style>
