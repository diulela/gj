<script lang="ts" setup name="RejectApplyModal">
import { computed, ref } from "vue";
import { showDialog } from "vant";
import { Field } from "vant";
import { examineApi } from "@/api/home";
import { useHkToast } from "@/hooks/useHkToast";
import FilterDownBox from "./FilterDownBox.vue";

const emits = defineEmits(["onSuccess"]);
const props = withDefaults(
  defineProps<{
    type?: 1 | 2; // 1: 支出, 2: 打卡
    title: string;
    applyId: any;
    status?: number;
  }>(),
  {
    title: "",
    applyId: 0,
    type: 1,
    status: 0,
  }
);

const { hkMessage } = useHkToast();
const filterDownRef = ref<any>(null);
const rejectPopRef = ref<any>(null);
const confirmLoading = ref<boolean>(false);
const rejectRemark = ref<string>("");
const options = computed(() =>
  props.type === 1
    ? [
        {
          label: "凭证缺失",
          value: 1,
        },
        {
          label: "时效违规",
          value: 2,
        },
        {
          label: "职责外消费",
          value: 3,
        },
        {
          label: "消费场景异常",
          value: 4,
        },
        {
          label: "预算超标",
          value: 5,
        },
        {
          label: "手动输入",
          value: 6,
        },
      ]
    : [
        {
          label: "时间不符",
          value: 1,
        },
        {
          label: "位置不符",
          value: 2,
        },
        {
          label: "职责外打卡",
          value: 3,
        },
        {
          label: "场景异常",
          value: 4,
        },
        {
          label: "手动输入",
          value: 6,
        },
      ]
);
const taggleDialog = (val: boolean) => {
  rejectPopRef.value.taggleDialog(val);
};
const doCancel = () => {
  initSelectVal();
  taggleDialog(false);
};
const selectRes = ref<any>(null);
const changeValue = (data: any) => {
  selectRes.value = data;
};
const doConfirm = () => {
  const params = {
    applicationId: props.applyId,
    status: 3,
    nowStatus: props.status,
    reason: "",
  };
  if (selectRes.value && selectRes.value.value !== 6) {
    params.reason = selectRes.value.label;
  } else {
    params.reason = rejectRemark.value;
  }
  if (!selectRes.value) {
    hkMessage("请选择驳回理由");
    return;
  }
  if (selectRes.value.value === 6 && !rejectRemark.value.trim()) {
    hkMessage("请输入驳回理由");
    return;
  }
  confirmLoading.value = true;
  examineApi(params)
    .then((res) => {
      if (res.code === 0 || res.code === 50017) {
        rejectRemark.value = "";
        initSelectVal();
        if (res.code === 50017) {
          showDialog({
            message: "该数据已被其他管理人员审核",
            theme: "round-button",
            className: "custom-pop-confirm-box",
          });
        } else {
          hkMessage("驳回成功");
        }

        rejectPopRef.value.taggleDialog(false);
        emits("onSuccess");
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      confirmLoading.value = false;
    });
};

const initSelectVal = () => {
  selectRes.value = null;
  filterDownRef.value?.setSelectValue(undefined);
};

defineExpose({
  taggleDialog,
});
</script>

<template>
  <ConfrimPopAgain
    ref="rejectPopRef"
    :loading="confirmLoading"
    :customFooter="true"
    popClass="reject-apply-modal"
    @onCancel="doCancel"
    @onConfirm="doConfirm"
  >
    <div class="reject-apply-box">
      <div class="reject-apply-header">{{ title }}</div>
      <div class="reject-apply-content">
        <div class="reject-apply-select">
          <FilterDownBox
            ref="filterDownRef"
            :options="options"
            @onChangeValue="changeValue"
          />
        </div>
        <Field
          v-if="selectRes?.value === 6"
          class="reject-apply-field"
          rows="4"
          placeholder="批注:"
          v-model="rejectRemark"
          type="textarea"
          maxlength="100"
        />
      </div>
    </div>
  </ConfrimPopAgain>
</template>

<style lang="scss">
.reject-apply-modal {
  &.van-dialog {
    overflow: visible;
  }
  .reject-apply-header {
    padding: 24px 20px 20px;
    font-size: 14px;
    font-weight: 500;
    color: #0d0d0d;
  }
  .reject-apply-content {
    padding: 0 20px 24px;
  }
  .reject-apply-field {
    border-radius: 6px;
    box-sizing: border-box;
    border: 0.5px solid #fcb056;
    margin-top: 12px;
    padding: 8px 12px;
  }
}
</style>
