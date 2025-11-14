<script lang="ts" setup name="ToExaDisplayFBox">
import dayjs from "dayjs";
import { ExpenseStatus } from "@/enum/configEnum";

const props = withDefaults(
  defineProps<{
    data: any;
    rejectBtnTxt?: string;
    confirmBtnTxt?: string;
  }>(),
  {
    rejectBtnTxt: "驳回",
    confirmBtnTxt: "通过",
  }
);
const emits = defineEmits(["onReject", "onPass", "onCancel", "onInvalid"]);

const doFirBtn = () => {
  emits("onReject", props.data);
};
const doSecBtn = () => {
  emits("onPass", props.data);
};
const confirmCancel = () => {
  emits("onCancel", props.data);
};

const confirmInvalid = () => {
  emits("onInvalid", props.data);
};
</script>

<template>
  <div class="to-exa-display-fbox" @click.stop>
    <div class="to-exa-display-t hk-flex hk-items-center hk-jbetween">
      <div class="to-exa-display-tl hk-flex hk-items-center">
        <Picture
          class="to-exa-display-head"
          defaultImg="user"
          :baseUrl="data.identifyAvatar"
          useThumbnail="small"
          org="avatar"
        />
        <div>
          <div class="to-exa-display-name hk-one-line">
            {{ data.identifyName }}
          </div>
        </div>
        <slot name="label">
          <div class="to-exa-display-lab">{{ data.duties }}</div>
        </slot>
      </div>
      <div class="to-exa-display-tr">
        <slot name="rightTop">
          <div class="to-exa-display-trtxt hk-one-line">
            {{ dayjs(data.applicationTime * 1000).format("YYYY-MM-DD HH:mm") }}
          </div>
        </slot>
      </div>
    </div>

    <div class="to-exa-display-m hk-flex hk-items-center hk-jbetween">
      <slot />
    </div>

    <div class="to-exa-display-b hk-flex hk-items-center hk-jbetween">
      <div class="to-exa-display-bl">{{ data.homeName }}</div>
      <div class="to-exa-display-br" @click.stop.prevent>
        <template v-if="data.status === ExpenseStatus.EXPENDED">
          <BtmSingleBtn
            class="btm-single-btn-cancel"
            :loading="false"
            :disable="true"
            handleTxt="取消驳回"
            @onHandle="confirmCancel"
          />
          <BtmSingleBtn
            class="btm-single-btn-invalid"
            :loading="false"
            :disable="true"
            handleTxt="作废"
            @onHandle="confirmInvalid"
          />
        </template>

        <template v-else-if="data.status === ExpenseStatus.APPLYTOCANCEL">
          <BtmSingleBtn
            class="btm-single-btn-cancel"
            :loading="false"
            :disable="true"
            handleTxt="拒绝"
            @onHandle="doFirBtn"
          />
          <BtmSingleBtn
            class="btm-single-btn-invalid"
            :loading="false"
            :disable="true"
            handleTxt="同意"
            @onHandle="doSecBtn"
          />
        </template>

        <BaseHandleBtn
          v-else
          :firBtnTxt="rejectBtnTxt"
          :secBtnTxt="confirmBtnTxt"
          @onFirBtnHandle="doFirBtn"
          @onSecBtnHandle="doSecBtn"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.to-exa-display-fbox {
  background-color: #fff;
  margin-bottom: 8px;
  border-radius: 8px;
  padding: 0 12px;
  .to-exa-display-t {
    padding: 12px 0;
  }
  .to-exa-display-m {
    padding: 8px 0;
  }
  .to-exa-display-b {
    padding: 8px 0 12px;
  }
  .to-exa-display-head {
    margin-right: 4px;
    &.img-comp-box {
      height: 20px;
      width: 20px;
      border-radius: 100%;
      min-width: 20px;
    }
  }
  .to-exa-display-name {
    font-size: 12px;
    color: #0d0d0d;
    margin-right: 4px;
    max-width: 70px;
  }
  .to-exa-display-lab {
    padding: 3px 6px;
    line-height: 1;
    border-radius: 10px;
    font-size: 10px;
    color: $mian-style-color;
    background-color: $mian-style-bgcolor;
  }
  .to-exa-display-tr {
    font-size: 10px;
    color: #999999;
    .to-exa-display-trtxt {
      max-width: 200px;
    }
  }
  .to-exa-display-bl {
    font-size: 12px;
    line-height: 1;
    color: #999999;
  }
  .to-exa-display-br {
    // width: 116px;
    flex-shrink: 0;
    .btm-single-btn {
      width: auto;
      display: inline-block;
      padding: 0 14px;
      height: 20px;
      line-height: 19px;
      font-size: 12px;
      background-image: none;
    }
    .btm-single-btn-cancel {
      color: #969696;
      border: 0.5px solid #969696;
      background-color: transparent;
      &:active {
        background-color: #f5f5f5;
        background-image: none;
      }
      margin-right: 12px;
    }
    .btm-single-btn-invalid {
      background-color: #ff6d76;
      border-color: #ff6d76;
      &:active {
        background-color: rgba(255, 109, 118, 0.9);
        background-image: none;
      }
    }
  }
  .base-handle-btn-box {
    width: 116px;
    .home-details-btn {
      height: 20px;
      line-height: 19px;
      font-size: 12px;
      &.home-details-btn-l {
        background-color: transparent;
        color: #999999;
        margin-right: 12px;
        border-color: #999999;
        &:active {
          background-color: #f5f5f5;
          background-image: none;
        }
      }
    }
  }
}
</style>
