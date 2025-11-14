<script setup lang="ts">
import { useI18n } from "@/hooks/useI18n";
import { useRouter } from "vue-router";
import { Button } from "vant";

const { t } = useI18n();
const router = useRouter();
const gotoPage = (name: string) => {
  router.push({
    name,
  });
};
</script>
<template>
  <div class="modify-success-box">
    <img
      class="modify-success-icon"
      src="@/assets/images/multiple-popup-select.png"
      alt=""
    />
    <div class="modify-success-desc">{{ t("base.modifySuccessTxt") }}</div>
    <Button class="ms-nowlogin-btn" type="primary" @click="gotoPage('Login')">{{
      t("base.nowLoginTxt")
    }}</Button>
  </div>
</template>
<style lang="scss">
.modify-success-box {
  min-height: 100vh;
  background-color: #fff;
  padding: 108px 43px 0;
  .modify-success-icon {
    width: 80px;
    height: 80px;
    display: block;
    margin: 0 auto 12px;
  }
  .modify-success-desc {
    line-height: 1;
    font-size: 15px;
    font-weight: 500;
    color: #0d0d0d;
    text-align: center;
  }
  .ms-nowlogin-btn {
    width: 100%;
    height: 36px;
    margin-top: 134px;
  }
}
</style>
