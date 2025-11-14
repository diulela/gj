<script setup lang="ts" name="homeItem">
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
  <div class="home-item" :class="{ 'ripple-effect': haveInfoArrow }">
    <div class="home-item-head home-item-p hk-flex hk-jbetween hk-items-center">
      <span class="home-item-tit">
        <SubstringTxt :txtVal="data.title" :subNum="12" />
        ({{ data.currency }})
      </span>
      <slot />
    </div>
    <div class="home-item-content home-item-p hk-flex hk-items-center">
      <div class="home-item-pic">
        <img loading="lazy" :src="baseImgUrl + data.pic" alt="" srcset="" />
      </div>
      <div class="home-item-info hk-flex">
        <div
          class="info-box"
          v-for="(item, index) in data.statistic"
          :key="index"
        >
          <DataInfoItem
            :valData="item"
            :haveArrow="item.haveInfoArrow"
            @onHandle="gotoPage"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.home-item {
  background-color: #fff;
  border-radius: 8px;
  margin-bottom: $mian-content-px;

  .home-item-p {
    padding: 16px 20px;
  }

  .home-item-head {
    border-bottom: $mian-style-border;

    .home-item-tit {
      font-size: 14px;
      font-weight: 500;
      color: #0d0d0d;
      line-height: 1;
    }
  }

  .home-item-content {
    .home-item-pic {
      width: 100px;
      height: 100px;
      border-radius: 8px;
      overflow: hidden;

      img {
        height: 100%;
        width: 100%;
        object-fit: cover;
        -o-object-fit: cover;
      }
    }

    .home-item-info {
      padding-left: 20px;
      width: calc(100% - 100px);
      flex-wrap: wrap;
      margin-top: -1px;

      .info-box {
        width: 50%;

        &:nth-child(3),
        &:nth-child(4) {
          margin-top: 16px;
        }
      }
    }
  }
}
</style>
