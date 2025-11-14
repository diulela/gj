<script setup lang="ts" name="AreaSelect">
import { ref, computed, onMounted } from "vue";
import { Popup, Field, Icon, Cell, IndexBar, IndexAnchor } from "vant";
// import { areaObj } from '@/utils/area'
import { useI18n } from "@/hooks/useI18n";
import { useThrottleFn, useDebounceFn } from "@vueuse/core";
import { useServeArea } from "@/stores/modules/area";
import { ImAdapter } from "@/utils/im-adapter";

const props = withDefaults(
  defineProps<{
    title?: string;
    isShowCurrency?: boolean;
  }>(),
  {
    title: "",
    isShowCurrency: false,
  }
);
const serveAreaStore = useServeArea();
const areaObj = ref<any[]>([]);
const emits = defineEmits(["onChange"]);
const { t } = useI18n();
const isapp = ImAdapter.inApp();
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
  const dataLs = areaObj.value.filter(
    (item) => item.countryName.match(regex) || item.countryNameEn.match(regex)
  );
  createAreaList(dataLs);
}, 500);
const createAreaList = (dataLs: any[]) => {
  const arr: any = {};
  dataLs.forEach((item) => {
    if (arr[item.countryNameEn[0]]) {
      arr[item.countryNameEn[0]].push(item);
    } else {
      arr[item.countryNameEn[0]] = [item];
    }
  });
  areaList.value = arr;
};
const toChangeCode = (data: any) => {
  emits("onChange", data);
  createAreaList(areaObj.value);
  closeModal();
};
const closeModal = () => {
  searchVal.value = "";
  taggleVisible(false);
};
onMounted(async () => {
  areaObj.value = await serveAreaStore.gainArea;
  createAreaList(areaObj.value);
});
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
    <div class="selarea-header-applet applet-header-box" v-if="isapp"></div>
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
        <div class="selarea-header-txt">{{ title }}</div>
      </div>
      <div class="hk-flex hk-items-center">
        <slot name="rightContent"></slot>
      </div>
    </div>
    <div class="area-code-select-box">
      <div class="area-header hk-flex hk-items-center">
        <div class="area-header-search hk-flex hk-items-center">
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
    <div class="acs-index-bar-box" :class="{ 'applet-acs-index-barh': isapp }">
      <IndexBar :sticky="false">
        <template v-for="(item, index) in areaList" :key="index">
          <IndexAnchor :index="item[0].countryNameEn[0]" />
          <div
            class="acs-content-box"
            v-for="(citem, cindex) in item"
            :key="citem.countryNameEn"
            @click="toChangeCode(citem)"
          >
            <div class="acs-content-t hk-flex hk-items-center hk-jbetween">
              <div
                class="acs-content-tl"
                v-html="highLight(citem.countryName)"
              />
              <div class="acs-content-tr" v-if="isShowCurrency">
                {{ citem.currency }}
              </div>
            </div>
            <div
              class="acs-content-b"
              v-html="highLightEn(citem.countryNameEn)"
            />
            <!-- {{ citem.countryNameEn }}
            </div> -->
          </div>
        </template>
      </IndexBar>
    </div>
  </Popup>
</template>
<style lang="scss">
// .selarea-header-applet{
//   &.applet-header-box{
//     background-color: $mian-style-color;
//   }
// }
.selarea-header-title {
  position: relative;
  padding: 0 14px;
  height: 48px;
  padding-bottom: 4px;
  // background-color: $mian-style-color;

  .selarea-header-tit-title {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);

    .selarea-header-txt {
      line-height: 1.1;
      font-size: 14px;
      font-weight: 500;
      color: #0d0d0d;
    }
  }
}
.area-code-select-box {
  .area-header {
    padding: 15px 14px;
    background-color: #fff;
    .area-header-search {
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
  height: calc(100vh - 112px);
  max-height: calc(100vh - 112px);
  overflow-y: auto;
  &.applet-acs-index-barh {
    height: calc(100vh - 156px);
    max-height: calc(100vh - 156px);
    .van-index-bar__sidebar {
      top: 156px;
    }
  }
  .van-index-bar__sidebar {
    top: 115px;
    transform: translateY(0);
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
