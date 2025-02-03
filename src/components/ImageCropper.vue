<template>
  <a-modal
    class="image-cropper"
    v-model:visible="visible"
    title="裁剪图片"
    width="800px"
    :footer="false"
    @cancel="closeModal"
  >
    <vue-cropper
      ref="cropperRef"
      :img="imageUrl"
      :autoCrop="true"
      :fixedBox="false"
      :centerBox="true"
      :canMoveBox="true"
      :canMove="false"
      :info="true"
      outputType="png"
    />
    <div style="margin-bottom: 13px" />
    <!-- 图片协同编辑操作 -->
    <div class="image-edit-actions">
      <a-space>
        <a-button v-if="editingUser?.id" disabled>{{ editingUser?.userName }} 正在编辑</a-button>
        <a-button v-if="canEnterEdit" type="primary" @click="enterEdit">进入编辑</a-button>
        <a-button v-if="canExitEdit" @click="exitEdit">退出编辑</a-button>
      </a-space>
    </div>
    <div style="margin-bottom: 13px" />
    <!-- 图片裁剪操作 -->
    <div class="image-cropper-actions">
      <a-space>
        <a-button @click="rotateLeft" :disabled="!canEdit">逆时针旋转</a-button>
        <a-button @click="rotateRight" :disabled="!canEdit">顺时针旋转</a-button>
        <a-button @click="changeScale(1)" :disabled="!canEdit">放大</a-button>
        <a-button @click="changeScale(-1)" :disabled="!canEdit">缩小</a-button>
        <a-button type="primary" :loading="loading" @click="handleConfirm" :disabled="!canEdit">
          确认
        </a-button>
      </a-space>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { uploadPictureByFileUsingPost } from '@/api/pictureController.ts'
import { message } from 'ant-design-vue'
import { useLoginUserStore } from '@/stores/useLoginUserStores.ts'

const loginUserStore = useLoginUserStore()
const loginUser = loginUserStore.loginUser

interface Props {
  imageUrl?: string
  picture?: API.PictureVO
  // 图片上传成功后 通过这个函数传递新的图片返回展示
  spaceId?: number
  onSuccess?: (newPicture: API.PictureVO) => void
}

const props = defineProps<Props>()

// 编辑器组件的引用
const cropperRef = ref()

// 逆时针旋转
const rotateLeft = () => {
  cropperRef.value.rotateLeft()
}

// 顺时针旋转
const rotateRight = () => {
  cropperRef.value.rotateRight()
}

// 缩放
const changeScale = (num: number) => {
  cropperRef.value.changeScale(num)
}

// 确认裁切
const handleConfirm = () => {
  cropperRef.value.getCropBlob((blob: Blob) => {
    // blob 为已经裁切好的文件
    const fileName = (props.picture?.name || 'image') + '.png'
    const file = new File([blob], fileName, { type: blob.type })
    // 上传图片
    handleUpload({ file })
  })
}

const loading = ref(false)

/**
 * 图片文件上传
 * @param file
 */
const handleUpload = async ({ file }: any) => {
  loading.value = true
  if (!loginUser) {
    message.error('请先登录')
    loading.value = false
    return
  }
  // 改为后端协同编辑统一校验
  // if (loginUser?.id !== props.picture?.userId) {
  //   message.error('无权裁切图片')
  //   loading.value = false
  //   return
  // }
  try {
    const params: API.PictureUploadRequest = props.picture ? { id: props.picture.id } : {}
    params.spaceId = props.spaceId
    const res = await uploadPictureByFileUsingPost(params, {}, file)
    // @ts-ignore
    if (res.data.code === 0 && res.data.data) {
      message.success('图片裁切成功')
      // @ts-ignore
      props.onSuccess?.(res.data.data)
      // @ts-ignore
      closeModal()
    } else {
      // @ts-ignore
      message.error('图片裁切失败，' + res.data.message)
    }
  } catch (error) {
    // @ts-ignore
    message.error('图片裁切失败，' + error.message)
  }
  loading.value = false
}

// 分享弹窗是否可见
const visible = ref<boolean>(false)

/**
 * 打开弹窗
 */
const openModal = () => {
  visible.value = true
}
/**
 * 关闭弹窗
 * @param e
 */
const closeModal = (e: MouseEvent) => {
  visible.value = false
}

/**
 * 暴露函数给父组件
 */
defineExpose({
  openModal,
})

/**
 * 协同编辑
 */
// 正在编辑的成员
const editingUser = ref<API.MaskedUserVO>()
// 当前用户（不一定是成员）是否可进入编辑
const canEnterEdit = computed(() => {
  return !editingUser.value
})
// 正在编辑的用户是本人，可退出编辑
const canExitEdit = computed(() => {
  return editingUser.value?.id === loginUser.id
})
// 可以点击编辑图片的操作按钮
const canEdit = computed(() => {
  return editingUser.value?.id === loginUser.id
})
</script>

<style>
.image-cropper {
  text-align: center;
}

.image-cropper .vue-cropper {
  height: 500px !important;
}
</style>
