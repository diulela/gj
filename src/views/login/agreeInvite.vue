<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { useUserStore } from "@/stores/modules/user";
import { createId, getShareInfoApi } from "@/api/login";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useShareCodeLocal } from "@/utils/manageLocal";
import { useHkToast } from "@/hooks/useHkToast";
import { useGlobalData } from "@/hooks/useGlobalData";
import { lastHomeIdApi } from "@/api/home";
import HomeItem from "../home/components/HomeItem.vue";

const { comeback, pushName, replacePath } = usePageRoute();
const userStore = useUserStore();
const { hkMessage } = useHkToast();
const { getShareCode, removerShareCode } = useShareCodeLocal();
const { setHomeId } = useGlobalData();
const shareCode = getShareCode() as string;
const dataList = ref<any>([]);
const rejectJoin = () => {
  removerShareCode();
  // comeback()
  replacePath("/login");
};
const agreeJoin = () => {
  createId({ shareCode })
    .then(async (res) => {
      if (res.code === 0) {
        setHomeId(dataList.value[0]?.id);
        lastHomeIdApi({ homeId: dataList.value[0]?.id });
        await userStore.setUserIdent();
        removerShareCode();
        // pushName("SetInfo");
        replacePath("/setInfo");
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
const getProJoinHome = () => {
  getShareInfoApi({ shareCode })
    .then((res) => {
      if (res.code === 0) {
        const arr = res.data.list.map((item: any) => ({
          title: item.homeName,
          pic: item.homeAvatar,
          currency: item.homeCurrency,
          id: item.homeId,
          duties:
            item.duties ||
            (item.identifyType === 2
              ? "子账号"
              : item.identifyType === 3
                ? "管理员"
                : ""),
        }));
        dataList.value = arr;
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    });
};
onMounted(() => {
  getProJoinHome();
});
</script>

<template>
  <MainContainer>
    <template #header><div /></template>
    <div class="agree-invite-box">
      <div class="agree-invite-tit">
        <div class="agree-invite-titt">邀请您加入</div>
      </div>
      <div class="agree-invite-homels">
        <div class="agree-invite-home" v-for="item in dataList" :key="item.id">
          <div class="ag-invi-item">
            <div class="ag-invi-item-content hk-flex hk-items-center">
              <div class="ag-invi-item-pic">
                <Picture
                  :baseUrl="item.pic"
                  defaultImg="home"
                  useThumbnail="medium"
                  org="avatar"
                />
              </div>
              <div
                class="ag-invi-item-info hk-flex hk-jbetween hk-items-center"
              >
                <div class="ag-invi-item-info-l">
                  <div class="ag-invi-item-info-lt hk-one-line">
                    {{ item.title }}
                  </div>
                  <div class="ag-invi-item-info-lb">
                    货币: {{ item.currency }}
                  </div>
                </div>
                <div class="ag-invi-item-info-r">
                  身份:
                  <span style="color: #f58933">{{ item.duties }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="footer-btn-box">
        <BaseHandleBtn
          firBtnTxt="取消"
          secBtnTxt="加入"
          @onFirBtnHandle="rejectJoin"
          @onSecBtnHandle="agreeJoin"
        />
      </div>
    </div>
  </MainContainer>
</template>

<style lang="scss">
.agree-invite-box {
  padding: 116px 8px 0;
  .agree-invite-tit {
    width: 100%;
    .agree-invite-titt {
      font-size: 18px;
      font-weight: bold;
      line-height: 1;
      color: #0d0d0d;
      padding-left: 12px;
    }
  }
  .agree-invite-homels {
    margin-top: 20px;
  }
  .footer-btn-box {
    background-color: transparent;
  }
}

.ag-invi-item {
  margin-bottom: $mian-content-px;
  padding: 12px 16px 12px 12px;
  border-radius: 10px;
  background: #fcf3ee;
  box-sizing: border-box;
  border: 1px solid #fee8d9;

  .ag-invi-item-content {
    .ag-invi-item-pic {
      width: 56px;
      height: 56px;
      border-radius: 8px;
      overflow: hidden;

      img {
        height: 100%;
        width: 100%;
        object-fit: cover;
        -o-object-fit: cover;
      }
    }

    .ag-invi-item-info {
      padding-left: 16px;
      width: calc(100% - 52px);

      .ag-invi-item-info-lt {
        font-size: 14px;
        font-weight: 500;
        line-height: 1;
        color: #0d0d0d;
        max-width: 150px;
      }

      .ag-invi-item-info-lb {
        font-size: 12px;
        line-height: 1;
        color: #969696;
        margin-top: 8px;
      }

      .ag-invi-item-info-r {
        font-size: 12px;
        line-height: 1;
        color: #969696;
      }
    }
  }
}
</style>
