<script lang="ts" setup>
import { onMounted, ref, computed, watchEffect } from "vue";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import HeaderTit from "@/layout/HeaderTit.vue";
import HomeCardView from "./components/HomeCardView.vue";
import { updateHome } from "@/api/home";
import { ImAdapter } from "@/utils/im-adapter";
import { useConfigStore } from "@/stores/modules/config";
import { baseImgUrl } from "@/api/config";

const configStore = useConfigStore();
const auxBoxH = computed(() => configStore.systemHeight);
const isapp = ImAdapter.inApp();
const emit = defineEmits(["comeBack"]);
const props = withDefaults(
  defineProps<{
    bgimg?: string;
    customBack?: boolean;
  }>(),
  {
    bgimg: "",
    customBack: false,
  }
);

const saveLoading = ref<boolean>(false);
const { hkMessage } = useHkToast();
const { replacePath, getRoute } = usePageRoute();
const imgUrl = ref<string>(props.bgimg);

watchEffect(() => {
  if (props.bgimg) {
    imgUrl.value = props.bgimg + "&spec=large&org=back";
    const img = document.createElement("img");
    img.src = baseImgUrl + props.bgimg;
    img.onload = () => {
      imgUrl.value = img.src;
    };
  }
});

const confirmSave = () => {
  saveLoading.value = true;
  updateHome({
    background: props.bgimg,
  })
    .then((res) => {
      if (res.code === 0) {
        // hkMessage('设置首页背景墙成功')
        replacePath("/home");
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};

const comeBack = () => {
  emit("comeBack");
};

onMounted(() => {
  const {
    query: { bgimg },
  } = getRoute();
  if (bgimg) {
    imgUrl.value = bgimg as string;
  }
});
</script>

<template>
  <div
    class="applet-header-box"
    v-if="isapp"
    :style="{ height: `${auxBoxH}px` }"
  ></div>
  <HeaderTit :customBack="customBack" @onComeBack="comeBack" title="预览" />
  <div class="bg-preview-box">
    <HomeCardView :bgValue="imgUrl" />
    <div class="footer-aux-btmbox"></div>
    <div class="footer-btn-box hk-flex">
      <BtmSingleBtn
        :loading="saveLoading"
        :disable="!saveLoading"
        handleTxt="立即使用"
        @onHandle="confirmSave"
      />
    </div>
  </div>
</template>

<style lang="scss">
.applet-header-box {
  width: 100%;
  height: 44px;
}
.bg-preview-box {
  padding: 16px 8px;
}
</style>
