<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import { isReactive, reactive, ref, computed, onMounted, inject } from "vue";
import { Field, Icon, Uploader, Popover } from "vant";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { materialUpload } from "@/api/upload";
import { addHome, homeInfo, updateHome } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import { baseImgUrl, baseUrl } from "@/api/config";
import UploadImgBox from "@/components/UploadImgBox.vue";
import { ImAdapter } from "@/utils/im-adapter";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useGlobalData } from "@/hooks/useGlobalData";
import { useShareCodeLocal } from "@/utils/manageLocal";
import { lastHomeIdApi } from "@/api/home";

const { t } = useI18n();
const route = useRoute();
const homeId = ref(route.query.id);
// const isapp = ImAdapter.inApp();
const isapp = false;
const { pageLoading, endPageLoading } = usePageLoading({});
const { removerShareCode } = useShareCodeLocal();
const saveLoading = ref<boolean>(false);
const areaSelectRef = ref<any>(null);
const coinSelectRef = ref<any>(null);
const confirmPopRef = ref<any>(null);
const mgvalChangeRef = ref<any>(null);
const homeNamePopRef = ref<any>(null);
const fileList = ref<any>([]);
const uploadImgRef = ref<any>(null);
const { comeback, pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const { setHomeId } = useGlobalData();
const userStore = useUserStore();
const formatter = (value: string) => {
  let res = value.replace(/[^0-9.,]/g, "");
  if (value.match(/\d+(\.\d{0,1})?/)) {
    res = (res as any).match(/\d+(\.\d{0,1})?/)[0];
  }
  res = +res >= 23 ? "23" : res;
  return res;
};
const formatterNoE = (value: string) => {
  let res = value.replace(/[^0-9.,]/g, "");
  if (value.match(/\d+(\.\d{0,2})?/)) {
    res = (res as any).match(/\d+(\.\d{0,2})?/)[0];
  }
  if (Number(res) >= 1000000000) {
    let [int, dec] = res.split(".");
    int = int.slice(0, 9);
    res = int + (dec ? "." + dec : "");
  }
  return res;
};
const formData = reactive({
  name: "",
  currency: "CNY",
  currencyId: 1,
  pictrue: "",
  overTime: 10,
  noExaminePrice: "",
  areaInfo: {} as any,
});
const homeName = ref<string>("");
const btnDisable = computed(() => {
  return !!formData.name && !!formData.currency;
});

let lsCoinData: any = null;
const changeCoin = (data: any) => {
  if (homeId.value) {
    lsCoinData = data;
    mgvalChangeRef.value.taggleDialog(true);
    return;
  }
  formData.currency = data.currency;
  formData.currencyId = data.currencyId;
};
const submitMgVal = () => {
  formData.currency = lsCoinData.currency;
  formData.currencyId = lsCoinData.currencyId;
  lsCoinData = null;
  mgvalChangeRef.value.taggleDialog(false);
};
const cancelMgVal = () => {
  lsCoinData = null;
};
const doHandleCoin = () => {
  // if(homeId.value){
  //   return
  // }
  coinSelectRef.value.taggleVisible(true);
};
const getHomeInfo = (cb?: any) => {
  homeInfo({ homeId: +(homeId.value as string) })
    .then((res) => {
      if (res.code === 0) {
        formData.name = res.data.nickname;
        formData.currency = res.data.currency;
        formData.currencyId = res.data.currencyId as any;
        formData.pictrue = res.data.avatar;
        formData.overTime = res.data.overTime;
        formData.noExaminePrice = res.data.exemptionReviewAmount;
        if (res.data.avatar) {
          fileList.value = [
            { url: baseImgUrl + res.data.avatar, baseUrl: res.data.avatar },
          ];
        }
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      cb && cb();
    });
};
const homeHandle = (avatar: string) => {
  const params: any = {
    nickname: formData.name,
    avatar,
    overTime: formData.overTime || "0",
    exemptionReviewAmount: formData.noExaminePrice || "0",
  };
  if (homeId.value) {
    params.homeId = homeId.value;
  }
  params.currencyId = formData.currencyId;
  const api = homeId.value ? updateHome : addHome;
  api(params)
    .then(async (data) => {
      if (data.code === 0) {
        await userStore.setHomeSimpleLs();
        homeId.value ? hkMessage("保存成功") : hkMessage("添加组织成功");
        if (data.data.homeId) {
          setHomeId(data.data.homeId);
          lastHomeIdApi({ homeId: data.data.homeId });
          await userStore.setUserIdent();
          // 在跳转页面之前确保清除分享码
          removerShareCode();
          pushName("Home");
        }
      } else {
        hkMessage(data.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};
const submitInfo = () => {
  if (!btnDisable.value) {
    return;
  }
  saveLoading.value = true;
  const pathArr: string[] = uploadImgRef.value?.getValues();
  homeHandle(pathArr[0]);
};

const closePop = () => {
  confirmPopRef.value.taggleDialog(false);
};

const doHandleHomeName = () => {
  homeName.value = JSON.parse(JSON.stringify(formData.name));
  homeNamePopRef.value.taggleDialog(true);
};
const doHandleUpload = (e: any) => {
  uploadImgRef.value?.reuploadFile();
};

const confirmUpdata = () => {
  formData.name = JSON.parse(JSON.stringify(homeName.value));
  homeNamePopRef.value.taggleDialog(false);
};
onMounted(() => {
  if (homeId.value) {
    getHomeInfo(endPageLoading);
  }
});
</script>
<template>
  <MainContainer
    :exitLoading="!!homeId"
    :pageLoading="pageLoading"
    containerClass="header-aux-box-gray"
  >
    <template #header>
      <HeaderTit :title="homeId ? '编辑组织' : '新建组织'" />
    </template>
    <template #default>
      <div class="add-home-box hk-flex hk-flex-col container-setPx">
        <div class="add-home-form">
          <BaseInfoItem
            class="pd-img"
            label="头像"
            :isHaveRArrow="true"
            overlay
            @onOverlayClick="doHandleUpload"
          >
            <div class="personal-deatils-upimg home-upload-img-box">
              <UploadImg
                :isDelete="false"
                ref="uploadImgRef"
                :fileValues="fileList"
                :maxCount="1"
                defaultImg="home"
              />
            </div>
          </BaseInfoItem>
          <BaseInfoItem :label="t('base.homeNameTxt')" is-require>
            <Field
              v-model="formData.name"
              placeholder="请输入"
              maxlength="30"
            />
          </BaseInfoItem>

          <BaseInfoItem
            :label="t('base.currency')"
            :isHaveRArrow="true"
            @onHandle="doHandleCoin"
            is-require
          >
            <div class="adh-select-value" @click.stop="doHandleCoin">
              {{ formData.currency }}
            </div>
          </BaseInfoItem>
          <BaseInfoItem :label="t('base.addressTxt')">
            <template #label>
              <div class="hk-flex hk-items-center">
                工作时长
                <Popover
                  class="wktime-info-pop"
                  theme="dark"
                  placement="top-start"
                >
                  <div class="wktime-info-desc">
                    填写的工作时长为每日正常工作时长，超出正常工作时长的部分为加班时长，如填0则不计算加班时长。
                  </div>
                  <template #reference>
                    <img
                      class="wktime-info-icon"
                      src="@/assets/images/info-icon.png"
                      alt=""
                      srcset=""
                    />
                  </template>
                </Popover>
              </div>
            </template>
            <div class="hk-flex hk-items-center wktime-info-value">
              <Field
                v-model="formData.overTime"
                :formatter="formatter"
                placeholder="0"
              />
              <span class="text-value-unit">小时</span>
            </div>
          </BaseInfoItem>
          <BaseInfoItem>
            <template #label>
              <div class="hk-flex hk-items-center">
                管理员免审金额
                <Popover
                  class="noexamine-info-pop"
                  theme="dark"
                  placement="top-start"
                >
                  <div class="wktime-info-desc">
                    管理员支出低于所填写金额的支出，无需业主审核。填0则所有支出都需要经过业主审核。
                  </div>
                  <template #reference>
                    <img
                      class="wktime-info-icon"
                      src="@/assets/images/info-icon.png"
                      alt=""
                      srcset=""
                    />
                  </template>
                </Popover>
              </div>
            </template>
            <div class="hk-flex hk-items-center wktime-info-value">
              <Field
                v-model="formData.noExaminePrice"
                :formatter="formatterNoE"
                placeholder="0"
              />
              <span class="text-value-unit">{{ formData.currency }}</span>
            </div>
          </BaseInfoItem>
          <!-- <div class="form-upload-img-box home-upload-img-box">
            <div class="form-upload-img-tit">
              {{ t('base.pictrueTxt') }}
            </div>
            <div class="form-upload-img" v-if="!isapp">
              <UploadImg ref="uploadImgRef" iconColor="#ffffff" :fileValues="fileList" :maxCount="1"  />
            </div>
            <AppUploadImg ref="uploadImgRef" v-if="isapp" :value="fileList" iconColor="#ffffff" />
          </div> -->
        </div>
        <div class="footer-aux-btmbox"></div>
        <div class="footer-btn-box">
          <BtmSingleBtn
            :loading="saveLoading"
            :disable="btnDisable"
            :handleTxt="t('base.btn.save')"
            @onHandle="submitInfo"
          />
        </div>
      </div>
      <AreaSelect
        ref="coinSelectRef"
        :isShowCurrency="true"
        :title="t('base.currency')"
        @onChange="changeCoin"
      />
      <ConfrimPopAgain
        ref="confirmPopRef"
        popClass="short-tips-pop"
        cancelTxt="确认保存"
        confirmTxt="重新选择"
        :customFooter="true"
        @onCancel="submitInfo"
        @onConfirm="closePop"
      >
        <div class="short-tips-dialog">
          <div class="pd-dialog-content">所选国家与货币不匹配，请再次确认</div>
        </div>
      </ConfrimPopAgain>
      <ConfrimPopAgain
        ref="mgvalChangeRef"
        popClass="short-tips-pop"
        :customFooter="true"
        @onCancel="cancelMgVal"
        @onConfirm="submitMgVal"
      >
        <div class="short-tips-dialog">
          <div class="pd-dialog-content">
            修改货币种类仅修改名称，不会切换汇率
          </div>
        </div>
      </ConfrimPopAgain>
      <ConfrimPopAgain
        ref="homeNamePopRef"
        popClass="pay-details-reject-dialog"
        @onConfirm="confirmUpdata()"
      >
        <div class="pd-reject-box">
          <div class="pd-reject-header pd-reject-header-ctn">组织名称</div>
          <div class="pd-reject-content">
            <Field
              class="pd-pz-field"
              rows="2"
              placeholder="请填写组织名称"
              v-model="homeName"
              type="textarea"
              maxlength="30"
            />
          </div>
        </div>
      </ConfrimPopAgain>
    </template>
  </MainContainer>
</template>
<style lang="scss">
.add-home-box {
  // padding-top: 68px;
  // min-height: 100vh;
  background-color: #fff;
  justify-content: space-between;
  .van-field {
    padding: 0;

    &::after {
      display: none;
    }

    .van-field__control {
      line-height: 1.1;
      text-align: right;
      font-size: 13px;
      color: #595959;
    }
  }
  .adh-home-name {
    &.van-field {
      .van-field__control {
        &:disabled {
          -webkit-text-fill-color: #595959;
          color: #595959;
        }
      }
    }
  }
  .btm-handle-btn-box {
    margin-top: 32px;
    margin-bottom: 32px;
  }
  .info-no-input {
    color: #bfbfbf;
  }
  .adh-select-value {
    color: #595959;
  }
}
.coin-details-dialog {
  padding: 20px 24px;
  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0d0d0d;
    text-align: center;
  }
}
.home-upload-img-box {
  .form-upload-def {
    background-size: 100% 100%;
    position: relative;
    &::before {
      display: block;
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      width: 100%;
    }
  }
  .app-upload-img {
    .form-upload-add {
      .form-upload-txt {
        color: #fff;
      }
    }
  }
  &.form-upload-img-box {
    .form-upload-img {
      .form-upload-def {
        .form-upload-add {
          .form-upload-txt {
            color: #fff;
          }
        }
      }
    }
  }
}

.wktime-info-icon {
  width: 14px;
  height: 14px;
  margin-left: 4px;
  display: block;
}

.wktime-info-pop {
  left: 67px !important;
}

.wktime-info-desc {
  max-width: 234px;
  font-size: 14px;
  color: #fff;
  font-weight: 400;
  line-height: 20px;
  padding: 12px;
}
.wktime-info-value {
  white-space: nowrap;
  span {
    margin-left: 4px;
  }
  .text-value-unit {
    color: #969696;
  }
}
.pay-details-reject-dialog {
  &.van-dialog {
    width: 296px;
    background-color: #f5f5f5;

    .van-button--default {
      background-color: #f5f5f5;
    }
  }
}

.pd-reject-box {
  padding: 16px 8px 12px;

  .pd-reject-header {
    padding: 0 8px;
    font-size: 15px;
    color: #252626;
    font-weight: 500;
    line-height: 1.1;
    word-break: break-all;
    &.pd-reject-header-ctn {
      text-align: center;
    }
  }

  .pd-reject-content {
    margin-top: 16px;

    .pd-pz-field {
      border-radius: 4px;
    }
  }
}
.noexamine-info-pop {
  left: 110px !important;
}
</style>
