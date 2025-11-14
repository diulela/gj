<script setup lang="ts" name="Picture">
import { ref, watchEffect } from "vue";
import { baseImgUrl } from "@/api/config";
import errorImg from "@/assets/images/error-defimg.png";
import HomeAvatar from "@/assets/images/default-home-avatar.png";
import CarAvatar from "@/assets/images/default-car-avatar.png";
import UserAvatar from "@/assets/images/default-user-avatar.png";
import TimeAvatar from "@/assets/images/ask-for-leave.png";
import Bulletin from "@/assets/images/notice-icon.png";

const props = withDefaults(
  defineProps<{
    baseUrl: string;
    fitTp?: "contain" | "fill" | "cover";
    isPrefix?: boolean;
    defaultImg?: "home" | "car" | "user" | "bulletin";
    loading?: "lazy" | "eager";
    useThumbnail?: "small" | "medium" | "large";
    org?: "avatar" | "record";
  }>(),
  {
    baseUrl: "",
    fitTp: "cover",
    isPrefix: true,
    defaultImg: undefined,
    loading: "lazy",
    useThumbnail: undefined,
    org: undefined,
  }
);

const defaultImgMap = {
  home: HomeAvatar,
  car: CarAvatar,
  user: UserAvatar,
  time: TimeAvatar,
  bulletin: Bulletin,
};

const srclink = ref<string>("");
const imgError = () => {
  srclink.value =
    defaultImgMap[props.defaultImg as keyof typeof defaultImgMap] || errorImg;
};

watchEffect(() => {
  if (!props.baseUrl) {
    srclink.value =
      defaultImgMap[props.defaultImg as keyof typeof defaultImgMap] || errorImg;
    return;
  }

  const thumbnail = props.useThumbnail
    ? props.baseUrl.includes("?")
      ? `&spec=${props.useThumbnail}&org=${props.org}`
      : `?spec=${props.useThumbnail}&org=${props.org}`
    : "";
  if (props.isPrefix) {
    srclink.value = baseImgUrl + props.baseUrl + thumbnail;
  } else {
    srclink.value = props.baseUrl + thumbnail;
  }
});
</script>

<template>
  <img
    class="img-comp-box"
    :data-src="props.isPrefix ? baseImgUrl + props.baseUrl : props.baseUrl"
    :class="`fit-${fitTp}`"
    :src="srclink"
    @error="imgError"
    alt=""
    :loading="loading"
  />
</template>

<style lang="scss">
.img-comp-box {
  height: 100%;
  width: 100%;
  display: block;
  &.fit-contain {
    object-fit: contain;
    -o-object-fit: contain;
  }
  &.fit-fill {
    object-fit: fill;
    -o-object-fit: fill;
  }
  &.fit-cover {
    object-fit: cover;
    -o-object-fit: cover;
  }
}
</style>
