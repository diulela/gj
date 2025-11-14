<script lang="ts" setup>
import dayjs from "dayjs";
import { ref, computed, reactive, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "@/hooks/useI18n";
import { examineLsApi } from "@/api/home";
import NewsItem from "@/views/news/components/NewsItem.vue";
import { useConfigBaseInfo } from "@/hooks/useConfigBaseInfo";
import { useHkToast } from "@/hooks/useHkToast";
import { getImprestStateToTp } from "@/utils";
import { useLoading } from "@/hooks/useLoading";

const { t } = useI18n();
const { hkMessage } = useHkToast();
const router = useRouter();
const route = useRoute();
const { homeId } = route.query;
const downRefreshRef = ref<any>(null);
const dataList = ref<any>([]);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: 0,
  allPayMoney: 0,
  currency: "",
});

const msgClassOption = computed(() => [
  {
    text: "全部消息",
    value: 0,
  },
  {
    text: t("base.screen.msgClass.pay"),
    value: 1,
  },
  {
    text: t("base.screen.msgClass.car"),
    value: 3,
  },
]);
const msgClassVal = ref<any>({
  text: "全部消息",
  value: 0,
});
const { showLoading, closeLoading } = useLoading();
const changeSelect = async (val: any) => {
  screenVal["home"] = val;
  pagination.page = 1;
  showLoading();
  await getList();
  closeLoading();
};
const changeMsgClassSelect = async (val: any) => {
  msgClassVal.value = val;
  pagination.page = 1;
  showLoading();
  await getList();
  closeLoading();
};
const getList = () => {
  return new Promise((resolve) => {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      homeId: screenVal.home.value,
      selectTime: Math.floor(pagination.curTime / 1000),
      selectTimeTyp: 2,
      typ: msgClassVal.value?.value || 0,
      startTime: dayjs(pagination.curTime).startOf("month").unix(),
      endTime: dayjs(pagination.curTime).endOf("month").unix(),
    };
    examineLsApi(params)
      .then((res) => {
        if (res.code === 0) {
          const arr = res.data.list.map((item) => ({
            id: item.applicationId,
            title: item.title,
            value: item.typ === 3 ? item.useCarTime : item.amount,
            type: item.typ === 1 ? "price" : item.typ === 3 ? "time" : "text",
            currencyType: item.currency,
            pic: item.identifyAvatar,
            applyState: item.status,
            active: false,
            homeName: item.homeName,
            identifyName: item.identifyName,
            applicationTime: item.applicationTime,
            endTime: item.endTime,
            startTime: item.startTime,
            status: item.status,
            useCarTime: item.useCarTime,
            typ: item.typ,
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
        resolve(true);
      });
  });
};
const refreshList = () => {
  pagination.page = 1;
  getList();
};
const { homeSelectData, screenVal, pageLoading } = useConfigBaseInfo({
  loadList: async () => {
    pagination.page = 1;
    await getList();
  },
});
const gotoPage = (data: any) => {
  window.sessionStorage.setItem(
    "statisticDetails",
    JSON.stringify({
      home: screenVal.home,
      time: pagination.curTime,
      msg: msgClassVal.value,
    })
  );
  // if(data.status === 7){
  //   router.push({
  //     name: 'SecUpdDetails',
  //     query: {
  //       id: data.id
  //     }
  //   })
  // }else{
  //   router.push({
  //     name: 'PayDetails',
  //     query: {
  //       id: data.id
  //     }
  //   })
  // }
  router.push({
    name: "PayDetails",
    query: {
      id: data.id,
    },
  });
};

const loadMoreData = () => {
  pagination.page++;
  getList();
};
const selectTime = async (time: string) => {
  pagination.curTime = new Date(time).getTime();
  pagination.page = 1;
  showLoading();
  await getList();
  closeLoading();
};
onMounted(() => {
  const sticDetailsSession = window.sessionStorage.getItem("statisticDetails");
  if (sticDetailsSession) {
    const sticDetailsSessionObj = JSON.parse(sticDetailsSession);
    if (sticDetailsSessionObj.time) {
      pagination.curTime = sticDetailsSessionObj.time;
    }
    if (sticDetailsSessionObj.msg) {
      msgClassVal.value = sticDetailsSessionObj.msg;
    }
  }
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #headerScreen>
      <div class="data-review-box">
        <SecondHeader>
          <div class="screen-box hk-flex hk-w-full">
            <div class="screen-item">
              <HkPopover
                :options="homeSelectData"
                :value="screenVal.home.value"
                pannelClass="news-minw-168"
                placement="bottom-start"
                :offset="[0, 18]"
                :isSelectState="true"
                @onChange="changeSelect"
              >
                <template #taggleEle>
                  <div class="hk-flex hk-items-center">
                    <span class="news-select-value">{{
                      screenVal.home.text
                    }}</span>
                    <SvgIcon
                      iconClass="down-select-svg"
                      size="9"
                      color="#0d0d0d"
                    />
                  </div>
                </template>
              </HkPopover>
            </div>
            <div class="screen-item">
              <HkPopover
                :options="msgClassOption"
                :value="msgClassVal?.value"
                pannelClass="news-minw-168"
                placement="bottom"
                :offset="[0, 18]"
                @onChange="changeMsgClassSelect"
                :isSelectState="true"
                :isSplitBorder="[0]"
              >
                <template #taggleEle>
                  <div class="hk-flex hk-items-center">
                    <span class="news-select-value">{{
                      msgClassVal?.text || "消息分类"
                    }}</span>
                    <SvgIcon
                      iconClass="down-select-svg"
                      size="9"
                      color="#0d0d0d"
                    />
                  </div>
                </template>
              </HkPopover>
            </div>
            <div class="screen-item">
              <MonthSelect
                :isAll="pagination.curTime === 0 ? true : false"
                :value="pagination.curTime"
                @onTimeChange="selectTime"
              />
            </div>
          </div>
        </SecondHeader>
      </div>
    </template>
    <div class="data-review-box news-main-box hk-pt-104">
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
                loading="lazy"
                class="msg-state-img"
                :src="getImprestStateToTp(data.status)"
                alt=""
                srcset=""
              />
            </template>
          </NewsItem>
        </template>
      </DownRefresh>
    </div>
  </MainContainer>
</template>
<style lang="scss">
.news-minw-168 {
  min-width: 168px;
}

.data-review-box {
  .screen-box {
    .screen-item {
      width: 50%;
      display: flex;
      display: -webkit-flex;
      align-items: center;
      justify-content: center;

      .news-select-value {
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

  .msg-state-img {
    height: 36px;
    width: 36px;
    display: block;
  }
}
</style>
