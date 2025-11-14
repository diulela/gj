<script setup lang="ts" name="InfoItemImg">
import { Image, Loading } from "vant";
import { baseImgUrl } from "@/api/config";
import errorDefimg from "@/assets/images/error-defimg.png";

withDefaults(
  defineProps<{
    imgUrl: string;
    lazy?: boolean;
  }>(),
  {
    imgUrl: "",
    lazy: false,
  }
);

const handleImageError = (event: any) => {
  event.target.src = errorDefimg;
};
</script>
<template>
  <Image :src="baseImgUrl + imgUrl" @error="handleImageError" :lazy-load="lazy">
    <template v-slot:loading>
      <Loading type="spinner" size="20" />
    </template>
  </Image>
</template>
