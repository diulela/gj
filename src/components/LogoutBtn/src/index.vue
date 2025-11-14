<script setup lang="ts" name="LogoutBtn">
  import { ref, onMounted, inject } from 'vue'
  import { useRouter } from 'vue-router'
  import { logoutApi } from '@/api/login'
  import { useUserStore } from '@/stores/modules/user'
  import { unbindImApi } from '@/api/login'
  import { ImAdapter } from '@/utils/im-adapter'
  import { useConfigStore } from '@/stores/modules/config';
  import { useClearStore } from '@/hooks/useClearStore'

  const userStore = useUserStore()
  const configStore = useConfigStore()
  const clearViewsCache: any = inject('doViewsCache')
  const confirmDelPopRef = ref<any>(null)
  const router = useRouter()
  const { clearStoreAll } = useClearStore()
  const isQlApp = ref(false)
  const delHandle = () => {
    confirmDelPopRef.value.taggleDialog(true)
  }
  const closePop = () => {
    confirmDelPopRef.value.taggleDialog(false)
  }
  const loginOut = async () => {
    // await unbindImApi()
    await logoutApi()
    closePop()
    clearViewsCache?.()
    await userStore.$reset()
    await configStore.$reset()
    sessionStorage.clear()
    window.localStorage.removeItem('openuid')
    clearStoreAll()
    userStore.updateUserInfo('homeSimple', [])
    router.replace('/login')
  }

  onMounted(()=>{
    isQlApp.value = ImAdapter.inApp();
  })
</script>
<template>
  <div class="logout-btn-box" v-show="!isQlApp">
  <!-- <div class="logout-btn-box"> -->
    <div class="logout-btn-dev" @click="delHandle">
      <slot>
        <BtmSingleBtn handleTxt="退出登录" :disable="true" />
      </slot>
    </div>
  </div>
  <ConfrimPopAgain 
    ref="confirmDelPopRef" 
    popClass="short-tips-pop" 
    :customFooter="true" 
    @onConfirm="loginOut">
    <div class="short-tips-dialog">
      <div class="pd-dialog-content">确定退出登录？</div>
    </div>
  </ConfrimPopAgain>
</template>
<style lang="scss">
  .logout-btn-box{
    display: flex;
    display: -webkit-flex;
    justify-content: center;
  }
</style>