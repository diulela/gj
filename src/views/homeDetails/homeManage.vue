<script setup lang="ts">
import {
  ref,
  reactive,
  onMounted,
  computed,
  inject,
  nextTick,
  onActivated,
  onUnmounted,
  onDeactivated,
} from "vue";
import HeaderTit from "@/layout/HeaderTit.vue";
import { useI18n } from "@/hooks/useI18n";
import { useRouter } from "vue-router";
import HomeItem from "../home/components/HomeItem.vue";
import { useHkToast } from "@/hooks/useHkToast";
import { homeList, homeUpdateIdxApi } from "@/api/home";
import { usePageLoading } from "@/hooks/usePageLoading";
import { useSortable } from "@vueuse/integrations/useSortable";
import AddHandle from "@/components/addHandle.vue";

defineOptions({
  name: "FamilyManage",
});
const { t } = useI18n();
const router = useRouter();
const { pageLoading, endPageLoading } = usePageLoading({
  activeAction: initPage,
});
const dataList = ref<any>([]);
const downRefreshRef = ref<any>(null);
const mangeRefreshRef = ref<any>(null);
const { hkMessage } = useHkToast();
const pagination = reactive({
  page: 1,
  pageSize: 9999,
  total: 0,
  curTime: new Date().getTime(),
});
const gotoDetails = (name: string, data?: any) => {
  const query: any = {};
  if (data) {
    query.id = data.id;
  }
  router.push({
    name,
    query,
  });
};
const updataSort = (list: any[], newIdx: number, oldIdx: number) => {
  homeUpdateIdxApi({
    tranId: dataList.value[oldIdx].id,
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
    } else {
      hkMessage(res.msg);
    }
  });
};
const getList = (cb?: any) => {
  return new Promise((resolve) => {
    homeList({
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
      .then((res) => {
        if (res.code === 0) {
          const arr = res.data.list.map((item) => ({
            title: item.nickname,
            pic: item.avatar,
            currency: item.currency,
            id: item.homeId,
            statistic: [
              {
                label: "base.countryTxt",
                value: item.country,
                type: "text",
              },
              {
                label: "base.areaTxt",
                value: item.area,
                type: "text",
              },
              {
                label: "base.currency",
                value: item.currency,
                type: "text",
              },
              {
                label: "homeItem.staffNum",
                value: item.employeesNum,
                type: "people",
              },
            ],
          }));
          if (pagination.page === 1) {
            dataList.value = arr;
          } else {
            dataList.value.push(...arr);
          }

          pagination.total = res.data.total;
        } else {
          hkMessage(res.msg);
        }
      })
      .finally(() => {
        downRefreshRef.value?.taggleRefreshState("isLoading", false);
        downRefreshRef.value?.taggleRefreshState("loading", false);
        cb && cb();
        resolve(true);
      });
  });
};
const loadMoreData = () => {
  pagination.page++;
  getList();
};
const refreshList = () => {
  pagination.page = 1;
  getList();
};
async function initPage() {
  pagination.page = 1;
  await getList(endPageLoading);
  // useSortable(mangeRefreshRef.value, dataList.value, {
  //   handle: '.homemag-drap-icon',
  //   onUpdate: (e: any) => {
  //     updataSort(dataList.value, e.newIndex, e.oldIndex)
  //     nextTick(() => {
  //       /* do something */
  //     })
  //   }
  // })
}
const addOverflow = () => {
  document.documentElement.style.overflowX = "hidden";
  document.body.style.overflowX = "hidden";
};
const removeOverflow = () => {
  document.documentElement.style.overflowX = "";
  document.body.style.overflowX = "";
};
onMounted(async () => {
  await getList(endPageLoading);
  useSortable(mangeRefreshRef.value, dataList.value, {
    handle: ".homemag-drap-icon",
    onUpdate: (e: any) => {
      updataSort(dataList.value, e.newIndex, e.oldIndex);
      nextTick(() => {
        /* do something */
      });
    },
  });
  addOverflow();
});
onActivated(() => {
  addOverflow();
});
onUnmounted(() => {
  removeOverflow();
});
onDeactivated(() => {
  removeOverflow();
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :title="t('base.header.familyManage')">
        <!-- <template #rightContent>
          <div class="family-manage-header-btn hk-flex hk-items-center" @click="gotoDetails('AddHome')">
            <span class="fmh-mr-5">{{ t('base.header.addHome') }}</span>
            <SvgIcon iconClass="add-staff-icon" size="18" color="#ffffff" />
          </div>
        </template> -->
      </HeaderTit>
    </template>
    <template #headerScreen>
      <SecondHeader :noScreen="true" />
    </template>
    <template #default>
      <div class="family-manage-box hk-pt-noScreen">
        <!-- <DownRefresh ref="downRefreshRef" :dataList="dataList" :pagination="pagination" @onLoad="loadMoreData" @onRefresh="refreshList">
          <template #default="{ data }">
            <HomeItem class="ripple-effect" :data="data" :haveInfoArrow="false" @click="gotoDetails('HomeEditDetails', data)">
              <img class="homemag-drap-icon" src="@/assets/images/drap-icon.png" alt="">
            </HomeItem>
          </template>
        </DownRefresh> -->
        <div class="mange-refresh-cls" ref="mangeRefreshRef">
          <div v-for="item in dataList" :key="item.id">
            <HomeItem
              class="ripple-effect"
              :data="item"
              :haveInfoArrow="false"
              @click="gotoDetails('HomeEditDetails', item)"
            >
              <div class="homemag-drap-icon-box hk-flex hk-items-center">
                <img src="@/assets/images/drap-icon.png" alt="" />
                <div class="homemag-drap-icon"></div>
              </div>
            </HomeItem>
          </div>
        </div>
      </div>
      <AddHandle @click="gotoDetails('AddHome')" />
    </template>
  </MainContainer>
</template>
<style lang="scss">
.fmh-mr-5 {
  margin-right: 5px;
}
.family-manage-header-btn {
  font-size: 12px;
  color: #fff;
}
.family-manage-box {
  .family-card-edit {
    font-size: 12px;
    color: #999999;
  }
}
.homemag-drap-icon-box {
  height: 100%;
  justify-content: end;
  position: relative;
  .homemag-drap-icon {
    position: absolute;
    top: -10px;
    bottom: -10px;
    left: -40px;
    right: -10px;
    z-index: 2;
  }
  img {
    width: 18px;
    height: 18px;
    display: block;
  }
}
.mange-refresh-cls {
  max-width: 100%;
  overflow-x: hidden;
}
</style>
