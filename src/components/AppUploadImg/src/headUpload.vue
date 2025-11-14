<script setup lang="ts" name="AppUploadHead">
import { ref, onUnmounted, computed, watchEffect } from "vue";
import { Icon } from "vant";
import { useI18n } from "@/hooks/useI18n";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { ImAdapter } from "@/utils/im-adapter.js";

const props = withDefaults(
  defineProps<{
    value: any[];
    maxCount?: number;
  }>(),
  {
    maxCount: 1,
    value: () => [],
  }
);
const { t } = useI18n();
const emits = defineEmits(["onChangeImg"]);
const fileList = ref<{ url: string; file: any }[]>([]);
watchEffect(() => {
  fileList.value = props.value;
});
const isShowUpdataBtn = computed(() => {
  if (props.maxCount > 1) {
    if (fileList.value.length < props.maxCount) {
      return true;
    } else {
      return false;
    }
  } else {
    return true;
  }
});
let isTime: any = null;
//转Base64
const data64toFile = (base64URL: string) => {
  const arr: any[] = base64URL.split(",");
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};
const changeImg = () => {
  emits("onChangeImg", fileList.value);
};
const doFileupload = () => {
  ImAdapter.camara(props.maxCount - fileList.value.length);
  let timeIndex = 0;
  isTime = setInterval(() => {
    timeIndex += 100;
    if (timeIndex > 10000) {
      clearInterval(isTime);
      return;
    }
    if ((window as any).filedata?.file_paths) {
      clearInterval(isTime);
      let fileData: any[] = (window as any).filedata.file_paths;
      fileData.forEach(async (element) => {
        let imgsrc = "data:image/png;base64," + element.data;
        const imgfile = data64toFile(imgsrc);
        if (props.maxCount > 1) {
          fileList.value.push({
            url: imgsrc,
            file: imgfile,
          });
        } else {
          fileList.value = [
            {
              url: imgsrc,
              file: imgfile,
            },
          ];
        }
      });
      changeImg();
      (window as any).filedata = null;
    }
  }, 100);
};
const delectSingleImg = () => {
  fileList.value = [];
  changeImg();
};
const delectMoreImg = (num: number) => {
  fileList.value.splice(num, 1);
  changeImg();
};
onUnmounted(() => {
  if (isTime) {
    clearInterval(isTime);
    isTime = null;
  }
});
</script>
<template>
  <div class="app-upload-head-box hk-flex">
    <div class="app-upload-head" @click="doFileupload" v-if="isShowUpdataBtn">
      <div
        class="uphead-preview-dev"
        v-if="fileList.length > 0 && maxCount === 1"
      >
        <div class="app-preview-delete hk-flex" @click.stop="delectSingleImg">
          <Icon name="cross" color="#fff" />
        </div>
        <img loading="lazy" :src="fileList[0].url" alt="" />
      </div>
      <div class="si-upload-def" v-else>
        <div class="si-upload-add hk-flex hk-items-center">
          <div class="si-upload-txt">{{ t("base.uploadImgTips") }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.app-upload-head-box {
  justify-content: center;
  .uphead-preview-dev {
    height: 100px;
    width: 100px;
    border-radius: 100%;
    background-color: rgb(208, 208, 208);
    overflow: hidden;
    position: relative;
    img {
      height: 100%;
      width: 100%;
      object-fit: cover;
      -o-object-fit: cover;
    }
    .app-preview-delete {
      height: 16px;
      width: 16px;
      background-color: rgba(0, 0, 0, 0.5);
      border-radius: 100%;
      justify-content: center;
      align-items: center;
      position: absolute;
      top: 6px;
      right: 6px;
    }
  }
  .si-upload-def {
    height: 100px;
    width: 100px;
    border-radius: 100%;
    background-color: rgb(208, 208, 208);
    overflow: hidden;
    .si-upload-add {
      height: 100%;
      width: 100%;
      background-image: url(@/assets/mr-head.png);
      background-size: 100%;
      .si-upload-txt {
        width: 100%;
        text-align: center;
        font-size: 14px;
        color: #fff;
      }
    }
  }
  .van-uploader__preview {
    height: 100px;
    width: 100px;
    margin: 0;
    .van-uploader__preview-image {
      width: 100%;
      height: 100%;
      border-radius: 100%;
    }
  }
  .van-uploader__preview-delete {
    top: 8px;
    right: 10px;
  }
  .si-preview-delete {
    border-radius: 100%;
    height: 16px;
    width: 16px;
    text-align: center;
    line-height: 16px;
    background-color: rgba(0, 0, 0, 0.7);
  }
}
</style>
