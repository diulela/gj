<script setup lang="ts">
import { ref, onMounted, reactive, inject } from "vue";
import HeaderEle from "@/layout/HeaderTit.vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { Field, Button, Popover } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { useRouter, useRoute } from "vue-router";
import { homeInfo, delHome, homeMemberNumApi } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { baseImgUrl } from "@/api/config";
import { useUserStore } from "@/stores/modules/user";
import { usePromise } from "@/hooks/usePromise";

const router = useRouter();
const route = useRoute();
const { hkMessage } = useHkToast();
const { id } = route.query;
const userStore = useUserStore();
const confirmPopRef = ref<any>(null);
const exitMemberPopRef = ref<any>(null);
const previewImgRef = ref<any>(null);
const pageLoading = ref<boolean>(true);
const homeData = ref<any>({});
const { t } = useI18n();

const rejectHandle = () => {
  homeMemberNumApi({
    homeId: id,
  })
    .then((res) => {
      if (res.code === 0) {
        if (res.data.num) {
          // exitMemberPopRef.value.taggleDialog(true)
          hkMessage("解散组织请先离职此组织的所有员工");
        } else {
          confirmDel();
        }
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err || "网络错误");
    });
};
const closeDelModal = () => {
  exitMemberPopRef.value.taggleDialog(false);
};

const getHomeInfo = (cb?: any) => {
  homeInfo({ homeId: +(id as string) })
    .then((res) => {
      if (res.code === 0) {
        homeData.value = {
          homeName: {
            type: "text",
            value: res.data.nickname,
          },
          country: {
            type: "text",
            value: res.data.country,
          },
          area: {
            type: "text",
            value: res.data.area as string,
          },
          address: {
            type: "text",
            value: res.data.address as string,
          },
          currency: {
            type: "text",
            value: res.data.currency,
          },
          pic: res.data.avatar,
          overTime: res.data.overTime,
          noExaminePrice: res.data.exemptionReviewAmount,
          isCanModify: res.data.isCanModify,
        };
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      cb && cb();
      pageLoading.value = false;
    });
};

const auditPass = () => {
  router.push({
    name: "AddHome",
    query: {
      id,
    },
  });
};

const handleDelHome = () => {
  confirmPopRef.value.taggleDialog(true);
};

const confirmDel = () => {
  delHome({ homeId: +(id as string) })
    .then(async (res) => {
      if (res.code === 0) {
        confirmPopRef.value.taggleDialog(false);
        hkMessage("删除成功");
        await userStore.setHomeSimpleLs();
        await userStore.setUserIdent();
        router.back();
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const showPreviewImage = () => {
  if (!homeData.value.pic) {
    return;
  }
  previewImgRef.value.taggleModal();
};
onMounted(() => {
  getHomeInfo();
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderEle :title="t('base.header.familyDetails')"> </HeaderEle>
    </template>
    <div class="family-details-box hk-flex container-setPx">
      <div>
        <BaseInfoItem class="pd-img" label="照片">
          <Picture
            class="bi-info-img"
            :baseUrl="homeData.pic"
            @click="showPreviewImage"
            defaultImg="home"
            org="avatar"
            useThumbnail="small"
          />
        </BaseInfoItem>
        <BaseInfoItem
          :label="t('base.homeNameTxt')"
          :valData="homeData.homeName || '-'"
        />
        <BaseInfoItem
          :label="t('base.currency')"
          :valData="homeData.currency || '-'"
        />
        <BaseInfoItem>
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
          <div class="hk-flex hk-items-center noexamine-info-value">
            <span :class="{ 'gray-text-color': !homeData.overTime }">
              {{ homeData.overTime || "-" }}
            </span>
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
                  低于所填写金额的支出，无需业主审核。填0则所有支出都需要经过业主审核。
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
          <div class="hk-flex hk-items-center noexamine-info-value">
            <span :class="{ 'gray-text-color': !homeData.noExaminePrice }">
              {{ homeData.noExaminePrice }}
            </span>
            <span class="text-value-unit">{{
              homeData.currency?.value || "-"
            }}</span>
          </div>
        </BaseInfoItem>
      </div>
      <template v-if="homeData.isCanModify">
        <div class="footer-aux-btmbox"></div>
        <div class="footer-btn-box">
          <BaseHandleBtn
            firBtnTxt="解散组织"
            secBtnTxt="编辑"
            @onFirBtnHandle="handleDelHome"
            @onSecBtnHandle="auditPass"
          />
        </div>
      </template>
    </div>
    <ConfrimPopAgain
      ref="confirmPopRef"
      popClass="family-details-dialog-box"
      :customFooter="true"
      @onConfirm="rejectHandle"
    >
      <div class="family-details-dialog">
        <div class="pd-dialog-content">确定解散组织？</div>
        <div class="pd-dialog-tips">提示：此组织的所有数据将一并被删除</div>
      </div>
    </ConfrimPopAgain>
    <!-- <ConfrimPopAgain
      ref="exitMemberPopRef"
      popClass="family-details-dialog-box"
      :customFooter="true"
      @onConfirm="closeDelModal"
    >
      <div class="family-details-dialog">
        <div class="pd-dialog-content">
          请先移除所有成员（包括子账户）再删除组织
        </div>
      </div>
    </ConfrimPopAgain> -->
    <PreviewImage
      ref="previewImgRef"
      :imageList="[baseImgUrl + homeData.pic]"
    />
  </MainContainer>
</template>
<style lang="scss">
.family-details-box {
  // padding-top: 60px;
  // min-height: 100vh;
  background-color: #fff;
  justify-content: space-between;
  flex-direction: column;

  .family-info-item {
    padding: 16px 0;
    .family-info-title {
      font-size: 13px;
      font-weight: 500;
      color: #0d0d0d;
    }
    .family-info-img {
      margin-top: 16px;
      display: block;
      border-radius: 6px;
      width: 109px;
      height: 109px;
      object-fit: cover;
      -o-object-fit: cover;
    }
  }

  .family-details-btn {
    margin: 16px 0 32px;
  }

  .pd-reject-btn-box {
    margin-top: 68px;
  }
}

.family-details-dialog {
  padding: 20px 24px;

  .pd-dialog-content {
    font-size: 15px;
    line-height: 23px;
    color: #0d0d0d;
    text-align: center;
  }

  .pd-dialog-tips {
    font-size: 12px;
    padding: 0 12px;
    line-height: 1.4;
    color: #e03121;
    text-align: center;
    margin-top: 4px;
  }
}

.family-details-dialog-box {
  &.van-dialog {
    width: 240px;
  }
}

.family-details-reject-dialog {
  &.van-dialog {
    width: 296px;
    background-color: #f5f5f5;

    .van-button--default {
      background-color: #f5f5f5;
    }
  }
}
.gray-text-color {
  color: #c2c2c2;
}
.text-value-unit {
  color: #969696;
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
.noexamine-info-value {
  font-size: 14px;
  color: #595959;
  span {
    margin-left: 8px;
  }
}
.noexamine-info-pop {
  left: 110px !important;
}
</style>
