<!-- 备件清单详情弹窗 -->
<template>
  <uv-popup
    mode="bottom"
    :style="{ height: '80%' }"
    :show="showPicker"
    @close="closePopup"
    :close-on-click-overlay="false"
    safe-area-inset-bottom
  >
    <view class="product-info-title">
      {{ productDetail.equipmentName || '备件详情' }}
      <view class="close-icon i-carbon-close" @click="closePopup"></view>
    </view>
    <view class="product-info-content">
      <ItemLine
        labelWidth="225rpx"
        label="所属设备类型"
        :content="productDetail.groupName || '--'"
      />
      <ItemLine labelWidth="225rpx" label="产品名称" :content="productDetail.name || '--'" />
      <ItemLine labelWidth="225rpx" label="产品型号" :content="productDetail.modelNumber || '--'" />
      <ItemLine labelWidth="225rpx" label="品牌厂商" :content="productDetail.brand || '--'" />
      <ItemLine labelWidth="225rpx" label="单位" :content="productDetail.unit || '--'" />
      <ItemLine
        labelWidth="225rpx"
        label="项目供应方式"
        :content="productDetail.supplyMode || '--'"
      />
      <ItemLine
        labelWidth="225rpx"
        label="结算价格"
        :content="productDetail.settleUnitPrice || '--'"
      />
      <ItemLine
        labelWidth="225rpx"
        label="安装绩效值"
        :content="productDetail.performanceScore || '--'"
      />
      <ItemLine
        labelWidth="225rpx"
        label="采购供应商"
        :content="productDetail.purchaseSupplier || '--'"
      />
      <ItemLine
        labelWidth="225rpx"
        label="采购成本"
        :content="productDetail.purchaseUnitPrice || '--'"
      />
      <ItemLine labelWidth="225rpx" label="备注" :content="productDetail.memo || '--'" />
    </view>
  </uv-popup>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import ItemLine from '@/components/itemLine/index.vue'
import { httpGet, httpPost } from '@/utils/http'

const props = defineProps({
  showPicker: {
    type: Boolean,
    default: false,
  },
  equipmentId: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:showPicker'])

const productDetail = ref({})

watch(
  () => props.showPicker,
  (val) => {
    if (val && props.equipmentId) {
      getProductDetail()
    }
  },
)

const closePopup = () => {
  emit('update:showPicker', false)
}

const getProductDetail = async () => {
  try {
    uni.showLoading({ title: '加载中...' })
    const { data } = await httpGet('/apply/warehouse/getEquipmentInfo', {
      id: props.equipmentId,
    })
    productDetail.value = data || {}
  } catch (error) {
    console.error('获取备件详情失败:', error)
    uni.showToast({ title: '获取备件详情失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}
</script>

<style scoped lang="scss">
.product-info-title {
  text-align: center;
  background-color: #ecf6ff;
  padding: 20rpx;
  font-weight: 600;
  color: #000;
  font-size: 28rpx;
  position: relative;
  .close-icon {
    position: absolute;
    right: 20rpx;
    top: 50%;
    transform: translateY(-50%);
    font-size: 36rpx;
    color: #0079fe;
  }
}
.product-info-content {
  padding: 20rpx;
  overflow-y: scroll;
  height: calc(100% - 60rpx);
  box-sizing: border-box;
}
</style>
