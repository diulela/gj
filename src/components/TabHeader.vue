<script setup lang="ts" name="TabHeader">
import { ref, watchEffect } from "vue";
import HeaderEle from "@/layout/HeaderTit.vue";
import { Tab, Tabs } from "vant";

const props = withDefaults(
  defineProps<{
    curValue: any;
    exitComeback?: boolean;
    tabConetnt: { title: string; value: any }[];
  }>(),
  {
    curValue: "",
    exitComeback: true,
    tabConetnt: () => [],
  }
);
const emits = defineEmits(["onChange"]);
const active = ref<any>("");
watchEffect(() => {
  active.value = props.curValue;
});
const changTab = (name: string) => {
  emits("onChange", name);
};
</script>
<template>
  <HeaderEle :haveLiftEle="exitComeback">
    <div class="header-tab-box">
      <Tabs v-model:active="active" @change="changTab">
        <Tab
          :title="item.title"
          :name="item.value"
          v-for="item in tabConetnt"
          :key="item.value"
        />
      </Tabs>
    </div>
  </HeaderEle>
</template>
<style lang="scss">
.header-tab-box {
  .van-tabs--line {
    .van-tabs__wrap {
      height: 35px;
    }
  }
  .van-tab {
    padding: 0 14px;
    color: #0d0d0d;
    font-size: 14px;
    font-weight: 500;
    line-height: 22px;
  }
  .van-tabs__line {
    background-color: #f58933;
    height: 2px;
  }
  .van-tabs__nav {
    background-color: transparent;
  }
}
</style>
