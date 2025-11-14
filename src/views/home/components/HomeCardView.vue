<script lang="ts" setup name="HomeCardView">
import { ref, watchEffect } from "vue";
import { baseImgUrl } from "@/api/config";
import { FormatPriceNum, FormatTime } from "@/utils";
import { usePromise } from "@/hooks/usePromise";
import defaultBgImg from "@/assets/images/home-bg.jpg";

const { isSupperStockholder } = usePromise();
const props = withDefaults(
  defineProps<{
    bgValue: any;
    staticData?: any;
  }>(),
  {
    bgValue: "",
    staticData: {},
  }
);
const emits = defineEmits(["onJumpReport", "onJumpChangeBg"]);
const bgImg = ref(defaultBgImg);

const jumpReport = (obj: { type: number }) => {
  emits("onJumpReport", obj);
};
const toTaggleBgPage = () => {
  emits("onJumpChangeBg");
};

watchEffect(() => {
  if (props.bgValue) {
    const img = document.createElement("img");
    img.src = baseImgUrl + props.bgValue;
    img.onload = () => {
      bgImg.value = img.src;
    };
  }
});
</script>

<template>
  <div
    class="home-card-view box-top"
    :style="{
      backgroundImage: `url(${bgImg})`,
    }"
  >
    <div class="saff-home-box-top-line hk-flex hk-items-center hk-jbetween">
      <div class="box-top-l">
        <div class="n-stf-obj-l">本月统计</div>
      </div>
      <div class="box-top-r">
        <img
          v-if="isSupperStockholder"
          src="@/assets/svg/staff-img-icon.svg"
          alt=""
          @click="toTaggleBgPage"
        />
      </div>
    </div>
    <div class="box-top-info">
      <div class="box-top-info-t">总支出</div>
      <div class="box-top-info-value" @click="jumpReport({ type: 1 })">
        <span>{{ FormatPriceNum(staticData.totalPay, true) }}</span>
        <span class="box-top-info-unit">{{ staticData.currency }}</span>
      </div>
      <div class="box-top-info-text">
        <div
          class="n-stf-obj-l hk-flex hk-items-center"
          @click="jumpReport({ type: 2 })"
        >
          打卡: {{ FormatTime(staticData.clockIn) }}
        </div>
        <div class="n-stf-obj-l" @click="jumpReport({ type: 4 })">
          预支: {{ FormatPriceNum(staticData.amount, true) }}
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.home-card-view {
  &.box-top {
    margin-bottom: 12px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 12px 8px 16px 16px;
    border-radius: 8px;
    height: 148px;
    background-size: cover;
    background-repeat: no-repeat;
    background-position: center;
    color: #fff;
    .home-box-top-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .box-top-l {
      display: flex;
      font-weight: 500;
      .n-stf-obj-l {
        padding-right: 4px;
      }
    }
    .box-top-r {
      width: 20px;
      height: 20px;
      display: flex;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .box-top-info {
      .box-top-info-value {
        padding-top: 4px;
        font-size: 24px;
        font-weight: 600;
      }
      .box-top-info-unit {
        padding-left: 4px;
        font-size: 12px;
        font-weight: 500;
      }
      .box-top-info-text {
        padding-top: 12px;
        display: flex;
        align-items: center;
        gap: 14px;
      }
    }
  }
}
</style>
