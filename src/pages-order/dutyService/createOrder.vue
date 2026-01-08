<route lang="json5">
{
  style: {
    navigationBarTitleText: '新建排班计划',
    enablePullDownRefresh: false,
    disableScroll: false,
  },
}
</route>

<template>
  <view class="create-duty-plan">
    <scroll-view class="content-scroll" scroll-y enable-flex>
      <uv-loading-icon
        v-if="pageLoading"
        mode="circle"
        color="#3c9cff"
        size="28"
        class="page-loading"
      />
      <uv-form ref="formRef" :model="formData" :rules="rules" labelPosition="top">
        <view class="card">
          <view class="card-header">
            <view>
              <view class="card-title">{{ planId ? '修改排班计划' : '创建排班计划' }}</view>
              <view class="card-subtitle">完善计划名称、值守中心与工位信息</view>
            </view>
          </view>
          <uv-form-item
            label="计划名称"
            labelWidth="auto"
            prop="planName"
            :required="true"
            labelPosition="top"
          >
            <view class="input-with-count">
              <uv-input
                v-model="formData.planName"
                maxlength="50"
                placeholder="请输入排班计划名称"
                border="surround"
                :disabled="formDisabled"
              />
              <text class="input-count">{{ formData.planName.length }}/50</text>
            </view>
          </uv-form-item>

          <FormSelect
            v-model="formData.centerId"
            label="选择值守中心"
            prop="centerId"
            :options="centerOptions"
            :isRequired="true"
            placeholder="请选择值守中心"
            labelPosition="top"
            :border="'surround'"
            :disabled="formDisabled"
            @change="onCenterSelect"
          />

          <view class="field-block">
            <view class="field-title">
              <text class="title-text">勾选工位</text>
              <text class="required">*</text>
            </view>
            <view class="field-desc">
              <text v-if="formData.stationIds.length">
                已选择 {{ formData.stationIds.length }} 个工位
              </text>
              <text v-else>请选择计划涉及的工位，支持多选</text>
              <text v-if="!hasCenterSelected" class="warn-text">请先选择值守中心</text>
            </view>
            <view class="station-summary" :class="{ empty: !stationSummary }">
              {{ stationSummary || '暂未选择工位' }}
            </view>
            <uv-button
              type="primary"
              size="mini"
              plain
              :disabled="formDisabled || !hasCenterSelected"
              @click="openStationPopup"
            >
              {{ formData.stationIds.length ? '调整工位' : '选择工位' }}
            </uv-button>
          </view>

          <DatePicker
            v-model="formData.startDate"
            label="开始时间"
            prop="startDate"
            :isRequired="true"
            placeholder="请选择开始时间"
            mode="date"
            :border="'surround'"
            :disabled="formDisabled"
            :maxDate="endDateMaxLimit"
            @change="onStartDateChange"
          />

          <DatePicker
            v-model="formData.endDate"
            label="结束时间"
            prop="endDate"
            :isRequired="true"
            placeholder="请选择结束时间"
            mode="date"
            :border="'surround'"
            :disabled="formDisabled"
            :minDate="startDateMinLimit"
            @change="onEndDateChange"
          />
        </view>

        <view class="card">
          <view class="card-header plan-header">
            <view>
              <view class="card-title">排班计划组</view>
              <view class="card-subtitle">为不同方案配置排班范围，可灵活新增/删除</view>
            </view>
            <uv-button
              type="primary"
              size="small"
              plain
              :disabled="formDisabled || !hasCenterSelected"
              @click="addGroup"
            >
              + 添加计划组
            </uv-button>
          </view>

          <view
            v-for="(group, index) in formData.dutyPlanGroupItems"
            :key="group.id"
            class="plan-group"
          >
            <view class="group-header">
              <text class="group-title">排班计划组 {{ index + 1 }}</text>
              <uv-button
                size="mini"
                type="error"
                plain
                :disabled="formDisabled || formData.dutyPlanGroupItems.length === 1"
                @click="removeGroup(index)"
              >
                删除
              </uv-button>
            </view>

            <FormSelect
              v-model="group.schemeId"
              label="班次方案"
              :options="shiftPlanOptions"
              :isRequired="true"
              placeholder="请选择班次方案"
              labelPosition="top"
              :border="'surround'"
              :disabled="formDisabled"
            />

            <FormSelect
              v-model="group.performanceTypeId"
              label="绩效方案"
              :options="performanceOptions"
              :isRequired="true"
              placeholder="请选择绩效方案"
              labelPosition="top"
              :border="'surround'"
              :disabled="formDisabled"
            />

            <FormSelect
              v-model="group.rosterType"
              label="排班时间类型"
              :options="rosterTypeOptions"
              :isRequired="true"
              placeholder="请选择排班时间类型"
              labelPosition="top"
              :border="'surround'"
              :disabled="formDisabled"
              @change="(value) => onRosterTypeChange(group, value)"
            />

            <FormCheckbox
              v-if="group.rosterType === 'WEEK'"
              v-model="group.rosterRange"
              label="排班星期"
              :options="weekOptions"
              :isRequired="true"
              :labelPosition="'top'"
              :disabled="formDisabled"
              :checkboxStyle="{ marginRight: '18rpx', marginBottom: '12rpx' }"
            />

            <view v-if="group.rosterType === 'DATE'" class="date-scope">
              <view class="scope-title">
                <text>排班日期（可多选）</text>
                <text class="required">*</text>
              </view>
              <view v-if="group.rosterRange.length" class="date-chip-wrap">
                <view v-for="item in group.rosterRange" :key="item" class="date-chip">
                  <text>{{ formatRosterDate(item) }}</text>
                  <uv-icon
                    v-if="!formDisabled"
                    name="close"
                    size="18"
                    color="#64748b"
                    @click="removeRosterDate(group, item)"
                  />
                </view>
              </view>
              <view v-else class="empty-tip">暂未选择排班日期</view>
              <uv-button
                size="small"
                type="primary"
                plain
                :disabled="formDisabled"
                @click="openRosterDatePicker(group)"
              >
                选择排班日期
              </uv-button>
              <view class="section-desc">请在计划开始与结束时间范围内选择可执行的日期</view>
            </view>
          </view>

          <uv-button
            class="full-btn"
            type="primary"
            plain
            :disabled="formDisabled || !hasCenterSelected"
            @click="addGroup"
          >
            + 继续添加排班计划组
          </uv-button>
        </view>

        <view class="card">
          <view class="card-header">
            <view>
              <view class="card-title">排班备注</view>
              <view class="card-subtitle">补充执行说明（选填）</view>
            </view>
          </view>
          <FormTextarea
            v-model="formData.remark"
            label="备注信息"
            placeholder="请输入备注说明，最多500字"
            :maxlength="500"
            :count="true"
            :autoHeight="true"
            :border="'surround'"
            :disabled="formDisabled"
          />
        </view>
      </uv-form>
    </scroll-view>

    <BottomButton
      class="bottom-button-fixed"
      :title="planId ? '修改排班计划' : '创建排班计划'"
      :disabled="submitting"
      @click="onSubmit"
    />

    <uv-popup
      ref="stationPopupRef"
      :show="stationPopupVisible"
      mode="bottom"
      round="32"
      @close="closeStationPopup"
      @maskClick="closeStationPopup"
    >
      <view class="station-popup">
        <view class="popup-header">
          <view>
            <view class="popup-title">选择工位</view>
            <view class="popup-desc">
              {{
                workstationList.length
                  ? `共 ${workstationList.length} 个工位，可多选`
                  : '暂无可选工位'
              }}
            </view>
          </view>
          <uv-icon name="close" size="20" color="#94a3b8" @click="closeStationPopup" />
        </view>
        <view class="popup-toolbar" v-if="workstationList.length">
          <uv-checkbox-group v-model="stationCheckGroupValue">
            <uv-checkbox :name="CHECK_ALL_VALUE" :indeterminate="stationIndeterminate">
              全选
            </uv-checkbox>
          </uv-checkbox-group>
          <text class="selected-tip">
            已选择 {{ selectedStationsDraft.length }} / {{ workstationList.length }}
          </text>
        </view>
        <scroll-view class="station-list" scroll-y v-if="workstationList.length">
          <uv-checkbox-group v-model="selectedStationsDraft">
            <view v-for="item in workstationList" :key="item.id" class="station-item">
              <uv-checkbox :name="item.id" :label="item.name" />
            </view>
          </uv-checkbox-group>
        </scroll-view>
        <uv-empty v-else mode="list" text="暂无可选工位" />
        <view class="popup-footer">
          <uv-button class="popup-btn" plain type="primary" @click="closeStationPopup">
            取消
          </uv-button>
          <uv-button class="popup-btn" type="primary" @click="confirmStationSelect">确定</uv-button>
        </view>
      </view>
    </uv-popup>

    <uv-calendar
      ref="rosterCalendarRef"
      v-model:show="rosterCalendarVisible"
      mode="multiple"
      :defaultDate="rosterCalendarSelected"
      :minDate="rosterCalendarStartDate"
      :maxDate="rosterCalendarEndDate"
      :color="'#3c9cff'"
      :confirmText="'确定'"
      :closeOnClickOverlay="true"
      @confirm="onRosterDatesConfirm"
      @close="closeRosterCalendar"
      @cancel="closeRosterCalendar"
    />
  </view>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import dayjs from 'dayjs'

import FormSelect from '@/components/form/select.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import DatePicker from '@/components/form/datePicker.vue'
import FormCheckbox from '@/components/form/checkbox.vue'
import BottomButton from '@/components/button/bottom_button.vue'
import { httpGet, httpPost } from '@/utils/http'

const API_ENDPOINTS = {
  dutyCenterList: '/drsp_elf/duty/center/list', // TODO: 填写获取值守中心的接口地址
  dutyStationList: '/drsp_elf/duty/station/list', // TODO: 填写获取工位列表的接口地址
  shiftPlanList: '/drsp_elf/duty/scheme/list_with_centerId', // TODO: 填写班次方案接口地址
  performancePlanList: '/drsp_elf/performance/type/list', // TODO: 绩效方案接口（若复用其它接口请更新）
  dutyPlanCreate: '/drsp_elf/duty/plan/create', // TODO: 创建排班计划接口
  dutyPlanModify: '/drsp_elf/duty/plan/modify', // TODO: 修改排班计划接口
  dutyPlanDetail: '/drsp_elf/duty/plan/detail/{planId}', // TODO: 排班计划详情接口
  dutyPlanUnpublish: '/drsp_elf/duty/plan/unpublish', // TODO: 停用排班计划接口
}

const formRef = ref()
const planId = ref('')
const planStatus = ref(-1)
const formDisabled = ref(false)
const pageLoading = ref(false)
const submitting = ref(false)

const dutyCenterList = ref([])
const workstationList = ref([])
const shiftPlanList = ref([])
const performancePlanList = ref([])

const CHECK_ALL_VALUE = 'CHECK_ALL'

const stationPopupRef = ref()
const stationPopupVisible = ref(false)
const selectedStationsDraft = ref([])
const stationCheckAll = ref(false)
const stationIndeterminate = ref(false)

const rosterCalendarRef = ref()
const rosterCalendarVisible = ref(false)
const rosterCalendarSelected = ref([])
const activeRosterGroupId = ref('')

const formData = reactive({
  planName: '',
  centerId: '',
  providerId: '',
  stationIds: [],
  startDate: '',
  endDate: '',
  remark: '',
  dutyPlanGroupItems: [],
})

const rules = reactive({
  planName: [{ required: true, message: '请输入排班计划名称', trigger: ['blur', 'change'] }],
  centerId: [{ required: true, message: '请选择值守中心', trigger: ['change'] }],
  startDate: [{ required: true, message: '请选择开始时间', trigger: ['change'] }],
  endDate: [
    { required: true, message: '请选择结束时间', trigger: ['change'] },
    {
      validator: (rule, value, callback) => {
        if (!value) {
          callback()
          return
        }
        if (formData.startDate && Number(value) < Number(formData.startDate)) {
          callback(new Error('结束时间不能小于开始时间'))
          return
        }
        callback()
      },
      trigger: ['change'],
    },
  ],
})

const rosterTypeOptions = [
  { label: '按星期设置', value: 'WEEK' },
  { label: '按日期设置', value: 'DATE' },
]

const weekOptions = [
  { label: '周一', value: 'MONDAY' },
  { label: '周二', value: 'TUESDAY' },
  { label: '周三', value: 'WEDNESDAY' },
  { label: '周四', value: 'THURSDAY' },
  { label: '周五', value: 'FRIDAY' },
  { label: '周六', value: 'SATURDAY' },
  { label: '周日', value: 'SUNDAY' },
]

const weekLabelMap = weekOptions.reduce((acc, cur) => {
  acc[cur.value] = cur.label
  return acc
}, {})

const centerOptions = computed(() =>
  dutyCenterList.value.map((item) => ({
    label: item.name,
    value: item.id,
  })),
)

const shiftPlanOptions = computed(() =>
  shiftPlanList.value.map((item) => ({
    label: item.name,
    value: item.id,
  })),
)

const performanceOptions = computed(() =>
  performancePlanList.value.map((item) => ({
    label: item.name,
    value: item.id,
  })),
)

const isEmptyValue = (value) => value === '' || value === null || value === undefined

const formatTimestampToDate = (value) => {
  if (isEmptyValue(value)) return ''
  const time = Number(value)
  if (Number.isNaN(time) || time <= 0) return ''
  return dayjs(time).format('YYYY-MM-DD')
}

const formatDateString = (value) => {
  if (isEmptyValue(value)) return ''
  const parsed = dayjs(value)
  if (!parsed.isValid()) return ''
  return parsed.format('YYYY-MM-DD')
}

const hasCenterSelected = computed(() => !isEmptyValue(formData.centerId))

const stationSummary = computed(() => {
  if (!formData.stationIds.length || !workstationList.value.length) return ''
  const names = workstationList.value
    .filter((item) => formData.stationIds.includes(item.id))
    .map((item) => item.name)
  return names.join('、')
})

const rosterCalendarStartDate = computed(() => formatTimestampToDate(formData.startDate))
const rosterCalendarEndDate = computed(() => formatTimestampToDate(formData.endDate))

// 开始时间的最大日期限制（不能超过结束时间）
const endDateMaxLimit = computed(() => {
  if (!formData.endDate) {
    // 如果没有结束时间，设置为10年后
    const date = new Date()
    date.setFullYear(date.getFullYear() + 10)
    return date.getTime()
  }
  return Number(formData.endDate)
})

// 结束时间的最小日期限制（不能小于开始时间）
const startDateMinLimit = computed(() => {
  if (!formData.startDate) {
    // 如果没有开始时间，设置为10年前
    const date = new Date()
    date.setFullYear(date.getFullYear() - 10)
    return date.getTime()
  }
  return Number(formData.startDate)
})

const createEmptyGroup = () => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  schemeId: '',
  performanceTypeId: '',
  rosterType: '',
  rosterRange: [],
})

const syncStationCheckStatus = () => {
  const total = workstationList.value.length
  const selected = selectedStationsDraft.value.length
  stationCheckAll.value = total > 0 && selected === total
  stationIndeterminate.value = selected > 0 && selected < total
}

const stationCheckGroupValue = computed({
  get: () => (stationCheckAll.value ? [CHECK_ALL_VALUE] : []),
  set: (value) => {
    const checked = Array.isArray(value) && value.includes(CHECK_ALL_VALUE)
    handleCheckAll(checked)
  },
})

watch(
  selectedStationsDraft,
  () => {
    syncStationCheckStatus()
  },
  { deep: true },
)

watch(
  () => workstationList.value,
  () => {
    selectedStationsDraft.value = selectedStationsDraft.value.filter((id) =>
      workstationList.value.some((item) => item.id === id),
    )
    syncStationCheckStatus()
  },
  { deep: true },
)

const normalizeSelectValue = (payload) => {
  if (payload && typeof payload === 'object') {
    if ('value' in payload) return payload.value
    if ('id' in payload) return payload.id
  }
  return payload
}

const onCenterSelect = (payload) => {
  const newValue = normalizeSelectValue(payload?.value ?? payload)
  applyCenterChange(newValue)
}

const applyCenterChange = async (centerId) => {
  formData.stationIds = []
  workstationList.value = []
  shiftPlanList.value = []
  selectedStationsDraft.value = []

  if (isEmptyValue(centerId)) {
    formData.providerId = ''
    return
  }
  const current = dutyCenterList.value.find((item) => item.id === centerId)
  formData.providerId = current?.providerId || ''
  await Promise.all([fetchWorkstationList(centerId), fetchShiftPlanList(centerId)])
}

const openStationPopup = () => {
  if (!hasCenterSelected.value) {
    uni.showToast({ title: '请先选择值守中心', icon: 'none' })
    return
  }
  selectedStationsDraft.value = [...formData.stationIds]
  stationPopupVisible.value = true
  stationPopupRef.value?.open?.()
}

const closeStationPopup = () => {
  stationPopupVisible.value = false
  stationPopupRef.value?.close?.()
}

const handleCheckAll = (checked) => {
  const nextChecked =
    typeof checked === 'boolean'
      ? checked
      : Array.isArray(checked)
        ? checked.includes(CHECK_ALL_VALUE)
        : !!checked
  if (nextChecked) {
    selectedStationsDraft.value = workstationList.value.map((item) => item.id)
  } else {
    selectedStationsDraft.value = []
  }
}

const confirmStationSelect = () => {
  formData.stationIds = [...selectedStationsDraft.value]
  closeStationPopup()
}

const onStartDateChange = (value) => {
  // 如果开始时间变更后，结束时间小于开始时间，清空结束时间并提示
  if (formData.endDate && Number(formData.endDate) < Number(value)) {
    formData.endDate = ''
    uni.showToast({ title: '结束时间不能小于开始时间', icon: 'none' })
  }
  filterAllDateGroups()
}

const onEndDateChange = (value) => {
  // 验证结束时间不能小于开始时间
  if (formData.startDate && Number(value) < Number(formData.startDate)) {
    formData.endDate = ''
    uni.showToast({ title: '结束时间不能小于开始时间', icon: 'none' })
    return
  }
  filterAllDateGroups()
}

const filterAllDateGroups = () => {
  if (!formData.startDate || !formData.endDate) return
  const start = Number(formData.startDate)
  const end = Number(formData.endDate)
  formData.dutyPlanGroupItems.forEach((group) => {
    if (group.rosterType === 'DATE') {
      group.rosterRange = group.rosterRange.filter((item) => {
        const time = dayjs(item).valueOf()
        return time >= start && time <= end
      })
    }
  })
}

const onRosterTypeChange = (group, payload) => {
  const value = normalizeSelectValue(payload?.value ?? payload)
  group.rosterType = value
  group.rosterRange = []
}

const openRosterDatePicker = (group) => {
  if (!formData.startDate || !formData.endDate) {
    uni.showToast({ title: '请先完善计划时间', icon: 'none' })
    return
  }
  activeRosterGroupId.value = group.id
  rosterCalendarSelected.value = Array.isArray(group.rosterRange) ? [...group.rosterRange] : []
  rosterCalendarVisible.value = true
  rosterCalendarRef.value?.open?.()
}

const extractCalendarDates = (payload) => {
  if (!payload) return []
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.value)) return payload.value
  if (Array.isArray(payload?.values)) return payload.values
  if (Array.isArray(payload?.dates)) return payload.dates
  if (Array.isArray(payload?.fulldates)) return payload.fulldates
  if (Array.isArray(payload?.fullDates)) return payload.fullDates
  if (Array.isArray(payload?.fulldate)) return payload.fulldate
  if (Array.isArray(payload?.fullDate)) return payload.fullDate
  if (payload?.value) return [payload.value]
  if (payload?.fulldate) return [payload.fulldate]
  if (payload?.fullDate) return [payload.fullDate]
  return []
}

const onRosterDatesConfirm = (event) => {
  if (!activeRosterGroupId.value) {
    closeRosterCalendar()
    return
  }
  const group = formData.dutyPlanGroupItems.find((item) => item.id === activeRosterGroupId.value)
  if (!group || group.rosterType !== 'DATE') return
  const selectedDates = extractCalendarDates(event)
    .map((date) => formatDateString(date))
    .filter(Boolean)
  const uniqueDates = Array.from(new Set(selectedDates))
  const start = Number(formData.startDate)
  const end = Number(formData.endDate)
  const constrainedDates = uniqueDates.filter((date) => {
    if (!formData.startDate || !formData.endDate) return true
    const time = dayjs(date).valueOf()
    return time >= start && time <= end
  })
  constrainedDates.sort((a, b) => dayjs(a).valueOf() - dayjs(b).valueOf())
  group.rosterRange = constrainedDates
  closeRosterCalendar()
}

const removeRosterDate = (group, date) => {
  group.rosterRange = group.rosterRange.filter((item) => item !== date)
}

const closeRosterCalendar = () => {
  rosterCalendarVisible.value = false
}

const formatRosterDate = (value) => {
  if (weekLabelMap[value]) return weekLabelMap[value]
  try {
    return dayjs(value).format('MM月DD日')
  } catch (error) {
    return value
  }
}

const addGroup = () => {
  formData.dutyPlanGroupItems.push(createEmptyGroup())
}

const removeGroup = (index) => {
  if (formData.dutyPlanGroupItems.length === 1) {
    uni.showToast({ title: '至少保留一个计划组', icon: 'none' })
    return
  }
  formData.dutyPlanGroupItems.splice(index, 1)
}

const validateGroups = () => {
  for (let i = 0; i < formData.dutyPlanGroupItems.length; i += 1) {
    const group = formData.dutyPlanGroupItems[i]
    const idx = i + 1
    if (!group.schemeId) return `请完善第${idx}个计划组的班次方案`
    if (!group.performanceTypeId) return `请完善第${idx}个计划组的绩效方案`
    if (!group.rosterType) return `请完善第${idx}个计划组的排班时间类型`
    if (!group.rosterRange.length) {
      return group.rosterType === 'WEEK'
        ? `请至少选择第${idx}个计划组的排班星期`
        : `请至少选择第${idx}个计划组的排班日期`
    }
  }
  return ''
}

const buildSubmitData = () => ({
  planName: formData.planName,
  centerId: formData.centerId,
  startDate: Number(formData.startDate) || '',
  endDate: Number(formData.endDate) || '',
  stationIds: formData.stationIds,
  providerId: formData.providerId,
  dutyPlanGroupItems: formData.dutyPlanGroupItems.map((group) => ({
    schemeId: group.schemeId,
    performanceTypeId: group.performanceTypeId,
    rosterType: group.rosterType,
    rosterRange: group.rosterRange,
  })),
  memo: formData.remark,
})

const validateForm = async () => {
  if (!formRef.value?.validate) return true
  try {
    await formRef.value.validate()
    return true
  } catch (error) {
    throw error || new Error('表单校验失败')
  }
}

const onSubmit = async () => {
  if (formDisabled.value) return
  if (submitting.value) return
  if (!formData.stationIds.length) {
    uni.showToast({ title: '请选择工位', icon: 'none' })
    return
  }
  const groupError = validateGroups()
  if (groupError) {
    uni.showToast({ title: groupError, icon: 'none' })
    return
  }
  try {
    submitting.value = true
    await validateForm()
    const payload = buildSubmitData()
    let res
    if (planId.value) {
      if (!API_ENDPOINTS.dutyPlanModify) {
        uni.showToast({ title: '未配置修改接口', icon: 'none' })
        return
      }
      res = await httpPost(API_ENDPOINTS.dutyPlanModify, { ...payload, planId: planId.value })
    } else {
      if (!API_ENDPOINTS.dutyPlanCreate) {
        uni.showToast({ title: '未配置创建接口', icon: 'none' })
        return
      }
      res = await httpPost(API_ENDPOINTS.dutyPlanCreate, payload)
    }
    if (res?.code === 0) {
      uni.showToast({ title: planId.value ? '修改成功' : '创建成功', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 800)
    }
  } catch (error) {
    console.error('提交失败', error)
  } finally {
    submitting.value = false
  }
}

const enableEdit = () => {
  formDisabled.value = false
}

const goBack = () => {
  uni.navigateBack()
}

const handleUnpublish = async () => {
  if (!planId.value) return
  if (!API_ENDPOINTS.dutyPlanUnpublish) {
    uni.showToast({ title: '未配置停用接口', icon: 'none' })
    return
  }
  const modalRes = await uni.showModal({
    title: '提示',
    content: '确定要停用当前排班计划吗？',
  })
  if (!modalRes.confirm) return
  try {
    pageLoading.value = true
    const res = await httpPost(API_ENDPOINTS.dutyPlanUnpublish, { planId: planId.value })
    if (res?.code === 0) {
      uni.showToast({ title: '停用成功', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 600)
    }
  } catch (error) {
    console.error('停用失败', error)
  } finally {
    pageLoading.value = false
  }
}

const fetchDutyCenterList = async () => {
  if (!API_ENDPOINTS.dutyCenterList) return
  try {
    const res = await httpPost(API_ENDPOINTS.dutyCenterList, { includeChildAll: true })
    if (res?.code === 0) {
      const list = Array.isArray(res.data) ? res.data : res.data?.result || []
      dutyCenterList.value = list.map((item) => ({
        id: item.centerId || item.id,
        name: item.centerName || item.name,
        providerId: item.providerId || '',
      }))
    }
  } catch (error) {
    console.error('获取值守中心失败', error)
    dutyCenterList.value = []
  }
}

const fetchPerformancePlanList = async () => {
  if (API_ENDPOINTS.performancePlanList) {
    try {
      const res = await httpPost(API_ENDPOINTS.performancePlanList, { orderType: '6', type: 0 })
      if (res?.code === 0) {
        const list = Array.isArray(res.data) ? res.data : res.data?.result || []
        performancePlanList.value = list.map((item) => ({
          id: item.id,
          name: item.name,
        }))
        return
      }
    } catch (error) {
      console.error('获取绩效方案失败', error)
    }
  }
  performancePlanList.value = []
}

const fetchWorkstationList = async (centerId) => {
  if (!API_ENDPOINTS.dutyStationList) return
  try {
    const res = await httpPost(API_ENDPOINTS.dutyStationList, { centerId, status: 1 })
    if (res?.code === 0) {
      const list = Array.isArray(res.data) ? res.data : res.data?.result || []
      workstationList.value = list.map((item) => ({
        id: item.stationId || item.id,
        name: item.stationName || item.name,
      }))
    }
  } catch (error) {
    console.error('获取工位失败', error)
    workstationList.value = []
  }
}

const fetchShiftPlanList = async (centerId) => {
  if (!API_ENDPOINTS.shiftPlanList) return
  try {
    const res = await httpGet(API_ENDPOINTS.shiftPlanList, { centerId })
    if (res?.code === 0) {
      const list = Array.isArray(res.data) ? res.data : res.data?.result || []
      shiftPlanList.value = list.map((item) => ({
        id: item.id || item.schemeId,
        name: item.name || item.schemeName,
      }))
    }
  } catch (error) {
    console.error('获取班次方案失败', error)
    shiftPlanList.value = []
  }
}

const fetchPlanDetail = async () => {
  if (!planId.value) {
    formData.dutyPlanGroupItems = [createEmptyGroup()]
    formDisabled.value = false
    return
  }
  if (!API_ENDPOINTS.dutyPlanDetail) {
    uni.showToast({ title: '未配置详情接口', icon: 'none' })
    formData.dutyPlanGroupItems = [createEmptyGroup()]
    return
  }
  try {
    pageLoading.value = true
    const res = await httpGet(API_ENDPOINTS.dutyPlanDetail, { planId: planId.value })
    if (res?.code === 0) {
      const data = res.data || {}
      planStatus.value = data.status ?? -1
      formDisabled.value = planStatus.value === 1 || planStatus.value === 0

      formData.planName = data.planName ?? ''
      formData.centerId = data.centerId ?? ''
      formData.providerId = data.providerId ?? ''
      formData.startDate = data.startDate ?? ''
      formData.endDate = data.endDate ?? ''
      formData.remark = data.memo ?? ''

      formData.stationIds = Array.isArray(data.stations)
        ? data.stations
            .map((item) => {
              if (typeof item === 'string') return item
              return item?.id || item?.stationId
            })
            .filter(Boolean)
        : data.stationIds || []

      if (formData.centerId) {
        await Promise.all([
          fetchWorkstationList(formData.centerId),
          fetchShiftPlanList(formData.centerId),
        ])
      }

      if (data.dutyPlanGroupItems?.length) {
        formData.dutyPlanGroupItems = data.dutyPlanGroupItems.map((item, index) => ({
          id: `${Date.now()}-${index}`,
          schemeId: item.schemeId || '',
          performanceTypeId: item.performanceTypeId || '',
          rosterType: item.rosterType || '',
          rosterRange: Array.isArray(item.rosterRange) ? item.rosterRange : [],
        }))
      } else {
        formData.dutyPlanGroupItems = [createEmptyGroup()]
      }
    } else {
      formData.dutyPlanGroupItems = [createEmptyGroup()]
    }
  } catch (error) {
    console.error('获取排班计划详情失败', error)
    formData.dutyPlanGroupItems = [createEmptyGroup()]
  } finally {
    pageLoading.value = false
  }
}

const initPage = async (options) => {
  planId.value = options?.planId || ''
  await Promise.all([fetchDutyCenterList(), fetchPerformancePlanList()])
  await fetchPlanDetail()
}

onLoad((options) => {
  initPage(options || {})
})
</script>

<style scoped lang="scss">
.create-duty-plan {
  height: calc(100vh - var(--status-bar-height) - var(--safe-area-bottom));
  background: #f5f7fb;
  display: flex;
  flex-direction: column;
}

.content-scroll {
  flex: 1;
  padding: 32rpx;
  padding-bottom: calc(120rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.page-loading {
  margin-bottom: 16rpx;
}

.card {
  background: #fff;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 12rpx 32rpx rgba(15, 23, 42, 0.06);
}

.card-header {
  margin-bottom: 24rpx;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #111827;
}

.card-subtitle {
  margin-top: 8rpx;
  font-size: 26rpx;
  color: #94a3b8;
}

.input-with-count {
  position: relative;
}

.input-count {
  font-size: 24rpx;
  color: #94a3b8;
  display: block;
  margin-top: 8rpx;
  text-align: right;
}

.field-block {
  border: 1rpx solid #e2e8f0;
  border-radius: 16rpx;
  padding: 24rpx;
  margin: 24rpx 0;
  background: #f8fafc;
}

.field-title {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  font-weight: 500;
  color: #1f2937;
}

.title-text {
  font-weight: 600;
}

.field-desc {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #475569;
}

.warn-text {
  margin-left: 10rpx;
  color: #ea580c;
}

.station-summary {
  margin: 12rpx 0 16rpx;
  font-size: 26rpx;
  color: #0f172a;
  line-height: 1.5;
}

.station-summary.empty {
  color: #cbd5f5;
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.plan-group {
  border: 1rpx solid #e2e8f0;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  background: #f9fbff;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.group-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #0f172a;
}

.date-scope {
  margin-top: 16rpx;
  border: 1rpx dashed #cbd5f5;
  border-radius: 16rpx;
  padding: 20rpx;
  background: #fff;
}

.scope-title {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  font-weight: 500;
  color: #1e293b;
  margin-bottom: 12rpx;
}

.date-chip-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.date-chip {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background: #e0ecff;
  color: #1d4ed8;
  font-size: 24rpx;
}

.empty-tip {
  font-size: 24rpx;
  color: #94a3b8;
  margin-bottom: 12rpx;
}

.section-desc {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #94a3b8;
}

.full-btn {
  width: 100%;
  margin-top: 6rpx;
}

.bottom-button-fixed {
  right: 0;
  position: fixed;
  bottom: 0;
  z-index: 10;
  left: 0;
}

.station-popup {
  padding: 32rpx;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #111827;
}

.popup-desc {
  font-size: 26rpx;
  color: #94a3b8;
  margin-top: 6rpx;
}

.popup-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.selected-tip {
  font-size: 26rpx;
  color: #475569;
}

.station-list {
  flex: 1;
  max-height: 60vh;
  padding-right: 8rpx;
}

.station-item {
  padding: 18rpx 0;
  border-bottom: 1rpx solid #f1f5f9;
}

.popup-footer {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}

.popup-btn {
  flex: 1;
}
</style>
