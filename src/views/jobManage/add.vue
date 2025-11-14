<script setup lang="ts">
import { ref } from "vue";
import { Field, Switch } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { addDuties, updateDuties, delDuties } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useRoute } from "vue-router";
import { useConfigStore } from "@/stores/modules/config";
import HeaderTit from "@/layout/HeaderTit.vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { inputSubstring } from "@/utils";
import IconSelect from "@/components/IconSelect.vue";
import defaultImg from "@/assets/images/stockholder-other-icon.png";

const { t } = useI18n();
const route = useRoute();
const confirmPopRef = ref<any>(null);
const iconSelectRef = ref<any>(null);
const { id, homeId, title } = route.query;
const { hkMessage } = useHkToast();
const { comeback } = usePageRoute();
const configStore = useConfigStore();
const value = ref<any>(route.query?.title);
const iconUrl = ref<any>(route.query?.icon || "");
const checked = ref(route.query?.permission === "true" ? true : false);
const submit = () => {
  const api = id ? updateDuties : addDuties;
  const params: any = {
    title: value.value,
    // permissionIds: [ checked.value?1:0 ],
    permissionIds: [1],
    homeId,
  };
  if (id) {
    params.id = +id;
  }
  if (iconUrl) {
    params.icon = iconUrl.value;
  }
  api(params)
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage(id ? "编辑职务成功" : "添加职务成功");
        configStore.setJob(homeId);
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const rejectHandle = () => {
  confirmPopRef.value?.taggleDialog(true);
};
const showSelectIcon = () => {
  iconSelectRef.value?.taggleVisible(true);
};
const setIconUrl = (url: string) => {
  iconUrl.value = url;
};
const closeModal = () => {};
const confirmDel = () => {
  delDuties({
    id: id as any,
  })
    .then((res) => {
      if (res.code === 0) {
        confirmPopRef.value?.taggleDialog(false);
        hkMessage("删除成功");
        closeModal();
        configStore.setJob(homeId);
        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
</script>
<template>
  <MainContainer>
    <template #header>
      <HeaderTit :title="id ? '编辑职务' : '添加职务'"></HeaderTit>
    </template>
    <div class="cost-manage-add-tline"></div>
    <div class="cost-manage-add-box">
      <div class="add-cost-name-txt hk-flex hk-items-center">职务名称</div>
      <div class="add-cost-name-inp hk-flex hk-items-center">
        <Field v-model="value" placeholder="请输入职务名称" :maxlength="10">
          <template #extra>
            <span class="add-cost-inp-extra">{{ value?.length || 0 }}/10</span>
          </template>
        </Field>
      </div>
      <div
        class="add-cost-name-icon-box hk-flex hk-items-center hk-jbetween"
        @click="showSelectIcon"
      >
        <div class="add-cost-name-iconl">职务图标</div>
        <div class="add-cost-name-iconr hk-flex hk-items-center">
          <Picture
            class="add-cost-name-icon"
            :isPrefix="!!iconUrl"
            :baseUrl="iconUrl || defaultImg"
          />
          <img
            class="input-right-arrow input-right-arrowml4"
            src="@/assets/images/right-arrow-icon.png"
          />
        </div>
      </div>

      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BaseHandleBtn
          v-if="id"
          firBtnTxt="移除"
          :secBtnTxt="t('base.btn.save')"
          @onFirBtnHandle="rejectHandle"
          @onSecBtnHandle="submit"
        />
        <BtmSingleBtn
          v-else
          :handleTxt="t('base.btn.save')"
          :disable="!!value"
          @onHandle="submit"
        />
      </div>
    </div>
  </MainContainer>
  <IconSelect ref="iconSelectRef" @onSelectIcon="setIconUrl" />
  <ConfrimPopAgain
    ref="confirmPopRef"
    popClass="tips-dialog-box"
    @onCancel="closeModal"
    @onConfirm="confirmDel"
    :customFooter="true"
  >
    <div class="tips-details-dialog">
      <div class="tips-dialog-content">确定删除“{{ title }}”<br />职务吗？</div>
    </div>
  </ConfrimPopAgain>
</template>
<style lang="scss">
@use "@/assets/css/costHandle.scss";
</style>
