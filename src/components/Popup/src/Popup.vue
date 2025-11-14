<!-- 弹窗组件  -->
<script setup lang="ts">
import { ref } from "vue";
import { Popup } from "vant";

const props = withDefaults(
  defineProps<{
    show: boolean;
    position?: "bottom";
    closeable?: boolean;
    height?: string;
    maxHeight?: string;
    minHeight?: string;
    round?: boolean;
    title?: string;
    contentClass?: string;
    duration?: number | string;
    teleport?: any;
  }>(),
  {
    show: false,
    position: "bottom",
    height: "",
    closeable: true,
    round: true,
    maxHeight: "",
    minHeight: "10%",
    title: "",
    contentClass: "",
    duration: 0.3,
    teleport: "#app",
  }
);
const emit = defineEmits<{
  (e: "close"): void;
}>();
const close = () => {
  emit("close");
};
</script>

<template>
  <slot name="popupBtn"></slot>
  <Popup
    :show="show"
    :position="position"
    :teleport="teleport"
    :style="{ height: height, maxHeight: maxHeight, minHeight: minHeight }"
    @close="close"
    :round="round"
    overlay-class="custom-popup-overlay"
    class="custom-popup-container"
    close-on-click-overlay
    :duration="duration"
  >
    <template #default>
      <div class="custom-popup-close">
        <slot name="title">
          <div class="custom-popup-title">{{ title }}</div>
        </slot>
        <img src="@/assets/images/close-b.png" alt="close" @click="close" />
      </div>
      <div class="custom-popup-header">
        <slot name="header"> </slot>
      </div>
      <div class="custom-popup-content" :class="contentClass">
        <slot> </slot>
      </div>
      <div class="custom-popup-footer">
        <slot name="footer"> </slot>
      </div>
    </template>
  </Popup>
</template>
<style lang="scss">
.custom-popup-overlay {
  background-color: rgba(0, 0, 0, 0.5);
}
.custom-popup-container {
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 12px 12px 0 0 !important;
}
.custom-popup-close {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  border-bottom: 0.75px solid #f0f0f0;
  line-height: 1;
  img {
    width: 24px;
    height: 24px;
  }
}
.custom-popup-title {
  font-size: 14px;
  font-weight: 500;
}
.custom-popup-content {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 34px;
}
</style>
