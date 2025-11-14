<script lang="ts" setup name="ReportMid">
import { computed } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import { FormatPriceNum, FormatTime } from "@/utils";

const props = withDefaults(
  defineProps<{
    type: string;
  }>(),
  {
    type: "",
  }
);

const totalInfo = computed(() => {
  switch (props.type) {
    case "1":
      return {
        totalNum: `共支出0笔， 合计`,
        totalSecondNum: FormatPriceNum(0, true),
      };
    case "2":
      return {
        totalNum: `共打卡0次， 合计`,
        totalSecondNum: FormatTime(0),
      };
    case "3":
      return {
        totalNum: `请假合计`,
        totalSecondNum: `0次`,
      };
    case "4":
      return {
        totalNum: `共预支0笔， 合计`,
        totalSecondNum: FormatPriceNum(0, true),
      };
    default:
      return {
        totalNum: `共支出0笔， 合计`,
        totalSecondNum: FormatPriceNum(0, true),
      };
  }
});
</script>

<template>
  <MainContainer containerClass="report-container">
    <template #header>
      <div class="report-header-tit-box">
        <HeaderTit comebackColor="#ffffff">
          <div class="report-header-title">统计</div>
        </HeaderTit>
        <div class="report-header-content">
          <div>{{ totalInfo.totalNum }}</div>
          <div class="report-header-content-price">
            <span class="report-header-content-price-num">{{
              totalInfo.totalSecondNum
            }}</span>
          </div>
        </div>
        <div class="report-main-content-tab"></div>
      </div>
    </template>
    <PageLoading class="page-loading-into report-container-mid" />
  </MainContainer>
</template>

<style lang="scss" scoped>
.report-container {
  .report-header-tit-box {
    background-image: url("@/assets/images/report-title-bg.jpg");
    background-size: 130%;
    background-position: center 110%;
    background-repeat: no-repeat;
    background-color: #8CA6B2;
  }
  .report-header-title {
    font-size: 14px;
    font-weight: 500;
    color: #fff;
  }
  .report-header-content {
    padding: 8px 0 18px 16px;
    font-size: 12px;
    line-height: 1;
    color: #fff;
  }
  .report-header-content-price {
    padding-top: 4px;
    font-weight: 500;
    .report-header-content-price-num {
      font-size: 24px;
      margin-right: 4px;
    }
  }
  .report-main-content-tab {
    border-radius: 8px 8px 0 0;
    background-color: #fff;
    display: flex;
    justify-content: space-between;
    height: 51px;
    padding: 16px 20px 13px 20px;
  }
}
.report-container-mid {
  z-index: 0;
}
</style>
