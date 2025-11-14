<script lang="ts" setup>
import { ref, onMounted, computed } from "vue";
import { showImagePreview } from "vant";
import { usePageLoading } from "@/hooks/usePageLoading";
import { usePageRoute } from "@/hooks/usePageRoute";
import { baseImgUrl } from "@/api/config";
import { getPayImgListApi } from "@/api/global";
import { ImAdapter } from "@/utils/im-adapter";
import ItemIconLabel from "@/components/ItemIconLable.vue";

const { pageLoading, endPageLoading } = usePageLoading();
const { route } = usePageRoute();

const isapp = ImAdapter.inApp();
const { id } = route.query;
const COLUMN_COUNT = 3;

const imgList = ref<any[]>([]);

const getColumnImages = (colIndex: number) => {
  return imgList.value.filter((_, index) => index % COLUMN_COUNT === colIndex);
};

const getGlobalIndex = (colIndex: number, indexInColumn: number) => {
  //   console.log(colIndex, indexInColumn);
  return colIndex + indexInColumn * COLUMN_COUNT;
};

const getImgList = async (cb: () => void) => {
  console.log(id);
  getPayImgListApi({
    id: id as string,
  })
    .then((res) => {
      if (res.code === 0) {
        console.log(res.data.pics);
        imgList.value =
          res.data?.pics.map((item: any) => baseImgUrl + item) || [];
      }
    })
    .finally(() => {
      cb();
    });
};

const handleImgClick = (index: number) => {
  showImagePreview({
    images: imgList.value,
    startPosition: index,
    closeable: !isapp,
    className: "img-review-page-container",
    overlayClass: "img-review-page-popup",
  });
};

onMounted(() => {
  getImgList(endPageLoading);
});
</script>

<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template v-if="!isapp" #header> <div></div></template>

    <div
      :class="
        !isapp
          ? $style['img-review-container']
          : $style['app-img-review-container']
      "
    >
      <div :class="$style['img-review-header']">
        <ItemIconLabel label="支出记录照片" iconName="icon-pay-picture" />
      </div>
      <div :class="$style['waterfall-container']">
        <div
          :class="$style['waterfall-column']"
          v-for="(column, colIndex) in COLUMN_COUNT"
          :key="colIndex"
        >
          <img
            v-for="(item, index) in getColumnImages(colIndex)"
            :key="item"
            loading="lazy"
            :src="item"
            alt=""
            @click="handleImgClick(getGlobalIndex(colIndex, index))"
          />
        </div>
      </div>
    </div>
  </MainContainer>
</template>

<style module lang="scss">
.app-img-review-container,
.img-review-container {
  gap: 10px;
  overflow: auto;
  padding: 10px 10px 20px;
  .img-review-header {
    padding-bottom: 10px;
  }
}
.img-review-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
.app-img-review-container {
  padding-left: 14px;
}
.waterfall-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.waterfall-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  img {
    border-radius: 8px;
    max-width: 100%;
    width: 100%;
    height: auto;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  }
}
</style>
<style lang="scss">
@media (min-width: 750px) {
  .img-review-page-popup,
  .img-review-page-container.van-popup {
    max-width: 100%;
    left: 0;
    margin-left: 0;
  }
}
.img-review-page-container.van-popup {
  .van-image-preview__index {
    top: auto;
    bottom: 20px;
  }
}
</style>
