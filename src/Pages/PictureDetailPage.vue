<template>
  <div id="pictureDetailPage">
    <a-row :gutter="[16, 16]">
      <!-- 图片预览 -->
      <a-col :sm="24" :md="16"  >
        <a-card title="点击图片预览">
          <a-image :src="picture.url" style="max-height: 550px; object-fit: contain" />
        </a-card>
      </a-col>
      <!-- 图片信息区域 -->
      <a-col :sm="24" :md="8">
        <a-card title="图片信息">
          <a-descriptions :column="1">
            <a-descriptions-item label="作者">
              <a-space>
                <a-avatar :size="24" :src="picture.user?.userAvatar" />
                <div>{{ picture.user?.userName }}</div>
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="名称">
              {{ picture.name ?? '未命名' }}
            </a-descriptions-item>
            <a-descriptions-item label="简介">
              {{ picture.introduction ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="分类">
              {{ picture.category ?? '默认' }}
            </a-descriptions-item>
            <a-descriptions-item label="标签">
              <a-tag v-for="tag in picture.tags" :key="tag">
                {{ tag }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="格式">
              {{ picture.picFormat ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="宽度">
              {{ picture.picWidth ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="高度">
              {{ picture.picHeight ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="宽高比">
              {{ picture.picScale ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="大小">
              {{ formatSize(picture.picSize) }}
            </a-descriptions-item>
          </a-descriptions>
          <!-- 图片操作 -->
          <a-space wrap>
            <a-button type="primary" @click="doDownload">
              免费下载
              <template #icon>
                <DownloadOutlined />
              </template>
            </a-button>
            <a-button
              v-if="canEdit"
              :icon="h(EditOutlined)"
              type="primary"
              @click="doEdit"
            >
              编辑
            </a-button>
            <a-popconfirm
              title="确定删除该图片吗？"
              ok-text="确认"
              cancel-text="取消"
              @confirm="doDelete"
              @cancel="cancelDelete"
            >
              <a href="#">
                <a-button v-if="canEdit" :icon="h(DeleteOutlined)" danger type="primary">
                  删除
                </a-button>
              </a>
            </a-popconfirm>
          </a-space>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, h, computed } from 'vue'
import { getPictureVoByIdUsingGet, deletePictureUsingPost } from '@/api/pictureController.ts'
import { message } from 'ant-design-vue'
import { downloadImage, formatSize } from '@/utils/index.ts'
import { EditOutlined, DeleteOutlined, DownloadOutlined } from '@ant-design/icons-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStores.ts'
import { useRouter } from 'vue-router'

interface Props {
  id: string | number
}

const props = defineProps<Props>()

const picture = ref<API.PictureVO>({})

const loginUserStore = useLoginUserStore()
const router = useRouter()

/**
 * 校验当前用户是否有权编辑或删除当前图片
 */
const canEdit = computed(() => {
  // @ts-ignore
  const loginUser = loginUserStore.loginUser
  // 未登录不能编辑
  if (!loginUser.id) {
    return
  }
  // 仅图片创建人或者管理员可以编辑图片
  const pictureUser = picture.value.user || {}
  return loginUser.id === pictureUser.id || loginUser.userRole === 'admin'
})

/**
 * 点击图片卡片跳转后，根据id获取图片详情数据
 */
const fetchPictureDetail = async () => {
  try {
    const res = await getPictureVoByIdUsingGet({
      // @ts-ignore
      id: props.id,
    })
    if (res.data.code === 0 && res.data.data) {
      picture.value = res.data.data
    } else {
      message.error('获取图片详情失败，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取图片详情失败，' + e.message)
  }
}

// 首次进入图片详情页，加载数据
onMounted(() => {
  fetchPictureDetail()
})

// 下载图片
const doDownload = () => {
  downloadImage(picture.value.url)
}

// 编辑图片
const doEdit = () => {
  router.push('/edit_picture?id=' + picture.value.id)
}

// 删除图片
const doDelete = async () => {
  const id = props.id
  if (!id) {
    message.error('删除失败，该图片已不存在')
  }
  // @ts-ignore
  const res = await deletePictureUsingPost({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
    // 返回上一页
    router.back()
  } else {
    message.error('删除失败，' + res.data.message)
  }
}

const cancelDelete = (e: MouseEvent) => {
  message.success('取消删除')
}
</script>

<style scoped>
#pictureDetailPage {
  margin-bottom: 16px;
}
</style>
