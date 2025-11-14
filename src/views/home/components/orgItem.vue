<script setup lang="ts" name="OrgItem">
import { ref } from "vue";
import { Icon, TextEllipsis } from "vant";
import { baseImgUrl } from "@/api/config";
import { useRouter } from "vue-router";

interface statisticModel {
  label: string;
  value: any;
  type: string;
  doLabel?: boolean;
  routeName?: string;
  haveInfoArrow?: boolean;
  setSession?: any;
  otherQuery?: {
    // 跳转页面携带的其他参数
    type?: number; // 类型
  };
}
const props = withDefaults(
  defineProps<{
    haveInfoArrow?: boolean;
    data?:
      | {
          title: string;
          id: number;
          pic: string;
          statistic: statisticModel[];
          currency: string;
        }
      | any;
  }>(),
  {
    haveInfoArrow: true,
    data: () => ({}),
  }
);
const router = useRouter();
const gotoPage = (data: statisticModel) => {
  if (data.setSession) {
    window.sessionStorage.setItem("toStatic", JSON.stringify(data.setSession));
  }
  let query: any = {};
  if (data.otherQuery) {
    query = data.otherQuery;
  }
  router.push({
    name: data.routeName,
    query,
  });
};
</script>
<template>
  <div class="org-item" :class="{ 'ripple-effect': haveInfoArrow }">
    <div class="org-item-content org-item-p hk-flex hk-items-center">
      <div class="org-item-pic">
        <!-- <img :src="baseImgUrl + data.pic" alt="" srcset=""> -->
        <Picture :baseUrl="data.pic" defaultImg="home" />
      </div>
      <div class="org-item-info hk-flex hk-jbetween hk-items-center">
        <div class="org-item-info-l">
          <div class="org-item-info-lt hk-one-line">{{ data.title }}</div>
          <div class="org-item-info-lb">货币: {{ data.currency }}</div>
        </div>
        <div class="org-item-info-r">身份: {{ data.duties }}</div>
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.org-item {
  background-color: #fff;
  border-radius: 8px;
  margin-bottom: $mian-content-px;

  .org-item-p {
    padding: 16px 0;
  }

  .org-item-content {
    .org-item-pic {
      width: 52px;
      height: 52px;
      border-radius: 8px;
      overflow: hidden;

      img {
        height: 100%;
        width: 100%;
        object-fit: cover;
        -o-object-fit: cover;
      }
    }

    .org-item-info {
      padding-left: 16px;
      width: calc(100% - 52px);

      .org-item-info-lt {
        font-size: 14px;
        line-height: 1;
        color: #0d0d0d;
        max-width: 150px;
      }

      .org-item-info-lb {
        font-size: 10px;
        line-height: 1;
        color: #999999;
        margin-top: 8px;
      }

      .org-item-info-r {
        font-size: 12px;
        line-height: 1;
        color: #0d0d0d;
      }
    }
  }
}
</style>
