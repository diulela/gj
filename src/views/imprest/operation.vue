<script setup lang="ts">
import { reactive, ref, onMounted, computed } from "vue";
import { Field, Tabs, Tab } from "vant";
import { useRoute } from "vue-router";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { useHkToast } from "@/hooks/useHkToast";
import { usePromise } from "@/hooks/usePromise";
import { amountModifyApi, getAmountByIdApi } from "@/api/imprest";
import { usePageRoute } from "@/hooks/usePageRoute";
import PayPriceInput from "@/components/PayPriceInput.vue";
import { FormatPriceNum } from "@/utils";

import {
  formatPriceToCommaStyle,
  commaStyleToNumber,
} from "@/utils/formatterUtils";

const { t } = useI18n();
const { hkMessage } = useHkToast();
const { comeback } = usePageRoute();
const formData = reactive({
  payMoney: "",
  nickname: "",
  amount: 0,
  currency: "CNY",
});
const active = ref<number>(0);
const route = useRoute();
const { homeId, id } = route.query;
const { isHk, userStore } = usePromise();
const doType = ref<any>(Number(route.query.doType)); // 5 发放 7 收回
const currency = ref(route.query.currency);
const saveLoading = ref<boolean>(false);
const btnDisable = computed(() => {
  return !!formData.payMoney && commaStyleToNumber(formData.payMoney) > 0;
});

const confirmSave = () => {
  saveLoading.value = true;
  amountModifyApi({
    homeId,
    amount: commaStyleToNumber(formData.payMoney),
    staffIdentifyId: id,
    typ: active.value === 0 ? 5 : 7,
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage(`${active.value === 0 ? "发放" : "收回"}备用金成功`);
        initData();
        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
const initData = () => {
  formData.payMoney = "";
};
onMounted(async () => {
  console.log(route.query);
  doType.value = Number(route.query.doType);
  getAmountByIdApi({ id: Number(id) }).then((res) => {
    if (res.code === 0) {
      formData.amount = res.data.amount;
      formData.nickname = res.data.name;
    }
  });
});
</script>
<template>
  <MainContainer
    mainClass="operation-main-container"
    containerClass="org-oper-main"
  >
    <template #header>
      <HeaderTit title="备用金" />
    </template>
    <template #headerScreen>
      <div class="hk-flex org-oper-header">
        <Tabs v-model:active="active" :ellipsis="false">
          <Tab :title="isHk ? '划拨' : '发放'" />
          <Tab title="收回" />
        </Tabs>
      </div>
    </template>
    <div class="pay-handle-box imprest-hd-box hk-flex hk-flex-col">
      <div class="pay-handle-from form-pt-8">
        <PayPriceInput :color="active === 1 ? 'green' : 'red'">
          <Field
            class="form-item-pay"
            v-model="formData.payMoney"
            :formatter="formatPriceToCommaStyle"
            type="number"
            placeholder="0.00"
          />
        </PayPriceInput>
        <div class="imprest-hd-aux-box"></div>
        <BaseInfoItem
          label="人员"
          iconName="icon-pay-human"
          class="operation-form-item"
        >
          {{ formData.nickname }}
        </BaseInfoItem>
        <BaseInfoItem
          label="组织"
          iconName="icon-pay-org"
          class="operation-form-item"
        >
          {{ userStore.userInfo.homeName }}
        </BaseInfoItem>
        <BaseInfoItem
          label="现有备用金"
          iconName="icon-pay-advce"
          class="operation-form-item"
        >
          <span class="operation-form-item-price">{{
            FormatPriceNum(formData.amount, true)
          }}</span>
          <span class="operation-form-item-price-util">{{ currency }}</span>
        </BaseInfoItem>
        <!-- 用来显示BaseInfoItem border-bottom -->
        <div></div>
      </div>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BtmSingleBtn
          :loading="saveLoading"
          :disable="btnDisable"
          :handleTxt="
            active === 0 ? t('base.giveOutTxt') : t('base.takeBackTxt')
          "
          @onHandle="confirmSave"
        />
      </div>
    </div>
  </MainContainer>
</template>
<style lang="scss">
.org-oper-main {
  .main-layout-header {
    box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.06);
  }
}
.imprest-hd-box {
  padding: 28px 0 0 24px;
}
.imprest-hd-aux-box {
  width: 100%;
  height: 20px;
}
.operation-main-container {
  .green {
    padding-left: 0px;
    padding-top: 0px;
  }
}
.form-pt-8 {
  padding-top: 8px;
}

.org-oper-header {
  padding: 0 24px 4px;
  .van-tabs--line {
    .van-tabs__wrap {
      height: 30px;
    }
  }
  .van-tab {
    padding: 0;
    margin-right: 28px;
  }
  .van-tabs__line {
    width: 24px;
    height: 2px;
    background-color: $mian-style-color;
  }
}
.org-oper-main .operation-form-item {
  justify-content: flex-start;
  height: 56px;
  gap: 8px;
  .bi-value {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    line-height: 1;
  }
  .operation-form-item-price {
    font-size: 15px;
    color: #ff6d76;
  }
  .operation-form-item-price-util {
    font-size: 11px;
    line-height: 15px;
    padding-left: 8px;
    color: var(--minor-text-color);
  }
}
</style>
