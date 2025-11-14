<script lang="ts" setup name="PayTopItem">
import { Progress } from "vant";
import { FormatPriceNum } from "@/utils/index";
const props = withDefaults(
  defineProps<{
    data: {
      id: number;
      name: string;
      payMoney: number;
      ratio: string;
      progress: number;
      icon: string;
    };
    order: number;
    moneyColor?: string;
    progressColor?: string;
    defaultIcon?: "home" | "car" | "user";
  }>(),
  {
    moneyColor: "#2E869A",
    progressColor: undefined,
    defaultIcon: undefined,
  }
);

const progressColorMap = {
  0: "#F7D1A4",
  1: "#B0A3F3",
  2: "#90BCC6",
  3: "#E7BD9A",
  4: "#F9AFB4",
};
</script>

<template>
  <div class="pay-top-item-box hk-items-center hk-flex hk-active">
    <div class="ptpi-order">{{ order + 1 }}.</div>
    <div class="ptpi-icon">
      <!-- <img src="@/assets/images/staff-pay-type-3.png" alt=""> -->
      <Picture
        :baseUrl="data.icon"
        :defaultImg="defaultIcon"
        useThumbnail="small"
        org="avatar"
      />
    </div>
    <div class="ptpi-content">
      <div class="ptpi-content-t hk-flex hk-items-center hk-jbetween">
        <div class="ptpi-content-tl hk-one-line">
          <span class="hk-one-line">{{ data.name }}</span>
          <slot name="tag" />
        </div>
        <div class="ptpi-content-tr hk-flex hk-items-center">
          <div class="ptpi-content-trl">{{ data.ratio }}</div>
          <div
            class="ptpi-content-trr hk-fw-500"
            :style="{ color: moneyColor }"
          >
            {{ FormatPriceNum(data.payMoney, true) }}
          </div>
        </div>
      </div>
      <div class="ptpi-content-b">
        <Progress
          :show-pivot="false"
          :color="
            progressColor ??
            progressColorMap[order as keyof typeof progressColorMap]
          "
          stroke-width="2px"
          track-color="#F2F2F2"
          :percentage="data.progress"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.pay-top-item-box {
  padding: 16px 14px;
  .ptpi-order {
    font-size: 10px;
    line-height: 1;
    white-space: nowrap;
    color: #8c8c8c;
  }
  .ptpi-icon {
    padding-left: 4px;
    img {
      min-width: 24px;
      width: 24px;
      height: 24px;
      border-radius: 4px;
      display: block;
    }
  }
  .ptpi-content {
    padding-left: 8px;
    flex: 1;
    .ptpi-content-tl {
      display: flex;
      max-width: 170px;
      font-size: 14px;
      line-height: 1;
      color: #0d0d0d;
    }
    .ptpi-content-trl {
      font-size: 11px;
      line-height: 1;
      color: #999999;
    }
    .ptpi-content-trr {
      margin-left: 12px;
      font-size: 15px;
      line-height: 1;
    }
    .ptpi-content-b {
      margin-top: 10px;
    }
  }
}
</style>
