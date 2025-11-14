<script setup lang="ts">
import { ref, onMounted } from "vue";
import { Field } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { expenseTypeAddApi, updataCost, delCost } from "@/api/set";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useRoute } from "vue-router";
import { useConfigStore } from "@/stores/modules/config";
import HeaderTit from "@/layout/HeaderTit.vue";
import BaseInfoItem from "@/components/BaseInfoItem.vue";
import { inputSubstring } from "@/utils";
import IconSelect from "@/components/IconSelect.vue";
import defaultImg from "@/assets/images/default-cost-icon.png";

const { t } = useI18n();
const route = useRoute();
const confirmPopRef = ref<any>(null);
const iconSelectRef = ref<any>(null);
const { id, homeId, title, pid, ptit } = route.query;
const { hkMessage } = useHkToast();
const { comeback } = usePageRoute();
const configStore = useConfigStore();
const value = ref<any>(route.query?.title);
const iconUrl = ref<any>(route.query?.icon);
const submit = () => {
  const api = id ? updataCost : expenseTypeAddApi;
  const params: any = {
    title: value.value,
    homeId,
  };
  if (id) {
    params.id = +id;
  } else {
    params.expenseTypeId = pid;
  }
  if (iconUrl) {
    params.icon = iconUrl.value;
  }
  api(params)
    .then((res) => {
      if (res.code === 0) {
        hkMessage(id ? "编辑二级分类成功" : "新建二级分类成功");
        comeback();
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
const confirmDel = () => {
  delCost({
    id: id as any,
  })
    .then((res) => {
      if (res.code === 0) {
        confirmPopRef.value?.taggleDialog(false);
        hkMessage("删除成功");
        configStore.setCostType(homeId);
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
      <HeaderTit :title="id ? '编辑二级分类' : '新建二级分类'"></HeaderTit>
    </template>
    <div class="cost-manage-add-tline"></div>
    <div class="cost-manage-add-box">
      <div class="add-cost-name-txt hk-flex hk-items-center">分类名称</div>
      <div class="add-cost-name-inp hk-flex hk-items-center">
        <Field
          v-model="value"
          :placeholder="t('base.costInputPld')"
          :maxlength="10"
        >
          <template #extra>
            <span class="add-cost-inp-extra">{{ value?.length || 0 }}/10</span>
          </template>
        </Field>
      </div>
      <div class="add-cost-name-icon-box hk-flex hk-items-center hk-jbetween">
        <div class="add-cost-name-iconl">上级分类</div>
        <div class="add-cost-name-iconr hk-flex hk-items-center">
          <span class="cost-fri-cls-val">{{ ptit }}</span>
        </div>
      </div>
      <div
        class="add-cost-name-icon-box hk-flex hk-items-center hk-jbetween"
        @click="showSelectIcon"
      >
        <div class="add-cost-name-iconl">分类图标</div>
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
    :customFooter="true"
    @onConfirm="confirmDel"
  >
    <div class="tips-details-dialog">
      <div class="tips-dialog-content">
        确定删除“{{ title }}”<br />消费分类？
      </div>
    </div>
  </ConfrimPopAgain>
</template>
<style lang="scss">
@use "@/assets/css/costHandle.scss";
.cost-fri-cls-val {
  font-size: 14px;
  color: #595959;
}
</style>
