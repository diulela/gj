<script setup lang="ts" name="dataInfoItem">
import { computed } from "vue";
import { TextEllipsis, Icon } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { FormatPriceNum, FormatTime, stringSubstring } from "@/utils/index";

const { t } = useI18n();
const props = withDefaults(
  defineProps<{
    haveArrow?: boolean;
    valData:
      | {
          label: string;
          type: "price" | "time" | "number" | "text" | "people";
          value: any;
          doLabel?: boolean;
        }
      | any;
    doLabel?: boolean;
    subNum?: number;
  }>(),
  {
    haveArrow: false,
    valData: () => ({}),
    doLabel: true,
    subNum: 6,
  }
);
const emits = defineEmits(["onHandle"]);
const content = computed(() => {
  if (props.valData.type === "price" || props.valData.type === "number") {
    return FormatPriceNum(props.valData.value);
  } else if (props.valData.type === "time") {
    return FormatTime(props.valData.value);
  }
  return props.valData.value + "";
});
const toHandle = (event: any) => {
  if (props.haveArrow) {
    emits("onHandle", props.valData);
    event.stopPropagation();
  }
};
</script>
<template>
  <div
    class="data-info-item-box"
    :class="{ 'active-font-change': haveArrow }"
    @click="toHandle"
  >
    <div class="info-t hk-flex hk-items-center">
      <!-- <TextEllipsis class="info-tit" :content="doLabel?t(valData.label):valData.label" /> -->
      <div class="info-tit">
        {{
          doLabel
            ? stringSubstring(t(valData.label), subNum)
            : stringSubstring(valData.label, subNum)
        }}
      </div>
      <!-- <img v-if="haveArrow" class="right-arrow-icon-bsitm" src="@/assets/images/right-arrow-icon2.png" alt="" srcset=""> -->
      <SvgIcon
        v-if="haveArrow"
        class="right-arrow-icon-bsitm"
        iconClass="right-arrow-icon"
      />
    </div>
    <div class="info-b hk-flex">
      <slot>
        <TextEllipsis
          class="info-b-value hk-fw-600"
          rows="1"
          :content="content"
        />
      </slot>
    </div>
  </div>
</template>
<style lang="scss">
.data-info-item-box {
  width: 100%;

  &.active-font-change {
    &:active {
      .info-t {
        .info-tit {
          color: #0d0d0d;
        }
        .right-arrow-icon-bsitm {
          color: #0d0d0d;
        }
      }
    }
  }

  .info-t {
    margin-bottom: 4px;

    .info-tit {
      font-size: 12px;
      color: #8c8c8c;
      max-width: 80%;
      margin-right: 2px;
    }
  }

  .info-b {
    color: #0d0d0d;
    align-items: baseline;

    span {
      font-size: 11px;
      font-weight: 600;
      line-height: 1.1;
    }

    .info-b-value {
      color: #0d0d0d;
      font-size: 13px;
      width: 99%;
      line-height: 1.1;
    }
  }
}
.right-arrow-icon-bsitm {
  width: 12px !important;
  height: 12px !important;
  color: #999999;
}
</style>
