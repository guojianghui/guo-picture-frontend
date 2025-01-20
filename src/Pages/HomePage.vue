<template>
  <div id="homePage">
    <!-- 主页搜索框 -->
    <div class="search-bar">
      <a-form layout="inline" :model="searchParams">
        <a-form-item class="refreshButton">
          <a-button :icon="h(SyncOutlined)" type="primary" size="large" @click="refreshData">
            刷新数据
          </a-button>
        </a-form-item>
        <a-form-item class="search-title">
          <div style="font-size: 24px; opacity: 70%">搜索图片：</div>
        </a-form-item>
        <a-form-item class="search-text">
          <a-input
            v-model:value="searchParams.searchText"
            placeholder="输入想搜索的图片名、图片简介、图片分类、图片标签"
            style="min-width: 440px"
            size="large"
            status="warning"
            allow-clear
            @change="doSearch"
          />
        </a-form-item>
        <a-form-item class="category">
          <a-auto-complete
            v-model:value="searchParams.category"
            placeholder="热门图片分类"
            :options="categoryOptions"
            style="min-width: 180px"
            size="large"
            allow-clear
            @change="doSearch"
          />
        </a-form-item>
        <a-form-item>
          <a-select
            v-model:value="searchParams.tags"
            mode="tags"
            placeholder="热门图片标签"
            :options="tagOptions"
            style="min-width: 180px"
            size="large"
            allow-clear
            @change="doSearch"
          />
        </a-form-item>
      </a-form>
    </div>
    <!-- 分类和标签筛选菜单栏 -->
    <a-tabs v-model:active-key="selectedCategory" @change="doSearch">
      <a-tab-pane key="all" tab="全部" />
      <a-tab-pane v-for="category in categoryList" :tab="category" :key="category"></a-tab-pane>
    </a-tabs>
    <div class="tag-bar">
      <span style="margin-right: 6px">标签：</span>
      <a-checkable-tag
        v-for="(tag, index) in tagList"
        :key="tag"
        v-model:checked="selectedTagList[index]"
        @change="doSearch"
        style="margin-bottom: 5px"
      >
        {{ tag }}
      </a-checkable-tag>
    </div>
    <!-- 图片列表 -->
    <a-list
      :grid="{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }"
      :data-source="dataList"
      :pagination="pagination"
      :loading="loading"
    >
      <template #renderItem="{ item: picture }">
        <a-list-item style="padding: 0">
          <!-- 单张图片 -->
          <a-card hoverable style="width: 247px" @click="doClickPictureCard(picture)">
            <template #cover>
              <img
                :alt="picture.name"
                :src="picture.thumbnailUrl ?? picture.url"
                style="height: 180px; object-fit: cover"
              />
            </template>
            <a-card-meta :title="picture.name" type="inner">
              <template #description>
                <div style="margin-bottom: 3px">
                  分类：
                  <a-tag color="green">
                    {{ picture.category }}
                  </a-tag>
                </div>
                <div>
                  标签：
                  <a-tag v-for="tag in picture.tags" style="margin-bottom: 3px">
                    {{ tag }}
                  </a-tag>
                </div>
              </template>
            </a-card-meta>
          </a-card>
        </a-list-item>
      </template>
    </a-list>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, onBeforeUnmount, reactive, ref, h } from 'vue'
import {
  listPictureTagCategoryUsingGet,
  listPictureVoByPageUsingPost,
  listPictureVoByPageWithCacheUsingPost,
} from '@/api/pictureController.ts'
import { message } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStores.ts'
import { SyncOutlined } from '@ant-design/icons-vue'

const route = useRoute()

// 定义数据类型
const dataList = ref<API.PictureVO[]>([])
// 分页数据总数
const total = ref(0)
// 定义搜索条件
const searchParams = reactive<API.PictureQueryRequest>({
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
    ...searchParams,
    tags: [] as string[],
  }
  // 选中分类参数
  if (selectedCategory.value !== 'all') {
    // @ts-ignore
    params.category = selectedCategory.value
  }
  // 选中标签列表参数
  // [true, false, true...] => ['搞笑', （为false代表无）, '生活'...]
  selectedTagList.value.forEach((useTag, index) => {
    if (useTag) {
      // @ts-ignore
      params.tags.push(tagList.value[index])
    }
  })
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

// 定义分页器参数
const pagination = computed(() => {
  return {
    current: searchParams.current ?? 1,
    pageSize: searchParams.pageSize ?? 10,
    total: total.value,
    // 改变分页展示
    onChange: (current: number, pageSize: number) => {
      searchParams.current = current
      searchParams.pageSize = pageSize
      fetchData()
    },
    // @ts-ignore
  }
})

/**
 * 搜索图片
 */
const doSearch = () => {
  // 搜索后回到第一页
  searchParams.current = 1
  fetchData()
}

// 默认展示图片分类、图片标签
const categoryOptions = ref<String[]>([])
const tagOptions = ref<String[]>()

/**
 * 快捷菜单栏
 */
const categoryList = ref<String[]>([])
// 选中分类
const selectedCategory = ref<String>('all') // 默认为“全部”
const tagList = ref<String[]>([])
// 选中标签
const selectedTagList = ref<boolean[]>([])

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
    tagList.value = res.data.data.tagList ?? []
    // @ts-ignore
    categoryOptions.value = (res.data.data.categoryList ?? []).map((data: String) => {
      return {
        value: data,
        label: data,
      }
    })
    categoryList.value = res.data.data.categoryList ?? []
  } else {
    message.error('默认分类标签列表展示失败，' + res.data.message)
  }
}

onMounted(() => {
  getTagCategoryOptions()
})

const router = useRouter()

// 点击图片卡片跳转图片详情页并在新标签页打开
const doClickPictureCard = (picture: API.PictureVO) => {
  const loginUserStore = useLoginUserStore()
  loginUserStore.fetchLoginUser()
  const loginUser = loginUserStore.loginUser
  const url = `/picture/${picture.id}`
  if (loginUser.userName === '未登录') {
    // message.error('登录后查看图片信息')
    router.push(url)
  } else {
    window.open(url, '_blank')
  }
}

const refreshData = async () => {
  await fetchData()
  message.success('刷新成功，图片库已是最新数据')
}
</script>

<style scoped>
#homePage {
  margin-bottom: 16px;
}

.search-bar {
  margin: 0 auto 16px;
}

.refreshButton {
  margin-left: 150px;
  margin-right: 60px;
}

.search-title {
  margin-right: 1px;
}

.search-text {
  margin-right: 25px;
  margin-bottom: 8px;
}

.category {
  margin-right: 25px;
  margin-bottom: 8px;
}

.tag-bar {
  margin-bottom: 20px;
}
</style>
