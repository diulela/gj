<script setup lang="ts" name="PreviewImage">
import { ref } from "vue";
import { ImagePreview } from "vant";
import { ImAdapter } from "@/utils/im-adapter";

const props = withDefaults(
  defineProps<{
    imageList?: any[];
  }>(),
  {
    imageList: () => [],
  }
);
const show = ref<boolean>(false);
const index = ref<number>(0);
const animate = ref<boolean>(true);
const isapp = ImAdapter.inApp();
const onChange = (newIndex: number) => {
  index.value = newIndex;
};
const taggleModal = (num?: number) => {
  index.value = num ?? 0;
  animate.value = false;
  setTimeout(() => {
    animate.value = true;
  }, 300);
  show.value = true;
};
const comeBack = () => {
  show.value = false;
};
defineExpose({
  taggleModal,
});
</script>
<template>
  <div :class="{ 'preview-image-dev': show }" id="previewImageBox">
    <div class="preview-image-poidev" v-if="show">
      <div class="pvwimg-header" :class="{ 'pvwimg-header-app': isapp }">
        <div @click="comeBack">
          <SvgIcon
            class="left-arrow-back-icon"
            iconClass="left-arrow-icon"
            size="20"
            color="#fff"
          />
          <!-- <img
            class="left-arrow-back-img"
            src="@/assets/images/left-arrow-icon-w.png"
            alt=""
            srcset=""
          /> -->
        </div>
      </div>
      <ImagePreview
        class="preview-image-box"
        :class="{ 'preview-image-box-duration': animate }"
        :loop="false"
        :startPosition="index"
        teleport="#previewImageBox"
        v-model:show="show"
        :images="imageList"
        @change="onChange"
      >
        <template v-slot:index>
          <div class="preview-image-pointer">
            <div
              :class="{ active: cindex === index }"
              v-for="(item, cindex) in imageList"
              :key="cindex"
            ></div>
          </div>
        </template>
      </ImagePreview>
    </div>
  </div>
</template>
<style lang="scss">
.preview-image-dev {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #000;
  z-index: 999;
  .preview-image-poidev {
    .pvwimg-header {
      position: fixed;
      top: 0;
      right: 0;
      left: 0;
      z-index: 3004;
      height: 48px;
      background-color: #000;
      width: 100%;
      display: flex;
      display: -webkit-flex;
      align-items: center;
      padding: 0 20px 4px;
      &.pvwimg-header-app {
        height: 92px;
        padding: 44px 20px 4px;
      }
    }
  }
  .van-image-preview__index {
    height: 40px;
    padding-bottom: 24px;
    background-color: #000;
    display: flex;
    display: -webkit-flex;
    flex-direction: column;
    -ms-flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    top: auto;
    bottom: 0;
    left: 0;
    right: 0;
    transform: none;
  }
  .preview-image-pointer {
    display: flex;
    div {
      height: 6px;
      width: 6px;
      border-radius: 100%;
      background-color: rgba(255, 255, 255, 0.2);
      margin-right: 8px;
      &:last-child {
        margin-right: 0;
      }
      &.active {
        background-color: rgba(255, 255, 255, 1);
      }
    }
  }
}
.preview-image-box-duration {
  .van-swipe__track {
    transition-duration: 0.2s !important;
    transition-timing-function: cubic-bezier(0.25, 0.4, 0.4, 1);
  }
}
</style>
