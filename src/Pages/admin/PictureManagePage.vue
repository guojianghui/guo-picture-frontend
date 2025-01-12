<template>
  <div id="pictureManagePage">
    <!-- 图片搜索表单 -->
    <a-form layout="inline" :model="searchParams">
      <a-form-item label="图片Id" class="pictureId">
        <a-input
          v-model:value="searchParams.id"
          placeholder="精确搜索"
          allow-clear
          @change="doSearch"
        />
      </a-form-item>
      <a-form-item label="关键词">
        <a-input
          v-model:value="searchParams.searchText"
          placeholder="模糊搜索图片名、简介、分类、标签"
          style="min-width: 265px"
          allow-clear
          @change="doSearch"
        />
      </a-form-item>
      <a-form-item label="分类">
        <a-auto-complete
          v-model:value="searchParams.category"
          placeholder="可自定义输入搜索分类"
          :options="categoryOptions"
          style="min-width: 180px"
          allow-clear
          @change="doSearch"
        />
      </a-form-item>
      <a-form-item label="标签">
        <a-select
          v-model:value="searchParams.tags"
          mode="tags"
          placeholder="可自定义输入搜索标签"
          :options="tagOptions"
          style="min-width: 180px"
          allow-clear
          @change="doSearch"
        />
      </a-form-item>
    </a-form>
    <div style="margin-bottom: 16px" />
    <!-- 图片数据表单 -->
    <a-table
      :columns="columns"
      :data-source="dataList"
      :pagination="pagination"
      @change="doTableChange"
      :scroll="{ x: 1500, y: 490 }"
      :loading="loading"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'url'">
          <a-image :src="record.url" style="width: 130px" />
        </template>
        <template v-if="column.dataIndex === 'tags'">
          <a-space wrap>
            <a-tag v-for="tag in JSON.parse(record.tags || '[]')" :key="tag">
              {{ tag }}
            </a-tag>
          </a-space>
        </template>
        <template v-if="column.dataIndex === 'picInfo'">
          <div>格式：{{ record.picFormat }}</div>
          <div>宽度：{{ record.picWidth }}</div>
          <div>高度：{{ record.picHeight }}</div>
          <div>宽高比：{{ record.picScale }}</div>
          <div>大小：{{ formatSize(record.picSize) }}</div>
        </template>
        <template v-if="column.dataIndex === 'createTime'">
          {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-if="column.dataIndex === 'editTime'">
          {{ dayjs(record.editTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button :icon="h(EditOutlined)" type="primary" :href="`/edit_picture?id=${record.id}`"> 编辑 </a-button>
            <!-- 删除图片 气泡确认框 -->
            <a-popconfirm
              title="确定删除该图片吗？"
              ok-text="确认"
              cancel-text="取消"
              @confirm="doDelete(record.id)"
              @cancel="cancelDelete"
            >
              <a href="#">
                <a-button :icon="h(DeleteOutlined)" type="primary" danger>删除</a-button>
              </a>
            </a-popconfirm>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>
<script lang="ts" setup>
import { computed, onMounted, reactive, ref, h } from 'vue'
import {
  deletePictureUsingPost,
  listPictureByPageUsingPost,
  listPictureTagCategoryUsingGet,
} from '@/api/pictureController.ts'
import { message } from 'ant-design-vue'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { formatSize } from '../../utils'

// 图片管理表格第一行信息
const columns = [
  {
    title: '图片Id',
    dataIndex: 'id',
    width: 110,
  },
  {
    title: '图片',
    dataIndex: 'url',
    width: 185,
  },
  {
    title: '图片名',
    dataIndex: 'name',
    width: 160,
  },
  {
    title: '简介',
    dataIndex: 'introduction',
    ellipsis: true,
    width: 160,
  },
  {
    title: '分类',
    dataIndex: 'category',
    width: 100,
  },
  {
    title: '标签',
    dataIndex: 'tags',
    width: 135,
  },
  {
    title: '图片信息',
    dataIndex: 'picInfo',
    width: 150,
  },
  {
    title: '创建人Id',
    dataIndex: 'userId',
    width: 120,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    width: 120,
  },
  {
    title: '编辑时间',
    dataIndex: 'editTime',
    width: 120,
  },
  {
    title: '操作',
    key: 'action',
  },
]

// 定义数据类型
const dataList = ref<API.Picture[]>([])
// 分页数据总数
const total = ref(0)
// 定义搜索条件
const searchParams = reactive<API.PictureQueryRequest>({
  current: 1,
  pageSize: 15,
  sortField: '',
  sortOrder: 'descend',
})
const loading = ref(true)
// 根据搜索条件，远程获取数据
const fetchData = async () => {
  loading.value = true
  const res = await listPictureByPageUsingPost({
    // ... 是展开运算符，它主要用于将 searchParams 对象中的所有可枚举属性展开并合并到另一个对象中，
    // 从而保证 searchParams 不会受到 fetchData 函数内其他操作的污染
    ...searchParams,
  })
  if (res.data.code === 0 && res.data.data) {
    dataList.value = res.data.data.records ?? []
    total.value = res.data.data.total ?? 0
  } else {
    message.error('获取图片数据失败，' + res.data.message)
  }
  loading.value = false
}

// 首次进入图片管理页面，请求一次默认搜索的图片数据
onMounted(() => {
  fetchData()
})

// 定义分页器参数
const pagination = computed(() => {
  return {
    current: searchParams.current ?? 1,
    pageSize: searchParams.pageSize ?? 10,
    total: total.value,
    showSizeChange: true,
    // @ts-ignore
    showTotal: (total) => `共 ${total} 条`,
  }
})

// 改变分页展示
const doTableChange = (page: any) => {
  searchParams.current = page.current
  searchParams.pageSize = page.pageSize
  // 重新获取数据
  fetchData()
}

// 搜索图片数据
const doSearch = () => {
  // 重置页码 搜索结束回到第一页
  searchParams.current = 1
  fetchData()
}

// 删除图片
const doDelete = async (id: String) => {
  // 前端校验一下id是否有效
  if (!id) {
    return
  }
  // @ts-ignore
  const res = await deletePictureUsingPost({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
    // 刷新数据
    fetchData()
  } else {
    message.error('删除失败，' + res.data.message)
  }
}

const cancelDelete = (e: MouseEvent) => {
  message.success('取消删除')
}

// 默认展示图片分类、图片标签
const categoryOptions = ref<String[]>([])
const tagOptions = ref<String[]>()

/**
 * 用于搜索框默认展示图片分类、图片标签
 */
const getTagCategoryOptions = async () => {
  const res = await listPictureTagCategoryUsingGet()
  if (res.data.code === 0 && res.data.data) {
    // @ts-ignore
    tagOptions.value = (res.data.data.tagList ?? []).map((data: String) => {
      return {
        value: data,
        label: data,
      }
    })
    // @ts-ignore
    categoryOptions.value = (res.data.data.categoryList ?? []).map((data: String) => {
      return {
        value: data,
        label: data,
      }
    })
  } else {
    message.error('默认分类标签列表展示失败，' + res.data.message)
  }
}

onMounted(() => {
  getTagCategoryOptions()
})
</script>

<style scoped>
.pictureId {
  margin-left: 270px;
}
</style>
