<script setup lang="ts" name="UploadImgBox">
import { useI18n } from "@/hooks/useI18n";
import HomeAvatar from "@/assets/images/default-home-avatar.png";
import CarAvatar from "@/assets/images/default-car-avatar.png";
import UserAvatar from "@/assets/images/default-user-avatar.png";
const props = withDefaults(
  defineProps<{
    iconColor?: string;
    defaultImg?: "user" | "home" | "car";
  }>(),
  {
    iconColor: "#999999",
    defaultImg: undefined,
  }
);
const { t } = useI18n();
const defaultImgMap = {
  user: UserAvatar,
  home: HomeAvatar,
  car: CarAvatar,
};
</script>
<template>
  <div class="form-upload-def loadImg-w-full loadImg-h-full">
    <div v-if="defaultImgMap[defaultImg]" class="form-upload-img">
      <img loading="lazy" :src="defaultImgMap[defaultImg]" alt="" />
    </div>
    <div class="form-upload-add">
      <SvgIcon iconClass="upload-img-plus" size="24" :color="iconColor" />
      <div class="form-upload-txt">{{ t("base.uploadImgTips") }}</div>
    </div>
  </div>
</template>
<style lang="scss">
.form-upload-def {
  position: relative;
  border-radius: 6px;
  .form-upload-img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: inherit;
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: inherit;
    }
  }
}
.loadImg-w-full {
  width: 100%;
}
.loadImg-h-full {
  height: 100%;
}
</style>
