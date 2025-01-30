<template>
  <div class="space-tag-analyze">
    <a-card title="图片标签词云">
      <v-chart :option="options" style="height: 320px; max-width: 100%" :loading="loading" />
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { getSpaceTagAnalyzeUsingPost } from '@/api/spaceAnalyzeController.ts'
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
const dataList = ref<API.SpaceTagAnalyzeResponse>([])
// 显示处于加载状态，进入页面就显示加载中
const loading = ref(true)
// 获取数据
const fetchData = async () => {
  const res = await getSpaceTagAnalyzeUsingPost({
    queryAll: props.queryAll,
    queryPublic: props.queryPublic,
    // @ts-ignore
    spaceId: props.spaceId,
  })
  if (res.data.code === 0 && res.data.data) {
    // @ts-ignore
    dataList.value = res.data.data ?? []
  } else {
    message.error('标签词云展示失败，' + res.data.message)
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
  const tagData = dataList.value.map((item) => ({
    name: item.tag,
    value: item.count,
  }))

  return {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => `${params.name}: ${params.value} 次`,
    },
    series: [
      {
        type: 'wordCloud',
        gridSize: 10,
        sizeRange: [12, 50], // 字体大小范围
        rotationRange: [-90, 90],
        shape: 'circle',
        textStyle: {
          color: () =>
            `rgb(${Math.round(Math.random() * 255)}, ${Math.round(
              Math.random() * 255,
            )}, ${Math.round(Math.random() * 255)})`, // 随机颜色
        },
        data: tagData,
      },
    ],
  }
})

</script>

<style scoped></style>
