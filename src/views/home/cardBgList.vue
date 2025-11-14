<script lang="ts" setup>
import { nextTick, onMounted, ref } from "vue";
import { Popup } from "vant";
import { usePageRoute } from "@/hooks/usePageRoute";
import { baseBgApi } from "@/api/global";
import BgPreview from "./bgPreview.vue";

const pageLoading = ref<boolean>(true);
const bgList = ref<any[]>([]);
const show = ref<boolean>(false);
const imgUrl = ref<string>("");
const { pushName } = usePageRoute();
// defineOptions({
//   name: "CardBgList",
// });

const gotoPreviewPage = (bg: string) => {
  show.value = true;
  imgUrl.value = bg;
  // pushName("BgPreview", {
  //   bgimg: bg,
  // });
};

const getIconList = () => {
  baseBgApi()
    .then(async (res) => {
      if (res.code === 0) {
        let cacheList = res.data.list;
        let step = 8;
        bgList.value = cacheList.splice(0, 8);
        pageLoading.value = false;
        while (cacheList.length > 0) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          bgList.value = [...bgList.value, ...cacheList.splice(0, step)];
        }
      }
    })
    .finally(() => {
      pageLoading.value = false;
    });
};

onMounted(() => {
  getIconList();
});
</script>

<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <lazy-component class="card-bg-list-box hk-flex">
      <InfoItemImg
        v-for="item in bgList"
        :key="item"
        :imgUrl="item + '&spec=large&org=back'"
        alt=""
        @click="gotoPreviewPage(item)"
      />
    </lazy-component>
  </MainContainer>
  <Popup
    v-model:show="show"
    position="bottom"
    style="height: 100%; border-radius: 0"
  >
    <BgPreview :bgimg="imgUrl" @comeBack="show = false" customBack />
  </Popup>
</template>

<style lang="scss">
.card-bg-list-box {
  padding: 8px 13px 16px;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 9px;
  img {
    display: block;
    width: 110px;
    height: 67px;
    border-radius: 6px;
    // margin-right: 9px;
    // margin-bottom: 9px;
    object-fit: cover;
    cursor: pointer;
    // &:nth-child(3n) {
    //   margin-right: 0;
    // }
  }
}
</style>
