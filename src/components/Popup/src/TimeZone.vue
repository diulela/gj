<script lang="ts" setup>
import { ref, watch, computed, toRefs } from "vue";
import { Field } from "vant";
import Popup from "./Popup.vue";

export type Value = {
  text: string;
  value: number | string;
  [key: string]: any;
};

const props = withDefaults(
  defineProps<{
    options: Value[];
    value: Value;
    height?: string;
    showBtn?: boolean;
    title?: string;
    showSearch?: boolean;
    searchPlaceholder?: string;
  }>(),
  {
    screenVal: () => ({ text: "", value: 0 }),
    showBtn: true,
    title: "选择时区",
    height: "80vh",
    showSearch: true,
    searchPlaceholder: "搜索时区",
  }
);

const emit = defineEmits<{
  (e: "close"): void;
  (e: "change", item: Value): void;
  (e: "update:value", val: Value): void;
}>();

const show = ref(false);
const searchVal = ref("");
const timeZoneContentRef = ref<HTMLDivElement>();

const { options } = toRefs(props);

const filterOptions = computed(() => {
  if (searchVal.value) {
    return options.value
      .filter((item) => item.text.includes(searchVal.value))
      .map((i) => {
        return {
          ...i,
          matchText: i.text.replace(
            new RegExp(searchVal.value, "gi"),
            (match) => {
              return `<span class='match-text'>${match}</span>`;
            }
          ),
        };
      });
  } else {
    return options.value;
  }
});

const closePopup = () => {
  show.value = false;
  emit("close");
};

const changeItem = (item: Value) => {
  emit("change", item);
  emit("update:value", item);
  show.value = false;
};

const taggleVisible = (val: boolean) => {
  show.value = val;
};

watch(show, (val) => {
  if (val) {
    setTimeout(() => {
      const selectDom = timeZoneContentRef.value?.querySelector(
        ".time-zone-content-item-active"
      );
      if (selectDom) {
        selectDom.scrollIntoView({ block: "center", behavior: "auto" });
      }
    }, 100);
  }
});
defineExpose({
  taggleVisible,
});
</script>

<template>
  <Popup
    :show="show"
    position="bottom"
    @close="closePopup"
    height="85vh"
    :title="title"
    content-class="time-zone-popup-content"
  >
    <template #popupBtn>
      <slot name="popupBtn">
        <div v-if="showBtn" @click="show = true" class="btn-select-box">
          <SubstringTxt
            :txtCls="['btn-select-value']"
            :txtVal="value.text || '请选择'"
          />

          <SvgIcon iconClass="down-select-svg" size="9" />
        </div>
      </slot>
    </template>
    <template #header>
      <div v-if="showSearch" class="search-box">
        <Field
          v-model="searchVal"
          :placeholder="searchPlaceholder"
          :clearable="true"
          maxlength="30"
        >
          <template #left-icon>
            <SvgIcon iconClass="search-icon" size="20" />
          </template>
        </Field>
      </div>
    </template>
    <template #default>
      <div ref="timeZoneContentRef" class="time-zone-content">
        <div
          v-for="item in filterOptions"
          class="time-zone-content-item"
          :key="item.value"
          :class="{
            'time-zone-content-item-active': item.value === value.value,
          }"
          @click="changeItem(item)"
        >
          <span
            class="time-zone-content-item-text"
            :innerHTML="item.matchText || item.text"
          />

          <img
            v-if="item.value === value.value"
            class="time-zone-select-item-select"
            src="@/assets/svg/company-select.svg"
            alt="right"
          />
        </div>
      </div>
    </template>
  </Popup>
</template>

<style lang="scss">
.search-box {
  padding: 7px 14px;
  font-size: 12px;
  svg {
    color: #999999;
  }
  > div {
    padding: 7px 8px;
    display: flex;
    align-items: center;
    background-color: #f5f5f5;
    border-radius: 6px;
  }
}
.time-zone-popup-content {
  padding-bottom: 10px;
  .match-text {
    color: #fcb056;
  }
}
.time-zone-content-item {
  padding: 0 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 50px;
  font-size: 11px;
  background-color: #fff;
  border-bottom: $mian-style-border;
}
.time-zone-select-item-select {
  width: 24px;
  height: 24px;
  margin-left: 8px;
}
</style>
