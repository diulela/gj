<script setup lang="ts" name="FeeTypePop">
import { ref, watchEffect } from "vue";
import { Popup, Icon } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { stringSubstring } from "@/utils";

const props = withDefaults(
  defineProps<{
    title?: string;
    data?: { text: string; value: any }[];
    value?: any[];
    isSingle?: boolean;
    showBtmBtn?: boolean;
    isSelect?: boolean;
  }>(),
  {
    title: "",
    data: () => [],
    value: () => [],
    isSingle: true,
    showBtmBtn: false,
    isSelect: true,
  }
);
const emits = defineEmits(["onChange"]);
const { t } = useI18n();
const show = ref(false);
const selectVal = ref<any>([]);
watchEffect(() => {
  // console.log('-----props.value----', props.value)
  selectVal.value = props.value;
});
const taggleVisible = (val: boolean) => {
  show.value = val;
};
const dealSubmitData = () => {
  const arr = props.data.filter((item) => selectVal.value.includes(item.value));
  return arr;
};
const selectItem = (data: { text: string; value: any }) => {
  if (props.isSelect) {
    if (props.isSingle) {
      selectVal.value = [data.value];
      taggleVisible(false);
      emits("onChange", dealSubmitData());
    } else {
      if (selectVal.value.includes(data.value)) {
        selectVal.value = selectVal.value.filter(
          (item: any) => item !== data.value
        );
      } else {
        selectVal.value = [...new Set([...selectVal.value, data.value])];
      }
    }
  }
};
const doFirBtn = () => {
  // selectVal.value = props.value
  selectVal.value = [];
};
const doSecBtn = () => {
  taggleVisible(false);
  emits("onChange", dealSubmitData());
};
defineExpose({
  taggleVisible,
});
</script>
<template>
  <Popup
    class="fee-type-pop-box"
    v-model:show="show"
    position="bottom"
    teleport="#app"
  >
    <div class="fee-type-box">
      <div class="fee-type-header">
        {{ title }}
        <!-- <Icon class="ft-header-icon" name="cross" @click="taggleVisible(false)" /> -->
        <img
          class="ft-header-icon"
          src="@/assets/images/close-b.png"
          alt=""
          srcset=""
          @click="taggleVisible(false)"
        />
      </div>
      <ul class="fee-type-ul hk-flex">
        <li
          class="fee-type-li"
          :class="{ active: selectVal.includes(item.value) }"
          v-for="item in data"
          :key="item.value"
          @click="selectItem(item)"
        >
          {{ stringSubstring(item.text, 6) }}
        </li>
      </ul>
      <hk-empty v-if="!data.length" />
      <div class="fee-type-btm-btn" v-if="showBtmBtn">
        <BaseHandleBtn
          :firBtnTxt="t('base.btn.reset')"
          :secBtnTxt="t('base.btn.confirm')"
          @onFirBtnHandle="doFirBtn"
          @onSecBtnHandle="doSecBtn"
        />
      </div>
    </div>
  </Popup>
</template>
<style lang="scss">
.fee-type-pop-box {
  min-height: 150px;
  max-height: 330px;

  .fee-type-box {
    padding: 14px;

    .fee-type-header {
      padding-top: 6px;
      text-align: center;
      font-size: 13px;
      color: #0d0d0d;
      line-height: 1.1;
      position: relative;
      font-weight: 500;
      margin-bottom: 32px;

      .ft-header-icon {
        position: absolute;
        top: 50%;
        right: 0;
        transform: translateY(-50%);
        width: 24px;
        display: block;
      }
    }

    .fee-type-ul {
      flex-wrap: wrap;
      max-height: 312px;
      overflow-y: auto;
      .fee-type-li {
        width: calc((100% - 16px) / 3);
        height: 44px;
        line-height: 44px;
        font-size: 12px;
        font-weight: 500;
        color: #0d0d0d;
        text-align: center;
        margin-right: 8px;
        margin-bottom: 8px;
        border-radius: 2px;
        background-color: #f5f5f5;

        &.active {
          color: #14b4b2;
          background-color: rgba(20, 180, 178, 0.08);
        }

        &:nth-child(3n) {
          margin-right: 0;
        }
      }
    }

    .fee-type-btm-btn {
      margin-top: 30px;
    }
  }
  .hk-empty-box {
    position: relative;
    transform: translate(-50%, -25%);
  }
}
</style>
