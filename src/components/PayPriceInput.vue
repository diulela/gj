<script lang="ts" setup name="PayPriceInput">
import { ref } from "vue";
import { useAiReco } from "@/hooks/useAiReco";
import { Loading } from "vant";
import { useHkToast } from "@/hooks/useHkToast";

const { hkMessage } = useHkToast();
const props = withDefaults(
  defineProps<{
    color: "green" | "red" | "blue";
    HasBtn?: boolean;
  }>(),
  {
    color: "green",
    HasBtn: false,
  }
);
const emits = defineEmits(["onAiRecoSuccess"]);
const imgInputRef = ref<any>(null);
// ai识别
const { identifyLoading, imgFileChange } = useAiReco();

const uploadFileToVeri = (v: any) => {
  imgFileChange(v)
    .then((res) => {
      imgInputRef.value.value = "";
      emits("onAiRecoSuccess", res);
    })
    .catch((err) => {
      hkMessage(err.msg);
    });
};
</script>

<template>
  <div
    class="pay-price-input hk-flex hk-items-center hk-jbetween"
    :class="[color, HasBtn ? '' : 'no-reco-btn']"
  >
    <div>
      <slot></slot>
    </div>

    <div class="pic-reco-box hk-flex hk-items-center hk-flex-col" v-if="HasBtn">
      <img
        v-if="!identifyLoading"
        loading="lazy"
        src="@/assets/images/pic-reco-icon.png"
        alt=""
      />
      <Loading v-else size="14" color="#25D4D0" />
      <span>{{ identifyLoading ? "AI识别中" : "AI识别" }}</span>
      <input
        ref="imgInputRef"
        type="file"
        accept="image/*"
        name="image"
        @change="uploadFileToVeri"
      />
    </div>
  </div>
</template>

<style lang="scss">
@use "@/assets/css/priceInputSty.scss";
</style>
