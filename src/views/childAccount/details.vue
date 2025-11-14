<script setup lang="ts">
import { useRoute } from "vue-router";
import { reactive, ref, onMounted, inject, computed } from "vue";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { memberInfo } from "@/api/home";
import { removeMember } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import { baseImgUrl } from "@/api/config";
import dayjs from "dayjs";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePageLoading } from "@/hooks/usePageLoading";

const { pageLoading, endPageLoading } = usePageLoading();
const { t } = useI18n();
const route = useRoute();
const { id } = route.query;
const loading = ref<boolean>(true);
const { hkMessage } = useHkToast();
const { pushName, comeback } = usePageRoute();
const previewImgRef = ref<any>(null);
const confirmPopRef = ref<any>(null);
const formData = reactive({
  nickname: "",
  avatar: "",
  birthday: "",
  createTime: 0,
  contactInformation: "",
});
const getMemberInfo = (cb?: any) => {
  memberInfo({
    identifyId: +(id as string),
  })
    .then((res) => {
      if (res.code === 0) {
        formData.avatar = res.data.avatar;
        formData.nickname = res.data.nickname;
        formData.createTime = res.data.joinTime || 0;
        formData.birthday = res.data.birthday;
        formData.contactInformation = res.data.contactInformation;
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      loading.value = false;
      cb && cb();
    });
};
const toEditInfo = () => {
  pushName("ChildAccountEdit", { id });
};
const showPreviewImage = () => {
  if (!formData.avatar) return;
  previewImgRef.value.taggleModal();
};

const handleDel = () => {
  confirmPopRef.value.taggleDialog(true);
};
const confirmDel = () => {
  removeMember({
    identifyId: +(id as string),
  }).then((res) => {
    if (res.code === 0) {
      hkMessage("移除成功");
      comeback();
    } else {
      hkMessage(res.msg);
    }
  });
};

onMounted(() => {
  getMemberInfo(endPageLoading);
});
</script>
<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    containerClass="header-aux-box-gray  user-info-container"
  >
    <div class="hk-flex hk-flex-col container-setPx user-info-content">
      <div class="form-items-bottom-line">
        <BaseInfoItem class="pd-img" label="头像">
          <Picture
            :baseUrl="formData.avatar"
            :isPrefix="true"
            defaultImg="user"
            class="bi-info-img"
            useThumbnail="small"
            org="avatar"
            @click="showPreviewImage"
          />
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.nameTxt')">
          <div class="hk-one-line">
            {{ formData.nickname }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem label="生日">
          {{ formData.birthday }}
        </BaseInfoItem>
        <BaseInfoItem :label="t('base.telNotxt')">
          <div class="staff-details-info" v-if="formData.contactInformation">
            {{ formData.contactInformation }}
          </div>
          <template v-else>
            <div class="to-banding-tel" @click="pushName('BindingTel')">
              {{ loading ? "" : "绑定手机" }}
            </div>
          </template>
        </BaseInfoItem>
        <BaseInfoItem label="创建时间">
          {{ dayjs(formData.createTime * 1000).format("YYYY-MM-DD HH:mm") }}
        </BaseInfoItem>
      </div>
      <div class="footer-btn-box">
        <BaseHandleBtn
          firBtnTxt="移除"
          secBtnTxt="编辑"
          @onFirBtnHandle="handleDel"
          @onSecBtnHandle="toEditInfo"
        />
      </div>
    </div>
    <PreviewImage
      ref="previewImgRef"
      :imageList="[baseImgUrl + formData.avatar]"
    />

    <ConfrimPopAgain
      ref="confirmPopRef"
      :customFooter="true"
      @onConfirm="confirmDel"
      width="70%"
    >
      <div class="user-dialog-content-box">确定移除该人员</div>
    </ConfrimPopAgain>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/userInfo.scss";
</style>
