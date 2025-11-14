<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { useRoute } from "vue-router";
import { reactive, ref, computed, onMounted, inject } from "vue";
import dayjs from "dayjs";
import { Field } from "vant";
import { baseImgUrl } from "@/api/config";
import { useI18n } from "@/hooks/useI18n";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { addHome, homeInfo, updateHome } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import { useUserStore } from "@/stores/modules/user";
import { usePageRoute } from "@/hooks/usePageRoute";
import { usePageLoading } from "@/hooks/usePageLoading";
import StockholderSetting from "@/views/orgManage/components/stockholderSetting.vue";
import { getGroupMemberLs } from "@/api/set";
import { PopupSelect } from "@/components/Popup";

const { t } = useI18n();
const route = useRoute();
const homeId = ref(route.query.homeId);
const { pageLoading, endPageLoading } = usePageLoading({});

const saveLoading = ref<boolean>(false);
const homeNamePopRef = ref<any>(null);
const memberPopupRef = ref<any>(null);
const stockholderSettingRef = ref<any>(null);
const fileList = ref<any>([]);
const { comeback, pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const userStore = useUserStore();
const formData = reactive({
  name: "",
  manageId: 0,
  manageName: "",
  createTime: 0,
});
const homeName = ref<string>("");
const manageList = ref<any>([]);
const isEdit = ref(false);

const handleEditCompany = (rootList: any[]) => {
  updateHome({
    homeId: Number(homeId.value),
    nickname: formData.name,
    avatar: fileList.value?.[0].baseUrl,
    managerId: formData.manageId,
    rootList,
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage("保存成功");
        getInfo();
        pushName("UserManage", {
          type: 1,
        });
        isEdit.value = false;
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      saveLoading.value = false;
    });
};

const submitInfo = () => {
  saveLoading.value = true;
  const stockholderList = stockholderSettingRef.value?.getValue();
  let totalRate = 0;
  const rootList = stockholderList.map((i: any) => {
    totalRate += +i.value;
    return {
      id: i.memberId,
      rate: +i.value,
      name: i.label,
    };
  });
  if (totalRate !== 100) {
    hkMessage("股份总和必须等于100");
    saveLoading.value = false;
    return;
  }
  handleEditCompany(rootList);
};
const checkCoin = () => {
  submitInfo();
};
const handleManageChange = (val: any) => {
  formData.manageId = val.value;
  formData.manageName = val.text;
};
const confirmUpdata = () => {
  formData.name = JSON.parse(JSON.stringify(homeName.value));
  homeNamePopRef.value.taggleDialog(false);
};

const getMemberList = () => {
  getGroupMemberLs().then((res) => {
    if (res.code === 0) {
      const list = res.data?.list.map((i) => ({
        text: i.nickname,
        value: i.identifyId,
        icon: i.avatar,
      }));
      if (list.length) {
        manageList.value = [
          {
            list,
          },
        ];
      }
    } else {
      hkMessage(res.msg);
    }
  });
};

const getInfo = () => {
  homeInfo({ homeId: Number(homeId.value) }).then((res) => {
    if (res.code === 0) {
      formData.name = res.data?.nickname;
      formData.manageId = res.data?.managerId || 0;
      formData.manageName = res.data?.managerName || "";
      formData.createTime = res.data?.createAt ? res.data.createAt * 1000 : 0;
      fileList.value = [
        { url: baseImgUrl + res.data.avatar, baseUrl: res.data.avatar },
      ];
      if (res.data.rootList) {
        stockholderSettingRef.value?.setValue(
          res.data.rootList?.map((item) => {
            const isMe = item.id === userStore.userInfo?.identifyId;
            return {
              label: isMe ? "我" : item.name,
              isMe,
              value: item.rate,
              memberId: item.id,
            };
          })
        );
      }
    } else {
      hkMessage(res.msg);
    }
  });
};

const initPage = () => {
  getMemberList();
  getInfo();
};

onMounted(() => {
  initPage();
});
</script>
<template>
  <MainContainer :pageLoading="pageLoading">
    <template #header>
      <HeaderTit title="配置股东" />
    </template>
    <template #default>
      <div class="add-home-box hk-flex hk-flex-col">
        <div class="stockholder-setting-box">
          <StockholderSetting
            title="设置集团股份"
            ref="stockholderSettingRef"
            :isEdit="true"
            :showAdd="false"
          />
        </div>
        <div class="footer-btn-box">
          <BtmSingleBtn
            :loading="saveLoading"
            :disable="true"
            :handleTxt="t('base.btn.save')"
            @onHandle="checkCoin"
          />
        </div>
      </div>
      <PopupSelect
        ref="memberPopupRef"
        type="list"
        :screen-val="{ text: '', value: formData.manageId }"
        :category-options="manageList"
        :show-btn="false"
        title="选择管理员"
        @change="handleManageChange"
      />
    </template>
  </MainContainer>
</template>
<style lang="scss">
.add-home-box {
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
</style>

<style lang="scss" scoped>
.add-home-form {
  padding: 0 20px;
  background-color: #fff;
}

.stockholder-setting-box {
  margin-top: 8px;
  padding: 0 20px;
  background-color: #fff;
}
</style>
