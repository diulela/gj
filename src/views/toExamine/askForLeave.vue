<script lang="ts" setup>
import { ref, reactive, onMounted, onActivated, nextTick } from "vue";
import { examineLsApi } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useGlobalData } from "@/hooks/useGlobalData";
import { askForLeaveTp, askForLeaveTpMap } from "@/global/pageConfig";
import { useToExamine } from "@/views/toExamine";
import DisplayFBox from "./components/DisplayFBox.vue";
import dayjs from "dayjs";
import { FormatTime } from "@/utils";
import RejectApplyModal from "@/components/RejectApplyModal.vue";
import { iosAdaScrollToTop, getScrollToTop } from "@/utils";

const dataList = ref<any>(null);
const downRefreshRef = ref<any>(null);
const { hkMessage } = useHkToast();
const { pushName } = usePageRoute();
const { getDisplayIcon } = useGlobalData();
const {
  tempData,
  confirmLeavePopRef,
  rejectLeavePopRef,
  confirmAplCelRejPopRef,
  confirmAplCelPopRef,
  invalidPopRef,
  invalidLoading,
  aplCelRejLoading,
  aplCelLoading,
  cancelRejectRef,
  cancelLoading,
  handleLeaveApply,
  confirmCel,
  rejectLeaveHandle,
  auditLeavePass,
  updataNewsNum,
  setExamineCache,
  getExamineCache,
  confirmApplyPass,
  confirmApplyCel,
  confirmApplyRejCel,
  confirmCancel,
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
    typ: 3,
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

const gotoPage = (data: any) => {
  setExamineCache({
    type: 1,
    examinePayScroll: getScrollToTop("to-examine-content"),
  });
  pushName("HandleCarDetails", {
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

const toConfirmLeaveApply = () => {
  confirmApplyPass(tempData.value.applicationId, () => {
    refreshList();
    updataNewsNum();
  });
};

const toCancelHandle = () => {
  confirmCancel(tempData.value.applicationId, () => {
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

const turnDownScuccess = () => {
  refreshList();
  updataNewsNum();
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
  setExamineCache({ type: 1 });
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
  <div class="to-examine-lea-box">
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
          @click="gotoPage(data)"
          @onReject="rejectLeaveHandle"
          @onPass="auditLeavePass"
          @onCancel="cancelHandle"
          @onInvalid="invalidHandle"
        >
          <div class="exa-lea-cont hk-flex hk-jbetween">
            <div class="exa-lea-cont-l hk-flex">
              <div>
                <img :src="getDisplayIcon('IconAskForLeave')" alt="" />
              </div>
              <div>
                <div class="exa-lea-class-t">{{ data.title }}</div>
                <div class="exa-lea-class-time">
                  开始时间:
                  {{ dayjs(data.startTime * 1000).format("YYYY-MM-DD HH:mm") }}
                </div>
                <div class="exa-lea-class-time">
                  结束时间:
                  {{ dayjs(data.endTime * 1000).format("YYYY-MM-DD HH:mm") }}
                </div>
              </div>
            </div>
            <div class="exa-lea-cont-r hk-fw-500">
              {{ FormatTime(data.useCarTime) }}
            </div>
          </div>
        </DisplayFBox>
      </template>
    </DownRefresh>

    <ConfrimPopAgain
      ref="confirmLeavePopRef"
      popClass="pay-details-dialog-box"
      :customFooter="true"
      @onConfirm="toConfirmLeaveApply"
    >
      <div class="pay-details-dialog">
        <div class="pd-dialog-content">
          {{
            `审核通过“${tempData?.identifyName}”打卡${FormatTime(tempData?.useCarTime)} ?`
          }}
        </div>
      </div>
    </ConfrimPopAgain>
    <!-- 驳回操作 -->
    <RejectApplyModal
      :type="2"
      ref="rejectLeavePopRef"
      :applyId="tempData?.applicationId"
      :title="`驳回”${tempData?.identifyName}“打卡 ${FormatTime(tempData?.useCarTime)} ?`"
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
.to-examine-lea-box {
  .exa-lea-cont {
    width: 100%;
    .exa-lea-cont-l {
      min-width: 24px;
      img {
        min-width: 24px;
        width: 24px;
        height: 24px;
        display: block;
        margin-right: 4px;
      }
      .exa-lea-class-t {
        font-size: 14px;
        color: #0d0d0d;
      }
      .exa-lea-class-time {
        font-size: 11px;
        line-height: 1;
        color: #999999;
        margin-top: 6px;
      }
    }
    .exa-lea-cont-r {
      font-size: 15px;
      color: #4b6cb2;
    }
  }
}
.imprest-details-dialog {
  padding: 20px 24px;

  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0d0d0d;
    text-align: center;
  }
}

.imprest-details-reject-dialog,
.imprest-details-dialog-box {
  &.van-dialog {
    width: 240px;
  }
}
</style>
