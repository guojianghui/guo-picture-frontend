<template>
  <div id="spaceDetailPage">
    <!-- 空间信息 -->
    <a-flex justify="space-between" style="margin-left: 100px; margin-right: 100px">
      <h2>{{ space.spaceName }}（个人云）</h2>
      <a-space size="middle">
        <a-button
          type="primary"
          :href="`/upload_picture_to_my_space?spaceId=${space.id}`"
          :icon="h(CloudUploadOutlined)"
          >上传新图片
        </a-button>
        <a-button type="primary" :href="`/edit_space?id=${space.id}`" :icon="h(EditOutlined)"
          >编辑云信息
        </a-button>
        <a-popover trigger="hover" placement="top" :color="'black'">
          <template #content>
            <div :style="{ color: 'white' }">
              已使用容量：{{ formatSize(space.totalSize) }} /
              {{ formatSizeNoDecimalFraction(space.maxSize) }}
            </div>
            <div :style="{ color: 'white' }">
              已使用 {{ ((space.totalSize / space.maxSize) * 100).toFixed(4) }} % 的空间
            </div>
            <div :style="{ color: 'white' }">
              已上传图片：{{ space.totalCount }} 张 / {{ space.maxCount }} 张
            </div>
            <div :style="{ color: 'white' }">
              可上传图片： {{ space.maxCount - space.totalCount }} 张
            </div>
          </template>
          <template #title>
            <div :style="{ color: 'white' }">个人云使用情况：</div>
          </template>
          <a-progress
            type="circle"
            :size="70"
            :percent="((space.totalSize * 100) / space.maxSize).toFixed(2)"
          />
        </a-popover>
      </a-space>
    </a-flex>
    <!-- 图片搜索表单 -->
    <picture-search-form :onSearch="doSearch" />
    <div style="margin-bottom: 27px" />
    <!-- 图片列表 -->
    <picture-list
      :dataList="dataList"
      :spaceId="space.id"
      :loading="loading"
      :onReload="fetchData"
    />
    <template></template>
    <a-pagination
      style="text-align: center"
      show-quick-jumper
      v-model:current="searchParams.current"
      v-model:pageSize="searchParams.pageSize"
      :page-size-options="pageSizeOptions"
      :total="total"
      :show-total="showTotal"
      @change="onPageChange"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, h, reactive } from 'vue'
import { getSpaceVoByIdUsingGet, getSpaceByIdUsingGet } from '@/api/spaceController.ts'
import { message } from 'ant-design-vue'
import { EditOutlined, CloudUploadOutlined } from '@ant-design/icons-vue'
import { useRoute } from 'vue-router'
import { listPictureVoByPageUsingPost } from '@/api/pictureController.ts'
import PictureList from '@/components/PictureList.vue'
import { formatSize, formatSizeNoDecimalFraction } from '@/utils'
import PictureSearchForm from '@/components/PictureSearchForm.vue'

const props = defineProps<{
  id: string | number
}>()

const space = ref<API.SpaceVO>({})

/**
 * 跳转后，根据id获取空间详情数据
 */
const fetchSpaceDetail = async () => {
  try {
    const res = await getSpaceVoByIdUsingGet({
      // @ts-ignore
      id: props.id,
    })
    if (res.data.code === 0 && res.data.data) {
      space.value = res.data.data
    } else {
      message.error('抱歉，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取空间详情失败，' + e.message)
  }
}

// 首次进入空间详情页，加载数据
onMounted(() => {
  fetchSpaceDetail()
})

// 获取图片列表
const route = useRoute()

// 定义数据类型
const dataList = ref<API.PictureVO[]>([])
// 分页数据总数
const total = ref(0)
// 定义搜索条件
const searchParams = ref<API.PictureQueryRequest>({
  // @ts-ignore
  searchText: route.query.searchText,
  // @ts-ignore
  category: route.query.category,
  // @ts-ignore
  tags: route.query.tags,
  current: 1,
  pageSize: 18,
  sortField: '',
  sortOrder: 'descend',
})
const loading = ref(true)

// 根据搜索条件，远程获取数据
const fetchData = async () => {
  loading.value = true
  // 转换搜索参数
  const params = {
    ...searchParams.value,
    spaceId: props.id,
  }
  // @ts-ignore
  const res = await listPictureVoByPageUsingPost(params)
  if (res.data.code === 0 && res.data.data) {
    dataList.value = res.data.data.records ?? []
    loading.value = false
    total.value = res.data.data.total ?? 0
  } else {
    message.error('获取图片数据失败' + res.data.message)
  }
}

// 首次进入图片管理页面，请求一次默认搜索的图片数据
onMounted(() => {
  fetchData()
})

/**
 * 搜索图片
 */
const doSearch = (newSearchParams: API.PictureQueryRequest) => {
  // 搜索后回到第一页
  searchParams.value = {
    ...searchParams.value,
    ...newSearchParams,
  }
  searchParams.value.current = 1
  fetchData()
}

// 展示总条数
const showTotal = (total) => `共 ${total} 张`
// 定义分页器参数
const onPageChange = (page: number, pageSize: number) => {
  searchParams.value.current = page
  searchParams.value.pageSize = pageSize
  fetchData()
}
// 定义每页数据量操作选项
const pageSizeOptions = ref<string[]>(['10', '18', '20', '30', '40', '50'])
</script>

<style scoped>
#spaceDetailPage {
  margin-bottom: 16px;
}
</style>
