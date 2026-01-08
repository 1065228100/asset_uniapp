<route lang="json5">
{
  style: {
    navigationBarTitleText: '新建货品移交',
    enablePullDownRefresh: false, //禁止下滑刷屏
    disableScroll: false,
  },
}
</route>
<template>
  <view class="addStock">
    <!-- <view class="steps">
      <uv-steps :current="active" activeColor="#1890ff">
        <uv-steps-item title="选择仓库"></uv-steps-item>
        <uv-steps-item title="出库清单"></uv-steps-item>
        <uv-steps-item title="完成出库"></uv-steps-item>
      </uv-steps>
    </view> -->


    <!-- 移交信息 -->
    <view class="form-content">
      <detailCardTitle title="移交信息" />
      <uv-form
        labelPosition="top"
        ref="transferFormRef"
        :model="transferParams"
        :rules="transferRules"
        :labelStyle="{ fontSize: '28rpx', color: '#64748b', padding: 0 }"
      >
        <!-- 移交类型 -->
        <uv-form-item
          label="移交类型"
          prop="transferType"
          :required="true"
          labelPosition="left"
          labelWidth="90"
          :borderBottom="true"
        >
          <uv-radio-group v-model="transferParams.transferType" placement="row">
            <uv-radio name="PERSONAL_ACCEPT" label="个人接收" size="18" :customStyle="{marginRight: '8px'}"  />
            <uv-radio name="WAREHOUSE_ACCEPT" label="仓库接收" size="18" />
          </uv-radio-group>
        </uv-form-item>

        <!-- 选择工程师 - 个人接收时显示 -->
        <FormSelect
          v-if="transferParams.transferType === 'PERSONAL_ACCEPT'"
          labelWidth="100"
          :border="border"
          labelPosition="left"
          prop="engineerId"
          v-model="transferParams.engineerId"
          :isRequired="true"
          :options="engineerList"
          label="选择工程师"
          placeholder="请输入工程师姓名进行查询选择"
          :borderBottom="true"
          @change="onEngineerChange"
        />

        <!-- 选择仓库 - 仓库接收时显示 -->
        <FormSelect
          v-if="transferParams.transferType === 'WAREHOUSE_ACCEPT'"
          labelWidth="100"
          :border="border"
          labelPosition="left"
          prop="transferWarehouseId"
          v-model="transferParams.transferWarehouseId"
          :isRequired="true"
          :options="transferWarehouseList"
          label="选择仓库"
          placeholder="请选择仓库"
          :borderBottom="true"
          @change="onWarehouseChange"
        />

        <!-- 所属服务站 -->
        <FormInput
          labelWidth="100"
          :border="border"
          labelPosition="left"
          v-model="displayOrgName"
          label="所属服务站"
          placeholder="--"
          :readonly="true"
          :borderBottom="true"
        />

        <!-- 移交备注 -->
        <FormTextarea
          v-model="transferParams.transferMemo"
          label="移交备注"
          labelPosition="top"
          :maxlength="200"
          placeholder="请输入移交备注"
          :border="'none'"
          :borderBottom="true"
          inputAlign="left"
          :autoHeight="true"
          :count="true"
          yPadding="20rpx"
        />

        <!-- 移交照片 -->
        <FormBatchUploadFile
          labelPosition="top"
          v-model="transferParams.transferPhotos"
          label="移交照片"
          :maxCount="9"
          yPadding="20rpx"
          :borderBottom="true"
        />

        <view class="product-type">
          <view class="product-type-title">选择添加货品</view>
          <view class="product-type-btn" @click="addProduct">选择添加</view>
        </view>

        <view class="product-list">
          <detail-card-title title="备件清单">
            <span>货品数：{{ partsCount }}</span>
          </detail-card-title>

          <template v-if="selectProductList.length">
            <trans-product-item
              v-for="(item, index) in selectProductList"
              :key="index"
              :item="item"
              @deleteProduct="deleteProduct"
              @update:item="updateProductItem($event, index)"
            />
          </template>
          <template v-else>
            <uv-empty text="暂无选择产品" mode="list" />
          </template>
        </view>

        <!-- 底部提交按钮 -->
        <view class="bottom-single-btn">
          <view class="btn-item" @click="submitTransfer">提交货品移交</view>
        </view>
      </uv-form>
    </view>

    <!-- 产品列表弹出层 -->
    <product-pop-list
      :warehouseId="''"
      @selectProduct="selectProduct"
      :showPop="productListPop"
      @update:showPop="productListPop = $event"
      :selectedProducts="selectProductList"
      pageType="transfer"
    />
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, reactive } from 'vue'
import DetailCardTitle from '@/components/detailCardTitle.vue'
import FormSelect from '@/components/form/select.vue'
import FormInput from '@/components/form/formInput.vue'
import FormTextarea from '@/components/form/formTextarea.vue'
import FormBatchUploadFile from '@/components/form/imageUpload.vue'
import transProductItem from '@/pages-server/sparePartsManager/components/transProductItem.vue'
import ProductPopList from '@/pages-server/sparePartsManager/components/ProductPopList.vue'
import { httpGet, httpPost } from '@/utils/http'
import { useUserStore } from '@/store/user'

// 页面状态
const border = ref('none')
const productListPop = ref(false)
const selectProductList = ref<any[]>([])

// 移交相关变量
const transferFormRef = ref(null)
const transferParams = reactive({
  transferType: 'PERSONAL_ACCEPT', // 移交类型：PERSONAL_ACCEPT-个人接收，WAREHOUSE_ACCEPT-仓库接收
  engineerId: '', // 工程师ID
  transferWarehouseId: '', // 移交仓库ID
  transferMemo: '', // 移交备注
  transferPhotos: [] as any[], // 移交照片
})
const engineerList = ref<Array<{ label: string; value: string }>>([])
const transferWarehouseList = ref<Array<{ label: string; value: string; orgName: string }>>([])

// 获取用户信息
const userStore = useUserStore()
const storeUserInfo = computed(() => userStore.userInfo)

// 计算所属服务站显示名称
const displayOrgName = computed(() => {
  if (transferParams.transferType === 'WAREHOUSE_ACCEPT') {
    // 仓库接收时，显示选中仓库的orgName
    const selectedWarehouse = transferWarehouseList.value.find(
      warehouse => warehouse.value === transferParams.transferWarehouseId
    )
    return selectedWarehouse?.orgName || '--'
  } else {
    // 个人接收时，显示用户的orgName
    return storeUserInfo.value.orgName || '--'
  }
})

// 初始化
onMounted(() => {
  fetchEngineerList()
  fetchTransferWarehouseList()
  console.log('页面类型: 移交单')

  // 设置导航栏标题
  uni.setNavigationBarTitle({
    title: '新建货品移交',
  })
})

// 计算备件申请总数
const partsCount = computed(() => {
  return selectProductList.value.reduce((total, item) => {
    return total + (Number(item.changeQuantity) || 0)
  }, 0)
})

// 监听移交类型变化
watch(
  () => transferParams.transferType,
  (newType) => {
    console.log('移交类型变化:', newType)
    if (newType === 'WAREHOUSE_ACCEPT') {
      // 切换到仓库接收时，清空工程师选择，设置默认仓库
      transferParams.engineerId = ''
      if (transferWarehouseList.value.length > 0 && !transferParams.transferWarehouseId) {
        transferParams.transferWarehouseId = transferWarehouseList.value[0].value
      }
    } else if (newType === 'PERSONAL_ACCEPT') {
      // 切换到个人接收时，清空仓库选择
      transferParams.transferWarehouseId = ''
    }
  },
  { immediate: true },
)

// 获取工程师列表
const fetchEngineerList = async () => {
  try {
    const providerId = storeUserInfo.value.orgId
    if (!providerId) {
      console.warn('未获取到用户机构ID')
      return
    }

    const res = await httpGet('/drsp_elf/engineer/list', {
      providerId: providerId,
    })

    if (res?.code === 0) {
      engineerList.value = ((res?.data?.result as any) || []).map((item: any) => ({
        label: item.realName,
        value: item.userId,
      }))
    }
  } catch (error) {
    console.error('获取工程师列表失败:', error)
    uni.showToast({
      title: '获取工程师列表失败',
      icon: 'none',
    })
  }
}

// 获取移交仓库列表
const fetchTransferWarehouseList = async () => {
  try {
    const res = await httpPost('/drsp_elf/warehouse/list', {
      orgId: '',
      includeChildAll: true,
    })

    if (res.code === 0) {
      transferWarehouseList.value = ((res.data as any)?.result || []).map((item: any) => ({
        label: item.warehouseName,
        value: item.warehouseId,
        orgName: item.orgName,
      }))

      // 默认选中第一个仓库
      if (transferWarehouseList.value.length > 0 && !transferParams.transferWarehouseId) {
        transferParams.transferWarehouseId = transferWarehouseList.value[0].value
      }
    }
  } catch (error) {
    console.error('获取移交仓库列表失败:', error)
    uni.showToast({
      title: '获取移交仓库列表失败',
      icon: 'none',
    })
  }
}

// 工程师选择变化处理
const onEngineerChange = (e: any) => {
  console.log('工程师选择变化:', e)
  // 这里可以添加其他需要的逻辑，比如验证等
}

// 仓库选择变化处理
const onWarehouseChange = (e: any) => {
  console.log('仓库选择变化:', e)
  // 这里可以添加其他需要的逻辑，比如验证等
}

// 移交表单验证规则
const transferRules = reactive({
  transferType: [{ required: true, message: '请选择移交类型', trigger: ['blur', 'change'] }],
  engineerId: [
    {
      required: true,
      message: '请选择工程师',
      trigger: ['blur', 'change'],
      validator: (_rule: any, value: any, callback: any) => {
        if (transferParams.transferType === 'PERSONAL_ACCEPT' && !value) {
          return callback(new Error('请选择工程师'))
        }
        callback()
      },
    },
  ],
  transferWarehouseId: [
    {
      required: true,
      message: '请选择仓库',
      trigger: ['blur', 'change'],
      validator: (_rule: any, value: any, callback: any) => {
        if (transferParams.transferType === 'WAREHOUSE_ACCEPT' && !value) {
          return callback(new Error('请选择仓库'))
        }
        callback()
      },
    },
  ],
})

// 产品相关函数
// 更新产品项
const updateProductItem = (updatedItem: any, index: number) => {
  console.log('updateProductItem-updatedItem', updatedItem)
  selectProductList.value[index] = updatedItem
}

// 删除产品
const deleteProduct = (e: any) => {
  selectProductList.value = selectProductList.value.filter((item) => item.id !== e.id)
  uni.showToast({
    title: '已删除该产品',
    icon: 'none',
  })
}

// 选择产品
const selectProduct = (products: any[]) => {
  if (!Array.isArray(products)) {
    uni.showToast({
      title: '选择产品数据格式错误',
      icon: 'none',
    })
    return
  }
  console.log('selectProduct-products', products)
  selectProductList.value = products
  uni.showToast({
    title: `已选择 ${products.length} 个产品`,
    icon: 'none',
  })
}

// 添加产品
const addProduct = () => {
  productListPop.value = true
  console.log('addProduct', productListPop.value)
}

// 提交移交单
const submitTransfer = () => {
  if (!selectProductList.value.length) {
    uni.showToast({
      title: '请选择备件产品',
      icon: 'none',
    })
    return
  }

  // 验证移交表单
  if (transferFormRef.value) {
    transferFormRef.value
      .validate()
      .then(() => {
        onSubmitTransfer()
      })
      .catch((errors: any) => {
        console.error('表单校验错误:', errors)
        uni.showToast({
          title: '请完善移交信息',
          icon: 'none',
        })
      })
  }
}

// 校验序列号数量
const validateSerialNumbers = () => {
  for (const item of selectProductList.value) {
    // 如果器材需要序列号
    if (item.serialFlag) {
      const selectedSerials = item.selectedSerials || []
      const changeQuantity = Number(item.changeQuantity) || 0

      if (selectedSerials.length !== changeQuantity) {
        return `器材"${item.name}"需要选择${changeQuantity}个序列号，当前已选择${selectedSerials.length}个`
      }
    }
  }
  return null // 校验通过
}

// 生成 equipmentInfos 数组
const generateEquipmentInfos = (item: any) => {
  // 如果不需要序列号，返回 undefined，不添加该字段
  if (!item.serialFlag) {
    return undefined
  }

  const equipmentInfos = []

  if (item.selectedSerials && item.selectedSerials.length > 0) {
    // 有序列号的情况，每个序列号对应一个 equipmentInfo
    for (const serial of item.selectedSerials) {
      equipmentInfos.push({
        equipmentId: serial.equipmentId, // 使用序列号对应的equipmentId
        quantity: 1,
        serialNumber: serial.sn
      })
    }
  }

  return equipmentInfos
}

// 提交移交单数据
const onSubmitTransfer = async () => {
  // 校验序列号数量
  const validationError = validateSerialNumbers()
  if (validationError) {
    uni.showToast({
      title: validationError,
      icon: 'none',
      duration: 3000
    })
    return
  }

  uni.showLoading({ title: '提交中...' })

  // 获取用户信息
  const userStore = useUserStore()
  const userInfo = userStore.userInfo

  // 构建请求参数，按照接口文档要求
  const requestData = {
    flowType: transferParams.transferType, // 流转类型：PERSONAL_ACCEPT 或 WAREHOUSE_ACCEPT
    memo: transferParams.transferMemo, // 备注
    providerId: userInfo.orgId, // 服务站ID
    receiveUserId: transferParams.transferType === 'PERSONAL_ACCEPT' ? transferParams.engineerId : undefined, // 接收用户ID（个人接收时）
    warehouseId: transferParams.transferType === 'WAREHOUSE_ACCEPT' ? transferParams.transferWarehouseId : undefined, // 仓库ID（仓库接收时）
    transferFileUrls: transferParams.transferPhotos.map((photo: any) => photo.url || photo), // 移交图片地址集合
    equipmentContents: selectProductList.value.map((item) => {
      const baseContent = {
        equipmentId: item.id,
        equipmentName: item.name,
        groupId: item.groupId,
        equipmentTypeId: item.equipmentTypeId,
        modelNumber: item.modelNumber,
        brand: item.brand,
        unit: item.unit,
        changeQuantity: Number(item.changeQuantity), // 变更数量（移交数量）
        serialFlag: item.serialFlag || false,
      }

      // 只有需要序列号的器材才添加 equipmentInfos 字段
      const equipmentInfos = generateEquipmentInfos(item)
      if (equipmentInfos !== undefined) {
        (baseContent as any).equipmentInfos = equipmentInfos
      }

      return baseContent
    }),
  }

  console.log('提交移交单请求参数:', requestData)
  console.log('equipmentContents详细信息:', JSON.stringify(requestData.equipmentContents, null, 2))

  const res = await httpPost('/drsp_elf/equipment/transfer/order/create', requestData)

  if (res.code === 0) {
    uni.showToast({
      title: '移交单提交成功',
      icon: 'success',
    })

    // 返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } else {
    uni.showToast({
      title: res.msg || '提交失败',
      icon: 'none',
    })
  }

  uni.hideLoading()
}


</script>

<style scoped lang="scss">
.addStock {
  min-height: 100vh;
  // padding-top: 20rpx;
  padding-bottom: 144rpx;
  background-color: #fff;
  .steps {
    padding: 0 20rpx 20rpx;
    background-color: #fff;
    border-radius: 20rpx;
  }
  .form-content {
    padding: 0 32rpx;
  }
  .product-type {
    margin: 0;
    background-color: #fff;
    display: flex;
    height: 100rpx;
    align-items: center;
    // padding: 0 40rpx;
    justify-content: space-between;
    font-weight: 600;
    .product-type-btn {
      color: #1890ff;
    }
  }
  .product-list {
    background-color: #fff;
    padding-bottom: 20rpx;
  }
}

.bottom-double-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background: #ffffff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.08);
  padding: 20rpx 30rpx;
  display: flex;
  gap: 20rpx;

  .btn-item {
    flex: 1;
    height: 80rpx;
    background: #3c9cff;
    border-radius: 44rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 28rpx;
    color: #ffffff;
    line-height: 44rpx;
    transition: all 0.2s ease;

    &:active {
      opacity: 0.8;
      transform: scale(0.95);
    }
  }
}

.bottom-single-btn {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background: #ffffff;
  box-shadow: 0rpx -4rpx 8rpx 0rpx rgba(0, 0, 0, 0.08);
  padding: 20rpx 30rpx;

  .btn-item {
    width: 100%;
    height: 80rpx;
    background: #3c9cff;
    border-radius: 44rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: PingFangSC, PingFang SC;
    font-weight: 500;
    font-size: 28rpx;
    color: #ffffff;
    line-height: 44rpx;
    transition: all 0.2s ease;

    &:active {
      opacity: 0.8;
      transform: scale(0.95);
    }
  }
}
:deep(.uv-form-item__body__left) {
    margin-bottom: 0 !important;
}
</style>
