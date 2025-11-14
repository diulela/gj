<script lang="ts" setup name="HandleMySelf">
import { ref } from "vue";
import { Field, showDialog } from "vant";
import { ExpenseStatus } from "@/enum/configEnum";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useHkToast } from "@/hooks/useHkToast";
import {
  applyDeleteV2Api,
  applyCancelApi,
  applyCancelStfApi,
  examineCanaelApi,
} from "@/api/imprest";

const emits = defineEmits(["onUpdataApplyInfo", "onComeBack", "onChangeEdit"]);
const props = withDefaults(
  defineProps<{
    applyInfo: any;
  }>(),
  {
    applyInfo: () => ({}),
  }
);

const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();

const confirmDelPopRef = ref<any>(null);
const confirmCelPopRef = ref<any>(null);
const aplCancelPopRef = ref<any>(null);
const delLoading = ref<boolean>(false);
const celLoading = ref<boolean>(false);
const aplCancelLogin = ref<boolean>(false);
const aplCancelRemark = ref("");

const delHandle = () => {
  confirmDelPopRef.value.taggleDialog(true);
};

const toVoid = () => {
  confirmCelPopRef.value.taggleDialog(true);
};
const toSecModify = () => {
  aplCancelPopRef.value.taggleDialog(true);
};
const confirmApplyDel = (state: number) => {
  delLoading.value = true;
  applyDeleteV2Api({
    applicationId: props.applyInfo.applicationId as any,
    nowStatus: props.applyInfo.status,
  })
    .then((res) => {
      if (res.code === 0 || res.code === 50017) {
        if (res.code === 50017) {
          emits("onUpdataApplyInfo");
          showDialog({
            message: "该数据已被管理人员审核",
            theme: "round-button",
            className: "custom-pop-confirm-box",
          });
        } else {
          emits("onComeBack");
          hkMessage("取消申请成功");
        }
        confirmDelPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      delLoading.value = false;
    });
};
const confirmAplCancel = () => {
  if (!aplCancelRemark.value) {
    hkMessage("请输入作废原因");
    return;
  }
  aplCancelLogin.value = true;
  applyCancelStfApi({
    applicationId: props.applyInfo.applicationId as any,
    modifyResult: aplCancelRemark.value,
  })
    .then((res) => {
      if (res.code === 0) {
        emits("onComeBack");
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

// 确定直接作废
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
          showDialog({
            message: "该数据已被管理人员审核",
            theme: "round-button",
            className: "custom-pop-confirm-box",
          });
          emits("onUpdataApplyInfo");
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
        firBtnTxt="取消申请"
        secBtnTxt="编辑"
        @onFirBtnHandle="delHandle"
        @onSecBtnHandle="emits('onChangeEdit')"
      />
    </div>
    <div
      class="footer-btn-box"
      v-if="applyInfo.status === ExpenseStatus.APPROVED"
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
      v-if="applyInfo.status === ExpenseStatus.EXPENDED"
    >
      <!-- <BtmSingleBtn 
        :disable="true" 
        handleTxt="马上修改" 
        @onHandle="emits('onChangeEdit')"
      /> -->
      <BaseHandleBtn
        firBtnTxt="直接作废"
        secBtnTxt="马上修改"
        @onFirBtnHandle="toVoid"
        @onSecBtnHandle="emits('onChangeEdit')"
      />
    </div>
    <div
      class="footer-btn-box"
      v-if="applyInfo.status === ExpenseStatus.APPLY_VOID"
    >
      <BtmSingleBtn
        :disable="true"
        handleTxt="再次修改"
        @onHandle="emits('onChangeEdit')"
      />
    </div>
    <ConfrimPopAgain
      ref="confirmDelPopRef"
      popClass="short-tips-pop"
      :loading="delLoading"
      :customFooter="true"
      @onConfirm="confirmApplyDel"
    >
      <div class="short-tips-dialog">
        <div class="pd-dialog-content">确定取消申请？</div>
      </div>
    </ConfrimPopAgain>
    <ConfrimPopAgain
      ref="aplCancelPopRef"
      popClass="pay-details-reject-dialog"
      :loading="aplCancelLogin"
      :customFooter="true"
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
.pay-details-reject-dialog {
  &.van-dialog {
    width: 296px;

    .van-button--default {
      background-color: #f5f5f5;
    }
  }
}
.pay-details-reject-dialog .pd-reject-box {
  padding: 24px 20px;

  .pd-reject-header {
    font-size: 14px;
    color: #0d0d0d;
    font-weight: 500;
    line-height: 1.1;
    word-break: break-all;
  }

  .pd-reject-content {
    margin-top: 20px;
    .pd-pz-field {
      padding: 8px 12px;
      border-radius: 6px;
      border: 0.75px solid #fcb056;
    }
  }
}
</style>
