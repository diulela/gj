<script lang="ts" name="FilterDownBox" setup>
import { ref, watchEffect, computed } from "vue";
import { onClickOutside } from "@vueuse/core";

const props = withDefaults(
  defineProps<{
    options: any;
    valKey?: string;
    labelKey?: string;
    placeholder?: string;
  }>(),
  {
    options: () => [],
    valKey: "value",
    labelKey: "label",
    placeholder: "请选择",
  }
);
const emits = defineEmits(["onChangeValue"]);

const isCollapse = ref<boolean>(false);
const dataList = ref<any[]>([]);
const selectVal = ref<any>(undefined);
const targetEl = ref<any>(null);
const showTxt = computed(() => {
  const farr = dataList.value.filter((item) => item.value === selectVal.value);
  if (farr.length) {
    return farr[0].label;
  } else {
    return undefined;
  }
});
watchEffect(() => {
  if (props.options) {
    dataList.value = props.options.map((item: any) => ({
      ...item,
      value: item[props.valKey],
      label: item[props.labelKey],
    }));
  }
});

const setSelectValue = (val: any) => {
  selectVal.value = val;
};

const changeValue = (data: any) => {
  selectVal.value = data.value;
  taggleCollapseVisible(false);
  emits("onChangeValue", data);
};

const taggleCollapseVisible = (val: boolean) => {
  isCollapse.value = val;
};

onClickOutside(targetEl, (event) => {
  taggleCollapseVisible(false);
});

defineExpose({
  setSelectValue,
});
</script>
<template>
  <div class="filter-down-fbox" ref="targetEl">
    <div
      class="filter-down-box hk-flex hk-items-center hk-jbetween"
      @click="taggleCollapseVisible(true)"
    >
      <div
        class="filter-down-val"
        :class="{ 'filter-down-val-no': !selectVal }"
      >
        {{ selectVal ? showTxt : placeholder }}
      </div>
      <img
        class="filter-down-coll"
        :class="{ active: isCollapse }"
        src="@/assets/images/cost-coll-icon-new.png"
        @click.stop="taggleCollapseVisible(!isCollapse)"
      />
    </div>
    <div class="filter-down-content" v-show="isCollapse">
      <div
        class="filter-down-option hk-flex hk-items-center hk-jbetween"
        v-for="item in dataList"
        :key="item.value"
        @click.stop="changeValue(item)"
      >
        <div class="filter-down-option-val">{{ item.label }}</div>
        <img
          class="filter-down-option-icon"
          :class="{ active: item.value === selectVal }"
          src="@/assets/images/selected-check-icon.png"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.filter-down-fbox {
  width: 100%;
  height: 36px;
  position: relative;
  .filter-down-box {
    width: 100%;
    height: 100%;
    padding: 0 12px;
    border: 0.5px solid #fcb056;
    border-radius: 6px;
  }
  .filter-down-val {
    font-size: 14px;
    color: #0d0d0d;
    max-width: 80%;
    &.filter-down-val-no {
      color: #969696;
    }
  }
  .filter-down-coll {
    width: 16px;
    height: 16px;
    display: block;
    transform: rotateZ(0);
    transition: all 0.2s;
    &.active {
      transform: rotateZ(-180deg);
    }
  }
  .filter-down-content {
    top: calc(100% + 2px);
    left: 0;
    right: 0;
    position: absolute;
    background-color: #fff;
    border-radius: 6px;
    z-index: 9;
    box-shadow:
      0px 8px 40px 0px rgba(0, 0, 0, 0.04),
      0px 4px 24px 0px rgba(0, 0, 0, 0.02),
      0px 2px 4px 0px rgba(0, 0, 0, 0.02);
    .filter-down-option {
      width: 100%;
      height: 46px;
      padding: 0 12px;
      border-bottom: 0.5px solid #f0f0f0;
      &:last-child {
        border-bottom: 0;
      }
      .filter-down-option-val {
        font-size: 14px;
        max-width: 80%;
        color: #0d0d0d;
      }
      .filter-down-option-icon {
        height: 24px;
        width: 24px;
        opacity: 0;
        &.active {
          opacity: 1;
        }
      }
    }
  }
}
</style>
