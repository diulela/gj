<script lang="ts" setup name="IconSelect">
import { ref, onMounted } from "vue";
import { Popup } from "vant";
import { ImAdapter } from "@/utils/im-adapter";
import { baseIconApi } from "@/api/global";
import MainContainer from "@/layout/mainContainer.vue";
import HeaderTit from "@/layout/HeaderTit.vue";

const emits = defineEmits(["onSelectIcon"]);
const isapp = ImAdapter.inApp();
const show = ref<any>(false);

const iconLs = ref<any[]>([]);

const taggleVisible = (val: boolean) => {
  show.value = val;
};

const closeModal = () => {
  taggleVisible(false);
};

const getIconList = () => {
  baseIconApi().then((res) => {
    if (res.code === 0) {
      iconLs.value = res.data.icons;
    }
  });
};
const selectIcon = (data: string) => {
  emits("onSelectIcon", data);
  closeModal();
};

onMounted(() => {
  getIconList();
});

defineExpose({
  taggleVisible,
});
</script>

<template>
  <Popup
    v-model:show="show"
    :style="{ height: '100%', width: '100%' }"
    position="right"
  >
    <MainContainer tag="div" containerClass="sel-icon-content-box">
      <template #header>
        <HeaderTit title="图标" @on-come-back="closeModal" customBack />
      </template>
      <div class="sel-icon-aux-box"></div>
      <div class="sel-icon-content hk-flex">
        <div
          class="sel-icon-item hk-flex hk-items-center hk-jcenter"
          v-for="item in iconLs"
          :key="item"
          @click="selectIcon(item)"
        >
          <Picture :baseUrl="item" />
        </div>
      </div>
    </MainContainer>
  </Popup>
</template>

<style lang="scss">
.sel-icon-content-box {
  height: 100vh;
  overflow: hidden;
}
.sel-icon-aux-box {
  height: 8px;
  width: 100%;
  background-color: #f5f5f5;
}
.sel-icon-content {
  width: 100%;
  height: calc(100vh - 56px);
  max-height: calc(100vh - 56px);
  overflow-y: auto;
  flex-wrap: wrap;
  padding-bottom: 48px;
  &.applet-acs-index-barh {
    height: calc(100vh - 100px);
    max-height: calc(100vh - 100px);
  }
  .sel-icon-item {
    width: 25%;
    height: 94px;
    img {
      height: 28px;
      width: 28px;
      display: block;
    }
  }
}
</style>
