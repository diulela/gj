<script lang="ts" setup name="CosrCollapes">
  import { ref, reactive } from 'vue'
  import { Collapse, CollapseItem } from 'vant';

  const props = withDefaults(defineProps<{
    collapseAct: any[]
    collapseKey: any
  }>(), {
    title: '',
    collapseAct: () => ([])
  })
  const activeNames = ref<any[]>(props.collapseAct)
</script>

<template>
  <div class="custom-collapse">
    <Collapse v-model="activeNames" >
      <CollapseItem :name="collapseKey" :lazy-render="false">
        <template #title>
          <slot name="header" :isCollapse="activeNames.length>0" />
        </template>
        <slot />
      </CollapseItem>
    </Collapse>
  </div>
</template>

<style lang="scss">
  .custom-collapse{
    .van-hairline--top-bottom{
      &::after{
        display: none;
      }
    }
    .van-collapse-item__title--expanded{
      &::after{
        left: 0;
        right: 0;
      }
    }
    .van-cell{
      padding: 0;
    }
    .van-cell__right-icon{
      display: none;
    }
    .van-collapse-item__content{
      padding: 0;
    }
    .van-cell--clickable {
      &:active{
        background-color: transparent;
      }
    }
  }

</style>