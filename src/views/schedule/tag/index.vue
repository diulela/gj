<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from "vue";
// import HeaderTit from "@/layout/HeaderTit.vue";
import { useI18n } from "@/hooks/useI18n";
import ManageItem from "@/components/manageItem.vue";
import { usePageRoute } from "@/hooks/usePageRoute";
import { getScheduleTagLs, updateScheduleTagSortApi } from "@/api/schedule";
import { useHkToast } from "@/hooks/useHkToast";
import { useUserStore } from "@/stores/modules/user";
import { useSortable } from "@vueuse/integrations/useSortable";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useConfigStore } from "@/stores/modules/config";

const { t } = useI18n();
const { pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const userStore = useUserStore();
const configStore = useConfigStore();
const loading = ref<boolean>(false);
const dataList = ref<{ label: string; value: number }[]>([]);
const jobManageItemRef = ref<any>(null);
const { pageLoading, endPageLoading } = usePageLoading({});

const homeId = computed(() => {
  return userStore.userInfo.homeId;
});
const goDetails = (data: any) => {
  pushName("ScheduleTagAdd", {
    title: data.label,
    id: data.value,
    homeId: homeId.value,
    permission: data.permission?.[1],
    icon: data.icon,
  });
};
const toAddPage = () => {
  pushName("ScheduleTagAdd", { homeId: homeId.value });
};
const getDutiesLs = (cb?: any) => {
  loading.value = true;
  getScheduleTagLs()
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item) => ({
          label: item.title,
          value: item.id,
          icon: item.icon,
        }));
        dataList.value = arr;
        configStore.setTagMapData(
          homeId.value,
          arr.map((item) => ({
            text: item.label,
            value: item.value,
            icon: item.icon,
          }))
        );
        cb && cb();
      } else {
        hkMessage(res.msg);
      }
    })
    .finally(() => {
      loading.value = false;
    });
};
const updataSort = (list: any[], newIdx: number, oldIdx: number) => {
  updateScheduleTagSortApi({
    tranId: dataList.value[oldIdx].value,
    index: newIdx + 1,
  }).then((res) => {
    if (res.code === 0) {
      const arr = JSON.parse(JSON.stringify(dataList.value));
      const removedElement = arr.splice(oldIdx, 1)[0];
      const firstPart = arr.slice(0, oldIdx);
      const secondPart = arr.slice(oldIdx);
      const newArr = [...firstPart, ...secondPart];
      newArr.splice(newIdx, 0, removedElement);
      dataList.value = newArr;

      configStore.setTagMapData(
        homeId.value,
        newArr.map((item) => ({
          text: item.label,
          value: item.value,
          icon: item.icon,
        }))
      );
    } else {
      hkMessage(res.msg);
    }
  });
};
onMounted(async () => {
  getDutiesLs(() => {
    useSortable(jobManageItemRef.value, dataList.value, {
      handle: ".drap-icon",
      onUpdate: (e: any) => {
        updataSort(dataList.value, e.newIndex, e.oldIndex);
        nextTick(() => {
          /* do something */
        });
      },
    });
    endPageLoading();
  });
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <!-- <template #header>
      <HeaderTit :title="t('base.header.posManage')"></HeaderTit>
    </template> -->
    <template #default>
      <div ref="jobManageItemRef" class="schedule-tag-manage-box">
        <div
          class="schedule-tag-manage-item"
          v-for="item in dataList"
          :key="item.value"
        >
          <ManageItem
            :isDrap="true"
            :type="2"
            :data="item"
            @onDetails="goDetails"
          />
        </div>
        <HkEmpty v-if="dataList.length === 0" tips="暂无标签" />
      </div>
      <HandleBtmBtn title="添加标签" @onHandle="toAddPage" />
    </template>
  </MainContainer>
</template>
<style lang="scss">
@use "@/assets/peopleManageItem.scss";
.schedule-tag-manage-box {
  padding: 8px;
  .schedule-tag-manage-item {
    padding: 0 12px;
    border-radius: 10px;
    margin-bottom: 8px;
    background-color: #fff;
  }
  .manage-item-box {
    border-bottom: 0;
  }
}
.drap-icon {
  width: 20px;
  height: 20px;
  display: block;
}
</style>
