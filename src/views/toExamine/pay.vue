<script lang="ts" setup>
import { ref, reactive, onMounted, onActivated, nextTick } from "vue";
import { examineLsApi } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { FormatPriceNum } from "@/utils/index";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useToExamine } from "@/views/toExamine";
import DisplayFBox from "./components/DisplayFBox.vue";
import RejectApplyModal from "@/components/RejectApplyModal.vue";
import { iosAdaScrollToTop, getScrollToTop } from "@/utils";

const dataList = ref<any>(null);
const downRefreshRef = ref<any>(null);
const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();
const {
  tempData,
  confirmCelPopRef,
  confirmPassPopRef,
  confirmAplCelRejPopRef,
  confirmAplCelPopRef,
  invalidPopRef,
  invalidLoading,
  confirmLoading,
  aplCelRejLoading,
  aplCelLoading,
  cancelRejectRef,
  cancelLoading,
  confirmCancel,
  confirmCel,
  toVoid,
  auditPayPass,
  confirmApplyPass,
  updataNewsNum,
  setExamineCache,
  getExamineCache,
  confirmApplyCel,
  confirmApplyRejCel,
  cancelHandle,
  invalidHandle,
} = useToExamine();
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  curTime: new Date().getTime(),
});
const listLoading = ref<boolean>(false);

const getList = (cb?: any) => {
  const params: any = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    typ: 1,
  };
  examineLsApi(params, { await: 400 })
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
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      downRefreshRef.value?.taggleRefreshState("isLoading", false);
      downRefreshRef.value?.taggleRefreshState("loading", false);
      cb?.();
    });
};

const toConfirmApplyPass = () => {
  confirmApplyPass(tempData.value.applicationId, () => {
    refreshList();
    updataNewsNum();
  });
};

const toConfirmCel = () => {
  confirmCel(tempData.value.applicationId, () => {
    refreshList();
    updataNewsNum();
    invalidPopRef.value?.taggleDialog(false);
  });
};

const toConfirmApplyCel = () => {
  confirmApplyCel(() => {
    refreshList();
  });
};

const toConfirmApplyRejCel = () => {
  confirmApplyRejCel(() => {
    refreshList();
  });
};

const turnDownScuccess = () => {
  refreshList();
  updataNewsNum();
};

const toCancelHandle = () => {
  confirmCancel(tempData.value.applicationId, () => {
    refreshList();
    updataNewsNum();
  });
};

const gotoPage = (data: any) => {
  setExamineCache({
    type: 0,
    examinePayScroll: getScrollToTop("to-examine-content"),
  });
  pushName("StfRecordDetails", {
    id: data.applicationId,
    tp: 2,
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
  setExamineCache({ type: 0 });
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
  <div class="to-examine-pay-box">
    <DownRefresh
      ref="downRefreshRef"
      :dataList="dataList"
      :pagination="pagination"
      @onRefresh="onRefreshList"
      @onLoad="loadMoreData"
      :loading="listLoading"
    >
      <template #default="{ data }">
        <DisplayFBox
          :data="data"
          @click="gotoPage(data)"
          @onReject="toVoid"
          @onPass="auditPayPass"
          @onCancel="cancelHandle"
          @onInvalid="invalidHandle"
        >
          <div class="exa-pay-cont hk-flex hk-jbetween">
            <div class="exa-pay-cont-l hk-flex">
              <!-- <img src="@/assets/images/staff-pay-type-3.png" alt=""> -->
              <div>
                <Picture
                  :baseUrl="data.icon"
                  useThumbnail="small"
                  org="avatar"
                />
              </div>
              <div>
                <div class="exa-pay-class">{{ data.title }}</div>
              </div>
            </div>
            <div class="exa-pay-cont-r">
              <span class="hk-fw-500">{{
                FormatPriceNum(data.amount, true)
              }}</span>
              {{ data.currency }}
            </div>
          </div>
        </DisplayFBox>
      </template>
    </DownRefresh>
    <!-- 审核通过操作 -->
    <ConfrimPopAgain
      ref="confirmPassPopRef"
      popClass="pay-details-dialog-box"
      :loading="confirmLoading"
      :customFooter="true"
      @onConfirm="toConfirmApplyPass"
    >
      <div class="pay-details-dialog">
        <div class="pd-dialog-content">
          {{
            `审核通过“${tempData?.identifyName}”支出 ${tempData?.amount + " " + tempData?.currency} ?`
          }}
        </div>
      </div>
    </ConfrimPopAgain>
    <!-- 驳回操作 -->
    <RejectApplyModal
      ref="confirmCelPopRef"
      :status="tempData?.status"
      :applyId="tempData?.applicationId"
      :title="`驳回“${tempData?.identifyName}”支出 ${tempData?.amount + ' ' + tempData?.currency} ?`"
      @onSuccess="turnDownScuccess"
    />
    <!-- 拒绝作废 -->
    <ConfrimPopAgain
      ref="confirmAplCelRejPopRef"
      popClass="short-tips-pop"
      :loading="aplCelRejLoading"
      :customFooter="true"
      @onConfirm="toConfirmApplyRejCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定拒绝作废该条记录？</div>
      </div>
    </ConfrimPopAgain>
    <!-- 同意作废 -->
    <ConfrimPopAgain
      ref="confirmAplCelPopRef"
      popClass="short-tips-pop"
      :loading="aplCelLoading"
      :customFooter="true"
      @onConfirm="toConfirmApplyCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定同意作废该条记录？</div>
      </div>
    </ConfrimPopAgain>
    <!-- 取消驳回 -->
    <ConfrimPopAgain
      ref="cancelRejectRef"
      popClass="short-tips-pop"
      :loading="cancelLoading"
      :customFooter="true"
      @onConfirm="toCancelHandle"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定取消驳回？</div>
      </div>
    </ConfrimPopAgain>
    <!-- 作废 -->
    <ConfrimPopAgain
      ref="invalidPopRef"
      popClass="short-tips-pop"
      :loading="invalidLoading"
      :customFooter="true"
      @onConfirm="toConfirmCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定作废？</div>
      </div>
    </ConfrimPopAgain>
  </div>
</template>

<style lang="scss">
.to-examine-pay-box {
  .exa-pay-cont {
    width: 100%;
    .exa-pay-cont-l {
      min-width: 24px;
      img {
        min-width: 24px;
        width: 24px;
        height: 24px;
        border-radius: 4px;
        display: block;
        margin-right: 8px;
      }
      .exa-pay-class {
        max-width: 200px;
        font-size: 14px;
        color: #0d0d0d;
      }
    }
    .exa-pay-cont-r {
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
