<script setup lang="ts" name="AreaCodeSelect">
import { ref, computed } from "vue";
import { Popup, Field, Icon, Cell, IndexBar, IndexAnchor } from "vant";
import { areaObj } from "@/utils/area";
import { useI18n } from "@/hooks/useI18n";
import { useThrottleFn, useDebounceFn } from "@vueuse/core";

const emits = defineEmits(["onChange"]);
const { t } = useI18n();
const show = ref(false);
const searchVal = ref("");
const taggleVisible = (val: boolean) => {
  show.value = val;
};

const areaList = ref<any>({});
const highLight = computed(() => {
  return (txt: string) => {
    if (searchVal.value) {
      const regex = new RegExp(searchVal.value, "gi");
      return txt.replace(regex, (match) => {
        return `<span>${match}</span>`;
      });
    } else {
      return txt;
    }
  };
});
const highLightEn = computed(() => {
  return (txt: string) => {
    if (searchVal.value) {
      const regex = new RegExp(searchVal.value, "gi");
      return txt.replace(regex, (match) => {
        return `<span>${match}</span>`;
      });
    } else {
      return txt;
    }
  };
});
const throttledQuery = useDebounceFn(() => {
  const regex = new RegExp(searchVal.value, "gi");
  const dataLs = areaObj.filter(
    (item) => item.CNName.match(regex) || item.name.match(regex)
  );
  createAreaList(dataLs);
}, 500);
const createAreaList = (dataLs: any[]) => {
  const arr: any = {};
  dataLs.forEach((item) => {
    if (arr[item.name[0]]) {
      arr[item.name[0]].push(item);
    } else {
      arr[item.name[0]] = [item];
    }
  });
  areaList.value = arr;
};
const toChangeCode = (data: any) => {
  emits("onChange", data);
  createAreaList(areaObj);
  closeModal();
};
const closeModal = () => {
  searchVal.value = "";
  taggleVisible(false);
};
createAreaList(areaObj);
defineExpose({
  taggleVisible,
});
</script>
<template>
  <Popup
    v-model:show="show"
    :style="{ height: '100%', width: '100%' }"
    position="right"
  >
    <div
      class="selarea-header-title hk-flex hk-items-center hk-jbetween hk-w-full"
    >
      <div @click="closeModal">
        <SvgIcon
          class="left-arrow-back-icon"
          iconClass="left-arrow-icon"
          size="20"
        />
        <!-- <img
          loading="lazy"
          class="left-arrow-back-img"
          src="@/assets/images/left-arrow-icon-b.png"
          alt=""
          srcset=""
        /> -->
      </div>
      <div class="selarea-header-tit-title">
        <div class="selarea-header-txt"></div>
      </div>
      <div class="hk-flex hk-items-center">
        <slot name="rightContent"></slot>
      </div>
    </div>
    <div class="area-code-select-box">
      <div class="acs-header hk-flex hk-items-center">
        <div class="acs-header-search hk-flex hk-items-center">
          <SvgIcon iconClass="search-icon" size="22" color="#999999" />
          <Field
            v-model="searchVal"
            :placeholder="t('base.areaSelPldTxt')"
            clearable
            maxlength="30"
            @update:model-value="throttledQuery"
          />
        </div>
      </div>
    </div>
    <div class="acs-index-bar-box">
      <IndexBar :sticky="false">
        <template v-for="(item, index) in areaList" :key="index">
          <IndexAnchor :index="item[0].name[0]" />
          <div
            class="acs-content-box"
            v-for="(citem, cindex) in item"
            :key="citem.name"
            @click="toChangeCode(citem)"
          >
            <div class="acs-content-t hk-flex hk-items-center hk-jbetween">
              <div class="acs-content-tl" v-html="highLight(citem.CNName)" />
              <div class="acs-content-tr">+{{ citem.dialCode }}</div>
            </div>
            <div class="acs-content-b" v-html="highLight(citem.name)" />
            <!-- {{ citem.name }}</div> -->
          </div>
        </template>
      </IndexBar>
    </div>
  </Popup>
</template>
<style lang="scss">
.area-code-select-box {
  .acs-header {
    padding: 15px 14px;
    background-color: #fff;
    .acs-header-search {
      flex: 1;
      background-color: #f5f5f5;
      padding: 5px 8px;
      border-radius: 2px;
      .van-cell {
        padding: 0 0 0 4px;
        background-color: #f5f5f5;
        input {
          &::-webkit-input-placeholder {
            /* Edge */
            font-size: 12px;
            color: #bfbfbf;
          }

          &::-ms-input-placeholder {
            /* Internet Explorer 10-11 */
            font-size: 12px;
            color: #bfbfbf;
          }

          &::placeholder {
            font-size: 12px;
            color: #bfbfbf;
          }
        }
      }
    }
  }
}
.acs-index-bar-box {
  width: 100%;
  height: calc(100% - 84px);
  max-height: calc(100% - 84px);
  overflow-y: auto;
  .van-index-bar__sidebar {
    top: 115px;
    transform: translateY(0%);
  }
  .van-index-anchor {
    background-color: #f5f5f5;
  }
  .van-index-bar__index {
    height: 16px;
    width: 16px;
    line-height: 16px;
    text-align: center;
    background-color: #fff;
    padding: 0;
    border-radius: 100%;
    margin-bottom: 2px;
    margin-top: 2px;
    color: #252626;
    &.van-index-bar__index--active {
      color: #fff;
      height: 24px;
      width: 24px;
      font-weight: 500;
      font-size: 17px;
      background-color: $mian-style-color;
      line-height: 23px;
      transform: translateX(-5px);
    }
  }
}
.acs-content-box {
  padding: 16px 34px 16px 14px;
  position: relative;
  &::after {
    content: "";
    display: block;
    position: absolute;
    left: 14px;
    right: 14px;
    height: 0.5px;
    bottom: 0;
    z-index: 1;
    background-color: #f0f0f0;
  }
  .acs-content-t {
    .acs-content-tl {
      color: #0d0d0d;
      font-size: 13px;
      font-weight: 500;
      span {
        color: $mian-style-color;
      }
    }
    .acs-content-tr {
      color: #0d0d0d;
      font-size: 13px;
      font-weight: 400;
    }
  }
  .acs-content-b {
    margin-top: 6px;
    color: #8c8c8c;
    font-size: 11px;
    span {
      color: $mian-style-color;
    }
  }
}
</style>
