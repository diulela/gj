<script setup lang="ts" name="HkEmpty">
import { ref, onMounted, onActivated, onDeactivated } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import { Button } from "vant";
import { useGlobalData } from "@/hooks/useGlobalData";

const props = withDefaults(
  defineProps<{
    tips?: string;
    btnTxt?: string;
    exitHandle?: boolean;
  }>(),
  {
    tips: "欢迎使用，请先添加您的家~",
    btnTxt: "添加组织",
    exitHandle: false,
  }
);
const emits = defineEmits(["onHandle"]);
const showNoHome = ref<boolean>(false);
const isInitialLoad = ref<boolean>(true);
const userStore = useUserStore();
const router = useRouter();
const { getHomeNum } = useGlobalData();
const doHandle = () => {
  router.push({
    name: "AddHome",
  });
};
onActivated(async () => {
  if (!isInitialLoad.value) {
    showNoHome.value = false;
    await getHomeNum();
    const homeList: any[] = await userStore.homeSimple;
    showNoHome.value = homeList.length === 0;
  }
});
onDeactivated(() => {
  isInitialLoad.value = false;
});
onMounted(async () => {
  // const homeList = await userStore.getSimpleHomeLs
  await getHomeNum();
  const homeList: any[] = await userStore.homeSimple;
  showNoHome.value = homeList.length === 0;
});
</script>
<template>
  <div class="hk-nohome-center" v-if="showNoHome">
    <div class="hk-nohome-box hk-flex hk-flex-col">
      <img
        loading="lazy"
        class="hk-nohome-img"
        src="@/assets/images/add-member-empty.png"
        alt=""
      />
      <div class="hk-nohome-tips">{{ tips }}</div>
      <div class="hk-nohome-btnbox">
        <Button size="mini" class="hk-nohome-btn" @click="doHandle">{{
          btnTxt
        }}</Button>
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.hk-nohome-center {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1;
  .hk-nohome-box {
    transform: translateY(-30%);
    text-align: center;
    .hk-nohome-img {
      height: 120px;
      width: 120px;
      margin: 0 auto;
    }
    .hk-nohome-tips {
      font-weight: normal;
      font-size: 13px;
      color: #969696;
      text-align: center;
    }
    .hk-nohome-btnbox {
      margin-top: 36px;
      .hk-nohome-btn {
        width: 168px;
        height: 36px;
        border-radius: 4px;
        background-color: $mian-style-color;
        border: 0;
        .van-button__text {
          font-size: 13px;
          color: #fff;
          font-weight: 500;
        }
      }
    }
  }
}
</style>
