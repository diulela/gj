<script setup lang="ts">
import { ref, reactive, onMounted, computed, inject } from "vue";
import HeaderEle from "@/layout/HeaderTit.vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { useRoute } from "vue-router";
import { Field } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { examineApi } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePayDetails } from "@/hooks/usePayDetails";
import { FormatTime, FormatPriceNum } from "@/utils";
import {
  applyDeleteApi,
  applyCancelApi,
  applyCancelStfApi,
  examineCanaelApi,
} from "@/api/imprest";
import { useUserStore } from "@/stores/modules/user";
import { usePromise } from "@/hooks/usePromise";
import { usePageLoading } from "@/hooks/usePageLoading";
import dayjs from "dayjs";

const { pageLoading, endPageLoading } = usePageLoading();
const confirmPopRef = ref<any>(null);
const confirmDelPopRef = ref<any>(null);
const confirmCelPopRef = ref<any>(null);
const rejectPopRef = ref<any>(null);
const cancelRejectRef = ref<any>(null);
const userStore = useUserStore();
const confirmLoading = ref<boolean>(false);
const delLoading = ref<boolean>(false);
const celLoading = ref<boolean>(false);
const aplCancelLogin = ref<boolean>(false);
const previewImgRef = ref<any>(null);
const aplCancelPopRef = ref<any>(null);
const confirmAplCelPopRef = ref<any>(null);
const aplCelLoading = ref<any>(false);
const confirmAplCelRejPopRef = ref<any>(null);
const aplCelRejLoading = ref<any>(false);
const { comeback, pushName } = usePageRoute();
const route = useRoute();
const { hkMessage } = useHkToast();
const { id } = route.query;
const { auth } = usePromise();
const { applyInfo, getApplyDetails } = usePayDetails();
const rejectRemark = ref("");
const aplCancelRemark = ref("");
const statusToNum: any = {
  1: "wait",
  2: "pass",
  3: "bohui",
  4: "stfWaitUpd",
  5: "delete",
  6: "zuofei",
  7: "secApply",
};
const isUseCar = computed(() => {
  return !(applyInfo.typ !== 2 && applyInfo.typ !== 3);
});
const { t } = useI18n();

const rejectHandle = () => {
  rejectPopRef.value.taggleDialog(true);
};

const cancelRejectHandle = () => {
  cancelRejectRef.value.taggleDialog(true);
};

const toVoid = () => {
  confirmCelPopRef.value.taggleDialog(true);
};

const toSecModify = () => {
  // pushName('PayStfDetailsMd', { id })
  aplCancelPopRef.value.taggleDialog(true);
};
const confirmAplCel = () => {
  confirmAplCelPopRef.value.taggleDialog(true);
};

const rejectAplCel = () => {
  confirmAplCelRejPopRef.value.taggleDialog(true);
};

const auditPass = () => {
  confirmPopRef.value.taggleDialog(true);
};
const delHandle = () => {
  confirmDelPopRef.value.taggleDialog(true);
};
const confirmApplyDel = (state: number) => {
  delLoading.value = true;
  applyDeleteApi({
    applicationId: id as any,
    homeId: applyInfo.homeId,
    nowStatus: applyInfo.status,
  })
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage("删除成功");
        confirmPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      delLoading.value = false;
    });
};
const confirmCel = () => {
  celLoading.value = true;
  applyCancelApi({
    applicationId: id as any,
    nowStatus: applyInfo.status,
  })
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage("作废成功");
        confirmCelPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      celLoading.value = false;
    });
};
const confirmApply = (state: number, iscancel?: boolean) => {
  const params: any = {
    applicationId: id as any,
    status: state,
  };
  if (state === 3) {
    params.reason = rejectRemark.value;
  }
  confirmLoading.value = true;
  examineApi(params)
    .then((res) => {
      if (res.code === 0) {
        getApplyDetails();
        rejectRemark.value = "";
        if (iscancel) {
          hkMessage("取消驳回成功");
        } else {
          hkMessage(state === 3 ? "驳回成功" : "审核成功");
        }
        cancelRejectRef.value.taggleDialog(false);
        rejectPopRef.value.taggleDialog(false);
        confirmPopRef.value.taggleDialog(false);
        if (state === 2 && !iscancel) {
          comeback();
        }
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      confirmLoading.value = false;
    });
};

const examineCanael = (status: number, obj: any = {}) => {
  examineCanaelApi({
    applicationId: id as any,
    status,
    nowStatus: applyInfo.status,
  })
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage(status === 2 ? "已同意作废" : "已拒绝作废申请");
        obj.success && obj.success();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      obj.doneFun && obj.doneFun();
    });
};

const confirmApplyCel = () => {
  aplCelLoading.value = true;
  examineCanael(2, {
    success: () => {
      confirmAplCelPopRef.value.taggleDialog(false);
    },
    doneFun: () => {
      aplCelLoading.value = false;
    },
  });
};

const confirmApplyRejCel = () => {
  aplCelRejLoading.value = true;
  examineCanael(3, {
    success: () => {
      confirmAplCelRejPopRef.value.taggleDialog(false);
    },
    doneFun: () => {
      aplCelRejLoading.value = false;
    },
  });
};

const confirmAplCancel = () => {
  aplCancelLogin.value = true;
  applyCancelStfApi({
    applicationId: id as any,
    modifyResult: aplCancelRemark.value,
  })
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage("申请作废成功");
        aplCancelPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      aplCancelLogin.value = false;
    });
};

const showPreviewImage = (num: number) => {
  previewImgRef.value.taggleModal(num);
};
onMounted(async () => {
  getApplyDetails({
    doFun: endPageLoading,
  });
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderEle :title="isUseCar ? '打卡详情' : '支出详情'">
        <!-- <template #rightContent>
          <img 
            class="pay-details-state-img" 
            v-if="applyInfo.status===1||applyInfo.status===2||applyInfo.status===4||applyInfo.status===6" 
            :src="getImprestStateToTp(applyInfo.status)" 
            alt="" 
            srcset=""
          >
        </template> -->
      </HeaderEle>
    </template>
    <div class="pay-details-box container-setPx">
      <BaseInfoItem :label="t('base.nameTxt')" :valData="applyInfo.name" />
      <BaseInfoItem v-if="!isUseCar" :label="t('base.payMoneyTxt')">
        <div class="pydtl-val-item" style="font-weight: 500">
          {{ FormatPriceNum(applyInfo.price.value) }} {{ applyInfo.currency }}
        </div>
      </BaseInfoItem>
      <!-- <BaseInfoItem v-if="isUseCar" :label="t('homeItem.address')" :valData="applyInfo.address" /> -->
      <BaseInfoItem
        v-if="isUseCar"
        :label="t('homeItem.carTime')"
        :valData="applyInfo.carTime"
      />
      <BaseInfoItem
        :label="t('base.belongHomeTxt')"
        :valData="applyInfo.homeName"
      />
      <BaseInfoItem
        v-if="!isUseCar"
        :label="t('base.gasTypeTxt')"
        :valData="applyInfo.feeType"
      />
      <BaseInfoItem
        v-if="!isUseCar"
        label="分类明细"
        :valData="applyInfo.secFeeType"
      />

      <BaseInfoItem
        v-if="applyInfo.client.value"
        :label="t('base.consignerTxt')"
        :valData="applyInfo.client"
      />
      <BaseInfoItem
        v-if="!isUseCar && applyInfo.expenseTyp === 1"
        label="车牌号"
      >
        <div class="pydtl-val-item">{{ applyInfo.carNo }}</div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="
          [1, 2, 3].includes(applyInfo.expenseDetailId) &&
          applyInfo.expenseTyp === 1
        "
        :label="
          applyInfo.expenseDetailId === 1
            ? '保险到期时间'
            : applyInfo.expenseDetailId === 2
              ? '国检到期时间'
              : '下次保养时间'
        "
      >
        <div class="pydtl-val-item">
          {{ dayjs(applyInfo.wbCarTime * 1000).format("YYYY-MM-DD") }}
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="
          [3].includes(applyInfo.expenseDetailId) && applyInfo.expenseTyp === 1
        "
        label="下次保养里程"
      >
        <div class="pydtl-val-item">
          {{ applyInfo.carKm }}<span class="pydtl-val-item-km">KM</span>
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="isUseCar"
        label="打卡"
        :valData="{ value: applyInfo.startTime, type: 'dayjs' }"
      />
      <BaseInfoItem
        v-if="isUseCar"
        label="结束打卡"
        :valData="{ value: applyInfo.endTime, type: 'dayjs' }"
      />
      <BaseInfoItem
        v-if="!isUseCar"
        :label="t('base.payTimeTxt')"
        :valData="applyInfo.time"
      />
      <BaseInfoItem
        v-if="![1, 5].includes(applyInfo.status)"
        :label="t('base.reviewerTxt')"
      >
        <div class="pydtl-val-item">{{ applyInfo.auditIdentifyName }}</div>
      </BaseInfoItem>
      <!-- <BaseInfoItem v-if="applyInfo.status===3||applyInfo.status===4" :label="t('base.statusTxt')">
        <div class="pydtl-val-item pydtl-color-err">{{ applyInfo.status===3?'驳回':'修改待审' }}</div>
      </BaseInfoItem> -->
      <BaseInfoItem
        v-if="[1, 2, 3, 4, 5, 6, 7].includes(applyInfo.status)"
        label="状态"
        :isStatusItem="true"
        :statusValue="statusToNum[applyInfo.status]"
      />
      <div class="pydtl-info-item" v-if="applyInfo.desc">
        <div class="pydtl-info-title">{{ t("base.descTxt") }}</div>
        <div class="pydtl-info-desc">{{ applyInfo.desc }}</div>
      </div>
      <div
        class="pydtl-info-item"
        v-if="applyInfo.status === 3 || applyInfo.status === 4"
      >
        <div class="pydtl-info-title">驳回原因</div>
        <div class="pydtl-info-desc">{{ applyInfo.reason }}</div>
      </div>
      <div class="mpicture-info-item" v-if="!isUseCar">
        <div class="mpicture-info-title">照片</div>
        <div class="mpicture-info-img hk-flex">
          <img
            v-for="(item, index) in applyInfo.photo"
            :key="index"
            :src="item"
            @click="showPreviewImage(index)"
          />
        </div>
      </div>
      <div
        class="footer-aux-btmbox"
        v-if="
          [1, 3, 4].includes(applyInfo.status) ||
          ([1].includes(applyInfo.identifyType) &&
            applyInfo.identifyType === auth) ||
          ([2, 3].includes(applyInfo.identifyType) &&
            applyInfo.identifyType === auth &&
            (applyInfo.status === 1 || applyInfo.status === 4)) ||
          (applyInfo.status === 2 &&
            [1, 2].includes(auth) &&
            ![1, 2].includes(applyInfo.identifyType)) ||
          (applyInfo.status === 2 && [3, 4].includes(auth)) ||
          ([2].includes(applyInfo.status) &&
            applyInfo.identifyType === auth &&
            [3, 4].includes(auth)) ||
          ([7].includes(applyInfo.status) &&
            auth !== 4 &&
            applyInfo.identifyType !== auth)
        "
      ></div>
      <div
        class="footer-btn-box"
        v-if="
          (applyInfo.status === 1 || applyInfo.status === 4) &&
          !(
            userStore.userInfo.identifyId === applyInfo.identifyId && auth === 3
          )
        "
      >
        <BaseHandleBtn
          firBtnTxt="驳回修改"
          secBtnTxt="审核通过"
          @onFirBtnHandle="rejectHandle"
          @onSecBtnHandle="auditPass"
        />
      </div>
      <div class="footer-btn-box" v-if="applyInfo.status === 3">
        <BtmSingleBtn
          :disable="true"
          handleTxt="取消驳回"
          @onHandle="cancelRejectHandle"
        />
      </div>
      <div
        class="footer-btn-box"
        v-if="
          [2, 3].includes(applyInfo.identifyType) &&
          applyInfo.identifyType === auth &&
          (applyInfo.status === 1 || applyInfo.status === 4)
        "
      >
        <BaseHandleBtn
          firBtnTxt="删除记录"
          secBtnTxt="修改记录"
          @onFirBtnHandle="delHandle"
          @onSecBtnHandle="
            pushName('BossRecordEdit', { id, homeId: applyInfo.homeId })
          "
        />
      </div>
      <div
        class="footer-btn-box"
        v-if="
          [1].includes(applyInfo.identifyType) &&
          applyInfo.identifyType === auth
        "
      >
        <BaseHandleBtn
          firBtnTxt="删除记录"
          secBtnTxt="修改记录"
          @onFirBtnHandle="delHandle"
          @onSecBtnHandle="
            pushName('BossRecordEdit', { id, homeId: applyInfo.homeId })
          "
        />
      </div>
      <div
        class="footer-btn-box"
        v-if="
          applyInfo.status === 2 &&
          [1, 2].includes(auth) &&
          ![1, 2].includes(applyInfo.identifyType)
        "
      >
        <BtmSingleBtn
          class="zuofei-btn"
          :disable="true"
          handleTxt="作废"
          @onHandle="toVoid"
        />
      </div>
      <div
        class="footer-btn-box"
        v-if="
          [2].includes(applyInfo.status) &&
          applyInfo.identifyType === auth &&
          [3, 4].includes(auth)
        "
      >
        <BtmSingleBtn
          class="zuofei-btn"
          :disable="true"
          handleTxt="申请作废"
          @onHandle="toSecModify"
        />
      </div>
      <div
        class="footer-btn-box"
        v-if="
          [7].includes(applyInfo.status) &&
          auth !== 4 &&
          applyInfo.identifyType !== auth
        "
      >
        <BaseHandleBtn
          firBtnTxt="驳回申请"
          secBtnTxt="同意作废"
          @onFirBtnHandle="rejectAplCel"
          @onSecBtnHandle="confirmAplCel"
        />
      </div>
    </div>
    <ConfrimPopAgain
      ref="confirmPopRef"
      popClass="pay-details-dialog-box"
      :loading="confirmLoading"
      :customFooter="true"
      @onConfirm="confirmApply(2)"
    >
      <div class="pay-details-dialog">
        <div class="pd-dialog-content">
          {{
            !isUseCar
              ? `审核通过“${applyInfo.name.value}”${applyInfo.feeType.value}支出${applyInfo.price.value + " " + applyInfo.currency}`
              : `审核通过“${applyInfo.name.value}”打卡${FormatTime(applyInfo.carTime.value)}`
          }}
        </div>
      </div>
    </ConfrimPopAgain>
    <ConfrimPopAgain
      ref="rejectPopRef"
      popClass="pay-details-reject-dialog"
      :loading="confirmLoading"
      @onConfirm="confirmApply(3)"
    >
      <div class="pd-reject-box">
        <div class="pd-reject-header">
          {{
            !isUseCar
              ? `驳回“${applyInfo.name.value}”${applyInfo.feeType.value}支出${applyInfo.price.value + " " + applyInfo.currency}`
              : `驳回“${applyInfo.name.value}”打卡${FormatTime(applyInfo.carTime.value)}`
          }}
        </div>
        <div class="pd-reject-content">
          <Field
            class="pd-pz-field"
            rows="4"
            placeholder="批注:"
            v-model="rejectRemark"
            type="textarea"
            maxlength="100"
          />
        </div>
      </div>
    </ConfrimPopAgain>

    <ConfrimPopAgain
      ref="cancelRejectRef"
      popClass="short-tips-pop"
      :loading="confirmLoading"
      :customFooter="true"
      @onConfirm="confirmApply(4, true)"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">是否确定取消驳回？</div>
      </div>
    </ConfrimPopAgain>
    <ConfrimPopAgain
      ref="confirmDelPopRef"
      popClass="short-tips-pop"
      :loading="delLoading"
      :customFooter="true"
      @onConfirm="confirmApplyDel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定删除该条记录</div>
      </div>
    </ConfrimPopAgain>
    <ConfrimPopAgain
      ref="confirmCelPopRef"
      popClass="short-tips-pop"
      :loading="celLoading"
      :customFooter="true"
      @onConfirm="confirmCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定作废该条记录</div>
      </div>
    </ConfrimPopAgain>
    <PreviewImage ref="previewImgRef" :imageList="applyInfo.photo" />

    <ConfrimPopAgain
      ref="aplCancelPopRef"
      popClass="pay-details-reject-dialog"
      :loading="aplCancelLogin"
      @onConfirm="confirmAplCancel"
    >
      <div class="pd-reject-box">
        <div class="pd-reject-header">申请作废原因</div>
        <div class="pd-reject-content">
          <Field
            class="pd-pz-field"
            rows="4"
            placeholder="描述:"
            v-model="aplCancelRemark"
            type="textarea"
            maxlength="100"
          />
        </div>
      </div>
    </ConfrimPopAgain>

    <ConfrimPopAgain
      ref="confirmAplCelPopRef"
      popClass="short-tips-pop"
      :loading="aplCelLoading"
      :customFooter="true"
      @onConfirm="confirmApplyCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定同意作废该条记录</div>
      </div>
    </ConfrimPopAgain>

    <ConfrimPopAgain
      ref="confirmAplCelRejPopRef"
      popClass="short-tips-pop"
      :loading="aplCelRejLoading"
      :customFooter="true"
      @onConfirm="confirmApplyRejCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定拒绝作废该条记录</div>
      </div>
    </ConfrimPopAgain>
  </MainContainer>
</template>
<style lang="scss">
.pay-details-state-img {
  height: 48px;
  width: 48px;
}

.pay-details-box {
  // padding-top: 60px;
  // min-height: 100vh;
  padding-bottom: 10px;
  background-color: #fff;

  .pd-reject-btn-box {
    margin-top: 68px;
  }
}

.pay-details-dialog {
  padding: 20px 24px;

  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0d0d0d;
    text-align: center;
  }
}

.pay-details-dialog-box {
  &.van-dialog {
    width: 240px;
  }
}

.pay-details-reject-dialog {
  &.van-dialog {
    width: 296px;
    background-color: #f5f5f5;

    .van-button--default {
      background-color: #f5f5f5;
    }
  }
}

.pd-reject-box {
  padding: 16px 8px 12px;

  .pd-reject-header {
    padding: 0 8px;
    font-size: 15px;
    color: #252626;
    font-weight: 500;
    line-height: 1.1;
    word-break: break-all;
  }

  .pd-reject-content {
    margin-top: 16px;

    .pd-pz-field {
      border-radius: 4px;
    }
  }
}

.pydtl-info-item {
  padding: 16px 0;
  .pydtl-info-title {
    font-size: 14px;
    margin-top: 8px;
    font-weight: 500;
    color: #0d0d0d;
  }
  .pydtl-info-desc {
    margin-top: 16px;
    border: 1px solid #f5f5f5;
    padding: 12px 12px 34px;
    font-size: 13px;
    line-height: 22px;
    color: #0d0d0d;
    border-radius: 6px;
    line-height: 1.1;
  }
}
.pydtl-val-item {
  color: #595959;
  font-size: 13px;
  line-height: 1.1;
  &.pydtl-color-err {
    color: #e03121;
  }
}
.pydtl-val-item-km {
  margin-left: 8px;
  color: #999999;
}
</style>
