const baseIconUrl = 'https://imyxg.oss-cn-hangzhou.aliyuncs.com/drsp/icon'

export interface IconGroups {
  images: ImageIcons
  assetPatrol: AssetPatrol
  homeIcons: HomeIcons
  loginIcons: LoginIcons
  mineIcons: MineIcons
  orderIcons: OrderIcons
}

export const Icons: IconGroups = {
  images: {
    addIcon: `${baseIconUrl}/images/add_icon.png`,
    deleteIcon: `${baseIconUrl}/images/delete_icon.png`,
    deleteWarningIcon: `${baseIconUrl}/images/delete_warning_icon.png`,
    imgUpload: `${baseIconUrl}/images/imgUpload.png`,
    messageIcon: `${baseIconUrl}/images/message_icon.png`,
    roundedClose: `${baseIconUrl}/images/rounded_close.png`,
    scanIcon: `${baseIconUrl}/images/scan_icon.png`,
    dataEmpty: `${baseIconUrl}/data_empty.png`,
    uploadingIcon: `${baseIconUrl}/uploading_icon.png`,
    cameraIcon: `${baseIconUrl}/camera_icon.png`,
    editIcon: `${baseIconUrl}/edit_icon.png`,
    whiteArrowLeft: `${baseIconUrl}/white_arrow_left.png`,
  },
  assetPatrol: {
    allOrder: `${baseIconUrl}/images/assetPatrol/all_order.png`,
    assetLogo: `${baseIconUrl}/images/assetPatrol/asset-logo.png`,
    createIcon: `${baseIconUrl}/images/assetPatrol/create_icon.png`,
    myOrder: `${baseIconUrl}/images/assetPatrol/my_order.png`,
    taskIcon: `${baseIconUrl}/images/assetPatrol/task_icon.png`,
  },
  homeIcons: {
    homeAsset: `${baseIconUrl}/images/home/home_asset.png`,
    homeCreateInspect: `${baseIconUrl}/images/home/home_create_inspect.png`,
    homeCreateRepair: `${baseIconUrl}/images/home/home_create_repair.png`,
    homeHeader: `${baseIconUrl}/images/home/home_header.png`,
    homeInspect: `${baseIconUrl}/images/home/home_inspect.png`,
    homeRepair: `${baseIconUrl}/images/home/home_repair.png`,
    loudspeaker: `${baseIconUrl}/images/home/loudspeaker.png`,
    noticeBoard: `${baseIconUrl}/images/home/notice_board.png`,
    laba: `${baseIconUrl}/images/home/laba.png`,
    nodata2: `${baseIconUrl}/images/home/nodata2.png`,
  },
  loginIcons: {
    loginBgPeople: `${baseIconUrl}/images/login/login_bg.png`,
    loginBg: `${baseIconUrl}/images/login/login_bg_people.png`,
    logo: `${baseIconUrl}/images/login/logo.png`,
    weChat: `${baseIconUrl}/images/login/weChat.png`,
  },
  mineIcons: {
    iconPsd: `${baseIconUrl}/images/my/icon_psd.png`,
    iconVersion: `${baseIconUrl}/images/my/icon_version.png`,
    iconWx: `${baseIconUrl}/images/my/icon_wx.png`,
    iconSkill: `${baseIconUrl}/images/my/skill_icon.png`,
    iconCoverage: `${baseIconUrl}/images/my/coverage_icon.png`,
    authBg: `${baseIconUrl}/mine/auth_bg.png`,
    idCardBase: `${baseIconUrl}/mine/idCard_base.png`,
    idCardFront: `${baseIconUrl}/mine/idCard_front.png`,
    locationIcon: `${baseIconUrl}/images/my/location_gray.png`,
    pinIcon: `${baseIconUrl}/images/my/pin_icon.png`,
    currentPosition: `${baseIconUrl}/images/my/current_position.png`,
    declineIcon: `${baseIconUrl}/images/my/decline_icon.png`,
    riseIcon: `${baseIconUrl}/images/my/rise_icon.png`,
    keypadDelete: `${baseIconUrl}/images/my/keypad_delete.png`,
    verifiedIcon: `${baseIconUrl}/images/my/verified_icon.png`,
    noCriminalIcon: `${baseIconUrl}/images/my/no_criminal_icon.png`,
    briefcaseIcon: `${baseIconUrl}/images/my/briefcase_icon.png`,
    degreeIcon: `${baseIconUrl}/images/my/degree_icon.png`,
    exchangeIcon: `${baseIconUrl}/images/my/exchange_icon.png`,
    processIcon: `${baseIconUrl}/images/my/process_icon.png`,
    starIcon: `${baseIconUrl}/images/my/star_icon.png`,
    bankCardIcon: `${baseIconUrl}/images/my/bank_card_icon.png`,
  },
  orderIcons: {
    airport: `${baseIconUrl}/images/order/airport.png`,
    updateIcon: `${baseIconUrl}/images/order/biangeng_icon.png`,
    rebookIcon: `${baseIconUrl}/images/order/chongxinyuyue_icon.png`,
    copy: `${baseIconUrl}/images/order/copy.png`,
    orderCollaborateIcon: `${baseIconUrl}/images/order/gongdanxietong_icon.png`,
    hangIcon: `${baseIconUrl}/images/order/guaqi_icon.png`,
    inspectionIcon: `${baseIconUrl}/images/order/inspection_icon.png`,
    inspectionTemplateIcon: `${baseIconUrl}/images/order/inspection_template_icon.png`,
    orderFlowIcon: `${baseIconUrl}/images/order/order_flow_icon.png`,
    orderNo: `${baseIconUrl}/images/order/orderNo.png`,
    ratingIcon: `${baseIconUrl}/images/order/pingjia_icon.png`,
    cancelIcon: `${baseIconUrl}/images/order/quxiao_icon.png`,
    siteName: `${baseIconUrl}/images/order/siteName.png`,
    toolsIcon: `${baseIconUrl}/images/order/toolsIcon.png`,
    backOrderIcon: `${baseIconUrl}/images/order/tuidan_icon.png`,
    teamCheckInIcon: `${baseIconUrl}/images/order/xietongqiandao_icon.png`,
    groupIcon: `${baseIconUrl}/order/groupIcon.png`,
    orderIcon: `${baseIconUrl}/order/order_icon.png`,
    orderPhone: `${baseIconUrl}/order/order_phone.png`,
    typeIcon: `${baseIconUrl}/order/typeIcon.png`,
  },
}

// 通用的
export type ImageIcons = {
  addIcon: string
  deleteIcon: string
  deleteWarningIcon: string
  imgUpload: string
  messageIcon: string
  roundedClose: string
  scanIcon: string
  dataEmpty: string
  uploadingIcon: string
  cameraIcon: string
  editIcon: string
  whiteArrowLeft: string
}

// 资产的
export type AssetPatrol = {
  allOrder: string
  assetLogo: string
  createIcon: string
  myOrder: string
  taskIcon: string
}

// 首页的
export type HomeIcons = {
  homeAsset: string
  homeCreateInspect: string
  homeCreateRepair: string
  homeHeader: string
  homeInspect: string
  homeRepair: string
  loudspeaker: string
  noticeBoard: string
  laba: string
  nodata2: string
}

// 登录的
export type LoginIcons = {
  loginBgPeople: string
  loginBg: string
  logo: string
  weChat: string
}

// 我的
export type MineIcons = {
  iconPsd: string
  iconVersion: string
  iconWx: string
  authBg: string
  idCardBase: string
  idCardFront: string
  iconSkill: string
  iconCoverage: string
  locationIcon: string
  pinIcon: string
  currentPosition: string
  declineIcon: string
  riseIcon: string
  keypadDelete: string
  verifiedIcon: string
  noCriminalIcon: string
  briefcaseIcon: string
  degreeIcon: string
  exchangeIcon: string
  processIcon: string
  starIcon: string
  bankCardIcon: string
}

// 所有工单的
export type OrderIcons = {
  airport: string
  updateIcon: string
  rebookIcon: string
  copy: string
  orderCollaborateIcon: string
  hangIcon: string
  inspectionIcon: string
  inspectionTemplateIcon: string
  orderFlowIcon: string
  orderNo: string
  ratingIcon: string
  cancelIcon: string
  siteName: string
  toolsIcon: string
  backOrderIcon: string
  teamCheckInIcon: string
  groupIcon: string
  orderIcon: string
  orderPhone: string
  typeIcon: string
}
