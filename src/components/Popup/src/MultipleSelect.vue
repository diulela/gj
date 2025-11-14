<script setup lang="ts">
import { ref, watchEffect, toRefs, computed, onMounted } from "vue";
import { Field } from "vant";
import DefaultIcon from "@/assets/images/stockholder-other-icon.png";
import { Popup } from "@/components/Popup";

type ListItem = {
  text: string;
  value: number;
  icon?: string;
  hideIcon?: boolean;
  disable?: boolean;
  [key: string]: any;
};

const props = withDefaults(
  defineProps<{
    options: ListItem[];
    screenVal?: ListItem[];
    height?: string;
    showBtn?: boolean;
    title?: string;
    showSearch?: boolean;
    searchPlaceholder?: string;
    mustSelect?: boolean;
  }>(),
  {
    options: () => [],
    screenVal: () => [],
    showBtn: true,
    title: "",
    height: "80vh",
    showSearch: true,
    searchPlaceholder: "请输入搜索内容",
    mustSelect: false,
  }
);

const { screenVal, options, mustSelect } = toRefs(props);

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

const selectVal = ref<ListItem[]>([]);
const searchVal = ref("");

const emit = defineEmits<{
  (e: "close"): void;
  (e: "update:screenVal", val: ListItem[]): void;
  (e: "update:reset"): void;
}>();

const show = ref(false);
watchEffect(() => {
  if (show.value && screenVal.value?.length) {
    selectVal.value = [...screenVal.value];
  }
});
const closePopup = () => {
  show.value = false;
  searchVal.value = "";
  emit("close");
};

const onChange = (item: any) => {
  if (item.disable) return;
  if (selectVal.value.find((v: any) => v.value === item.value)) {
    const newValue = [...selectVal.value].filter(
      (v: ListItem) => v.value !== item.value
    );
    selectVal.value = newValue;
  } else {
    selectVal.value.push(item);
  }
};

const taggleVisible = (val: boolean) => {
  show.value = val;
};

const handleReset = () => {
  selectVal.value = [];
  searchVal.value = "";
  emit("update:reset");
};

const handleConfirm = () => {
  emit("update:screenVal", [...selectVal.value]);
  if (mustSelect.value && selectVal.value.length === 0) {
    return;
  }
  taggleVisible(false);
};
defineExpose({
  taggleVisible,
});
</script>
<template>
  <Popup
    :show="show"
    position="bottom"
    @close="closePopup"
    :height="height"
    :title="title"
    content-class="multiple-popup-content"
  >
    <template #popupBtn>
      <slot name="popupBtn">
        <div v-if="showBtn" @click="show = true" class="btn-select-box">
          <SubstringTxt
            :txtCls="['btn-select-value']"
            :txtVal="screenVal.map((item) => item.text).join(',') || '请选择'"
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
          maxlength="30"
        >
          <template #left-icon>
            <SvgIcon iconClass="search-icon" size="20" />
          </template>
        </Field>
      </div>
    </template>
    <template #default>
      <slot name="list">
        <div v-if="options.length > 0" class="list-box">
          <div
            v-for="listItem in filterOptions"
            :key="listItem.value"
            class="home-select-item"
            @click="onChange(listItem)"
          >
            <div class="home-select-item-content">
              <slot name="customIcon" :item="listItem">
                <Picture
                  v-if="listItem.icon"
                  :class="{
                    ['hide-icon']: listItem.hideIcon,
                  }"
                  loading="lazy"
                  useThumbnail="small"
                  org="avatar"
                  :baseUrl="listItem.icon"
                />
                <img
                  v-else
                  :src="DefaultIcon"
                  alt="logo"
                  :class="{
                    ['hide-icon']: listItem.hideIcon,
                  }"
                />
              </slot>
              <slot name="customText" :item="listItem">
                <div :innerHTML="listItem.matchText || listItem.text"></div>
              </slot>
            </div>
            <div
              class="home-select-item-right"
              :class="{
                'home-select-item-select': selectVal.find(
                  (i) => i.value === listItem.value
                ),
              }"
              alt="right"
            />
          </div>
        </div>
        <div v-if="filterOptions.length === 0" class="empty-box">
          <div class="empty-box-img">
            <img src="@/assets/images/empty.png" alt="empty" />
            <div>暂无数据</div>
          </div>
        </div>
      </slot>
    </template>
    <template #footer>
      <div class="popup-footer-btn-box">
        <BaseHandleBtn
          firBtnTxt="重置"
          secBtnTxt="确定"
          @onFirBtnHandle="handleReset"
          @onSecBtnHandle="handleConfirm"
        />
      </div>
    </template>
  </Popup>
</template>

<style lang="scss">
.multiple-popup-content {
  padding-bottom: 10px;
  .match-text {
    color: #fcb056;
  }
}
</style>

<style lang="scss" scoped>
.btn-select-box {
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 1;
  .btn-select-value {
    font-size: 14px;
    font-weight: 500;
  }
}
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
.list-box {
  line-height: 1;
}
.home-select-item {
  padding: 0px 24px 0px 24px;
  height: 64px;
  font-size: 14px;
  line-height: 1;
  border-bottom: 0.75px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .home-select-item-right {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 0.75px solid #bfbfbf;
  }
  .home-select-item-select {
    border: none;
    background-color: #fcb056;
    background-image: url("@/assets/images/multiple-popup-select.png");
    background-repeat: no-repeat;
    background-position: center;
    background-size: 100%;
  }
  .home-select-item-content {
    display: flex;
    align-items: center;
  }
  &:last-child {
    border-bottom: none;
  }
}

.hide-icon {
  visibility: hidden;
}
.empty-box {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  img {
    width: 100px;
  }
  div {
    font-size: 14px;
    font-weight: 500;
    text-align: center;
  }
}
.popup-footer-btn-box {
  height: 102px;
  padding: 16px 24px 34px;
  border-top: 1px solid #f0f0f0;
}
</style>
