<script lang="ts" setup>
  import { usePageRoute } from "@/hooks/usePageRoute";
  const { pushName } = usePageRoute();
  const toPathName = (routerName: string) => {
    pushName(routerName)
  }
</script>
  
<template>
  <div class="into-change-box">
    <div class="into-change-big-tit">欢迎使用</div>
    <div class="into-change-sec-tit">请选择创建或加入组织~</div>
    <div class="ich-item-content hk-flex hk-items-center hk-jbetween ich-mt-80" @click="toPathName('AddOrganize')">
      <div class="hk-flex hk-items-center">
        <img src="@/assets/images/org-create-img.png" alt="">
        <span>创建组织</span>
      </div>
      <SvgIcon 
        iconClass="org-welcome-rw" 
        size="16"
        color="#969696" 
      />
    </div>
    <div class="ich-item-content hk-flex hk-items-center hk-jbetween ich-mt-20" @click="toPathName('SetInviteLink')">
      <div class="hk-flex hk-items-center">
        <img src="@/assets/images/org-join-img.png" alt="">
        <span>加入组织</span>
      </div>
      <SvgIcon 
        iconClass="org-welcome-rw" 
        size="16"
        color="#969696" 
      />
    </div>
  </div>
</template>

<style lang="scss">
  .into-change-box{
    padding: 60px 43px 0;
    .into-change-big-tit{
      line-height: 1;
      color: #0D0D0D;
      font-size: 24px;
      font-weight: bold;
    }
    .into-change-sec-tit{
      line-height: 1;
      font-size: 12px;
      color: #969696;
      margin-top: 8px;
    }
    .ich-item-content{
      width: 100%;
      height: 60px;
      border-radius: 6px;
      // background-color: rgba(252, 243, 238, 0.5);
      // border: 0.5px dashed #FED8BE;
      background-image: url('@/assets/images/org-ch-bg.png');
      background-size: 100% 100%;
      padding: 0 12px;
      &.ich-mt-80{
        margin-top: 80px;
      }
      &.ich-mt-20{
        margin-top: 20px;
      }
      div{
        img{
          display: block;
          height: 32px;
          width: 32px;
          margin-right: 12px;
        }
        span{
          font-size: 14px;
          font-weight: 500;
          color: #0D0D0D;
        }
      }
    }
  }
  @media (min-width: 750px) {
    .into-change-box{
      .ich-item-content{
        height: 80px;
      }
    }
  }
</style>