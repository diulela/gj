import type { App, Component } from 'vue'
import MainContainer from '@/layout/mainContainer.vue'
import { SvgIcon } from './SvgIcon'
import { HkPopover } from './HkPopobver'
import { MonthSelect } from './MonthSelect'
import { DownRefresh } from './DownRefresh'
import { SecondHeader } from './SecondHeader'
import { DataInfoItem } from './DataInfoItem'
import { BaseHandleBtn, BtmSingleBtn } from './BaseHandleBtn'
import { ConfrimPopAgain } from './HkModal'
import { TimeSelect, DateSelect } from './TimeSelect'
import { AreaCodeSelect } from './AreaCodeSelect'
import { FormItemPop } from './FormItemPop'
import { AddMember } from './AddMember'
import { AreaSelect } from './AreaSelect'
import { HkEmpty, HkNoHome, Empty } from './HkEmpty'
import { PreviewImage } from './PreviewImage'
import { LogoutBtn } from './LogoutBtn'
import { PageLoading, PageDataLoading } from './PageLoading'
import { Picture } from './Picture'
import { AppUploadImg, AppUploadHead, UploadImg } from './AppUploadImg'
import InfoItemImg from './InfoItemImg.vue'
import SubstringTxt from './SubstringTxt.vue'
import HandleBtmBtn from './handleBtmBtn.vue'
import ReportMid from './MiddleComp/ReportMid.vue'
import SubpageMid from './MiddleComp/SubpageMid.vue'
import StatisticMid from './MiddleComp/StatisticMid.vue'
import SetupMid from './MiddleComp/SetupMid.vue'
import HkPullRefreshLoad from './HkPullRefreshLoad.vue'

const Components: {
  [propName: string]: Component
} = {
  SvgIcon,
  MainContainer,
  HkPopover,
  MonthSelect,
  DownRefresh,
  SecondHeader,
  DataInfoItem,
  BaseHandleBtn,
  ConfrimPopAgain,
  BtmSingleBtn,
  TimeSelect,
  AreaCodeSelect,
  FormItemPop,
  DateSelect,
  AddMember,
  AreaSelect,
  HkEmpty,
  Empty,
  HkNoHome,
  PreviewImage,
  LogoutBtn,
  PageLoading,
  AppUploadImg,
  AppUploadHead,
  UploadImg,
  InfoItemImg,
  SubstringTxt,
  Picture,
  HandleBtmBtn,
  ReportMid,
  SubpageMid,
  StatisticMid,
  SetupMid,
  HkPullRefreshLoad,
  PageDataLoading
}

export default {
  install: (app: App) => {
    Object.keys(Components).forEach((key) => {
      app.component(key, Components[key])
    })
  },
}
