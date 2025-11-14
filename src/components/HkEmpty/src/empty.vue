<script setup lang="ts" name="Empty">
const props = withDefaults(
  defineProps<{
    imgWidth?: number;
    tips?: string;
  }>(),
  {
    imgWidth: 100,
    tips: "暂无数据",
  }
);

const emit = defineEmits<{
  (e: "tipsClick"): void;
}>();

const handleClick = (e: MouseEvent) => {
  e.stopPropagation();
  emit("tipsClick");
};
</script>
<template>
  <div class="custom-empty-box">
    <img
      loading="lazy"
      class="custom-empty-img"
      :style="{ width: imgWidth + 'px', height: imgWidth + 'px' }"
      src="@/assets/images/empty.png"
      alt=""
    />
    <div class="custom-empty-tips" @click="handleClick">{{ tips }}</div>
  </div>
</template>
<style lang="scss">
.custom-empty-box {
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  .custom-empty-tips {
    font-size: 13px;
    color: #969696;
    font-weight: normal;
  }
}
</style>
