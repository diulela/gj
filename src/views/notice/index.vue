<script lang="ts" setup>
import { ref, onMounted, computed } from "vue";
import { Field } from "vant";
import { baseImgUrl } from "@/api/config";
import { usePageLoading } from "@/hooks/usePageLoading";
// import { usePromise } from "@/hooks/usePromise";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import {
  noticeInfoApi,
  noticeUpdateApi,
  emptyNoticeApi,
  noticeReadApi,
} from "@/api/home";

const { pageLoading, endPageLoading } = usePageLoading();
const { pushName } = usePageRoute();
// const { isStaff } = usePromise();
const { hkMessage } = useHkToast();

const previewImgRef = ref<any>(null);
const confirmPopRef = ref<any>(null);
const uploadPictureImgRef = ref<any>(null);

const saveLoading = ref<boolean>(false);
const isEdit = ref<boolean>(false);
const content = ref<string>("");
const photos = ref<any[]>([]);
const isEmpty = ref<boolean>(true);

const disabled = computed(() => {
  return !content.value.trim();
});

const getNoticeInfo = async () => {
  const res = await noticeInfoApi();
  if (res.code === 0) {
    content.value = res.data.content;
    isEmpty.value = !res.data.isHaveAnnouncement;
    photos.value = res.data.photos;
    if (isEmpty.value) {
      isEdit.value = true;
    }
    if (res.data.photos.length) {
      photos.value = res.data.photos.map((item: string) => ({
        url: baseImgUrl + item,
        baseUrl: item,
      }));
    }
    readNotice(res.data.isRead);
  }
};

const readNotice = (isRead: boolean) => {
  if (!isRead) {
    noticeReadApi();
  }
};

const updateFn = async () => {
  saveLoading.value = true;
  const picture: string[] =
    uploadPictureImgRef.value?.getValues() || photos.value;
  const res = await noticeUpdateApi({
    content: content.value,
    photos: picture,
  });
  saveLoading.value = false;
  return res;
};

const clearFn = () => {
  confirmPopRef.value.taggleDialog(true);
};

const confirmClearFn = async () => {
  content.value = "";
  photos.value = [];
  const res = await emptyNoticeApi();
  if (res.code === 0) {
    hkMessage("清空成功");
    confirmPopRef.value.taggleDialog(false);
    pushName("Home");
  } else {
    hkMessage(res.msg || "清空失败");
  }
};

const confirmSave = async () => {
  const res = await updateFn();
  if (res.code === 0) {
    hkMessage("发布成功");
    pushName("Home");
  } else {
    hkMessage(res.msg || "发布失败");
  }
};

const showPreviewDataImage = (num: number) => {
  previewImgRef.value.taggleModal(num);
};

const handleEdit = () => {
  isEdit.value = true;
};

onMounted(async () => {
  await getNoticeInfo();
  endPageLoading();
});
</script>

<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <div class="notice-page-content">
      <template v-if="!isEdit">
        <div class="notice-content-title">
          {{ content }}
        </div>
        <div v-if="photos.length" class="mpicture-info-item">
          <div class="mpicture-info-img hk-flex">
            <img
              v-for="(item, index) in photos"
              :key="index"
              loading="lazy"
              :src="item.url + '&spec=large&org=record'"
              @click="showPreviewDataImage(index)"
            />
          </div>
        </div>
      </template>
      <template v-else>
        <Field
          class="notice-content-field"
          v-model="content"
          type="textarea"
          placeholder="请输入你的公告内容..."
          rows="1"
          autosize
          maxlength="300"
        />
        <div class="form-upload-img-box">
          <div class="form-upload-img form-upload-car-data-img">
            <UploadImg
              ref="uploadPictureImgRef"
              :fileValues="photos"
              :maxCount="6"
            />
          </div>
        </div>
      </template>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BaseHandleBtn
          v-if="!isEdit"
          firBtnTxt="清空"
          secBtnTxt="编辑"
          @onFirBtnHandle="clearFn"
          @onSecBtnHandle="handleEdit"
        />
        <BtmSingleBtn
          v-if="isEdit"
          :disable="!disabled"
          :loading="saveLoading"
          handleTxt="发布"
          @onHandle="confirmSave"
        />
      </div>
    </div>

    <ConfrimPopAgain
      ref="confirmPopRef"
      popClass="notice-details-dialog-box"
      :customFooter="true"
      @onConfirm="confirmClearFn"
    >
      <div class="notice-details-dialog">
        <div class="pd-dialog-content">确定清空公告？</div>
      </div>
    </ConfrimPopAgain>

    <PreviewImage
      ref="previewImgRef"
      :imageList="photos.map((item: any) => item.url)"
    />
  </MainContainer>
</template>

<style lang="scss">
@use "@/assets/css/userInfo.scss";
.notice-page-content {
  padding: 20px 12px 20px 20px;
  font-size: 14px;
  line-height: 1.4;
  .notice-content-title {
    margin-bottom: 20px;
    white-space: break-spaces;
    word-break: break-all;
  }
  .notice-content-field {
    padding: 0;
    margin-bottom: 20px;
    .van-field__control {
      font-size: 14px;
      line-height: 1.4;
    }

    &::after {
      content: none;
    }
  }
  .mpicture-info-item .mpicture-info-img {
    margin-top: 0;
  }
  .form-upload-img-box {
    .form-upload-img .van-uploader__preview,
    .van-uploader__input-wrapper {
      width: 109px;
      height: 109px;
      .van-uploader__preview-image {
        width: 100%;
        height: 100%;
      }
    }
  }
}
.notice-details-dialog-box {
  &.van-dialog {
    width: 240px;
  }
}
.notice-details-dialog {
  padding: 20px 24px;

  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0d0d0d;
    text-align: center;
    p {
      margin: 12px 0 0;
      font-size: 12px;
      color: #e03121;
      font-weight: 500;
    }
  }
}
</style>
