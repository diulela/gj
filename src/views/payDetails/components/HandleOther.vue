<script lang="ts" setup name="HandleOther">
import { ref, computed } from "vue";
import { showDialog } from "vant";
import { examineApi } from "@/api/home";
import { Field } from "vant";
import { applyCancelApi, examineCanaelApi } from "@/api/imprest";
import { ExpenseStatus } from "@/enum/configEnum";
import { useHkToast } from "@/hooks/useHkToast";
import { useHandlePayDetails } from "../index";
import { usePayDetails } from "@/hooks/usePayDetails";
import RejectApplyModal from "@/components/RejectApplyModal.vue";
import { FormatTime } from "@/utils";

const emits = defineEmits(["onUpdataApplyInfo", "onComeBack"]);

const props = withDefaults(
  defineProps<{
    applyInfo: any;
  }>(),
  {
    applyInfo: () => ({}),
  }
);

const { getApplyDetails } = usePayDetails();
const { hkMessage } = useHkToast();

const isUseCar = computed(() => {
  return !(props.applyInfo.typ !== 2 && props.applyInfo.typ !== 3);
});

const confirmLoading = ref<boolean>(false);
const celLoading = ref<boolean>(false);
const aplCelRejLoading = ref<boolean>(false);
const aplCelLoading = ref<boolean>(false);

const rejectPopRef = ref<any>(null);
const confirmPassPopRef = ref<any>(null);
const confirmCelPopRef = ref<any>(null);
const confirmAplCelRejPopRef = ref<any>(null);
const confirmAplCelPopRef = ref<any>(null);

// 取消驳回
const returnCancelLoading = ref<boolean>(false);
const returnCancelRef = ref<any>(null);

const rejectHandle = () => {
  rejectPopRef.value.taggleDialog(true);
};

const auditPass = () => {
  confirmPassPopRef.value.taggleDialog(true);
};

const toVoid = () => {
  confirmCelPopRef.value.taggleDialog(true);
};

// open拒绝作废弹窗
const rejectAplCel = () => {
  confirmAplCelRejPopRef.value.taggleDialog(true);
};
// open同意作废弹窗
const confirmAplCel = () => {
  confirmAplCelPopRef.value.taggleDialog(true);
};
// 审核通过
const confirmApplyPass = () => {
  const params = {
    applicationId: props.applyInfo.applicationId as any,
    status: 2,
    nowStatus: props.applyInfo.status,
  };

  returnCancelRef.value = true;
  examineApi(params)
    .then((res) => {
      if (res.code === 0 || res.code === 50017) {
        emits("onUpdataApplyInfo");
        if (res.code === 50017) {
          showDialog({
            message: "该数据已被其他管理人员审核",
            theme: "round-button",
            className: "custom-pop-confirm-box",
          });
        } else {
          hkMessage("审核成功");
        }
        confirmPassPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      returnCancelRef.value = false;
    });
};
// 确定作废
const confirmCel = () => {
  celLoading.value = true;
  applyCancelApi({
    applicationId: props.applyInfo.applicationId,
    nowStatus: props.applyInfo.status,
  })
    .then((res) => {
      if (res.code === 0 || res.code === 50017) {
        // comeback();
        if (res.code === 50017) {
          emits("onUpdataApplyInfo");
          showDialog({
            message: "该数据已被其他管理人员审核",
            theme: "round-button",
            className: "custom-pop-confirm-box",
          });
        } else {
          emits("onComeBack");
          hkMessage("作废成功");
        }
        confirmCelPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      celLoading.value = false;
    });
};
// 同意作废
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
// 拒绝作废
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
const examineCanael = (status: number, obj: any = {}) => {
  examineCanaelApi({
    applicationId: props.applyInfo.applicationId as any,
    status,
    nowStatus: props.applyInfo.status,
  })
    .then((res) => {
      if (res.code === 0) {
        // comeback()
        if (window.history.length <= 1) {
          emits("onUpdataApplyInfo");
        }
        emits("onComeBack");
        hkMessage(status === 2 ? "已同意作废" : "已拒绝作废申请");
        obj.success && obj.success();
      } else if (res.code === 50017) {
        obj.success && obj.success();
        showDialog({
          message: "该数据已被其他管理人员审核",
          theme: "round-button",
          className: "custom-pop-confirm-box",
        }).then(() => {
          emits("onUpdataApplyInfo");
        });
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      obj.doneFun && obj.doneFun();
    });
};
// 取消驳回
const returnCancelHandle = () => {
  returnCancelRef.value.taggleDialog(true);
};
const returnCancel = () => {
  const params = {
    applicationId: props.applyInfo.applicationId as any,
    status: 4,
    nowStatus: props.applyInfo.status,
  };
  confirmLoading.value = true;
  examineApi(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage("取消驳回成功");
        returnCancelRef.value.taggleDialog(false);
        emits("onUpdataApplyInfo");
      } else if (res.code === 50017) {
        returnCancelRef.value.taggleDialog(false);
        emits("onUpdataApplyInfo");
        showDialog({
          message: "该数据已被其他管理人员审核",
          theme: "round-button",
          className: "custom-pop-confirm-box",
        });
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      confirmLoading.value = false;
    });
};
</script>
<template>
  <div>
    <div
      class="footer-btn-box"
      v-if="
        applyInfo.status === ExpenseStatus.PENDING ||
        applyInfo.status === ExpenseStatus.APPLY_VOID
      "
    >
      <BaseHandleBtn
        firBtnTxt="驳回"
        secBtnTxt="通过"
        @onFirBtnHandle="rejectHandle"
        @onSecBtnHandle="auditPass"
      />
    </div>
    <div
      class="footer-btn-box"
      v-if="applyInfo.status === ExpenseStatus.APPROVED"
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
      v-if="applyInfo.status === ExpenseStatus.EXPENDED"
    >
      <BaseHandleBtn
        firBtnTxt="直接作废"
        secBtnTxt="取消驳回"
        @onFirBtnHandle="toVoid"
        @onSecBtnHandle="returnCancelHandle"
      />
      <!-- <BtmSingleBtn :disable="true" handleTxt="取消驳回" @onHandle="returnCancelHandle" /> -->
    </div>
    <div
      class="footer-btn-box"
      v-if="applyInfo.status === ExpenseStatus.APPLYTOCANCEL"
    >
      <BaseHandleBtn
        firBtnTxt="拒绝"
        secBtnTxt="同意"
        @onFirBtnHandle="rejectAplCel"
        @onSecBtnHandle="confirmAplCel"
      />
    </div>
    <!-- 驳回操作 -->
    <RejectApplyModal
      ref="rejectPopRef"
      :applyId="applyInfo.applicationId"
      :type="isUseCar ? 2 : 1"
      :status="applyInfo.status"
      :title="
        !isUseCar
          ? `驳回“${applyInfo.name.value}”支出 ${applyInfo.price.value + ' ' + applyInfo.currency} ?`
          : `驳回“${applyInfo.name.value}”打卡 ${FormatTime(applyInfo.carTime.value)} ?`
      "
      @onSuccess="emits('onUpdataApplyInfo')"
    />
    <!-- 同意审核操作 -->
    <ConfrimPopAgain
      ref="confirmPassPopRef"
      popClass="pay-details-dialog-box"
      :loading="confirmLoading"
      :customFooter="true"
      @onConfirm="confirmApplyPass"
    >
      <div class="pay-details-dialog">
        <div class="pd-dialog-content">
          {{
            !isUseCar
              ? `审核通过“${applyInfo.name.value}”支出 ${applyInfo.price.value + " " + applyInfo.currency}？`
              : `审核通过“${applyInfo.name.value}”打卡 ${FormatTime(applyInfo.carTime.value)}？`
          }}
        </div>
      </div>
    </ConfrimPopAgain>
    <!-- 确定作废 -->
    <ConfrimPopAgain
      ref="confirmCelPopRef"
      popClass="short-tips-pop"
      :loading="celLoading"
      :customFooter="true"
      @onConfirm="confirmCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定作废?</div>
      </div>
    </ConfrimPopAgain>
    <!-- 拒绝作废 -->
    <ConfrimPopAgain
      ref="confirmAplCelRejPopRef"
      popClass="short-tips-pop"
      :loading="aplCelRejLoading"
      :customFooter="true"
      @onConfirm="confirmApplyRejCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定拒绝作废?</div>
      </div>
    </ConfrimPopAgain>
    <!-- 同意作废 -->
    <ConfrimPopAgain
      ref="confirmAplCelPopRef"
      popClass="short-tips-pop"
      :loading="aplCelLoading"
      :customFooter="true"
      @onConfirm="confirmApplyCel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定同意作废?</div>
      </div>
    </ConfrimPopAgain>
    <!-- 取消驳回 -->
    <ConfrimPopAgain
      ref="returnCancelRef"
      popClass="short-tips-pop"
      :loading="returnCancelLoading"
      :customFooter="true"
      @onConfirm="returnCancel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定取消驳回？</div>
      </div>
    </ConfrimPopAgain>
  </div>
</template>

<style lang="scss">
.pay-details-dialog {
  padding: 20px 24px;

  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0d0d0d;
    text-align: center;
  }
}
</style>
