<script setup lang="ts" name="AppUploadImg">
import { ref, onMounted, onUnmounted, computed, watchEffect } from "vue";
import { Icon, Image as VanImage, Progress } from "vant";
import { materialUpload } from "@/api/upload";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { ImAdapter } from "@/utils/im-adapter.js";

const props = withDefaults(
  defineProps<{
    value?: any[];
    maxCount?: number;
    iconColor?: string;
  }>(),
  {
    maxCount: 1,
    iconColor: "#999999",
    value: () => [],
  }
);
const emits = defineEmits(["onChangeImg"]);
const fileList = ref<
  {
    url: string;
    file: any;
    serveUrl?: string;
    state?: string;
    index?: number;
    percent?: number;
  }[]
>([]);
watchEffect(() => {
  fileList.value = props.value.map((item) => ({
    ...item,
    state: "success",
    serveUrl: item.baseUrl,
  }));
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

const afterReadFile = () => {
  for (let i = 0, len = fileList.value.length; i < len; i++) {
    if (!fileList.value[i].serveUrl && fileList.value[i].state !== "failed") {
      fileList.value[i].index = i;
      uploadToServe(fileList.value[i]);
    }
  }
};
function getRandomInRange(min: number, max: number) {
  // 生成一个在[min, max]范围内的随机整数
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
const approach100 = (data: any) => {
  data.percent = 0;
  const targetValue = getRandomInRange(70, 95);
  const initialStep = 1; // 初始步长
  let step = initialStep;

  const intervalId = setInterval(() => {
    // 计算新的步长，使得接近100时递增速度变慢
    step = initialStep / (1 + data.percent / targetValue);
    data.percent += step;
    if (data.percent >= targetValue) {
      data.percent = targetValue;
      clearInterval(intervalId); // 清除定时器，停止递增
    }
  }, 100); // 每100毫秒递增一次
  return intervalId;
};
const uploadToServe = (data: any) => {
  data.deletable = false;
  (data.state = "uploading"), (data.percent = 0);
  const fileData = new FormData();
  fileData.append("file", data.file);
  const intervalTime = approach100(data);
  materialUpload(fileData)
    .then((res) => {
      if (res.code === 0) {
        data.percent = 100;
        setTimeout(() => {
          data.state = "success";
          const uploadArr = fileList.value.filter(
            (item) => item.state === "uploading"
          );
          if (!uploadArr.length) {
            emits("onChangeImg", true);
          }
        }, 100);
        data.serveUrl = res.data.path;
      } else {
        data.state = "failed";
        data.percent = 0;
      }
    })
    .catch(() => {
      data.state = "failed";
      data.percent = 0;
    })
    .finally(() => {
      data.deletable = true;
      clearInterval(intervalTime);
    });
};
const reloadUpload = (data: any) => {
  const currDataIdx = fileList.value.findIndex(
    (item) => item.index === data.index
  );
  uploadToServe(fileList.value[currDataIdx]);
};

const doFileupload = async () => {
  const res = await ImAdapter.camara(props.maxCount - fileList.value.length);
  (window as any).filedata = null;
  const fileData: any[] = res.file_paths;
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
  afterReadFile();
};
const delectSingleImg = () => {
  fileList.value = [];
  emits("onChangeImg", false);
};
const delectMoreImg = (num: number) => {
  fileList.value.splice(num, 1);
  if (!fileList.value.length) {
    emits("onChangeImg", false);
  }
};
const getValues = () => {
  const arr: any[] = [];
  fileList.value.forEach((item) => {
    if (item.serveUrl) {
      arr.push(item.serveUrl);
    }
  });
  return arr;
};
defineExpose({
  getValues,
});
onUnmounted(() => {
  if (isTime) {
    clearInterval(isTime);
    isTime = null;
  }
});
</script>
<template>
  <div class="app-upload-img-box hk-flex">
    <template v-if="maxCount > 1">
      <div class="app-preview" v-for="(item, index) in fileList" :key="index">
        <div class="single-preview-dev">
          <div
            class="app-preview-delete hk-flex"
            @click.stop="delectMoreImg(index)"
          >
            <Icon name="cross" color="#fff" />
          </div>
          <VanImage fit="cover" :src="item.url" />
          <div class="app-preview-poi">
            <div
              class="img-upload-state-box"
              v-if="item.state === 'uploading' || item.state === 'failed'"
            >
              <div
                class="img-upload-progress"
                v-if="item.state === 'uploading'"
              >
                <Progress
                  :percentage="item.percent || 0"
                  :show-pivot="false"
                  stroke-width="3"
                  track-color="rgba(0,0,0,0.4)"
                  color="rgba(255,255,255,0.85)"
                />
              </div>
              <div
                v-if="item.state === 'failed'"
                class="img-upload-state-fail hk-flex hk-flex-col hk-items-center"
                @click.stop="reloadUpload(item)"
              >
                <SvgIcon
                  class="reload-icon-box"
                  iconClass="reload-icon"
                  color="#fff"
                />
                <div>上传失败，请重试！</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
    <div
      class="app-upload-img app-preview"
      @click="doFileupload"
      v-if="isShowUpdataBtn"
    >
      <div
        class="single-preview-dev"
        v-if="fileList.length > 0 && maxCount === 1"
      >
        <div class="app-preview-delete hk-flex" @click.stop="delectSingleImg">
          <Icon name="cross" color="#fff" />
        </div>
        <VanImage fit="cover" :src="fileList[0].url" />
        <div class="app-preview-poi">
          <div
            class="img-upload-state-box"
            v-if="
              fileList[0].state === 'uploading' ||
              fileList[0].state === 'failed'
            "
          >
            <div
              class="img-upload-progress"
              v-if="fileList[0].state === 'uploading'"
            >
              <Progress
                :percentage="fileList[0].percent || 0"
                :show-pivot="false"
                stroke-width="3"
                track-color="rgba(0,0,0,0.4)"
                color="rgba(255,255,255,0.85)"
              />
            </div>
            <div
              v-if="fileList[0].state === 'failed'"
              class="img-upload-state-fail hk-flex hk-flex-col hk-items-center"
              @click.stop="reloadUpload(fileList[0])"
            >
              <SvgIcon
                class="reload-icon-box"
                iconClass="reload-icon"
                color="#fff"
              />
              <div>上传失败，请重试！</div>
            </div>
          </div>
        </div>
      </div>
      <UploadImgBox :iconColor="iconColor" v-else />
    </div>
  </div>
</template>
<style lang="scss">
.personal-deatils-upimg {
  &.app-upload-img-box {
    .app-preview {
      height: 32px;
      width: 32px;
      margin: 0;
      border-radius: 4px;
      max-width: 32px;
    }
  }
  .img-upload-state-box {
    .img-upload-progress {
      bottom: 4px;
      left: 4px;
      right: 4px;
    }
    .img-upload-state-fail {
      div {
        display: none;
      }
    }
  }
  .single-preview-dev {
    .app-preview-delete {
      display: none;
    }
  }
  .form-upload-def {
    .form-upload-add {
      display: none;
    }
  }
}
.app-upload-img-box {
  flex-wrap: wrap;
  .app-preview {
    height: 112px;
    width: 112px;
    margin: 0 4px 4px 0;
    border-radius: 6px;
    max-width: calc((100% - 12px) / 3);
    overflow: hidden;
    background-color: #f5f5f5;
    position: relative;
    &:nth-child(3n) {
      margin-right: 0;
    }
  }
}
.app-preview-poi {
  position: absolute;
  left: 0;
  bottom: 0;
  right: 0;
  top: 0;
  z-index: 8;
}
.single-preview-dev {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  img {
    height: 100%;
    width: 100%;
    object-fit: cover;
    -o-object-fit: cover;
  }
  .van-image {
    height: 100%;
    width: 100%;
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
    z-index: 9;
  }
}
.app-upload-img {
  position: relative;
  border-radius: 6px;
  .form-upload-add {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    .form-upload-txt {
      margin-top: 6px;
      font-size: 12px;
      color: #999999;
      white-space: nowrap;
    }
  }
}
.img-upload-state-box {
  height: 100%;
  width: 100%;
  position: relative;
  background-color: rgba(0, 0, 0, 0.2);
  .img-upload-progress {
    position: absolute;
    bottom: 12px;
    left: 16px;
    right: 16px;
    z-index: 2;
  }
  .img-upload-state-fail {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 2;
    .reload-icon-box {
      width: 22px !important;
      height: 22px !important;
    }
    div {
      font-size: 10px;
      line-height: 1;
      color: #fff;
      text-align: center;
      margin-top: 6px;
      white-space: nowrap;
    }
  }
}
</style>
