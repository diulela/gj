<script setup lang="ts" name="BaseInfoItem">
import { watchEffect, computed, ref } from "vue";
import { useI18n } from "@/hooks/useI18n";
import { TextEllipsis, Icon } from "vant";
import { FormatPriceNum, FormatTime } from "@/utils/index";
import ItemIconLabel from "@/components/ItemIconLable.vue";
import dayjs from "dayjs";

const props = withDefaults(
  defineProps<{
    isHaveRArrow?: boolean;
    label?: string;
    isRequire?: boolean;
    statusValue?: string;
    valClass?: string[];
    valData?:
      | { type: "price" | "time" | "number" | "text" | "dayjs"; value: any }
      | any;
    iconName?: string;
    /**
     * 是否显示 overlay 层
     */
    overlay?: boolean;
  }>(),
  {
    isHaveRArrow: false,
    label: "",
    isRequire: false,
    valClass: () => [],
    valData: () => ({}),
    iconName: "",
    overlay: false,
  }
);
const emits = defineEmits(["onHandle", "onOverlayClick"]);
const { t } = useI18n();
const doHandle = (e: any) => {
  if (props.isHaveRArrow) {
    emits("onHandle", e);
  }
};
const handleOverlayClick = (e: any) => {
  if (props.overlay) {
    emits("onOverlayClick", e);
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
  <div
    class="base-info-item hk-flex hk-jbetween hk-items-center"
    :class="{ 'ripple-effect-editItem': isHaveRArrow }"
    @click.stop="doHandle"
  >
    <div
      v-if="overlay"
      class="base-info-upload-img-box-overlay"
      @click="handleOverlayClick"
    />
    <div class="bi-label">
      <slot name="label">
        <ItemIconLabel v-if="iconName" :label="label" :iconName="iconName" />
        <div v-else class="bi-label">
          <slot name="label"
            >{{ label
            }}<span v-if="isRequire" class="bi-label-require-icon"
              >*</span
            ></slot
          >
        </div>
      </slot>
    </div>
    <div class="bi-value hk-flex hk-items-center">
      <slot>
        <TextEllipsis
          v-if="content"
          class="bi-info-txtelp"
          :class="valClass"
          rows="1"
          :content="content"
        />
      </slot>
      <img
        v-if="isHaveRArrow"
        class="input-right-arrow input-right-arrowml4"
        src="@/assets/images/right-arrow-icon.png"
      />
    </div>
  </div>
</template>
<style lang="scss">
.base-info-item {
  min-height: 50px;
  position: relative;
  border-bottom: $mian-style-border;
  // &:last-child {
  //   border-bottom: none;
  // }
  // &::after{
  //   position: absolute;
  //   left: 0;
  //   right: 0;
  //   height: 0.75px;
  //   content: '';
  //   z-index: 2;
  //   background-color: #F0F0F0;
  //   bottom: 0;
  // }
  &.pd-img {
    padding: 7px 0;
  }
  .base-info-upload-img-box-overlay {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 99;
  }
  .bi-label {
    font-size: 14px;
    line-height: 1.1;
    color: #0d0d0d;
    .bi-label-require-icon {
      color: #e03121;
      font-size: 14px;
      margin-left: 2px;
    }
  }

  .bi-value {
    justify-content: flex-end;
    width: 200px;
    font-size: 14px;
    line-height: 1.2;
    color: #696969;
    div {
      line-height: 1.2;
    }
  }
}
.bi-info-txtelp {
  color: #696969;
  font-size: 14px;
  line-height: 1.1;
  width: 100%;
  text-align: right;
}
.bi-info-staimg {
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
