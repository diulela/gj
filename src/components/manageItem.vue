<script setup lang="ts" name="ManageItem">
import { onMounted } from "vue";

const props = withDefaults(
  defineProps<{
    data: { label: string; value: any } | any;
    type: number;
    showCollapse?: boolean;
    hiddenCollapse?: boolean;
    isCollapse?: boolean;
    isAdd?: boolean;
    isDrap?: boolean;
  }>(),
  {
    data: () => ({}),
    showCollapse: false,
    isCollapse: false,
    isAdd: false,
    isDrap: false,
    type: 1,
  }
);
const emits = defineEmits(["onClose", "onDetails", "onSecDetails"]);
const toClose = () => {
  emits("onClose", props.data);
};
const toDetails = () => {
  emits("onDetails", props.data);
};
const toSecDetails = () => {
  emits("onSecDetails", props.data);
};
</script>
<template>
  <div class="manage-item-box hk-flex hk-jbetween hk-items-center">
    <div class="manage-item-l hk-flex hk-items-center">
      <img
        v-if="showCollapse"
        class="manage-item-coll"
        :class="{ active: isCollapse, hidden: hiddenCollapse }"
        src="@/assets/images/cost-coll-icon-new.png"
        loading="lazy"
      />
      <Picture v-if="data.icon" class="manage-item-icon" :baseUrl="data.icon" />
      <SubstringTxt
        :txtCls="['manage-item-label']"
        :txtVal="data.label"
        :subNum="12"
      />
      <span v-if="showCollapse && data.child?.length">
        ({{ data.child.length }})
      </span>
    </div>
    <div class="hk-flex manage-hdl-icon hk-items-center" @click.stop>
      <template v-if="data.type !== 1 && data.type !== 2">
        <img
          v-if="isAdd"
          src="@/assets/images/cost-add-icon.png"
          alt=""
          loading="lazy"
          @click="toSecDetails"
        />
        <img
          src="@/assets/images/cost-edit-icon.png"
          alt=""
          loading="lazy"
          @click="toDetails"
        />
      </template>
      <div v-if="isDrap" class="drap-icon" alt="" />
    </div>
  </div>
</template>
<style lang="scss">
.manage-item-box {
  padding: 15px 0;
  border-bottom: $mian-style-border;
  .manage-item-l {
    .manage-item-coll {
      width: 20px;
      height: 20px;
      margin-right: 8px;
      transform: rotateZ(-180deg);
      transition: all 0.2s;
      &.active {
        transform: rotateZ(0deg);
      }
      &.hidden {
        visibility: hidden;
      }
    }
    .manage-item-icon {
      height: 24px;
      width: 24px;
      margin-right: 8px;
    }
    .manage-item-label {
      font-size: 13px;
      color: #0d0d0d;
      padding-right: 3px;
    }
  }
  .setup-member-icon {
    width: 20px;
    display: block;
  }
  .manage-hdl-icon {
    .drap-icon {
      width: 18px;
      height: 18px;
      background-image: url("@/assets/images/drap-icon.png");
      background-size: 100%;
      background-repeat: no-repeat;
    }
    img {
      width: 18px;
      height: 18px;
      margin-right: 16px;
      &:last-child {
        margin-right: 0;
      }
    }
  }
}
</style>
