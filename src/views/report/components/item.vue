<script setup lang="ts">
import { computed } from "vue";
import ReportItemLeaveIcon from "@/assets/images/report-leave-icon.png";
import { getImprestStateInfo } from "@/utils";
import dayjs from "dayjs";
import { FormatPriceNum, FormatTime } from "@/utils/index";
import { AmountType } from "@/enum/configEnum";

const props = withDefaults(
  defineProps<{
    data: {
      /** 1 待审核 2 审核通过 3 审核不通过 4 已修改 5 删除 6 作废 7 申请作废 */
      status?: number;
      title?: string;
      by?: string;
      company?: string;
      time?: number;
      amount?: number;
      currency?: string;
      icon?: string;
      /** 打卡时间 */
      clockTime?: number;
      startTime?: number;
      endTime?: number;
      /** 类型 1 支出 2 开始打卡 3 结束打卡 4 备用金申请 5 备用金划拨 6 收到备用金 7 收回备用金 8 备用金被收回 9 备用金收回*/
      type?: AmountType;
    };
    type: 1 | 2 | 3 | 4;
    showStatus?: boolean;
  }>(),
  {
    data: () => ({}),
    type: 1,
    showStatus: true,
  }
);
const icon = computed(() => {
  return {
    val: props.data.icon ? props.data.icon : ReportItemLeaveIcon,
    isImg: props.data.icon ? false : true,
  };
});

const statusInfo = computed(() =>
  props.data.status ? getImprestStateInfo(props.data.status as any) : null
);
</script>
<template>
  <div class="report-item">
    <div class="report-item-content">
      <div v-if="icon" class="report-item-content-left">
        <img v-if="icon.isImg" :src="icon.val" alt="" />
        <Picture v-else :baseUrl="icon.val"></Picture>
      </div>
      <div class="report-item-content-center">
        <div class="report-item-content-left-title">
          <div class="report-item-content-left-title-left hk-one-line">
            <span class="hk-one-line">{{ data.title }}</span>
            <span
              v-if="statusInfo && showStatus"
              class="report-item-content-left-title-status"
              :style="{
                color: statusInfo?.color,
              }"
            >
              {{ statusInfo?.name }}
            </span>
          </div>

          <div
            class="report-item-content-right"
            :class="
              props.type === 1 || props.type === 4
                ? 'report-item-content-right-amount'
                : 'report-item-content-right-time'
            "
          >
            <slot>
              <div v-if="props.type === 1 || props.type === 4">
                <span
                  v-if="data.status === 5 || data.type === 6 || data.type === 7"
                  class="report-item-content-right-amount-red hk-fw-500"
                >
                  {{ FormatPriceNum(data.amount || 0, true) }}
                </span>
                <span
                  v-else
                  class="hk-fw-500"
                  :class="{
                    ['text-line-through']: data.status === 6,
                  }"
                >
                  {{ FormatPriceNum(data.amount || 0, true) }}
                </span>
                <span class="report-item-content-right-amount-currency">
                  {{ data.currency || "CNY" }}
                </span>
              </div>
              <div v-else-if="props.type === 2 || props.type === 3">
                <span
                  class="hk-fw-500"
                  :class="{
                    ['text-line-through']: data.status === 6,
                  }"
                >
                  {{ FormatTime(data.clockTime || 0) }}
                </span>
              </div>
            </slot>
          </div>
        </div>
        <div class="report-item-content-left-value hk-one-line">
          <span class="hk-one-line">
            {{ data.by }}
          </span>
          <span v-if="props.type === 1 || props.type === 4" class="hk-one-line">
            {{ data.company }}
          </span>
          <span v-else>
            {{
              data.startTime
                ? dayjs(data.startTime * 1000).format("MM-DD HH:mm")
                : ""
            }}
            至
            {{
              data.endTime
                ? dayjs(data.endTime * 1000).format("MM-DD HH:mm")
                : ""
            }}
          </span>
        </div>
        <div class="report-item-content-left-value mt-5">
          <span>
            {{
              data.time
                ? dayjs(data.time * 1000).format("YYYY-MM-DD HH:mm")
                : ""
            }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.report-item {
  padding-left: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  &:active {
    background-color: #f0f0f0;
  }
  .report-item-content {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .report-item-content-left {
    flex-shrink: 0;
    margin-top: 20px;
    margin-right: 8px;
    display: flex;
    align-self: start;
    width: 24px;
    height: 24px;
    img {
      width: 100%;
      height: 100%;
      border-radius: 6px;
    }
  }
  .report-item-content-center {
    flex: 1;
    padding: 20px 14px 20px 0;
    border-bottom: $mian-style-border;
  }
  .report-item-content-left-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 7px;
    gap: 8px;
  }
  .report-item-content-left-title-left {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    line-height: 1;
    max-width: 200px;
  }
  .report-item-content-left-title-status {
    font-size: 11px;
    font-weight: 400;
  }
  .report-item-content-left-value {
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: 240px;
    font-size: 11px;
    line-height: 13px;
    color: #979797;
    > span:last-child {
      flex-shrink: 0;
      max-width: 150px;
      line-height: 1;
    }
  }
  .mt-5 {
    margin-top: 5px;
  }
  .report-item-content-right {
    display: flex;
    align-items: start;
    font-size: 15px;
    line-height: 15px;
    > div {
      display: flex;
      gap: 4px;
      align-items: center;
    }
  }
  .report-item-content-right-amount {
    color: #2e869a;
  }
  .report-item-content-right-amount-red {
    color: #ff6d76;
  }
  .report-item-content-right-time {
    color: #4b6cb2;
  }
  .report-item-content-right-amount-currency {
    font-size: 11px;
    line-height: 11px;
    color: #999999;
  }
  .text-line-through {
    text-decoration: line-through;
  }
}
</style>
