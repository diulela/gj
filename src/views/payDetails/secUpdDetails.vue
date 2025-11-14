<script setup lang="ts">
import { ref, reactive, onMounted, computed, inject } from "vue";
import HeaderEle from "@/layout/HeaderTit.vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { useRoute } from "vue-router";
import { Field } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { examineApi } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { getImprestStateToTp } from "@/utils";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePayDetails } from "@/hooks/usePayDetails";
import { FormatTime, FormatPriceNum } from "@/utils";
import { useUserStore } from "@/stores/modules/user";
import { usePromise } from "@/hooks/usePromise";
import dayjs from "dayjs";
import { usePageLoading } from "@/hooks/usePageLoading";

const { pageLoading, endPageLoading } = usePageLoading();
const confirmPopRef = ref<any>(null);
const rejectPopRef = ref<any>(null);
const userStore = useUserStore();
const confirmLoading = ref<boolean>(false);
const previewImgRef = ref<any>(null);
const { comeback, pushName } = usePageRoute();
const route = useRoute();
const { hkMessage } = useHkToast();
const { id } = route.query;
const { auth } = usePromise();
const { applyInfo, successToUpdateInfo, getApplyDetails } = usePayDetails();
const rejectRemark = ref("");
const isUseCar = computed(() => {
  return !(applyInfo.typ !== 2 && applyInfo.typ !== 3);
});
const { t } = useI18n();

const rejectHandle = () => {
  rejectPopRef.value.taggleDialog(true);
};

const auditPass = () => {
  confirmPopRef.value.taggleDialog(true);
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
          hkMessage("取消拒绝成功");
        } else {
          hkMessage(state === 3 ? "拒绝成功" : "审核成功");
        }
        rejectPopRef.value.taggleDialog(false);
        confirmPopRef.value.taggleDialog(false);
        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      confirmLoading.value = false;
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
      <HeaderEle :title="isUseCar ? '打卡详情' : '支出详情'"></HeaderEle>
    </template>
    <div class="pay-details-box container-setPx">
      <BaseInfoItem :label="t('base.nameTxt')" :valData="applyInfo.name" />
      <!-- 原支出金额 -->
      <BaseInfoItem v-if="!isUseCar" label="原支出金额">
        <div class="pydtl-val-item" style="font-weight: 500">
          {{ FormatPriceNum(applyInfo.price.value) }} {{ applyInfo.currency }}
        </div>
      </BaseInfoItem>
      <!-- 现支出金额 -->
      <BaseInfoItem v-if="!isUseCar" label="现支出金额">
        <div class="pydtl-val-item updaft-val-color" style="font-weight: 500">
          {{ FormatPriceNum(successToUpdateInfo.price.value) }}
          {{ applyInfo.currency }}
        </div>
      </BaseInfoItem>
      <!-- 原用车时间 -->
      <BaseInfoItem
        v-if="isUseCar"
        label="原用车时间"
        :valData="applyInfo.carTime"
      />
      <!-- 现用车时间 -->
      <BaseInfoItem
        class="updaft-val-color"
        v-if="isUseCar"
        label="现用车时间"
        :valData="successToUpdateInfo.carTime"
      />
      <!-- 所属组织 -->
      <BaseInfoItem
        :label="t('base.belongHomeTxt')"
        :valData="applyInfo.homeName"
      />
      <!-- 原费用类型 -->
      <BaseInfoItem
        v-if="!isUseCar"
        label="原费用类型"
        :valData="applyInfo.feeType"
      />
      <!-- 现费用类型 -->
      <BaseInfoItem
        class="updaft-val-color"
        v-if="!isUseCar"
        label="现费用类型"
        :valData="successToUpdateInfo.feeType"
      />
      <!-- 原分类明细 -->
      <BaseInfoItem
        v-if="!isUseCar"
        label="原分类明细"
        :valData="applyInfo.secFeeType"
      />
      <!-- 现分类明细 -->
      <BaseInfoItem
        class="updaft-val-color"
        v-if="!isUseCar"
        label="现分类明细"
        :valData="successToUpdateInfo.secFeeType"
      />
      <!-- 原委派人 -->
      <BaseInfoItem
        v-if="applyInfo.client.value"
        label="原委派人"
        :valData="applyInfo.client"
      />
      <!-- 现委派人 -->
      <BaseInfoItem
        class="updaft-val-color"
        v-if="applyInfo.client.value"
        label="现委派人"
        :valData="successToUpdateInfo.client"
      />
      <!-- 原车牌号 -->
      <BaseInfoItem
        v-if="!isUseCar && applyInfo.expenseTyp === 1"
        label="原车牌号"
      >
        <div class="pydtl-val-item">{{ applyInfo.carNo }}</div>
      </BaseInfoItem>
      <!-- 现车牌号 -->
      <BaseInfoItem
        v-if="!isUseCar && applyInfo.expenseTyp === 1"
        label="现车牌号"
      >
        <div class="pydtl-val-item updaft-val-color">
          {{ successToUpdateInfo.carNo }}
        </div>
      </BaseInfoItem>
      <!-- 原保险到期时间/国检到期时间/下次保养时间 -->
      <BaseInfoItem
        v-if="[1, 2, 3].includes(applyInfo.expenseDetailId)"
        :label="
          applyInfo.expenseDetailId === 1
            ? '原保险到期时间'
            : applyInfo.expenseDetailId === 2
              ? '原国检到期时间'
              : '原下次保养时间'
        "
      >
        <div class="pydtl-val-item">
          {{ dayjs(applyInfo.wbCarTime * 1000).format("YYYY-MM-DD") }}
        </div>
      </BaseInfoItem>
      <!-- 现保险到期时间/国检到期时间/下次保养时间 -->
      <BaseInfoItem
        v-if="[1, 2, 3].includes(successToUpdateInfo.expenseDetailId)"
        :label="
          successToUpdateInfo.expenseDetailId === 1
            ? '现保险到期时间'
            : successToUpdateInfo.expenseDetailId === 2
              ? '现国检到期时间'
              : '现下次保养时间'
        "
      >
        <div class="pydtl-val-item updaft-val-color">
          {{ dayjs(successToUpdateInfo.wbCarTime * 1000).format("YYYY-MM-DD") }}
        </div>
      </BaseInfoItem>
      <!-- 原下次保养里程 -->
      <BaseInfoItem
        v-if="[3].includes(applyInfo.expenseDetailId)"
        label="原下次保养里程"
      >
        <div class="pydtl-val-item">
          {{ applyInfo.carKm }}<span class="pydtl-val-item-km">KM</span>
        </div>
      </BaseInfoItem>
      <!-- 现下次保养里程 -->
      <BaseInfoItem
        v-if="[3].includes(successToUpdateInfo.expenseDetailId)"
        label="现下次保养里程"
      >
        <div class="pydtl-val-item updaft-val-color">
          {{ successToUpdateInfo.carKm
          }}<span class="pydtl-val-item-km">KM</span>
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        v-if="isUseCar"
        label="原开始打卡"
        :valData="{ value: applyInfo.startTime, type: 'dayjs' }"
      />
      <BaseInfoItem
        class="updaft-val-color"
        v-if="isUseCar"
        label="现开始打卡"
        :valData="{ value: successToUpdateInfo.startTime, type: 'dayjs' }"
      />
      <BaseInfoItem
        v-if="isUseCar"
        label="原结束打卡"
        :valData="{ value: applyInfo.endTime, type: 'dayjs' }"
      />
      <BaseInfoItem
        class="updaft-val-color"
        v-if="isUseCar"
        label="现结束打卡"
        :valData="{ value: successToUpdateInfo.endTime, type: 'dayjs' }"
      />
      <BaseInfoItem
        v-if="!isUseCar"
        label="原支付时间"
        :valData="applyInfo.time"
      />
      <BaseInfoItem
        class="updaft-val-color"
        v-if="!isUseCar"
        label="现支付时间"
        :valData="successToUpdateInfo.time"
      />
      <BaseInfoItem
        v-if="![1, 5].includes(applyInfo.status)"
        :label="t('base.reviewerTxt')"
      >
        <div class="pydtl-val-item">{{ applyInfo.auditIdentifyName }}</div>
      </BaseInfoItem>
      <!-- 原备注 -->
      <div class="pydtl-info-item" v-if="applyInfo.desc">
        <div class="pydtl-info-title">原备注</div>
        <div class="pydtl-info-desc">{{ applyInfo.desc }}</div>
      </div>
      <!-- 新备注 -->
      <div class="pydtl-info-item" v-if="applyInfo.desc">
        <div class="pydtl-info-title">新备注</div>
        <div class="pydtl-info-desc">{{ successToUpdateInfo.desc }}</div>
      </div>
      <div class="pydtl-info-item" v-if="successToUpdateInfo.updateResult">
        <div class="pydtl-info-title">修改原因</div>
        <div class="pydtl-info-desc">
          {{ successToUpdateInfo.updateResult }}
        </div>
      </div>
      <div class="mpicture-info-item" v-if="!isUseCar">
        <div class="mpicture-info-title">原照片</div>
        <div class="mpicture-info-img hk-flex">
          <img
            v-for="(item, index) in applyInfo.photo"
            loading="lazy"
            :key="index"
            :src="item"
            @click="showPreviewImage(index)"
          />
        </div>
      </div>
      <div class="mpicture-info-item" v-if="!isUseCar">
        <div class="mpicture-info-title">新照片</div>
        <div class="mpicture-info-img hk-flex">
          <img
            v-for="(item, index) in successToUpdateInfo.photo"
            loading="lazy"
            :key="index"
            :src="item"
            @click="showPreviewImage(index)"
          />
        </div>
      </div>
      <div class="footer-aux-btmbox"></div>
      <div
        class="footer-btn-box"
        v-if="
          applyInfo.status === 7 &&
          !(
            userStore.userInfo.identifyId === applyInfo.identifyId && auth === 3
          )
        "
      >
        <BaseHandleBtn
          firBtnTxt="拒绝修改"
          secBtnTxt="审核通过"
          @onFirBtnHandle="rejectHandle"
          @onSecBtnHandle="auditPass"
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
              ? `拒绝“${applyInfo.name.value}”${applyInfo.feeType.value}支出${applyInfo.price.value + " " + applyInfo.currency}`
              : `拒绝“${applyInfo.name.value}”打卡${FormatTime(applyInfo.carTime.value)}`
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
    <PreviewImage ref="previewImgRef" :imageList="applyInfo.photo" />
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
.updaft-val-color {
  color: #435aa8;
  .bi-info-txtelp {
    color: #435aa8;
  }
}
</style>
