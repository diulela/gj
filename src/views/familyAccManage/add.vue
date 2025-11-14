<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useI18n } from "@/hooks/useI18n";
import { useHkToast } from "@/hooks/useHkToast";
import { useUserStore } from "@/stores/modules/user";
import { getShare } from "@/api/home";
import FeeTypePop from "@/components/FeeTypePop.vue";

const { t } = useI18n();
const confirmPopRef = ref<any>(null);
const inviteLink = ref("");
const { hkMessage } = useHkToast();
const userStore = useUserStore();
const feeTypePopRef = ref<any>(null);
const optionsData = ref<any[]>([]);
const screenVal = ref<any[]>([
  {
    text: "组织",
    value: 0,
  },
]);
const changeSelect = (val: any[]) => {
  if (val.length) {
    screenVal.value = val;
    getShare({
      identifyType: 2,
      homeIds: screenVal.value.map((item) => item.value),
    }).then((res) => {
      if (res.code === 0) {
        inviteLink.value = res.data.shareCode;
      } else {
        hkMessage(res.msg);
      }
    });
  } else {
    screenVal.value = [
      {
        text: t("base.selectFamilyTxt"),
        value: 0,
      },
    ];
    inviteLink.value = "";
  }
};
const selectTitle = computed(() => {
  return screenVal.value.map((item) => item.text).join(",");
});
const taggleModalVisible = (val: boolean) => {
  confirmPopRef.value.taggleDialog(val);
};
const showFeeTypeModal = () => {
  feeTypePopRef.value.taggleVisible(true);
};
onMounted(async () => {
  // const homeList:any[] = await userStore.getSimpleHomeLs
  await userStore.setHomeSimpleLs();
  const homeList: any[] = await userStore.homeSimple;
  optionsData.value.push(...homeList);
});
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit :title="t('base.addFamilyTxt')"></HeaderTit>
    </template>
    <template #headerScreen>
      <div>
        <div class="aux-box-4px"></div>
        <SecondHeader :noScreen="true" />
      </div>
    </template>
    <div class="staff-manage-box fam-manage-box hk-pt-noScreen">
      <!-- <SecondHeader>
        <div class="screen-box hk-flex hk-w-full">
          <div class="screen-item">
            <div class="hk-flex hk-items-center" @click="showFeeTypeModal">
              <span class="sm-select-value">{{ selectTitle }}</span>
              <SvgIcon iconClass="down-select-svg" size="9" color="#ffffff" />
            </div>
          </div>
        </div>
      </SecondHeader> -->
      <AddMember :inviteLink="inviteLink" :typ="2" :homeTxt="selectTitle">
        <div class="add-member-screen-box">
          <div
            class="add-member-screen hk-flex hk-jbetween hk-items-center"
            @click="showFeeTypeModal"
          >
            <div class="ambs-l">选择组织</div>
            <div class="ambs-r hk-flex hk-items-center">
              <div
                class="ambs-r-label"
                :class="{
                  'no-screen':
                    screenVal.length === 1 && screenVal[0].value === 0,
                }"
              >
                <SubstringTxt :txtVal="selectTitle" :subNum="10" />
              </div>
              <img
                style="margin-left: 6px"
                class="input-right-arrow"
                src="@/assets/images/right-arrow-icon.png"
              />
            </div>
          </div>
        </div>
      </AddMember>
    </div>
    <FeeTypePop
      ref="feeTypePopRef"
      :title="t('base.manageFamilyTxt')"
      :showBtmBtn="true"
      :isSingle="false"
      :data="optionsData"
      @onChange="changeSelect"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/peopleManageItem.scss";
@use "@/assets/css/addMemberScreen.scss";
</style>
