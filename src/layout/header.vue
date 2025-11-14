<script setup lang="ts">
import { ref, inject } from "vue";
import { Badge } from "vant";
import { useRouter, useRoute } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import { useHkToast } from "@/hooks/useHkToast";
import { usePromise } from "@/hooks/usePromise";
import { useGlobalData } from "@/hooks/useGlobalData";

const props = withDefaults(
  defineProps<{
    haveAdd?: boolean;
    haveMonth?: boolean;
    rightNewsIcon?: boolean;
    leftNewsIcon?: boolean;
    newsRoute?: string;
    timeValue?: any;
  }>(),
  {
    haveAdd: true,
    haveMonth: true,
    rightNewsIcon: true,
    leftNewsIcon: false,
    newsRoute: "news",
  }
);
const emits = defineEmits(["onSelectTime"]);
const { hkMessage } = useHkToast();
const { getHomeNum } = useGlobalData();
const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const isShowBadge = inject("newsShowBadge");

const { getAddHandle } = usePromise();
const toNews = () => {
  router.push({
    name: props.newsRoute,
  });
};
const doChange = async (data: any) => {
  await getHomeNum();
  const homeList: any[] = await userStore.homeSimple;

  router.push({
    name: data.value,
    query: {
      homeId: route.query.homeId,
    },
  });
};
const timeChange = (data: string) => {
  emits("onSelectTime", data);
};
</script>
<template>
  <div class="home-header-box">
    <div
      class="home-header-content hk-flex hk-items-center hk-jbetween hk-w-full"
    >
      <div class="hk-flex hk-items-center">
        <slot name="comeback" />
        <MonthSelect
          v-if="haveMonth"
          :value="timeValue"
          :isSlice="true"
          @onTimeChange="timeChange"
        />
        <div class="news-svg-box header-ml-newsicon" v-if="leftNewsIcon">
          <Badge
            dot
            :offset="['-5px', '4px']"
            :color="isShowBadge ? '#FF4938' : 'transparent'"
          >
            <!-- <SvgIcon iconClass="news-svg" size="24" color="#ffffff" @click="toNews" /> -->
            <img
              src="@/assets/images/news-svg.png"
              class="news-svg-png"
              alt=""
              @click="toNews"
            />
          </Badge>
        </div>
      </div>
      <div class="home-header-title">
        <slot name="title">WELCOME</slot>
      </div>
      <div class="hk-flex hk-items-center">
        <div class="add-svg-box header-p-2" v-if="haveAdd">
          <HkPopover
            :options="getAddHandle"
            pannelClass="header-minw-104"
            placement="bottom-end"
            :offset="[0, 18]"
            @onChange="doChange"
          >
            <template #taggleEle>
              <img
                src="@/assets/images/add-handle-b.png"
                class="add-svg-png"
                alt=""
              />
            </template>
          </HkPopover>
        </div>
        <div class="news-svg-box header-p-2" v-if="rightNewsIcon">
          <Badge
            dot
            :offset="['-5px', '4px']"
            :color="isShowBadge ? '#FF4938' : 'transparent'"
          >
            <!-- <SvgIcon iconClass="news-svg" size="24" color="#ffffff" @click="toNews" /> -->
            <img
              src="@/assets/images/news-svg.png"
              class="news-svg-png"
              alt=""
              @click="toNews"
            />
          </Badge>
        </div>
      </div>
    </div>
  </div>
</template>
<style lang="scss">
.header-minw-115 {
  min-width: 115px;
}

.header-minw-104 {
  min-width: 104px;
}

.home-header-box {
  // position: fixed;
  // top: 0;
  // left: 0;
  // right: 0;
  // z-index: 99;
  width: 100%;
  height: 48px;
  padding-bottom: 4px;
  // background-color: $mian-style-color;

  .header-p-2 {
    padding: 2px;
  }

  .header-ml-newsicon {
    margin-left: 12px;
    margin-top: 1px;
  }

  .home-header-content {
    position: relative;
    padding: 0 14px;
    height: 100%;

    .home-header-title {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      line-height: 1.1;
      font-size: 18px;
      font-weight: 700;
      color: #fff;
    }

    .add-svg-box {
      margin-right: 8px;
    }

    .news-svg-box {
      position: relative;
    }
  }
  .add-svg-png,
  .news-svg-png {
    width: 24px;
  }
}
</style>
