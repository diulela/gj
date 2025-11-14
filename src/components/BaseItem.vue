<script lang="ts" setup name="BaseItem">
import { watchEffect, ref } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { TextEllipsis, Icon } from "vant";
import { FormatPriceNum, FormatTime, getImprestState } from "@/utils/index";
import ItemIconLabel from "@/components/ItemIconLable.vue";
import dayjs from "dayjs";

const props = withDefaults(
  defineProps<{
    isHaveRArrow?: boolean;
    label?: string;
    isRequire?: boolean;
    isStatusItem?: boolean;
    statusValue?: string;
    valClass?: string[];
    valData?:
      | { type: "price" | "time" | "number" | "text" | "dayjs"; value: any }
      | any;
    iconName?: string;
    labelFixed?: "start" | undefined;
  }>(),
  {
    isHaveRArrow: false,
    label: "",
    iconName: "",
    isRequire: false,
    isStatusItem: false,
    valClass: () => [],
    valData: () => ({}),
    lableFixed: undefined,
  }
);
const emits = defineEmits(["onHandle"]);
const { t } = useI18n();
const doHandle = () => {
  if (props.isHaveRArrow) {
    emits("onHandle");
  }
};
const content = ref<string>("");
watchEffect(() => {
  if (props.valData.value || props.valData.value === 0) {
    if (props.valData.type === "price" || props.valData.type === "number") {
      content.value = FormatPriceNum(props.valData.value);
    } else if (props.valData.type === "dayjs") {
      content.value = dayjs(props.valData.value * 1000).format(
        "YYYY-MM-DD HH:mm"
      );
    } else if (props.valData.type === "time") {
      content.value = FormatTime(props.valData.value);
    } else {
      content.value = props.valData.value + "";
    }
  }
});
</script>

<template>
  <div class="base-item hk-flex hk-items-center" @click="doHandle">
    <slot name="label">
      <ItemIconLabel
        :label="label"
        :iconName="iconName"
        :labelFixed="labelFixed"
      />
    </slot>
    <div
      class="bi-value hk-flex hk-items-center"
      :class="{ 'bi-value-w': !isHaveRArrow }"
    >
      <slot>
        <div class="bi-txtelp hk-one-line" v-if="content">{{ content }}</div>
      </slot>
      <img
        v-if="isStatusItem"
        class="bi-staimg"
        :src="getImprestState(statusValue)"
        alt=""
        loading="lazy"
      />
      <img
        v-if="isHaveRArrow"
        class="input-right-arrow"
        src="@/assets/images/right-arrow-icon-new.png"
      />
    </div>
  </div>
</template>

<style lang="scss">
.base-item {
  padding: 20px 24px 20px 0;
  position: relative;
  border-bottom: $mian-style-border;
  &.pd-img {
    padding: 7px 0;
  }
  .bi-label {
    .bi-label-icon {
      width: 16px !important;
      height: 16px !important;
      margin-right: 7px;
    }
    .bi-label-txt {
      font-size: 12px;
      line-height: 1;
      color: #979797;
      white-space: nowrap;
    }
  }

  .bi-value {
    max-width: 240px;
    font-size: 14px;
    line-height: 1.1;
    color: #3d3d3d;
    padding-left: 8px;
    gap: 8px;
    position: relative;
    word-break: break-all;
    &.bi-value-w {
      flex: 1;
      max-width: none;
    }
    div {
      line-height: 1.1;
    }
    .van-cell {
      padding: 0;
    }
  }
}
.bi-txtelp {
  color: #3d3d3d;
  font-size: 14px;
  line-height: 1.1;
  width: 100%;
  max-width: 240px;
}
.bi-staimg {
  width: 47px;
  height: 47px;
  display: block;
  position: absolute;
  right: 0;
  top: 0;
  z-index: 1;
}
.val-reject-color {
  color: #e03121;
}
.input-right-arrowml4 {
  margin-left: 4px;
}
</style>
