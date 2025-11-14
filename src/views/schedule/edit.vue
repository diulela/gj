<script setup lang="ts">
import HeaderTit from "@/layout/HeaderTit.vue";
import { reactive, onMounted, ref, computed } from "vue";
import dayjs from "dayjs";
import { Field } from "vant";
import { useI18n } from "@/hooks/useI18n";
import { useHkToast } from "@/hooks/useHkToast";
import { usePageRoute } from "@/hooks/usePageRoute";
import { useGlobalData } from "@/hooks/useGlobalData";
import { usePageLoading } from "@/hooks/usePageLoading";
import { PopupSelect, MultipleSelect } from "@/components/Popup";
import { useUserStore } from "@/stores/modules/user";
import { baseImgUrl } from "@/api/config";
import {
  addScheduleApi,
  getScheduleDetailApi,
  updateScheduleApi,
  createScheduleTagApi,
} from "@/api/schedule";
import {
  ScheduleLevelMap,
  ScheduleTimeEnum,
  ScheduleTimeMap,
  ScheduleLevelColorMap,
  ScheduleRepeatTimeEnum,
  ScheduleRepeatTimeList,
  WEEK_LIST,
} from "@/global/scheduleConfig";
import {
  getCurrentTimezone,
  getTimezoneOffset,
  timestampToTimezone,
  getTimezoneLastTime,
} from "@/utils/localTimeZone";

import BaseItem from "@/components/BaseItem.vue";
import AddInputPopup from "@/components/Popup/src/AddInputPopup.vue";
import ItemIconLabel from "@/components/ItemIconLable.vue";

const PAGE_CACHE_KEY = "scheduleEdit";

let timeLocation = getCurrentTimezone();
const { pageLoading, endPageLoading } = usePageLoading();
const { getAllMemberList, getTagList, setTagList } = useGlobalData();
const { t } = useI18n();
const userStore = useUserStore();
const userInfo = computed(() => userStore.userInfo);
const currDate = new Date();
const currYear = currDate.getFullYear();
const startTimeSelectRef = ref<any>(null);
const endTimeSelectRef = ref<any>(null);
const uploadPictureImgRef = ref<any>(null);
const levelRef = ref<any>(null);
const remindRef = ref<any>(null);
const tagRef = ref<any>(null);
const memberRef = ref<any>(null);
const repeatTimeRef = ref<any>(null);
const confirmEditPopRef = ref<any>(null);
const addInputPopup = ref<InstanceType<typeof AddInputPopup>>();
const saveLoading = ref<boolean>(false);
const memberOption = ref<any>([]);
const pictureList = ref<any>([]);
const tagOption = ref<any[]>([
  {
    value: 0,
    text: "不关联",
  },
]);
const { comeback, goback, route, pushName } = usePageRoute();
const { hkMessage } = useHkToast();
const { id, date = 0, defaultTime } = route.query;
const timeZone = ref<string>(getCurrentTimezone());
const formData = reactive({
  createName: "",
  name: "",
  remark: "",
  startTime: "",
  endTime: "",
  level: ScheduleLevelMap[1].text,
  levelId: ScheduleLevelMap[1].value,
  remindArr: [ScheduleTimeMap[2]] as any[],
  modifyStatusIdentifyName: "",
  repeat: 0 as ScheduleRepeatTimeEnum,
  linkArr: [] as any[],
  tagId: 0,
  tagName: "不关联",
  isOverdue: false,
  pics: [] as string[],
});
const cacheData = ref<typeof formData>();
const btnDisable = computed(() => {
  return (
    !!formData.name &&
    !!formData.startTime &&
    // !!formData.endTime &&
    !!formData.level &&
    !!formData.remindArr.length &&
    !!formData.linkArr.length
  );
});
const getScheduleInfo = (cb?: () => void) => {
  getScheduleDetailApi({
    id: +(id as string),
    date: +(date as string),
    loc: timeLocation,
  })
    .then((res) => {
      if (res.code === 0) {
        formData.name = res.data.title;
        formData.startTime = dayjs(res.data.startTime * 1000).format(
          "YYYY-MM-DD HH:mm"
        );
        formData.endTime = dayjs(res.data.endTime * 1000).format(
          "YYYY-MM-DD HH:mm"
        );
        formData.level =
          ScheduleLevelMap.find((item) => item.value === res.data.level)
            ?.text || "";
        formData.levelId = res.data.level;
        formData.remindArr = res.data.notifyTime.map((item: any) => {
          return {
            value: item,
            text: ScheduleTimeMap.find((timeItem) => timeItem.value === item)
              ?.text,
          };
        });
        formData.linkArr = res.data.relationList.map((item) => {
          return {
            value: item.identifyId,
            text: item.name,
          };
        });
        formData.remark = res.data.remark;
        formData.createName = res.data.creatorName;
        formData.modifyStatusIdentifyName = res.data.modifyStatusIdentifyName;
        formData.repeat = res.data.repeatTyp;
        formData.isOverdue = res.data.isOverdue;
        formData.tagId = res.data.labelId || 0;
        if (res.data.labelId) {
          formData.tagName = res.data.label;
        } else {
          formData.tagName = "不关联";
        }
        cacheData.value = {
          ...formData,
        };
        if (res.data.pics) {
          formData.pics = res.data.pics;
          pictureList.value = res.data.pics.map((item) => ({
            url: baseImgUrl + item,
            baseUrl: item,
          }));
        }
      } else {
        hkMessage(res.msg);
      }
      cb && cb();
    })
    .catch((err) => {
      hkMessage(err);
      cb && cb();
    });
};

const doUpdata = (pics: string[]) => {
  saveLoading.value = true;
  const startTime = timestampToTimezone(formData.startTime, timeZone.value);
  const endTime = formData.endTime
    ? timestampToTimezone(formData.endTime, timeZone.value)
    : getTimezoneLastTime(formData.startTime, timeZone.value);

  updateScheduleApi({
    id: +(id as string),
    startTime: startTime,
    endTime: endTime,
    title: formData.name,
    level: formData.levelId,
    notifyTime: formData.remindArr.map((item) => item.value),
    relationIdentifyIds: formData.linkArr.map((item) => item.value),
    date: date as string,
    remark: formData.remark,
    repeatTyp: formData.repeat,
    loc: timeLocation,
    labelId: formData.tagId,
    pics: pics.length ? pics : [""],
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage("编辑成功");
        // 定义一个函数来检查重复设置是否有变化
        // const hasRepeatChanged = () => {
        //   const cache = cacheData.value;
        //   if (!cache) return false;
        //   if (cache.repeat !== formData.repeat) return true;
        //   return false;
        // };

        comeback();
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      saveLoading.value = false;
      confirmEditPopRef.value.taggleDialog(false);
    });
};

const doAdd = (pics: string[]) => {
  saveLoading.value = true;
  const startTime = timestampToTimezone(formData.startTime, timeZone.value);
  const endTime = formData.endTime
    ? timestampToTimezone(formData.endTime, timeZone.value)
    : getTimezoneLastTime(formData.startTime, timeZone.value);

  addScheduleApi({
    startTime: startTime,
    endTime: endTime,
    title: formData.name,
    level: formData.levelId,
    notifyTime: formData.remindArr.map((item) => item.value),
    relationIdentifyIds: formData.linkArr.map((item) => item.value),
    remark: formData.remark,
    repeatTyp: formData.repeat,
    labelId: formData.tagId,
    pics: pics.length ? pics : [""],
  })
    .then((res) => {
      if (res.code === 0) {
        hkMessage("保存成功");
        goback();
      } else {
        hkMessage(res.msg);
      }
    })
    .catch((err) => {
      hkMessage(err);
    })
    .finally(() => {
      saveLoading.value = false;
    });
};

const confirmSave = () => {
  if (
    dayjs(formData.endTime).isAfter(
      dayjs(formData.startTime).add(24, "hour").subtract(1, "minute")
    )
  ) {
    hkMessage("开始时间和结束时间不能相差超过24小时");
    return;
  }
  const pics: string[] = uploadPictureImgRef.value.getValues() || [];
  const fileList = uploadPictureImgRef.value.getFileList();
  console.log("===== fileList", JSON.parse(JSON.stringify(fileList)));
  if (fileList.some((i: any) => i.state === "uploading")) {
    hkMessage("请等待图片上传完成");
    return;
  }
  if (id) {
    if (formData.repeat !== ScheduleRepeatTimeEnum.ONCE) {
      showConfirmEditPop();
      return;
    }
    doUpdata(pics);
  } else {
    doAdd(pics);
  }
};

const disabledRepeat = computed(() => {
  return !!id && cacheData.value?.repeat !== ScheduleRepeatTimeEnum.ONCE;
});

/**
 * 确认编辑
 */
const confirmEdit = () => {
  const pics: string[] = uploadPictureImgRef.value.getValues() || [];
  doUpdata(pics);
};

const doHandleRepeatTime = () => {
  if (disabledRepeat.value) {
    return;
  }
  repeatTimeRef.value.taggleVisible(true);
};

const doHandleStartTime = () => {
  if (date) {
    return;
  }
  // console.log("===== _timeZone", timeZone.value);
  startTimeSelectRef.value.taggleVisible(formData.startTime ?? undefined);
  startTimeSelectRef.value?.changeTimeZone(timeZone.value);
};

const doHandleEndTime = () => {
  if (date) {
    return;
  }
  if (!formData.startTime) {
    hkMessage("请先选择开始时间");
    return;
  }
  endTimeSelectRef.value.taggleVisible(formData.endTime || formData.startTime);
  endTimeSelectRef.value?.changeTimeZone(timeZone.value);
};
const taggleLevelPopover = () => {
  levelRef.value.taggleVisible(true);
};
const taggleRemindPopover = () => {
  remindRef.value.taggleVisible(true);
};
const taggleTagPopover = () => {
  tagRef.value.taggleVisible(true);
};
const taggleLinkPopover = () => {
  memberRef.value?.taggleVisible(true);
};
const changeStartTimeVal = (
  date: string[],
  time: string[],
  _timeZone: string
) => {
  const startTime = `${date[0]}-${date[1]}-${date[2]} ${time[0]}:${time[1]}`;
  timeZone.value = _timeZone;

  if (formData.endTime) {
    if (dayjs(startTime).isAfter(formData.endTime)) {
      // hkMessage("开始时间不能大于结束时间");
      // return;
      const endTime = formData.endTime;
      formData.endTime = startTime;
      formData.startTime = endTime;
      return;
    }
  }
  formData.startTime = startTime;
};

const changeEndTimeVal = (
  date: string[],
  time: string[],
  _timeZone: string
) => {
  const endTime = `${date[0]}-${date[1]}-${date[2]} ${time[0]}:${time[1]}`;
  // console.log("===== _timeZone", _timeZone);
  timeZone.value = _timeZone;
  if (formData.startTime) {
    if (dayjs(endTime).isBefore(formData.startTime)) {
      // hkMessage("结束时间不能小于开始时间");
      // return;
      const startTime = formData.startTime;
      formData.startTime = endTime;
      formData.endTime = startTime;
      return;
    }
  }
  formData.endTime = endTime;
};

const resetStartTime = () => {
  formData.startTime = "";
  formData.endTime = "";
};

const resetEndTime = () => {
  formData.endTime = "";
};

const changeLevelSelect = (val: any) => {
  formData.level = val?.text as string;
  formData.levelId = val?.value as number;
};

const changeTagSelect = (val: any) => {
  formData.tagId = val?.value as number;
  formData.tagName = val?.text as string;
};

const changeRepeatTimeSelect = (val: any) => {
  formData.repeat = val?.value as number;
  if (formData.remindArr.length) {
    if (val.value === ScheduleRepeatTimeEnum.DAY) {
      formData.remindArr = formData.remindArr.filter(
        (item) =>
          ![
            ScheduleTimeEnum.ONE_DAY,
            ScheduleTimeEnum.TWO_DAY,
            ScheduleTimeEnum.ONE_WEEK,
          ].includes(item.value as number)
      );
    } else if (val.value === ScheduleRepeatTimeEnum.WEEK) {
      formData.remindArr = formData.remindArr.filter(
        (item) => item.value !== ScheduleTimeEnum.ONE_WEEK
      );
    }
  }
  // if (val.value !== ScheduleRepeatTimeEnum.WEEK) {
  //   formData.weekRepeat = 0;
  // }
  // if (val.value !== ScheduleRepeatTimeEnum.MONTH) {
  //   formData.monthRepeat = 0;
  // }
  // if (val.value !== ScheduleRepeatTimeEnum.YEAR) {
  //   formData.yearRepeat = 0;
  // }
};

const changeRemindSelect = (val: any[]) => {
  formData.remindArr = val.sort((a, b) => {
    return a.value - b.value;
  });
};

const changeLinkSelect = (val: any[]) => {
  if (val.length) {
    formData.linkArr = val;
  } else {
    hkMessage("请选择人员");
  }
};

const filterScheduleTimeMap = computed(() => {
  if (formData.repeat === ScheduleRepeatTimeEnum.DAY) {
    return ScheduleTimeMap.filter(
      (item) =>
        ![
          ScheduleTimeEnum.ONE_DAY,
          ScheduleTimeEnum.TWO_DAY,
          ScheduleTimeEnum.ONE_WEEK,
        ].includes(item.value)
    );
  }
  if (formData.repeat === ScheduleRepeatTimeEnum.WEEK) {
    return ScheduleTimeMap.filter(
      (item) => item.value !== ScheduleTimeEnum.ONE_WEEK
    );
  }
  return ScheduleTimeMap;
});

const handleCache = (
  data: {
    tagPopupShow?: boolean;
  } = {}
) => {
  sessionStorage.setItem(
    PAGE_CACHE_KEY,
    JSON.stringify({
      formData,
      tagPopupShow: !!data.tagPopupShow,
    })
  );
};

const parseCache = () => {
  const pageCache = JSON.parse(sessionStorage.getItem(PAGE_CACHE_KEY) || "{}");
  if (pageCache) {
    Object.assign(formData, pageCache.formData);
    if (pageCache.tagPopupShow) {
      tagRef.value.taggleVisible(true);
    }
    sessionStorage.removeItem(PAGE_CACHE_KEY);
  }
};

const handleAddTag = () => {
  addInputPopup.value?.toggleVisible(true);
};

const handleAddTagSubmit = async (tag: string) => {
  createScheduleTagApi({
    title: tag,
  }).then(async (res) => {
    if (res.code === 0) {
      hkMessage("添加成功");
      const tagList = await setTagList(userInfo.value.homeId);
      tagOption.value = [
        {
          value: 0,
          text: "不关联",
        },
        ...tagList,
      ];
    } else {
      hkMessage(res.msg);
    }
  });
  addInputPopup.value?.toggleVisible(false);
};

const showConfirmEditPop = () => {
  confirmEditPopRef.value.taggleDialog(true);
};

if (!id) {
  endPageLoading();
}

onMounted(async () => {
  const memberList = await getAllMemberList();
  const tagList = await getTagList(userInfo.value.homeId);
  memberOption.value = memberList;
  tagOption.value = [
    {
      value: 0,
      text: "不关联",
    },
    ...tagList,
  ];
  if (defaultTime) {
    try {
      formData.startTime = (defaultTime as string) + dayjs().format(" HH:mm");
    } catch (error) {
      console.error("时间格式错误:", error);
    }
  }
  if (id) {
    getScheduleInfo(endPageLoading);
  } else {
    formData.linkArr = memberList.map((item) => ({
      value: item.identifyId,
      text: item.identifyType === 1 ? "业主" : item.nickname,
    }));
  }
});
</script>
<template>
  <MainContainer :exitLoading="true" :pageLoading="pageLoading">
    <template #header>
      <HeaderTit :title="id ? '编辑日程' : '添加日程'"> </HeaderTit>
    </template>
    <div class="schedule-edit-box hk-flex hk-flex-col">
      <div class="chedule-edit-form">
        <BaseItem label="事项" iconName="icon-pay-org">
          <Field
            type="textarea"
            :autosize="{ minHeight: 16, maxHeight: 100 }"
            :rows="1"
            v-model="formData.name"
            :placeholder="t('base.pleaseInputTxt')"
            maxlength="30"
          />
        </BaseItem>
        <BaseItem
          label="重复"
          iconName="icon-repeat"
          :isHaveRArrow="!disabledRepeat"
          :isRequire="true"
          @onHandle="doHandleRepeatTime"
        >
          <div @click.stop="doHandleRepeatTime">
            {{
              ScheduleRepeatTimeList.find(
                (item) => item.value === formData.repeat
              )?.text
            }}
          </div>
        </BaseItem>
        <BaseItem
          label="开始"
          iconName="icon-pay-time"
          :isHaveRArrow="!date"
          :isRequire="true"
          @onHandle="doHandleStartTime"
        >
          <div @click.stop="doHandleStartTime">
            <template v-if="formData.startTime">
              {{ formData.startTime }} ({{ getTimezoneOffset(timeZone) }}) ({{
                WEEK_LIST[dayjs(formData.startTime).day()]
              }})
            </template>
            <span v-else class="form-item-disable"> 请选择 </span>
          </div>
        </BaseItem>
        <BaseItem
          label="结束"
          iconName="icon-end-time"
          :isHaveRArrow="!date"
          :isRequire="true"
          @onHandle="doHandleEndTime"
        >
          <div @click.stop="doHandleEndTime">
            <template v-if="formData.endTime">
              {{ formData.endTime }} ({{ getTimezoneOffset(timeZone) }}) ({{
                WEEK_LIST[dayjs(formData.endTime).day()]
              }})
            </template>
            <span v-else class="form-item-disable"> 请选择 </span>
          </div>
        </BaseItem>
        <BaseItem
          label="等级"
          iconName="icon-level"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="taggleLevelPopover"
        >
          <div @click.stop="taggleLevelPopover">
            <template v-if="formData.level">
              <span
                :style="{
                  color:
                    ScheduleLevelColorMap[
                      formData.levelId as keyof typeof ScheduleLevelColorMap
                    ],
                }"
              >
                {{ formData.level }}
              </span>
            </template>
            <span v-else class="form-item-disable"> 请选择 </span>
          </div>
        </BaseItem>
        <BaseItem
          v-if="id"
          label="创建"
          iconName="icon-pay-human"
          :val-data="{
            type: 'text',
            value: formData.createName,
          }"
        />
        <BaseItem
          v-if="formData.repeat === ScheduleRepeatTimeEnum.ONCE"
          label="标签"
          iconName="icon-link"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="taggleTagPopover"
        >
          <div class="hk-one-line" @click.stop="taggleTagPopover">
            {{ formData.tagName }}
          </div>
        </BaseItem>
        <BaseItem
          label="提醒"
          iconName="icon-remind"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="taggleRemindPopover"
        >
          <div class="hk-one-line" @click.stop="taggleRemindPopover">
            <template v-if="formData.remindArr.length">
              {{ formData.remindArr.map((item) => item.text).join(",") }}
            </template>
            <span v-else class="form-item-disable"> 请选择 </span>
          </div>
        </BaseItem>
        <BaseItem
          label="人员"
          iconName="icon-pay-human"
          :isHaveRArrow="true"
          :isRequire="true"
          @onHandle="taggleLinkPopover"
        >
          <div class="hk-one-line" @click.stop="taggleLinkPopover">
            <template v-if="formData.linkArr.length">
              {{ formData.linkArr.map((item) => item.text).join("、") }}
            </template>
            <span v-else class="form-item-disable"> 请选择 </span>
          </div>
        </BaseItem>
        <BaseItem label="备注" iconName="icon-pay-desc">
          <Field
            type="textarea"
            :autosize="{ minHeight: 16 }"
            :rows="1"
            v-model="formData.remark"
            placeholder="请输入(选填)"
            maxlength="100"
          />
        </BaseItem>
        <div class="form-upload-img-box">
          <ItemIconLabel label="照片(选填)" iconName="icon-pay-picture" />
          <div class="form-upload-img form-upload-schedule-data-img">
            <UploadImg
              ref="uploadPictureImgRef"
              :fileValues="pictureList"
              :maxCount="6"
            />
          </div>
        </div>
      </div>
      <div class="footer-aux-btmbox"></div>
      <div class="footer-btn-box">
        <BtmSingleBtn
          :loading="saveLoading"
          :disable="btnDisable"
          :handleTxt="t('base.btn.save')"
          @onHandle="confirmSave"
        />
      </div>
    </div>

    <TimeSelect
      ref="startTimeSelectRef"
      :maxLimit="new Date(currYear + 10, 11, 31)"
      :minLimit="new Date(currYear - 10, 0, 1)"
      :maxTimeLimit="[23, 59]"
      :showResetBtn="!!formData.startTime"
      :showTimeZone="true"
      resetBtnTxt="重置"
      @onChangeVal="changeStartTimeVal"
      @onReset="resetStartTime"
    />
    <TimeSelect
      ref="endTimeSelectRef"
      :maxLimit="new Date(currYear + 10, 11, 31)"
      :minLimit="new Date(currYear - 10, 0, 1)"
      :maxTimeLimit="[23, 59]"
      :showResetBtn="!!formData.endTime"
      :showTimeZone="true"
      resetBtnTxt="重置"
      @onChangeVal="changeEndTimeVal"
      @onReset="resetEndTime"
    />

    <!-- 选择重复周期 -->
    <PopupSelect
      ref="repeatTimeRef"
      title="选择周期"
      :screenVal="{ value: formData.repeat, text: '' }"
      :categoryOptions="[{ list: ScheduleRepeatTimeList }]"
      @change="changeRepeatTimeSelect"
      :show-btn="false"
    >
      <template #customIcon>
        <img src="@/assets/images/ask-for-leave.png" alt="" />
      </template>
    </PopupSelect>

    <!-- 选择标签 -->
    <PopupSelect
      ref="tagRef"
      :screenVal="{ value: formData.tagId, text: '' }"
      :categoryOptions="[{ list: tagOption }]"
      @change="changeTagSelect"
      :show-btn="false"
      show-search
      height="80vh"
    >
      <template #title>
        <div class="add-tag-title-box">
          <div class="add-tag-box" @click="handleAddTag">
            <img src="@/assets/images/handle-add-icon.png" alt="right" />
            <p>新增</p>
          </div>
          选择标签
          <div />
        </div>
      </template>
      <template #customIcon>
        <!-- <Picture v-if="item.icon" :baseUrl="item.icon" alt="" /> -->
        <img src="@/assets/images/tag-icon.png" alt="" />
      </template>
    </PopupSelect>

    <PopupSelect
      ref="levelRef"
      title="选择等级"
      :screenVal="{ value: formData.levelId, text: '' }"
      :categoryOptions="[{ list: ScheduleLevelMap }]"
      @change="changeLevelSelect"
      :show-btn="false"
    >
      <template #customIcon>
        <img src="@/assets/images/ask-for-leave.png" alt="" />
      </template>
      <template #customText="{ item }">
        <span :style="{ color: item.color }">{{ item.text }}</span>
      </template>
    </PopupSelect>
    <MultipleSelect
      ref="remindRef"
      title="提醒设置"
      :show-search="false"
      :screenVal="formData.remindArr"
      :options="filterScheduleTimeMap"
      @update:screenVal="changeRemindSelect"
      :show-btn="false"
    >
      <template #customIcon>
        <img src="@/assets/images/ask-for-leave.png" alt="" />
      </template>
    </MultipleSelect>

    <MultipleSelect
      ref="memberRef"
      title="选择人员"
      :show-search="false"
      :screenVal="formData.linkArr"
      :options="memberOption"
      @update:screenVal="changeLinkSelect"
      must-select
      :show-btn="false"
    />
    <ConfrimPopAgain
      ref="confirmEditPopRef"
      popClass="tips-dialog-box"
      :customFooter="true"
      @onConfirm="confirmEdit"
    >
      <div class="tips-details-dialog">
        <div class="tips-dialog-content">确定修改该重复日程？</div>
        <div class="tips-dialog-content-tips">
          提示：{{
            formData.isOverdue
              ? "修改已过期重复日程仅对当前日程生效。"
              : "仅修改未过期的重复日程。"
          }}
        </div>
      </div>
    </ConfrimPopAgain>

    <AddInputPopup
      ref="addInputPopup"
      title="新增标签"
      placeholder="请输入"
      emptyMsg="请输入标签"
      :maxLength="10"
      @submit="handleAddTagSubmit"
    />
  </MainContainer>
</template>
<style lang="scss">
@use "./edit.scss";
</style>
