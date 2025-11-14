<script setup lang="ts" name="HkPopover">
import { ref, watchEffect } from "vue";
import { Popover } from "vant";
import type { PopoverPlacement } from "vant";
import { useHkToast } from "@/hooks/useHkToast";
import { stringSubstring } from "@/utils";

const props = withDefaults(
  defineProps<{
    offset?: [number, number];
    placement?: PopoverPlacement;
    options: { text: string; value: any }[];
    isSelectState?: boolean;
    pannelClass?: string;
    value?: any;
    isSplitBorder?: number[]; // 是否有不同的分割线，有在那个index的元素
    noDataTips?: string;
    trigger?: any;
  }>(),
  {
    offset: () => [0, 8],
    options: () => [],
    placement: "bottom",
    isSelectState: false,
    pannelClass: "",
    value: "",
    isSplitBorder: () => [],
    noDataTips: "暂无可选项",
    trigger: "click",
  }
);
const emits = defineEmits(["onChange"]);
const { hkMessage } = useHkToast();

const VanPopover = Popover;
const showPopover = ref(false);
const currValue = ref<any>(null);
watchEffect(() => {
  currValue.value = props.value;
});
const visiblePopover = () => {
  if (props.options.length > 1) {
    showPopover.value = true;
  } else if (props.options[0]?.value !== 0) {
    showPopover.value = true;
  } else {
    hkMessage(props.noDataTips);
  }
};
const changeSelectVal = (val: any) => {
  emits("onChange", val);
  showPopover.value = false;
};
defineExpose({
  visiblePopover,
});
</script>
<template>
  <van-popover
    class="hk-popover"
    v-model:show="showPopover"
    :trigger="trigger"
    :overlay="true"
    :show-arrow="false"
    :placement="placement"
    :offset="offset"
  >
    <div class="hk-popover-content" :class="pannelClass">
      <ul class="hk-popover-ul" :class="{ 'have-selet-state': isSelectState }">
        <li
          class="hk-popover-li ripple-effect"
          :class="{ 'split-border': isSplitBorder.includes(index) }"
          v-for="(item, index) in options"
          :key="item.value"
          @click="changeSelectVal(item)"
        >
          {{ item.text }}
          <div
            class="hk-popover-check"
            v-if="isSelectState && item.value === currValue"
          >
            <!-- <SvgIcon iconClass="selected-check" size="14" color="#14B4B2" /> -->
            <img
              loading="lazy"
              src="@/assets/images/selected-check-icon.png"
              class="popover-slt-check"
            />
          </div>
        </li>
      </ul>
    </div>
    <template #reference>
      <slot name="taggleEle" />
    </template>
  </van-popover>
</template>
<style lang="scss">
.hk-popover-content {
  .hk-popover-ul {
    width: 100%;
    border-radius: 8px;
    max-height: 345px;
    overflow-y: auto;
    background-color: #ffffff;

    &.have-selet-state {
      .hk-popover-li {
        padding-right: 50px;
      }
    }

    .hk-popover-li {
      padding: 0 20px;
      height: 46px;
      line-height: 45px;
      font-size: 14px;
      color: #0d0d0d;
      position: relative;
      white-space: nowrap;
      max-width: 200px;
      white-space: nowrap; /* 确保文本不换行 */
      overflow: hidden; /* 超出容器部分隐藏 */
      text-overflow: ellipsis;
      border-bottom: 0.75px solid #f0f0f0;
      &:last-child {
        border-bottom: 0;
      }

      &.split-border {
        border-bottom: 6px solid #f5f5f5;
      }

      .hk-popover-check {
        position: absolute;
        right: 20px;
        top: 50%;
        transform: translateY(-50%);
      }
    }
  }
  .popover-slt-check {
    width: 20px;
    display: block;
  }
}
</style>
