<script setup lang="ts">
import { ref, computed, toRefs } from "vue";
import { Field } from "vant";
import DefaultIcon from "@/assets/images/company-icon.png";
import { stringSubstring } from "@/utils";
import Popup from "./Popup.vue";

type ListItem = {
  text: string;
  value: number;
  icon?: string;
  hideIcon?: boolean;
  matchText?: string;
  [key: string]: any;
};

const props = withDefaults(
  defineProps<{
    categoryOptions: {
      value?: number | string;
      text?: string;
      icon?: string;
      matchText?: string;
      list: ListItem[];
    }[];
    screenVal: {
      text: string;
      value: number;
      [key: string]: any;
    };
    type?: "category" | "list";
    maxHeight?: string;
    height?: string;
    showBtn?: boolean;
    title?: string;
    defaultImg?: "home" | "user" | "car";
    emptyText?: string;
    showSearch?: boolean;
    searchPlaceholder?: string;
  }>(),
  {
    categoryOptions: () => [],
    screenVal: () => ({ text: "", value: 0 }),
    type: "list",
    showBtn: true,
    title: "",
    maxHeight: "80vh",
    height: "",
    defaultImg: undefined,
    emptyText: "暂无数据",
    showSearch: false,
    searchPlaceholder: "请输入搜索内容",
  }
);

const { screenVal, categoryOptions } = toRefs(props);
const searchVal = ref("");

const filterOptions = computed(() => {
  if (searchVal.value) {
    return categoryOptions.value
      .filter(
        (item) =>
          item.text?.includes(searchVal.value) ||
          item.list?.some((i) => i.text?.includes(searchVal.value))
      )
      .map((i) => {
        const fliterList: ListItem[] = i.list
          .filter((item) => item.text.includes(searchVal.value))
          ?.map((item) => {
            return {
              ...item,
              matchText: item.text?.replace(
                new RegExp(searchVal.value, "gi"),
                (match) => {
                  return `<span class='match-text'>${match}</span>`;
                }
              ),
            };
          });
        return {
          ...i,
          matchText: i.text?.replace(
            new RegExp(searchVal.value, "gi"),
            (match) => {
              return `<span class='match-text'>${match}</span>`;
            }
          ),
          list: fliterList,
        };
      });
  } else {
    return categoryOptions.value;
  }
});

const emit = defineEmits<{
  (e: "close"): void;
  (e: "change", item: any): void;
  (e: "update:screenVal", val: any): void;
}>();

const show = ref(false);
const closePopup = () => {
  show.value = false;
  emit("close");
  searchVal.value = "";
};

const onChange = (item: any) => {
  emit("change", item);
  emit("update:screenVal", item);
  show.value = false;
  searchVal.value = "";
};

const taggleVisible = (val: boolean) => {
  show.value = val;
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
    :max-height="maxHeight"
    :height="height"
    :title="title"
    content-class="custom-popup-content"
  >
    <template #title>
      <slot name="title" />
    </template>
    <template #popupBtn>
      <slot name="popupBtn">
        <div v-if="showBtn" @click="show = true" class="btn-select-box">
          <SubstringTxt
            :txtCls="['btn-select-value']"
            :txtVal="screenVal.text || '请选择'"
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
        <div
          v-if="filterOptions.length > 0"
          class="list-box"
          :class="{
            'list-box-category': type === 'category',
          }"
        >
          <template v-if="type === 'category'">
            <div
              v-for="item in filterOptions"
              :key="item.value"
              class="list-box-item"
              :class="{
                'list-box-item-empty': item.list.length === 0 && !item.text,
              }"
            >
              <div
                v-if="item.text"
                class="list-box-item-title"
                v-html="item.matchText || item.text"
              ></div>
              <div class="list-box-item-content">
                <div
                  v-for="listItem in item.list"
                  :key="listItem.value"
                  class="list-box-item-content-item"
                  :class="{
                    'active-item': listItem.value === screenVal.value,
                  }"
                  @click="onChange(listItem)"
                >
                  <slot name="customIcon" :item="listItem">
                    <Picture
                      v-if="listItem.icon || defaultImg"
                      :class="{
                        ['hide-icon']: listItem.hideIcon,
                      }"
                      :baseUrl="listItem.icon"
                      :defaultImg="defaultImg"
                      useThumbnail="small"
                      org="avatar"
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
                    <div
                      class="hk-one-line"
                      v-html="listItem.matchText || listItem.text"
                    ></div>
                  </slot>
                </div>
              </div>
            </div>
          </template>

          <div v-else class="list-box-item">
            <div v-for="item in filterOptions" :key="item.value">
              <div
                v-if="item.text"
                class="home-select-title"
                v-html="item.matchText || item.text"
              ></div>
              <div
                v-for="listItem in item.list"
                :key="listItem.value"
                class="home-select-item"
                @click="onChange(listItem)"
              >
                <div class="home-select-item-content">
                  <slot name="customIcon" :item="listItem">
                    <Picture
                      v-if="listItem.icon || defaultImg"
                      :class="{
                        ['hide-icon']: listItem.hideIcon,
                      }"
                      :baseUrl="listItem.icon"
                      :defaultImg="defaultImg"
                      useThumbnail="small"
                      org="avatar"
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
                    <div v-html="listItem.matchText || listItem.text"></div>
                  </slot>
                </div>
                <img
                  v-if="listItem.value === screenVal.value"
                  class="home-select-item-select"
                  src="@/assets/svg/company-select.svg"
                  alt="right"
                />
              </div>
            </div>
          </div>
        </div>
        <template v-else>
          <div class="empty-box-placeholder" />

          <div class="empty-box">
            <img src="@/assets/images/empty.png" alt="empty" />
            <div>{{ emptyText }}</div>
            <slot name="emptyHandle"> </slot>
          </div>
        </template>
      </slot>
    </template>
  </Popup>
</template>

<style lang="scss">
.custom-popup-content {
  position: relative;
  .match-text {
    color: #fcb056;
  }
}
</style>

<style lang="scss" scoped>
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

.list-box {
  line-height: 1;
}
.list-box-category {
  padding: 16px 17px;
}
.list-box-item {
  margin-bottom: 32px;
  &:last-child {
    margin-bottom: 0;
  }
}
.list-box-item-empty {
  display: none;
}
.list-box-item-title {
  font-size: 13px;
  color: #999;
  margin-bottom: 12px;
}
.list-box-item-content {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.list-box-item-content-item {
  padding: 8px 0 17px 0;
  width: calc(100% / 5);
  height: 68px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  color: #0d0d0d;
  text-align: center;
  > img {
    width: 24px;
    height: 24px;
    object-fit: cover;
    border-radius: 50%;
  }
  > div {
    padding: 0 1px;
    width: 100%;
    font-size: 11px;
  }
}
.active-item {
  border: 1px solid #fcb056;
  border-radius: 6px;
}

.home-select-title {
  margin-top: 12px;
  padding: 8px 7px 8px 24px;
  font-size: 13px;
  line-height: 1;
  color: #999;
}
.home-select-item {
  padding: 20px 10px 20px 24px;
  font-size: 14px;
  line-height: 1;
  border-bottom: 0.75px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  :global(.home-select-item img),
  img {
    width: 24px;
    height: 24px;
    object-fit: cover;
    border-radius: 50%;
    margin-right: 8px;
  }
  .home-select-item-select {
    align-self: flex-end;
    width: 24px;
    height: 24px;
    margin-left: 8px;
  }
  .home-select-item-content {
    display: flex;
    align-items: center;
  }
}

.hide-icon {
  visibility: hidden;
}
.empty-box-placeholder {
  height: 135px;
}
.empty-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  // margin-top: 10px;
  // margin-bottom: 20px;
  padding-bottom: 10px;
  position: absolute;

  left: 50%;
  top: 40%;
  transform: translateX(-50%) translateY(-50%);

  img {
    width: 100px;
  }
  div {
    font-size: 14px;
    font-weight: 500;
  }
}
</style>
