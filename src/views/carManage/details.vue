<script setup lang="ts">
import dayjs from "dayjs";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import { reactive, ref, onMounted, inject } from "vue";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import ItemIconLabel from "@/components/ItemIconLable.vue";
import { useHkToast } from "@/hooks/useHkToast";
import { baseImgUrl } from "@/api/config";
import { usePageRoute } from "@/hooks/usePageRoute";
import { carRemoveApi } from "@/api/set";
import { usePromise } from "@/hooks/usePromise";
import { useCar } from "@/hooks/useCar";
import { usePageLoading } from "@/hooks/usePageLoading";

const { carPermission } = usePromise();
const { t } = useI18n();
const route = useRoute();
const { id, homeId } = route.query;
const { hkMessage } = useHkToast();
const { pushName, comeback, pageErrComeBack } = usePageRoute();
const { pageLoading, endPageLoading } = usePageLoading();
const confirmPopRef = ref<any>(null);
const previewImgRef = ref<any>(null);
const previewDataImgRef = ref<any>(null);
const { formData, getCarInfo } = useCar();
const isDel = ref(false);

const delCar = () => {
  confirmPopRef.value.taggleDialog(true);
};
const confirmDel = () => {
  carRemoveApi({
    carId: +(id as string),
    homeId: +formData.homeId,
  }).then((res) => {
    if (res.code === 0) {
      hkMessage("删除成功");
      comeback();
    } else {
      hkMessage(res.msg);
    }
  });
};

const toEditInfoCar = () => {
  pushName("HandleCar", { id, homeId });
};

const showPreviewImage = () => {
  if (!formData.photo) {
    return;
  }
  previewImgRef.value.taggleModal();
};

const showPreviewDataImage = (num: number) => {
  previewDataImgRef.value.taggleModal(num);
};

onMounted(() => {
  if (id) {
    getCarInfo(id, endPageLoading, false).catch((err) => {
      if (err.code === 60002) {
        isDel.value = true;
      } else {
        pageErrComeBack(err.code);
        hkMessage(err?.msg || err);
      }
    });
  }
});
</script>
<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    :containerClass="{
      'header-aux-box-gray': isDel,
    }"
  >
    <template #header>
      <HeaderTit title="车辆详情"></HeaderTit>
    </template>
    <div v-if="!isDel" class="add-home-box hk-flex hk-flex-col container-setPx">
      <div class="add-home-form">
        <BaseInfoItem class="pd-img" :label="t('base.pictrueTxt')">
          <Picture
            class="bi-info-img"
            :baseUrl="formData.photo"
            defaultImg="car"
            useThumbnail="small"
            org="avatar"
            @click="showPreviewImage"
          />
        </BaseInfoItem>
        <BaseInfoItem label="车牌">
          <div class="staff-details-info">{{ formData.carNo }}</div>
        </BaseInfoItem>
        <BaseInfoItem label="车辆型号">
          <div class="staff-details-info">{{ formData.carModel }}</div>
        </BaseInfoItem>
        <BaseInfoItem label="所属组织">
          <div class="staff-details-info">{{ formData.homeName }}</div>
        </BaseInfoItem>
        <BaseInfoItem label="国检有效期至">
          <div
            class="staff-details-info"
            :class="{
              ['pydtl-color-err']: dayjs(formData.annualTime).isBefore(
                dayjs().format('YYYY-MM-DD HH:mm:ss')
              ),
            }"
          >
            {{ formData.annualTime }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem label="保险有效期至">
          <div
            class="staff-details-info"
            :class="{
              ['pydtl-color-err']: dayjs(formData.carInsuranceTime).isBefore(
                dayjs().format('YYYY-MM-DD HH:mm:ss')
              ),
            }"
          >
            {{ formData.carInsuranceTime }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem label="到期保养时间">
          <div
            class="staff-details-info"
            :class="{
              ['pydtl-color-err']: dayjs(formData.maintenanceTime).isBefore(
                dayjs().format('YYYY-MM-DD HH:mm:ss')
              ),
            }"
          >
            {{ formData.maintenanceTime }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem label="到期保养里程">
          <div class="staff-details-info">
            {{ formData.mileage }}<span class="mileage-fd-extra">KM</span>
          </div>
        </BaseInfoItem>
        <div v-if="formData.pic.length" class="mpicture-info-item">
          <ItemIconLabel label="车辆资料" iconName="icon-pay-picture" />
          <div class="mpicture-info-img hk-flex">
            <img
              v-for="(item, index) in formData.pic"
              :key="index"
              loading="lazy"
              :src="baseImgUrl + item + '&spec=large&org=record'"
              @click="showPreviewDataImage(index)"
            />
          </div>
        </div>
      </div>
      <template v-if="carPermission">
        <div class="footer-aux-btmbox"></div>

        <div class="footer-btn-box">
          <BaseHandleBtn
            firBtnTxt="移除"
            secBtnTxt="编辑"
            @onFirBtnHandle="delCar"
            @onSecBtnHandle="toEditInfoCar"
          />
        </div>
      </template>
    </div>

    <div v-else>
      <HkEmpty tips="该车辆已移除" />
    </div>
    <ConfrimPopAgain
      ref="confirmPopRef"
      popClass="staff-details-dialog-box"
      :customFooter="true"
      @onConfirm="confirmDel"
    >
      <div class="staff-details-dialog">
        <div class="pd-dialog-content">
          确定移除车辆"{{ formData.carNo }}"吗？
        </div>
      </div>
    </ConfrimPopAgain>
    <PreviewImage
      ref="previewImgRef"
      :imageList="[baseImgUrl + formData.photo]"
    />
    <PreviewImage
      ref="previewDataImgRef"
      :imageList="formData.pic.map((item: string) => baseImgUrl + item)"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberDetails.scss";
.to-banding-tel {
  color: $mian-style-color;
}
.staff-details-info {
  &.pydtl-color-err {
    color: #e03121;
  }
}
</style>
