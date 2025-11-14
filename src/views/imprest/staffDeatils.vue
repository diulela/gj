<script setup lang="ts">
import { ref, onMounted, reactive, computed } from "vue";
import { TextEllipsis, showDialog } from "vant";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { useI18n } from "@/hooks/useI18n";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import { applyDetailsApi } from "@/api/home";
import { applyDeleteApi } from "@/api/imprest";
import { useHkToast } from "@/hooks/useHkToast";
import { getImprestState, FormatPriceNum, payStatus } from "@/utils";
import { useToExamine } from "@/views/toExamine";
import { usePageLoading } from "@/hooks/usePageLoading";
import BaseItem from "@/components/BaseItem.vue";
import PayPriceInput from "@/components/PayPriceInput.vue";
import { UserIdentity, ExpenseStatus, NotifyType } from "@/enum/configEnum";

const cancelPopRef = ref<any>(null);
const { comeback, pageErrComeBack } = usePageRoute();
const userStore = useUserStore();
const route = useRoute();
const { hkMessage } = useHkToast();
// tp === 1 申请时查看详情 2 处理申请的详情
const { id, tp, intoHomeId } = route.query;
const applyInfo = reactive<any>({
  name: "",
  price: {
    type: "number",
    value: 0,
  },
  homeName: {
    type: "text",
    value: "",
  },
  time: {
    type: "dayjs",
    value: 0,
  },
  auditIdentifyName: "",
  relationIdentifyName: "",
  desc: "",
  currency: "",
  client: "",
  id: 0,
  status: 0,
  identifyId: 0,
  typ: undefined as any,
});
const isStaffMySelf = computed(() => {
  return (
    applyInfo.identifyId === +(userStore.userInfo.identifyId as any) &&
    [UserIdentity.STAFF, UserIdentity.MANAGER].includes(
      userStore.userInfo.identifyType
    )
  );
});
const pageField = computed(() => {
  if (applyInfo.typ === NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION) {
    return {
      title: "申请备用金",
      field1: "成员",
      field1key: "name",
      field2: "审核",
      field2key: "auditIdentifyName.value",
    };
  }
  if (applyInfo.typ === NotifyType.NOTIFY_TYPE_AMOUNT_TRANSFER) {
    return {
      title: "划拨备用金",
      field1: "划拨",
      field1key: "name",
      field2: "接收",
      field2key: "relationIdentifyName",
    };
  }
  if (applyInfo.typ === NotifyType.NOTIFY_TYPE_AMOUNT_RECEIVE) {
    return {
      title: "收到备用金",
      field1: "成员",
      field1key: "name",
      field2: "发放",
      field2key: "relationIdentifyName",
    };
  }
  if (applyInfo.typ === NotifyType.NOTIFY_TYPE_AMOUNT_RECOVERY) {
    return {
      title: "收回备用金",
      field1: "收回",
      field1key: "name",
      field2: "被收",
      field2key: "relationIdentifyName",
    };
  }
  if (applyInfo.typ === NotifyType.NOTIFY_TYPE_AMOUNT_BE_RECOVERY) {
    return {
      title: "备用金被收回",
      field1: "成员",
      field1key: "name",
      field2: "收回 ",
      field2key: "relationIdentifyName",
    };
  }
  if (applyInfo.typ === NotifyType.NOTIFY_TYPE_AMOUNT_GRANT) {
    return {
      title: "发放备用金",
      field1: "成员",
      field1key: "name",
      field2: "发放",
      field2key: "relationIdentifyName",
    };
  }
  return {
    title: "",
    field1: "成员",
    field1key: "name",
    field2: "审核",
    field2key: "relationIdentifyName",
  };
});
const { t } = useI18n();
const { pageLoading, endPageLoading } = usePageLoading({});
const { confirmPopRef, rejectPopRef, auditPass, confirmApply, rejectHandle } =
  useToExamine();

const getApplyDetails = (cb?: any) => {
  applyDetailsApi({
    applicationId: id as any,
    homeId: intoHomeId,
  })
    .then((res) => {
      if (res.code === 0) {
        applyInfo.name = res.data.identifyName;
        applyInfo.price = {
          type: "number",
          value: res.data.amount,
        };
        applyInfo.homeName = {
          type: "text",
          value: res.data.homeName,
        };
        applyInfo.time = {
          type: "dayjs",
          value: res.data.applicationTime,
        };
        applyInfo.auditIdentifyName = res.data.auditIdentifyName;
        applyInfo.client = res.data.client;
        applyInfo.desc = res.data.remark;
        applyInfo.currency = res.data.currency;
        applyInfo.status = res.data.status;
        applyInfo.id = res.data.applicationId;
        applyInfo.identifyId = res.data.identifyId;
        applyInfo.typ = res.data.typ;
        applyInfo.relationIdentifyName = res.data.relationIdentifyName;
      } else {
        pageErrComeBack(res.code);
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      cb && cb();
    });
};

const toConfirmApply = (status: number) => {
  confirmApply(id, status, () => {
    getApplyDetails();
  });
};

const taggleCancelModal = () => {
  cancelPopRef.value.taggleDialog(true);
};

const confirmApplyDel = (state: number) => {
  applyDeleteApi({
    applicationId: id as any,
    homeId: userStore.userInfo.homeId,
    nowStatus: applyInfo.status,
  })
    .then((res) => {
      if (res.code === 0 || res.code === 50017) {
        if (res.code === 50017) {
          getApplyDetails();
          showDialog({
            message: "该数据已被管理人员审核",
            theme: "round-button",
            className: "custom-pop-confirm-box",
          });
        } else {
          comeback();
          hkMessage("取消申请成功");
        }
        cancelPopRef.value.taggleDialog(false);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
onMounted(() => {
  getApplyDetails(endPageLoading);
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :title="pageField.title"></HeaderTit>
    </template>
    <template #default>
      <div class="imprest-details-box stf-imprest-price-box">
        <PayPriceInput
          :color="
            applyInfo.typ === NotifyType.NOTIFY_TYPE_AMOUNT_TRANSFER ||
            applyInfo.typ === NotifyType.NOTIFY_TYPE_AMOUNT_BE_RECOVERY
              ? 'green'
              : 'red'
          "
        >
          <div class="form-item-pay">
            {{ FormatPriceNum(applyInfo.price.value, true) }}
          </div>
        </PayPriceInput>
        <div class="stf-imprest-price-aux-box"></div>
        <!-- 主体 -->
        <!-- <BaseItem v-if="isStaffMySelf" label="付款人" iconName="icon-pay-org">
          <div>{{ ExpenseStatus.PENDING === applyInfo.status ? applyInfo.client : applyInfo.auditIdentifyName.value }}</div>
        </BaseItem> -->
        <BaseItem :label="pageField.field1" iconName="icon-pay-human">
          <div>{{ applyInfo[pageField.field1key] }}</div>
        </BaseItem>
        <BaseItem
          label="时间"
          iconName="icon-pay-time"
          :valData="applyInfo.time"
        />
        <BaseItem label="组织" iconName="icon-pay-org">
          <div class="hk-one-line">
            {{ userStore.userInfo.homeName }}
          </div>
        </BaseItem>
        <template
          v-if="NotifyType.NOTIFY_TYPE_AMOUNT_APPLICATION === applyInfo.typ"
        >
          <BaseItem label="状态" iconName="icon-pay-status">
            <div :style="{ color: payStatus(applyInfo.status)?.color }">
              {{ payStatus(applyInfo.status)?.txt }}
            </div>
          </BaseItem>
          <BaseItem
            v-if="
              !isStaffMySelf &&
              ExpenseStatus.PENDING !== applyInfo.status &&
              applyInfo.status !== 5
            "
            label="审核"
            iconName="icon-pay-human"
          >
            <div>{{ applyInfo.auditIdentifyName }}</div>
          </BaseItem>
        </template>

        <template v-else>
          <BaseItem :label="pageField.field2" iconName="icon-pay-human">
            <div>{{ applyInfo[pageField.field2key] }}</div>
          </BaseItem>
        </template>

        <BaseItem
          v-if="applyInfo.desc"
          :label="`备注`"
          iconName="icon-pay-desc"
          labelFixed="start"
        >
          <TextEllipsis
            rows="3"
            :content="applyInfo.desc"
            expand-text="展开"
            collapse-text=" 收起"
          />
        </BaseItem>
        <div
          class="footer-aux-btmbox"
          v-if="[1].includes(applyInfo.status)"
        ></div>
        <div class="footer-btn-box" v-if="[1].includes(applyInfo.status)">
          <div
            class="imprest-cancel-btn"
            v-if="isStaffMySelf"
            @click="taggleCancelModal"
          >
            取消申请
          </div>
          <BaseHandleBtn
            v-else
            firBtnTxt="拒绝"
            secBtnTxt="同意"
            @onFirBtnHandle="rejectHandle(applyInfo)"
            @onSecBtnHandle="auditPass(applyInfo)"
          />
        </div>
      </div>
      <ConfrimPopAgain
        ref="confirmPopRef"
        popClass="imprest-details-dialog-box"
        :customFooter="true"
        @onConfirm="toConfirmApply(2)"
      >
        <div class="imprest-details-dialog">
          <div class="pd-dialog-content">
            确定同意“{{ applyInfo.name }}”<br />
            预支<span class="hk-fw-500">{{ applyInfo.price.value }}</span>
            {{ applyInfo.currency }}？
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
            确定拒绝“{{ applyInfo.name }}”<br />
            预支<span class="hk-fw-500">{{ applyInfo.price.value }}</span>
            {{ applyInfo.currency }}？
          </div>
        </div>
      </ConfrimPopAgain>

      <ConfrimPopAgain
        ref="cancelPopRef"
        popClass="imprest-details-reject-dialog"
        :customFooter="true"
        @onConfirm="confirmApplyDel"
      >
        <div class="imprest-details-dialog">
          <div class="pd-dialog-content">确定取消申请？</div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
.imprest-details-box {
  // padding-top: 60px;
  // min-height: 100vh;
  background-color: #fff;

  .imprest-details-btn {
    margin-top: 16px;
  }

  .pd-reject-btn-box {
    margin-top: 68px;
  }
}

.stf-imprest-price-box {
  padding: 16px 0 0 $form-item-pl;
}

.stf-imprest-price-aux-box {
  height: 20px;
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

.imprest-info-item {
  padding: 16px 0;
  .imprest-info-title {
    font-size: 13px;
    font-weight: 500;
    color: #0d0d0d;
  }
  .imprest-info-desc {
    margin-top: 16px;
    border: 1px solid #f5f5f5;
    padding: 12px 12px 34px;
    font-size: 13px;
    line-height: 22px;
    color: #0d0d0d;
    border-radius: 6px;
  }
}
.val-main-color {
  color: $mian-style-color;
}
.imprest-header-staimg {
  width: 49px;
  height: 49px;
  display: block;
}
.imprest-cancel-btn {
  border-radius: 18px;
  border: 1px solid $mian-style-color;
  font-size: 13px;
  font-weight: 500;
  text-align: center;
  flex: 1;
  height: 36px;
  line-height: 35px;
  background-color: $mian-style-color;
  color: #fff;
  width: 160px;
  margin: 0 auto;
}
</style>
