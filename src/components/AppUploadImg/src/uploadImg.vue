<script setup lang="ts" name="uploadImg">
import { onMounted, ref, watchEffect } from "vue";
import { Uploader, Icon, Progress, Circle } from "vant";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { useHkToast } from "@/hooks/useHkToast";
import { materialUpload } from "@/api/upload";

const props = withDefaults(
  defineProps<{
    fileValues?: any[];
    maxCount?: number;
    iconColor?: string;
    isDelete?: boolean;
    defaultImg?: "user" | "home" | "car";
    progressWidth?: number | string;
    // 图片规格
    useThumbnail?: "small" | "medium" | "large" | "back";
    org?: "avatar" | "record";
  }>(),
  {
    fileValues: () => [],
    maxCount: 1,
    isDelete: true,
    defaultImg: undefined,
    progressWidth: 70,
    useThumbnail: "large",
    org: "record",
  }
);
const uploaderRef = ref<any>(null);
const emits = defineEmits(["onChangeIsLength", "onDelFile"]);
const { hkMessage } = useHkToast();
const fileList = ref<any[]>([]);
watchEffect(() => {
  if (props.fileValues.length) {
    fileList.value = props.fileValues.map((item) => ({
      state: "success",
      serveUrl: item.baseUrl,
      url: item.url.includes("?")
        ? item.url + `&spec=${props.useThumbnail}&org=${props.org}`
        : item.url + `?spec=${props.useThumbnail}&org=${props.org}`,
      urlOrg: item.url,
      // 添加文件类型信息，让 Vant 识别为图片
      type: "image",
      name: "image.jpg", // 给一个默认的图片文件名
      isImage: true, // 明确标识为图片
    }));
  }
});
const afterReadFile = () => {
  for (let i = 0, len = fileList.value.length; i < len; i++) {
    if (!fileList.value[i].serveUrl && fileList.value[i].state !== "failed") {
      fileList.value[i].index = i;
      console.log("===afterReadFile", fileList.value[i]);
      uploadToServe(fileList.value[i]);
    }
  }
};
const fileSizeErrorTips = (file: any) => {
  if (file.size > 20 * 1024 * 1024) {
    hkMessage("图片上传大小不能超过20M");
    return true;
  } else {
    return false;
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
            emits("onChangeIsLength", true);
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
const deleteImgFile = (data: any) => {
  if (!fileList.value.length) {
    emits("onChangeIsLength", false, data);
  }
  emits("onDelFile", data);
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
const addImgFile = (data: any[]) => {
  const arr = data.map((item) => ({
    state: "success",
    serveUrl: item.baseUrl,
    url: item.url.includes("?")
      ? item.url + `&spec=${props.useThumbnail}&org=${props.org}`
      : item.url + `?spec=${props.useThumbnail}&org=${props.org}`,
    urlOrg: item.url,
    price: item.price,
    resNum: item.resNum,
    timeId: item.timeId,
    // 添加文件类型信息，让 Vant 识别为图片
    type: "image",
    name: "image.jpg", // 给一个默认的图片文件名
    isImage: true, // 明确标识为图片
  }));
  fileList.value.push(...arr);
};

// 处理图片加载错误
const handleImageError = (event: Event) => {
  console.warn("图片加载失败:", event);
  // 可以在这里设置默认图片或其他处理逻辑
};

defineExpose({
  getValues,
  addImgFile,
  getFileList: () =>
    fileList.value.map((item) => ({
      ...item,
      url: item.urlOrg,
    })),
  chooseFile: () => uploaderRef.value?.chooseFile(),
  reuploadFile: (index?: number) => uploaderRef.value?.reuploadFile(index ?? 0),
});
</script>

<template>
  <Uploader
    ref="uploaderRef"
    :max-count="maxCount"
    :reupload="maxCount === 1"
    :multiple="maxCount > 1"
    v-model="fileList"
    :max-size="fileSizeErrorTips"
    :after-read="afterReadFile"
    @delete="deleteImgFile"
    :preview-options="{
      images: fileList.map((item) => item.urlOrg || item.url || item.objectUrl),
    }"
  >
    <template #preview="data">
      <!-- 自定义预览模板，强制显示为图片 -->
      <div class="van-uploader__preview">
        <img
          :src="
            data.url.includes('?')
              ? data.url + `&spec=${useThumbnail}&org=${org}`
              : data.url + `?spec=${useThumbnail}&org=${org}`
          "
          loading="lazy"
          class="van-uploader__preview-image"
          @error="handleImageError"
        />
      </div>
    </template>
    <template #preview-delete="data">
      <div
        class="cus-preview-delete hk-flex"
        v-if="isDelete"
        @click="deleteImgFile(data)"
      >
        <Icon name="cross" color="#fff" />
      </div>
    </template>
    <template #preview-cover="data">
      <!-- 上传状态覆盖层 -->
      <div
        class="img-upload-state-box"
        v-if="data.state === 'uploading' || data.state === 'failed'"
      >
        <div class="img-upload-progress" v-if="data.state === 'uploading'">
          <Circle
            :current-rate="data.percent || 0"
            :show-pivot="false"
            :stroke-width="progressWidth"
            layer-color="rgba(0,0,0,0.4)"
            color="rgba(255,255,255,0.85)"
          />
        </div>
        <div
          v-if="data.state === 'failed'"
          class="img-upload-state-fail hk-flex hk-flex-col hk-items-center"
          @click.stop="reloadUpload(data)"
        >
          <SvgIcon
            class="reload-icon-box"
            iconClass="reload-icon"
            color="#fff"
          />
          <div>上传失败，请重试！</div>
        </div>
      </div>
    </template>
    <UploadImgBox :iconColor="iconColor" :defaultImg="defaultImg" />
  </Uploader>
</template>

<style lang="scss">
.personal-deatils-upimg {
  .img-upload-state-box {
    .img-upload-progress {
      width: 80%;
      height: 80%;
      position: absolute;
      top: 50%;
      left: 50%;
      bottom: unset;
      right: unset;
      .van-circle {
        width: 100% !important;
        height: 100% !important;
      }
    }
    .img-upload-state-fail {
      div {
        display: none;
      }
    }
  }
}
.img-upload-state-box {
  height: 100%;
  width: 100%;
  position: relative;
  background-color: rgba(0, 0, 0, 0.4);
  .img-upload-progress {
    width: 70%;
    height: 70%;
    position: absolute;
    top: 50%;
    left: 50%;
    bottom: unset;
    right: unset;
    transform: translate(-50%, -50%);
    z-index: 2;
    .van-circle {
      width: 100% !important;
      height: 100% !important;
    }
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
