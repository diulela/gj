<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { reactive, onMounted, ref, computed } from "vue";
import { useRoute } from "vue-router";
import { Field, Icon, Uploader, Button, ActionSheet } from "vant";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import ItemIconLabel from "@/components/ItemIconLable.vue";
import { carUpdateApi, carEnterApi } from "@/api/set";
import type { carParams } from "@/api/set/model";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageLoading } from "@/hooks/usePageLoading";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useCar } from "@/hooks/useCar";
import { useUserStore } from "@/stores/modules/user";
import { baseImgUrl } from "@/api/config";

const { pageLoading, endPageLoading } = usePageLoading();
const { t } = useI18n();
const fileList = ref<any>([]);
const fileIsRight = ref<boolean>(false);
const pictureList = ref<any>([]);
const pictureIsRight = ref<boolean>(false);
const route = useRoute();
const userStore = useUserStore();

const uploadImgRef = ref<any>(null);
const uploadPictureImgRef = ref<any>(null);
const dateSelectRef = ref<any>(null);
const dateInsSelectRef = ref<any>(null);
const dateTenSelectRef = ref<any>(null);

const saveLoading = ref<boolean>(false);
const { comeback, goback } = usePageRoute();
const { hkMessage } = useHkToast();
const { id } = route.query;
const { formData, getCarInfo } = useCar();
const btnDisable = computed(() => {
  return (
    !!formData.carNo &&
    !!formData.annualTime &&
    !!formData.carInsuranceTime &&
    !!formData.maintenanceTime &&
    !!formData.mileage
  );
});
const formatter = (value: string) => {
  const res = value.replace(/[^0-9.,]/g, "");
  let [int, dec] = res.split(".");
  if (Number(int) >= 1000000000) {
    int = int.slice(0, 9);
  }
  if (dec?.length > 2) {
    dec = dec.slice(0, 2);
  }
  return int + (dec ? "." + dec : "");
};
const doHandleTime = () => {
  dateSelectRef.value.taggleVisible(formData.annualTime);
};
const doCarInsHandleTime = () => {
  dateInsSelectRef.value.taggleVisible(formData.carInsuranceTime);
};
const doMilHandleTime = () => {
  dateTenSelectRef.value.taggleVisible(formData.maintenanceTime);
};
const changeTime = (
  data: any,
  key: "annualTime" | "maintenanceTime" | "carInsuranceTime"
) => {
  formData[key] = `${data[0]}-${data[1]}-${data[2]}`;
};
const changeIsLength = (val: boolean) => {
  fileIsRight.value = val;
};

const changePictureIsLength = (val: boolean) => {
  pictureIsRight.value = val;
};

const doUpdata = (avatar: string) => {
  const picture: string[] = uploadPictureImgRef.value.getValues();
  const params: carParams = {
    homeId: +formData.homeId,
    vehicleModel: formData.carModel,
    licensePlate: formData.carNo,
    photo: avatar,
    motTime: Math.floor(new Date(formData.annualTime).getTime() / 1000),
    insuranceTime: Math.floor(
      new Date(formData.carInsuranceTime).getTime() / 1000
    ),
    lastMaintenanceTime: Math.floor(
      new Date(formData.maintenanceTime).getTime() / 1000
    ),
    lastMaintenanceKilometers: +formData.mileage,
    pic: picture,
  };
  if (id) {
    params.carId = +id;
    if (!picture.length) {
      params.pic = [""];
    }
  }
  const api = id ? carUpdateApi : carEnterApi;
  api(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage(id ? "编辑成功" : "添加成功");
        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
const confirmSave = () => {
  saveLoading.value = true;
  const pathArr: string[] = uploadImgRef.value?.getValues();
  doUpdata(pathArr[0]);
};

const doHandleUpload = (e: any) => {
  uploadImgRef.value?.reuploadFile();
};

if (!id) {
  endPageLoading();
}

onMounted(async () => {
  if (id) {
    getCarInfo(id)
      .then((res: any) => {
        if (res.photo) {
          fileList.value = [
            { url: baseImgUrl + res.photo, baseUrl: res.photo },
          ];
        }
        if (res.pic) {
          pictureList.value = res.pic.map((item: string) => ({
            url: baseImgUrl + item,
            baseUrl: item,
          }));
        }
        pictureIsRight.value = true;
        fileIsRight.value = true;
      })
      .finally(() => {
        endPageLoading();
      });
  }
});
</script>
<template>
  <MainContainer
    :exitLoading="true"
    :pageLoading="pageLoading"
    containerClass="header-aux-box-gray"
  >
    <template #header>
      <HeaderTit :title="id ? '编辑车辆' : '添加车辆'"> </HeaderTit>
    </template>
    <div
      class="updata-staff-box handle-car-form hk-flex hk-flex-col container-setPx"
    >
      <div class="updata-staff-form">
        <BaseInfoItem
          class="pd-img"
          :label="t('base.pictrueTxt')"
          :isHaveRArrow="true"
          overlay
          @onOverlayClick="doHandleUpload"
        >
          <div class="personal-deatils-upimg">
            <UploadImg
              :isDelete="false"
              ref="uploadImgRef"
              :fileValues="fileList"
              :maxCount="1"
              defaultImg="car"
              useThumbnail="small"
              org="avatar"
              @onChangeIsLength="changeIsLength"
            />
          </div>
        </BaseInfoItem>
        <BaseInfoItem label="车牌" :isRequire="!id">
          <div v-if="id" class="info-no-input">
            {{ formData.carNo }}
          </div>
          <Field
            v-else
            v-model="formData.carNo"
            placeholder="请输入"
            maxlength="30"
          />
        </BaseInfoItem>
        <BaseInfoItem label="型号">
          <Field
            v-model="formData.carModel"
            placeholder="请输入"
            maxlength="30"
          />
        </BaseInfoItem>
        <BaseInfoItem label="所属组织" v-if="id">
          <div class="info-no-input">
            {{ formData.homeName }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem
          label="国检有效期至"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="doHandleTime"
        >
          <div @click.stop="doHandleTime">{{ formData.annualTime }}</div>
        </BaseInfoItem>
        <BaseInfoItem
          label="保险有效期至"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="doCarInsHandleTime"
        >
          <div @click.stop="doCarInsHandleTime">
            {{ formData.carInsuranceTime }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem
          label="到期保养时间"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="doMilHandleTime"
        >
          <div @click.stop="doMilHandleTime">
            {{ formData.maintenanceTime }}
          </div>
        </BaseInfoItem>
        <BaseInfoItem label="到期保养里程" :isRequire="true">
          <Field
            v-model="formData.mileage"
            placeholder="请输入"
            :formatter="formatter"
          >
            <template #extra>
              <span class="mileage-fd-extra">KM</span>
            </template>
          </Field>
        </BaseInfoItem>
        <div class="form-upload-img-box">
          <ItemIconLabel label="车辆资料" iconName="icon-pay-picture" />
          <div class="form-upload-img form-upload-car-data-img">
            <UploadImg
              ref="uploadPictureImgRef"
              :fileValues="pictureList"
              :maxCount="6"
              @onChangeIsLength="changePictureIsLength"
            />
          </div>
        </div>
      </div>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BtmSingleBtn
          :loading="saveLoading"
          :disable="btnDisable"
          :handleTxt="t('base.btn.save')"
          @onHandle="confirmSave"
        />
      </div>
    </div>
    <DateSelect
      ref="dateSelectRef"
      :maxLimit="new Date(2037, 11, 31)"
      @onChangeVal="
        (data: any) => {
          changeTime(data, 'annualTime');
        }
      "
    />
    <DateSelect
      ref="dateInsSelectRef"
      :maxLimit="new Date(2037, 11, 31)"
      @onChangeVal="
        (data: any) => {
          changeTime(data, 'carInsuranceTime');
        }
      "
    />
    <DateSelect
      ref="dateTenSelectRef"
      :maxLimit="new Date(2037, 11, 31)"
      @onChangeVal="
        (data: any) => {
          changeTime(data, 'maintenanceTime');
        }
      "
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
.handle-car-form {
  .handle-car-form-upmt {
    margin-top: 12px;
  }
  .form-upload-car-data-img {
    margin-top: 20px;
  }
}
</style>
