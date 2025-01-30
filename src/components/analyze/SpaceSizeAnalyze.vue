<template>
  <div class="space-size-analyze">
    <a-card title="图片大小分析">
      <v-chart :option="options" style="height: 320px; max-width: 100%" :loading="loading" />
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { getSpaceSizeAnalyzeUsingPost } from '@/api/spaceAnalyzeController.ts'
import { message } from 'ant-design-vue'
import VChart from 'vue-echarts'
import 'echarts'
import 'echarts-wordcloud'

interface Props {
  queryAll?: boolean
  queryPublic?: boolean
  spaceId?: string
}

const props = withDefaults(defineProps<Props>(), {
  queryAll: false,
  queryPublic: false,
})

// 图标数据
// @ts-ignore
const dataList = ref<API.SpaceSizeAnalyzeResponse>([])
// 显示处于加载状态，进入页面就显示加载中
const loading = ref(true)
// 获取数据
const fetchData = async () => {
  const res = await getSpaceSizeAnalyzeUsingPost({
    queryAll: props.queryAll,
    queryPublic: props.queryPublic,
    // @ts-ignore
    spaceId: props.spaceId,
  })
  if (res.data.code === 0 && res.data.data) {
    // @ts-ignore
    dataList.value = res.data.data ?? []
  } else {
    message.error('图片大小分组分析失败，' + res.data.message)
  }
  loading.value = false
}

/**
 * 参数改变时，就要触发函数，重新获取数据
 */
watchEffect(() => {
  fetchData()
})
// 图标选项
const options = computed(() => {
  // @ts-ignore
  const pieData = dataList.value.map((item) => ({
    name: item.sizeRange,
    value: item.count,
  }))

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b} 的图片：<br/>共 {c} 张，占比：({d}%)',
    },
    legend: {
      top: 'bottom',
    },
    series: [
      {
        name: '图片大小',
        type: 'pie',
        radius: '50%',
        data: pieData,
      },
    ],
  }
})

</script>

<style scoped></style>
