<script lang="ts" setup>
import { ref, computed, reactive, onMounted, inject, onActivated } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { useRouter } from "vue-router";
import NewsItem from "@/views/news/components/NewsItem.vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import { getImprestState } from "@/utils";
import { useUserStore } from "@/stores/modules/user";
import { applyLsApi } from "@/api/imprest";
import { usePromise } from "@/hooks/usePromise";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useLoading } from "@/hooks/useLoading";

defineOptions({
  name: "Imprest",
});
const { t } = useI18n();
const { auth } = usePromise();
const router = useRouter();
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: initPage,
});
const { showLoading, closeLoading } = useLoading();
const downRefreshRef = ref<any>(null);
const dataList = ref<any>([]);
const userStore = useUserStore();
const homeOptionsData = ref<any[]>([
  {
    text: t("base.screen.home.all"),
    value: 0,
  },
]);
const homeScreenVal = ref({
  text: t("base.screen.home.all"),
  value: 0,
});
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: 0,
});

const gotoPage = (data: any) => {
  window.sessionStorage.setItem(
    "imprest",
    JSON.stringify({
      time: pagination.curTime,
      home: homeScreenVal.value,
    })
  );
  router.push({
    name: "ImpDetails",
    query: {
      id: data.id,
    },
  });
};
const changeHomeSelect = (val: any) => {
  homeScreenVal.value = val;
  pagination.page = 1;
  showLoading();
  getList(closeLoading);
};
const getList = (cb?: any) => {
  const params = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    selectTime: Math.floor(pagination.curTime / 1000),
    selectTimeTyp: 2,
    homeId: homeScreenVal.value.value,
  };
  applyLsApi(params)
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item) => ({
          id: item.applicationId,
          title: item.title,
          value: item.amount,
          type: "price",
          currencyType: item.currency,
          pic: item.identifyAvatar,
          applyState: item.status,
          active: false,
          homeName: item.homeName,
          identifyName: item.identifyName,
          applicationTime: item.applicationTime,
          typ: item.typ,
        }));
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
    });
};
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = () => {
  userStore.putNotifyNum();
  pagination.page = 1;
  getList();
};
const selectTime = (time: string) => {
  pagination.curTime = new Date(time).getTime();
  pagination.page = 1;
  showLoading();
  getList(closeLoading);
};
async function initPage() {
  await userStore.setHomeSimpleLs();
  const homeList: any[] = await userStore.homeSimple;
  if (auth.value === 3) {
    homeOptionsData.value = homeList;
    homeScreenVal.value = homeList[0];
  } else {
    homeOptionsData.value = [
      {
        text: t("base.screen.home.all"),
        value: 0,
      },
      ...homeList,
    ];
  }
  const imprestStorage = window.sessionStorage.getItem("imprest");
  if (imprestStorage) {
    pagination.curTime = JSON.parse(imprestStorage).time;
    homeScreenVal.value = JSON.parse(imprestStorage).home;
    window.sessionStorage.removeItem("imprest");
  }
  // else{
  //   pagination.curTime = 0
  //   homeScreenVal.value = {
  //     text: t('base.screen.home.all'),
  //     value: 0
  //   }
  // }
  pagination.page = 1;
  getList(endPageLoading);
}
onMounted(async () => {
  // const homeList = await userStore.getSimpleHomeLs
  initPage();
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :haveLiftEle="false" :title="t('base.header.applyList')" />
    </template>
    <template #headerScreen>
      <div class="imp-main-content">
        <SecondHeader>
          <div class="screen-box hk-flex hk-w-full">
            <div class="screen-item">
              <MonthSelect
                :isAll="pagination.curTime === 0 ? true : false"
                :value="pagination.curTime"
                @onTimeChange="selectTime"
              />
            </div>
            <div class="screen-item">
              <HkPopover
                :options="homeOptionsData"
                :value="homeScreenVal.value"
                pannelClass="imp-minw-168"
                placement="bottom-end"
                :offset="[0, 18]"
                :isSplitBorder="homeOptionsData.length > 1 ? [0] : []"
                :isSelectState="true"
                @onChange="(val: any) => changeHomeSelect(val)"
              >
                <template #taggleEle>
                  <div class="hk-flex hk-items-center">
                    <SubstringTxt
                      :txtCls="['head-select-value']"
                      :txtVal="homeScreenVal.text"
                    />
                    <SvgIcon
                      iconClass="down-select-svg"
                      size="9"
                      color="#0d0d0d"
                    />
                  </div>
                </template>
              </HkPopover>
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <template #default>
      <div class="imp-main-content hk-pt-104">
        <div class="imp-main-box">
          <DownRefresh
            ref="downRefreshRef"
            :dataList="dataList"
            :pagination="pagination"
            @onRefresh="refreshList"
            @onLoad="loadMoreData"
          >
            <template #default="{ data }">
              <NewsItem :data="data" @click="gotoPage(data)">
                <template #examineState>
                  <img
                    class="msg-state-img"
                    :src="
                      getImprestState(
                        data.applyState === 1
                          ? 'wait'
                          : data.applyState === 2
                            ? 'pass'
                            : 'reject'
                      )
                    "
                    loading="lazy"
                    alt=""
                    srcset=""
                  />
                </template>
              </NewsItem>
            </template>
          </DownRefresh>
        </div>
      </div>
      <HkNoHome />
    </template>
  </MainContainer>
</template>
<style lang="scss">
.imp-minw-168 {
  min-width: 168px;
}

.imp-main-content {
  .screen-box {
    padding: 0 24px;
    .screen-item {
      width: 50%;
      display: flex;
      display: -webkit-flex;
      align-items: center;
      justify-content: center;

      .imp-select-value {
        font-size: 13px;
        line-height: 1.1;
        color: #fff;
        margin-right: 4px;
      }

      .head-select-value {
        font-size: 13px;
        line-height: 1.1;
        margin-right: 4px;
      }

      .month-select-value {
        font-size: 13px;
        font-weight: 400;
      }
    }
  }
  .imp-main-box {
    .msg-state-img {
      height: 36px;
      width: 36px;
      display: block;
    }
  }
}
</style>
