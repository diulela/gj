<script setup lang="ts">
import { ref, onMounted, reactive, computed } from "vue";
import { TextEllipsis } from "vant";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import { updateApplyApi } from "@/api/imprest";
import { useHkToast } from "@/hooks/useHkToast";
import { FormatTime, statusToNum } from "@/utils";
import { usePageLoading } from "@/hooks/usePageLoading";
import { usePromise } from "@/hooks/usePromise";
import { usePayDetails } from "@/hooks/usePayDetails";
import { ExpenseStatus } from "@/enum/configEnum";
import BaseItem from "@/components/BaseItem.vue";
import PayPriceInput from "@/components/PayPriceInput.vue";
import HandleOther from "./components/HandleOther.vue";
import HandleMySelf from "./components/HandleMySelf.vue";
import dayjs from "dayjs";

const { comeback } = usePageRoute();
const sTimeSelectRef = ref<any>(null);
const eTimeSelectRef = ref<any>(null);
const { isAdmin, isHk, isStaff } = usePromise();
const userStore = useUserStore();
const route = useRoute();
const { hkMessage } = useHkToast();
const { id } = route.query;
const { applyInfo, isStaffMySelf, getApplyDetails } = usePayDetails();

const isEdit = ref<boolean>(false);
const saveLoading = ref<boolean>(false);
const { pageLoading, endPageLoading } = usePageLoading({});

const showTimeSelect = (tp: number) => {
  if (tp === 1) {
    sTimeSelectRef.value.taggleVisible();
  }
  if (tp === 2) {
    eTimeSelectRef.value.taggleVisible();
  }
};
const isSalaryType = computed(() => {
  return applyInfo.expenseTyp === 2;
});
const confirmSave = () => {
  const params: any = {
    applicationId: id,
    startTime: Math.floor(new Date(applyInfo.startTime as any).getTime()),
    endTime: Math.floor(new Date(applyInfo.endTime as any).getTime()),
    remark: applyInfo.desc,
  };
  saveLoading.value = true;
  updateApply(params);
};

const updateApply = (params: any) => {
  updateApplyApi(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage("修改成功");
        getApplyDetails();
        isEdit.value = false;
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      saveLoading.value = false;
    });
};

const changeSTimeVal = (date: string[], time: string[]) => {
  applyInfo.startTime = Math.floor(
    new Date(
      `${date[0]}-${date[1]}-${date[2]}T${time[0]}:${time[1]}`
    ).getTime() / 1000
  );
};

const changeETimeVal = (date: string[], time: string[]) => {
  applyInfo.endTime = Math.floor(
    new Date(
      `${date[0]}-${date[1]}-${date[2]}T${time[0]}:${time[1]}`
    ).getTime() / 1000
  );
};

const toEdit = () => {
  isEdit.value = true;
};

onMounted(() => {
  getApplyDetails({
    doFun: endPageLoading,
  });
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :title="isEdit ? '编辑打卡记录' : '打卡记录'"></HeaderTit>
    </template>
    <template #default>
      <div class="imprest-details-box stf-imprest-price-box">
        <PayPriceInput color="blue">
          <div class="form-item-pay">
            {{ FormatTime(applyInfo.endTime - applyInfo.startTime) }}
          </div>
        </PayPriceInput>
        <div class="stf-imprest-price-aux-box"></div>
        <BaseItem
          v-if="!isStaffMySelf"
          label="成员"
          iconName="icon-pay-human"
          :valData="applyInfo.name"
        />
        <BaseItem
          label="开始"
          iconName="icon-pay-time"
          :isHaveRArrow="isEdit"
          @onHandle="isEdit ? showTimeSelect(1) : () => {}"
        >
          <div @click.stop="isEdit ? showTimeSelect(1) : () => {}">
            {{ dayjs(applyInfo.startTime * 1000).format("YYYY-MM-DD HH:mm") }}
          </div>
        </BaseItem>
        <BaseItem
          label="结束"
          iconName="icon-end-time"
          :isHaveRArrow="isEdit"
          @onHandle="isEdit ? showTimeSelect(2) : () => {}"
        >
          <div @click.stop="isEdit ? showTimeSelect(2) : () => {}">
            {{ dayjs(applyInfo.endTime * 1000).format("YYYY-MM-DD HH:mm") }}
          </div>
        </BaseItem>

        <BaseItem label="组织" iconName="icon-pay-org">
          <div>{{ applyInfo.homeName.value }}</div>
        </BaseItem>
        <BaseItem
          v-if="applyInfo.status !== ExpenseStatus.PENDING && !isSalaryType"
          label="审核"
          iconName="icon-pay-human"
        >
          <div>{{ applyInfo.auditIdentifyName }}</div>
        </BaseItem>
        <BaseItem v-if="!isEdit" label="状态" iconName="icon-pay-status">
          <div :style="{ color: statusToNum[applyInfo.status]?.color }">
            {{ statusToNum[applyInfo.status]?.label }}
          </div>
        </BaseItem>
        <!-- 原因 -->
        <BaseItem
          label="原因"
          labelFixed="start"
          iconName="reject-reson"
          v-if="applyInfo.status === ExpenseStatus.EXPENDED && applyInfo.reason"
        >
          <TextEllipsis
            :content="applyInfo.reason"
            rows="3"
            expand-text="展开"
            collapse-text=" 收起"
          />
        </BaseItem>
        <BaseItem
          label="原因"
          labelFixed="start"
          iconName="reject-reson"
          v-if="
            (applyInfo.status === ExpenseStatus.APPLYTOCANCEL ||
              applyInfo.status === ExpenseStatus.CANCEL) &&
            applyInfo.modifyResult
          "
        >
          <TextEllipsis
            :content="applyInfo.modifyResult"
            rows="3"
            expand-text="展开"
            collapse-text=" 收起"
          />
        </BaseItem>
        <!-- <BaseItem label="事由" iconName="icon-pay-desc">
          <Field
            v-if="isEdit"
            class="staff-record-desc"
            v-model="applyInfo.desc"
            placeholder="请输入"
          />
          <div v-else>{{ applyInfo.desc || "无" }}</div>
        </BaseItem> -->
        <div class="footer-aux-btmbox"></div>
        <template v-if="!isEdit">
          <!-- 老板可执行的操作 -->
          <HandleOther
            v-if="isAdmin"
            :applyInfo="applyInfo"
            @onUpdataApplyInfo="getApplyDetails"
            @onComeBack="comeback"
          />

          <!-- 管家可以执行的操作 -->
          <template v-if="isHk">
            <HandleMySelf
              v-if="isStaffMySelf"
              :applyInfo="applyInfo"
              @onComeBack="comeback"
              @onChangeEdit="toEdit"
            />
            <HandleOther
              v-else
              :applyInfo="applyInfo"
              @onUpdataApplyInfo="getApplyDetails"
              @onComeBack="comeback"
            />
          </template>

          <!-- 员工可以执行的操作 -->
          <template v-if="isStaff">
            <HandleMySelf
              :applyInfo="applyInfo"
              @onComeBack="comeback"
              @onChangeEdit="toEdit"
            />
          </template>
        </template>
        <div class="footer-btn-box" v-else>
          <BtmSingleBtn
            :disable="true"
            :loading="saveLoading"
            handleTxt="保存"
            @onHandle="confirmSave"
          />
        </div>
      </div>
      <TimeSelect ref="sTimeSelectRef" @onChangeVal="changeSTimeVal" />
      <TimeSelect ref="eTimeSelectRef" @onChangeVal="changeETimeVal" />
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
