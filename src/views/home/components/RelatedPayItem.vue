<script lang="ts" setup name="RelatedPayItem">
import type { homePayItem } from "@/api/home/model";
import { FormatPriceNum } from "@/utils/index";
import dayjs from "dayjs";
import OrgLabel from '@/components/orgLabel.vue'

const props = withDefaults(
  defineProps<{
    data: homePayItem;
    isShowPortion?: boolean;
    payTxt?: string;
  }>(),
  {
    isShowPortion: true,
    payTxt: '总支出'
  }
);
</script>

<template>
  <div class="related-pay-item hk-flex hk-items-center hk-jbetween">
    <div class="related-pay-l hk-flex hk-items-center">
      <!-- <img src="@/assets/images/staff-pay-type-3.png" alt=""> -->
      <Picture :baseUrl="data.avatar" defaultImg="home" />
      <div>
        <div class="related-pay-name hk-flex hk-items-center">
          <div class="related-pay-name-val hk-one-line">{{ data.nickname }}</div>
          <OrgLabel :type="data.typ" />
        </div>
        <!-- <div class="related-pay-time">{{ dayjs(data.*1000).format('YYYY-MM') }}</div> -->
      </div>
    </div>
    <div class="related-pay-r">
      <div class="related-pay-r-txt related-pay-rt">
        {{ payTxt }}:
        <span class="hk-fw-500">{{ FormatPriceNum(data.payMoney) }}</span>
      </div>
      <div class="related-pay-r-txt related-pay-rb" v-if="isShowPortion">
        份额:
        <span class="hk-fw-500">{{
          FormatPriceNum(data.portionPayMoney)
        }}</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.related-pay-item {
  padding: 17px 14px;
  position: relative;
  &::after {
    display: block;
    position: absolute;
    content: "";
    bottom: 0;
    left: 46px;
    right: 0;
    height: 0.75px;
    background-color: #f0f0f0;
  }
  .related-pay-l {
    img {
      min-width: 24px;
      width: 24px;
      height: 24px;
      border-radius: 4px;
      display: block;
      margin-right: 8px;
    }
    .related-pay-name {
      .related-pay-name-val{
        font-size: 14px;
        max-width: 130px;
        line-height: 1.1;
        color: #0d0d0d;
        margin-right: 8px;
      }
    }
    .related-pay-time {
      font-size: 10px;
      color: #999999;
      margin-top: 4px;
    }
  }
  .related-pay-r-txt {
    font-size: 11px;
    color: #999999;
    line-height: 1;
    text-align: right;
    &.related-pay-rt {
      color: #0d0d0d;
    }
    &.related-pay-rb {
      color: #2e869a;
      margin-top: 4px;
    }
    span {
      font-size: 15px;
    }
  }
}
.display-f-content {
  .related-pay-item {
    &:last-child {
      &::after {
        display: none;
      }
    }
  }
}
</style>
