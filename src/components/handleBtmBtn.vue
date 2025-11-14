<script lang="ts" setup name="HandleBtmBtn">
import { usePageRoute } from "@/hooks/usePageRoute";
import { Icon } from "vant";

const emits = defineEmits(["onHandle"]);
const props = withDefaults(
  defineProps<{
    title: string;
    routeName?: string;
    query?: any;
    borderTop?: boolean;
  }>(),
  {
    query: null,
    borderTop: false,
  }
);

const { pushName } = usePageRoute();
const gotoPage = () => {
  if (props.routeName) {
    let query = {};
    if (props.query) {
      query = { ...query, ...props.query };
    }
    pushName(props.routeName as string, query);
  } else {
    emits("onHandle");
  }
};
</script>

<template>
  <div class="handle-btm-btn-aux"></div>
  <div
    class="st-handle-manage-footer"
    :class="{ 'st-handle-manage-footer-border-top': borderTop }"
  >
    <div @click="gotoPage">
      <img
        src="@/assets/images/add-handle-b.png"
        class="st-handle-close-icon"
      />
      {{ title }}
    </div>
  </div>
</template>

<style lang="scss">
.handle-btm-btn-aux {
  height: 82px;
  width: 100%;
}
.st-handle-manage-footer {
  font-size: 13px;
  line-height: 25px;
  font-weight: 500;
  height: 82px;
  padding-bottom: 34px;
  background-color: #fff;
  border-top: $mian-style-border;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 99;
  max-width: $main-max-w;
  > div {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .st-handle-close-icon {
    width: 16px;
    height: 16px;
    margin-right: 4px;
  }
}
.st-handle-manage-footer-border-top {
  border-top: $mian-style-border;
}
</style>
