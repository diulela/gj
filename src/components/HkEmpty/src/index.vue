<script setup lang="ts" name="HkEmpty">
import { Button } from "vant";

const props = withDefaults(
  defineProps<{
    tips?: string;
    btnTxt?: string;
    exitHandle?: boolean;
  }>(),
  {
    tips: "暂无数据",
    btnTxt: "添加",
    exitHandle: false,
  }
);
const emits = defineEmits(["onHandle"]);
const doHandle = () => {
  emits("onHandle");
};
</script>
<template>
  <div class="hk-empty-box hk-flex hk-flex-col">
    <img
      loading="lazy"
      class="hk-empty-img"
      src="@/assets/images/empty.png"
      alt=""
    />
    <div class="hk-empty-tips">{{ tips }}</div>
    <div v-if="exitHandle" class="hk-empty-btnbox">
      <slot>
        <Button size="mini" class="hk-empty-btn" @click="doHandle">{{
          btnTxt
        }}</Button>
      </slot>
    </div>
  </div>
</template>
<style lang="scss">
.hk-empty-box {
  justify-content: center;
  align-items: center;
  position: fixed;
  z-index: 1;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -80%);
  .hk-empty-img {
    height: 100px;
    width: 100px;
  }
  .hk-empty-tips {
    font-weight: normal;
    font-size: 13px;
    color: #969696;
    text-align: center;
  }
  .hk-empty-btnbox {
    margin-top: 36px;
    .hk-empty-btn {
      font-size: 13px;
      color: #fff;
      font-weight: 500;
      width: 168px;
      height: 36px;
      border-radius: 4px;
      background-color: $mian-style-color;
      border: 0;
    }
  }
}
</style>
