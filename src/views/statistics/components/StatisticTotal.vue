<script setup lang="ts" name="StatisticTotal">
import { computed } from "vue";
import { FormatPriceNum, FormatTime } from "@/utils/index";
const props = withDefaults(
  defineProps<{
    total: any;
    currency: string;
    value: any;
    type: "number" | "time" | "text" | "imprest";
  }>(),
  {
    total: 0,
    currency: "",
    totalMoney: 0,
  }
);
const curval = computed(() => {
  if (props.type === "number" || props.type === "imprest") {
    return FormatPriceNum(props.value);
  } else if (props.type === "time") {
    return FormatTime(props.value);
  } else {
    return "" + props.value;
  }
});
</script>
<template>
  <div class="stic-total-box">
    <div class="stic-total-posi">
      <div class="stic-total-cont">
        <div class="stic-tit">
          共{{
            (type === "number"
              ? "支出"
              : type === "imprest"
                ? "预支"
                : "打卡") +
            total +
            (type === "time" ? "次" : "笔")
          }}，合计
        </div>
        <div class="stic-val hk-fw-600 hk-flex hk-items-center">
          {{ curval }}
          <span class="stic-val-util">{{ currency }}</span>
          <slot name="desc" />
        </div>
      </div>
      <div class="stic-book-btm"></div>
    </div>
  </div>
</template>
<style lang="scss">
.stic-total-box {
  // position: fixed;
  // top: 104px;
  // left: 0;
  // right: 0;
  // z-index: 98;
  height: 124px;
  overflow: hidden;
  // background-color: $mian-style-color;
  .stic-total-posi {
    height: 100%;
    width: 100%;
    position: relative;
    .stic-book-btm {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 1;
      height: 8px;
      background-color: #f5f5f5;
      border-radius: 8px 8px 0 0;
    }
  }
  .stic-total-cont {
    padding: 26px 20px 10px;
    position: relative;
    z-index: 2;
    .stic-tit {
      font-size: 12px;
      color: #fff;
      line-height: 1.1;
    }
    .stic-val {
      font-size: 24px;
      color: #fff;
      margin-top: 16px;
      line-height: 1.1;
      .stic-val-util {
        font-size: 16px;
        font-weight: 600;
        margin-left: 4px;
      }
    }
  }
}
</style>
