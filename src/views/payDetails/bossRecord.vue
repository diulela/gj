<script setup lang="ts">
import { ref, reactive, onMounted, computed } from "vue";
import HeaderEle from "@/layout/HeaderTit.vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { useRoute } from "vue-router";
import { Field, Icon, Uploader } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { updateApplyApi } from "@/api/imprest";
import { useHkToast } from "@/hooks/useHkToast";
import { getImprestState } from "@/utils";
import { useConfigStore } from "@/stores/modules/config";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePayDetails } from "@/hooks/usePayDetails";
import { FormatPriceNum } from "@/utils/index";
import { useUserStore } from "@/stores/modules/user";
import FeeTypePop from "@/components/FeeTypePop.vue";
import { materialUpload } from "@/api/upload";
import dayjs from "dayjs";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { ImAdapter } from "@/utils/im-adapter";
import { useGlobalData } from "@/hooks/useGlobalData";

const { comeback } = usePageRoute();
const route = useRoute();
// const isapp = ImAdapter.inApp();
const isapp = false;
const { id, homeId } = route.query;
const { hkMessage } = useHkToast();
const { getCostType } = useGlobalData();
const userStore = useUserStore();
const configStore = useConfigStore();
const optionsData = ref<any[]>([]);
const saveLoading = ref<boolean>(false);
const { applyInfo, getApplyDetails, fileList, baseImgUrl } = usePayDetails();
const feeTypePopRef = ref<any>(null);
const timeSelectRef = ref<any>(null);
const fileIsRight = ref<boolean>(true);
const uploadImgRef = ref<any>(null);

const { t } = useI18n();

const showTimeSelect = (tp: number) => {
  timeSelectRef.value.taggleVisible();
};
const btnDisable = computed(() => {
  return !!applyInfo.price.value && fileIsRight.value;
});
const updateApply = (params: any) => {
  updateApplyApi(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage("修改成功");
        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
const confirmSave = () => {
  const params: any = {
    homeId,
    client: applyInfo.client.value,
    applicationId: id,
  };
  params.expenseTypeId = applyInfo.expenseTypeId;
  params.amount = applyInfo.price.value;
  params.payTime = Math.floor(new Date(applyInfo.payTime as any).getTime());
  params.remark = applyInfo.desc;
  // const uploadImgArr = fileList.value.filter(item=>item.file)
  // const oldImgArr = fileList.value.filter(item=>!item.file)
  // const oldImgData = oldImgArr.map(item=>item.url.replace(baseImgUrl, ''))
  // const arr: any[] = []
  // saveLoading.value = true
  // uploadImgArr.forEach(item=>{
  //   const fileData = new FormData();
  //   fileData.append("file", item.file);
  //   arr.push(materialUpload(fileData))
  // })
  // Promise.all(arr).then(res=>{
  //   const pathArr: string[] = []
  //   res.forEach(item=>{
  //     pathArr.push(item.data.path)
  //   })
  //   params.photos = [...pathArr, ...oldImgData]
  //   updateApply(params)
  // }).catch(error=>{
  //   saveLoading.value = false
  //   hkMessage(error)
  // })
  params.photos = uploadImgRef.value?.getValues();
  updateApply(params);
};
const showFeeTypeModal = () => {
  feeTypePopRef.value.taggleVisible(true);
};
const changeSelect = (val: any[]) => {
  applyInfo.feeType.value = val?.[0].text;
  applyInfo.expenseTypeId = val?.[0].value;
};
const changeTimeVal = (date: string[], time: string[]) => {
  applyInfo.payTime = Math.floor(
    new Date(
      `${date[0]}-${date[1]}-${date[2]}T${time[0]}:${time[1]}`
    ).getTime() / 1000
  );
};
const changFileList = (data: any) => {
  fileList.value = data;
};
const changeIsLength = (val: boolean) => {
  fileIsRight.value = val;
};
const formatter = (value: string) => value.replace(/[^0-9.,]/g, "");
onMounted(async () => {
  getApplyDetails();
  optionsData.value = await getCostType(homeId);
});
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderEle title="支出修改">
        <template #rightContent>
          <img
            class="pay-details-state-img"
            v-if="applyInfo.status === 1"
            :src="getImprestState('wait')"
            alt=""
            srcset=""
          />
        </template>
      </HeaderEle>
    </template>
    <div class="pay-details-box updata-staff-box container-setPx">
      <BaseInfoItem :label="t('base.nameTxt')" :valData="applyInfo.name" />
      <BaseInfoItem :label="t('base.payMoneyTxt')" :isRequire="true">
        <div class="hk-flex hk-items-center">
          <Field
            class="form-item-price"
            v-model="applyInfo.price.value"
            :formatter="formatter"
            type="number"
            placeholder="0"
          />
          <span class="form-item-price-util">{{ applyInfo.currency }}</span>
        </div>
      </BaseInfoItem>
      <BaseInfoItem
        :label="t('base.gasTypeTxt')"
        :isHaveRArrow="true"
        @onHandle="showFeeTypeModal"
      >
        <div class="pydtl-val-item" @click.stop="showFeeTypeModal">
          {{ applyInfo.feeType.value }}
        </div>
      </BaseInfoItem>
      <!-- <BaseInfoItem :label="t('base.consignerTxt')">
        <Field v-model="applyInfo.client.value" :placeholder="t('base.pleaseInputTxt')" />
      </BaseInfoItem> -->
      <BaseInfoItem
        :label="t('base.belongHomeTxt')"
        :valData="applyInfo.homeName"
      />

      <BaseInfoItem
        :label="t('base.payTimeTxt')"
        :isHaveRArrow="true"
        :isRequire="true"
        @onHandle="showTimeSelect(1)"
      >
        <div class="pydtl-val-item" @click.stop="showTimeSelect(1)">
          {{ dayjs(applyInfo.payTime * 1000).format("YYYY-MM-DD HH:mm") }}
        </div>
      </BaseInfoItem>

      <div class="pydtl-info-item">
        <div class="form-textarea-box">
          <div class="hk-flex hk-jbetween hk-items-center form-textarea-t">
            <div class="form-textarea-tl">{{ t("base.descTxt") }}</div>
            <div class="form-textarea-tr">
              <span>{{ applyInfo.desc.length }}</span
              >/200
            </div>
          </div>
          <div class="form-textarea-b">
            <Field
              class="form-textarea"
              :maxlength="200"
              rows="6"
              v-model="applyInfo.desc"
              :placeholder="t('base.descTxt') + ':'"
              type="textarea"
            />
          </div>
        </div>
      </div>

      <div class="mpicture-info-item">
        <div class="form-upload-img-box">
          <div class="form-upload-img-tit">
            {{ t("base.pictrueTxt") }}<span>*</span>
          </div>
          <div class="form-upload-img" v-if="!isapp">
            <!-- <Uploader max-count="6" v-model="fileList">
              <template #preview-delete>
                <div class="cus-preview-delete hk-flex">
                  <Icon name="cross" color="#fff" />
                </div>
              </template>
              <UploadImgBox />
            </Uploader> -->
            <UploadImg
              ref="uploadImgRef"
              :maxCount="6"
              :fileValues="fileList"
              @onChangeIsLength="changeIsLength"
            />
          </div>
          <AppUploadImg
            ref="uploadImgRef"
            v-if="isapp"
            :value="fileList"
            :maxCount="6"
            @onChangeImg="changeIsLength"
          />
        </div>
      </div>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BtmSingleBtn
          :loading="saveLoading"
          :disable="btnDisable"
          handleTxt="保存修改"
          @onHandle="confirmSave"
        />
      </div>
    </div>

    <TimeSelect ref="timeSelectRef" @onChangeVal="changeTimeVal" />
    <FeeTypePop
      ref="feeTypePopRef"
      :title="t('base.selectFeeTpTxt')"
      :data="optionsData"
      @onChange="changeSelect"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/css/memberEdit.scss";
@use "@/assets/css/payDetails.scss";
</style>
