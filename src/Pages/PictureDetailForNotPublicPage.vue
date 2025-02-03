<template>
  <div id="pictureDetailForNotPublicPage">
    <a-row :gutter="[16, 16]">
      <!-- 图片预览 -->
      <a-col :sm="24" :md="md">
        <a-card title="点击图片预览">
          <a-image
            :alt="picture.name"
            :src="picture.url"
            style="max-height: 560px; object-fit: contain"
          />
        </a-card>
      </a-col>
      <!-- 图片信息区域 -->
      <a-col :sm="24" :md="24 - md">
        <a-card title="图片信息">
          <a-descriptions :column="1">
            <a-descriptions-item label="分享者">
              <a-space>
                <a-avatar :size="24" :src="picture.user?.userAvatar" />
                <div>{{ picture.user?.userName }}</div>
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="图片名">
              {{ picture.name ?? '未命名' }}
            </a-descriptions-item>
            <a-descriptions-item label="简介">
              {{ picture.introduction ?? '-' }}
            </a-descriptions-item>
            <a-descriptions-item label="分类">
              {{ picture.category ?? '-' }}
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
            <a-descriptions-item label="主色调">
              <a-space>
                {{ toHexColor(picture.picColor) ?? '-' }}
                <div
                  v-if="picture.picColor"
                  :style="{
                    backgroundColor: toHexColor(picture.picColor),
                    width: '16px',
                    height: '16px',
                  }"
                />
              </a-space>
            </a-descriptions-item>
            <a-descriptions-item label="创建时间">
              {{ dayjs(picture.createTime).format('YYYY-MM-DD HH:mm:ss') }}
            </a-descriptions-item>
          </a-descriptions>
          <!-- 图片操作 -->
          <a-space wrap>
            <a-button
              type="primary"
              title="下载原图"
              @click="downloadOrigin"
              v-if="picture.originView === 1"
            >
              下载
              <template #icon>
                <DownloadOutlined />
              </template>
            </a-button>
            <a-button
              type="primary"
              title="下载高清压缩图"
              @click="downloadCompressed"
              v-if="picture.originView === 0"
            >
              下载
              <template #icon>
                <DownloadOutlined />
              </template>
            </a-button>
            <a-button type="primary" title="下载缩略图" @click="downloadThumbnail">
              缩略
              <template #icon>
                <CompressOutlined />
              </template>
            </a-button>
            <a-button type="primary" title="抓取相似图片" @click="toSearchPicturePage">
              相似
              <template #icon>
                <SearchOutlined />
              </template>
            </a-button>
            <a-button type="primary" title="分享这张图片给小伙伴" @click="doShare">
              分享
              <template #icon>
                <ShareAltOutlined />
              </template>
            </a-button>
            <a-button
              v-if="canEdit"
              title="编辑图片信息"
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
                <a-button
                  v-if="canDelete"
                  title="删除图片"
                  :icon="h(DeleteOutlined)"
                  danger
                  type="primary"
                >
                  删除
                </a-button>
              </a>
            </a-popconfirm>
          </a-space>
        </a-card>
      </a-col>
    </a-row>
    <ShareModal ref="shareModalRef" :link="shareLink" />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, h, computed } from 'vue'
import {
  getPictureVoByIdUsingGet,
  deletePictureUsingPost,
  getPictureByIdUsingGet,
} from '@/api/pictureController.ts'
import { message } from 'ant-design-vue'
import { downloadImage, formatSize } from '@/utils/index.ts'
import {
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  CompressOutlined,
  SearchOutlined,
  ShareAltOutlined,
} from '@ant-design/icons-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStores.ts'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { toHexColor } from '@/utils/HexColor.ts'
import ShareModal from '@/components/ShareModal.vue'
import { SPACE_PERMISSION_ENUM, SPACE_TYPE_ENUM } from '@/constants/space.ts'
import { getSpaceVoByIdUsingGet } from '@/api/spaceController.ts'

interface Props {
  id: string | number
}

const loginUserStore = useLoginUserStore()
const loginUser = loginUserStore.loginUser
const router = useRouter()

const props = defineProps<Props>()

const picture = ref<API.PictureVO>({})

const md = ref<number>(18)

// 通用权限检查函数
function createPermissionChecker(permission: string) {
  return computed(() => {
    return (picture.value.permissionList ?? []).includes(permission)
  })
}

// 定义权限检查
const canEdit = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canDelete = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_DELETE)

/**
 * 获取图片对应的空间
 */
const space = ref<API.SpaceVO>()

const fetchSpace = async () => {
  const res = await getSpaceVoByIdUsingGet({
    id: picture.value.spaceId,
  })
  if (res.data.code === 0 && res.data.data) {
    space.value = res.data.data
  } else {
    message.error('获取图片所在空间信息失败，' + res.data.message)
  }
}

const isPrivateSpace = computed(() => {
  return space.value?.spaceType === SPACE_TYPE_ENUM.PRIVATE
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
      fetchSpace()
      changeMd()
    } else {
      message.error('抱歉，' + res.data.message)
    }
  } catch (e: any) {
    message.error('获取图片详情失败，' + e.message)
  }
}

// 下载原图
const downloadOrigin = () => {
  // 如果是私人空间
  if (picture.value.spaceId !== null && isPrivateSpace.value) {
    if (loginUser.id !== picture.value.userId) {
      message.error('无权下载图片')
      return
    }
  }
  downloadImage(picture.value.originUrl)
}

// 下载压缩图
const downloadCompressed = () => {
  if (picture.value.spaceId !== null && isPrivateSpace.value) {
    if (loginUser.id !== picture.value.userId) {
      message.error('无权下载图片')
      return
    }
  }
  downloadImage(picture.value.url)
}

// 下载缩略图
const downloadThumbnail = () => {
  if (picture.value.spaceId !== null && isPrivateSpace.value) {
    if (loginUser.id !== picture.value.userId) {
      message.error('无权下载图片')
      return
    }
  }
  downloadImage(picture.value.thumbnailUrl)
}

// 搜索相似图
const toSearchPicturePage = () => {
  if (picture.value.spaceId !== null) {
    if (loginUser.id !== picture.value.userId) {
      message.error('无权进行识图')
      return
    }
  }
  // 携带参数跳转识图页面
  window.open(`/search_picture?pictureId=${picture.value.id}`)
}

// 分享弹窗引用
const shareModalRef = ref()
// 分享链接
const shareLink = ref<string>()
// 分享
const doShare = () => {
  if (picture.value.spaceId !== null && isPrivateSpace.value) {
    if (loginUser.id !== picture.value.userId) {
      message.error('无权分享图片')
      return
    }
  }
  shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${picture.value.id}`
  if (shareModalRef.value) {
    shareModalRef.value.openModal()
  }
}

// 编辑图片
const doEdit = () => {
  if (picture.value.spaceId !== null && isPrivateSpace.value) {
    if (loginUser.id !== picture.value.userId) {
      message.error('无权编辑图片信息')
      return
    }
  }
  router.push({
    path: '/edit_picture',
    query: {
      id: picture.value.id,
      spaceId: picture.value.spaceId,
    },
  })
}

// 删除图片
const doDelete = async () => {
  if (picture.value.spaceId !== null && isPrivateSpace.value) {
    if (loginUser.id !== picture.value.userId) {
      message.error('无权删除图片')
      return
    }
  }
  const id = props.id
  if (!id) {
    message.error('删除失败，该图片已不存在')
    return
  }
  // @ts-ignore
  const res = await deletePictureUsingPost({ id })
  if (res.data.code === 0) {
    message.success('删除图片成功，三秒后返回上一页')
    // 因为点击图片卡后是跳到新页面打开图片详情
    // 所有删除图片后，直接关闭当前页面
    // 延迟 3000 毫秒（3 秒）后关闭页面
    setTimeout(() => {
      // 三秒后关闭当前页面
      window.close()
    }, 3500)
  } else {
    message.error('删除图片失败，' + res.data.message)
  }
}

const cancelDelete = (e: MouseEvent) => {
  message.success('取消删除')
}

const changeMd = () => {
  if (!canEdit.value) {
    md.value = 17
  }
}

// 首次进入图片详情页，加载数据，改变两侧长度
onMounted(() => {
  fetchPictureDetail()
})
</script>

<style scoped>
#pictureDetailForNotPublicPage {
  margin-bottom: 16px;
}
</style>
