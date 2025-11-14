<script setup lang="ts">
import { ref } from "vue";
import { Field } from "vant";
import { useI18n } from "@/hooks/useI18n";
import {
  createScheduleTagApi,
  updateScheduleTagApi,
  deleteScheduleTagApi,
} from "@/api/schedule";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useRoute } from "vue-router";
import { useConfigStore } from "@/stores/modules/config";
import HeaderTit from "@/layout/HeaderTit.vue";
import IconSelect from "@/components/IconSelect.vue";

const { t } = useI18n();
const route = useRoute();
const confirmPopRef = ref<any>(null);
const iconSelectRef = ref<any>(null);
const { id, homeId, title } = route.query;
const { hkMessage } = useHkToast();
const { comeback } = usePageRoute();
const configStore = useConfigStore();
const value = ref<any>(route.query?.title);
const submit = () => {
  const api = id ? updateScheduleTagApi : createScheduleTagApi;
  const params: any = {
    title: value.value,
  };
  if (id) {
    params.id = +id;
  }
  api(params)
    .then((res) => {
      if (res.code === 0) {
        comeback();
        hkMessage(id ? "编辑标签成功" : "添加标签成功");
        configStore.setTagMap(homeId);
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
const closeModal = () => {};
const confirmDel = () => {
  deleteScheduleTagApi({
    id: id as any,
  })
    .then((res) => {
      if (res.code === 0) {
        confirmPopRef.value?.taggleDialog(false);
        hkMessage("删除成功");
        closeModal();
        configStore.setTagMap(homeId);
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
      <HeaderTit :title="id ? '编辑日程标签' : '添加日程标签'"></HeaderTit>
    </template>
    <div class="cost-manage-add-tline"></div>
    <div class="cost-manage-add-box">
      <div class="add-cost-name-txt hk-flex hk-items-center">标签名称</div>
      <div class="add-cost-name-inp hk-flex hk-items-center">
        <Field v-model="value" placeholder="请输入标签名称" :maxlength="10">
          <template #extra>
            <span class="add-cost-inp-extra">{{ value?.length || 0 }}/10</span>
          </template>
        </Field>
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
  <ConfrimPopAgain
    ref="confirmPopRef"
    popClass="tips-dialog-box"
    @onCancel="closeModal"
    @onConfirm="confirmDel"
    :customFooter="true"
  >
    <div class="tips-details-dialog">
      <div class="tips-dialog-content">确定删除“{{ title }}”<br />标签吗？</div>
    </div>
  </ConfrimPopAgain>
</template>
<style lang="scss">
@use "@/assets/css/costHandle.scss";
</style>
