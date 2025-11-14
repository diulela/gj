<script lang="ts" setup>
import {
  ref,
  computed,
  reactive,
  onMounted,
  inject,
  onActivated,
  nextTick,
} from "vue";
import { applyLsApi } from "@/api/imprest";
import { FormatPriceNum } from "@/utils/index";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useGlobalData } from "@/hooks/useGlobalData";
import { useToExamine } from "@/views/toExamine";
import DisplayFBox from "./components/DisplayFBox.vue";
import { iosAdaScrollToTop, getScrollToTop } from "@/utils";

const downRefreshRef = ref<any>(null);
const dataList = ref<any>(null);
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: 0,
});
const listLoading = ref<boolean>(false);
const { pushName } = usePageRoute();
const { getDisplayIcon } = useGlobalData();
const {
  tempData,
  confirmPopRef,
  rejectPopRef,
  confirmApply,
  auditPass,
  rejectHandle,
  updataNewsNum,
  setExamineCache,
  getExamineCache,
} = useToExamine();
const getList = (cb?: any) => {
  const params = {
    page: pagination.page,
    pageSize: pagination.pageSize,
  };
  applyLsApi(params, { await: 400 })
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item) => ({
          ...item,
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
  pagination.page = 1;
  getList();
};

const gotoPage = (data: any) => {
  setExamineCache({
    type: 2,
    examinePayScroll: getScrollToTop("to-examine-content"),
  });
  pushName("StaffImpDetails", {
    id: data.applicationId,
    tp: 2,
    applyTp: data.typ,
  });
};

const toConfirmApply = (status: number) => {
  confirmApply(tempData.value.applicationId, status, () => {
    refreshList();
    updataNewsNum();
  });
};

const onRefreshList = () => {
  updataNewsNum();
  refreshList();
};

const initData = () => {
  pagination.page = 1;
  iosAdaScrollToTop();
  listLoading.value = true;
  getList(() => {
    listLoading.value = false;
  });
};

onActivated(() => {
  const examineCache = getExamineCache();
  setExamineCache({ type: 2 });
  if (examineCache.examinePayScroll === 0 || examineCache.examinePayScroll) {
    nextTick(() => {
      setTimeout(() => {
        iosAdaScrollToTop(examineCache.examinePayScroll);
      }, 0);
    });
  } else {
    initData();
  }
});

onMounted(() => {
  initData();
});
</script>

<template>
  <div class="to-examine-adv-box">
    <DownRefresh
      ref="downRefreshRef"
      :dataList="dataList"
      :pagination="pagination"
      :loading="listLoading"
      @onRefresh="onRefreshList"
      @onLoad="loadMoreData"
    >
      <template #default="{ data }">
        <DisplayFBox
          :data="data"
          rejectBtnTxt="拒绝"
          confirmBtnTxt="同意"
          @click="gotoPage(data)"
          @onReject="rejectHandle"
          @onPass="auditPass"
        >
          <div class="exa-adv-cont hk-flex hk-jbetween">
            <div class="exa-adv-cont-l hk-flex">
              <div>
                <img :src="getDisplayIcon('IconPettyCash')" alt="" />
              </div>
              <div>
                <div class="exa-adv-class">{{ data.title }}</div>
              </div>
            </div>
            <div class="exa-adv-cont-r">
              <span class="hk-fw-500">{{
                FormatPriceNum(data.amount, true)
              }}</span>
              {{ data.currency }}
            </div>
          </div>
        </DisplayFBox>
      </template>
    </DownRefresh>
    <ConfrimPopAgain
      ref="confirmPopRef"
      popClass="imprest-details-dialog-box"
      :customFooter="true"
      @onConfirm="toConfirmApply(2)"
    >
      <div class="imprest-details-dialog">
        <div class="pd-dialog-content">
          确定同意“{{ tempData?.identifyName }}”<br />
          预支<span class="hk-fw-500">{{ tempData?.amount }}</span>
          {{ tempData?.currency }}？
        </div>
      </div>
    </ConfrimPopAgain>
    <ConfrimPopAgain
      ref="rejectPopRef"
      popClass="imprest-details-reject-dialog"
      :customFooter="true"
      @onConfirm="toConfirmApply(3)"
    >
      <div class="imprest-details-dialog">
        <div class="pd-dialog-content">
          确定拒绝“{{ tempData?.identifyName }}”<br />
          预支<span class="hk-fw-500">{{ tempData?.amount }}</span>
          {{ tempData?.currency }}？
        </div>
      </div>
    </ConfrimPopAgain>
  </div>
</template>

<style lang="scss">
.to-examine-adv-box {
  .exa-adv-cont {
    width: 100%;
    .exa-adv-cont-l {
      min-width: 24px;
      img {
        min-width: 24px;
        width: 24px;
        height: 24px;
        display: block;
        margin-right: 4px;
      }
      .exa-adv-class {
        max-width: 200px;
        font-size: 14px;
        color: #0d0d0d;
      }
    }
    .exa-adv-cont-r {
      font-size: 11px;
      color: #999999;
      span {
        color: #2e869a;
        font-size: 15px;
      }
    }
  }
}
</style>
