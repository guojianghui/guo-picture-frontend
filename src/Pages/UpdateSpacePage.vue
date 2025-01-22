<template>
  <div id="updateSpacePage">
    <h2 style="margin-bottom: 16px; text-align: center">云空间信息管理</h2>
    <!-- 空间信息表单 -->
    <a-form layout="vertical" :model="spaceForm" @finish="handleSubmit">
      <a-form-item label="云空间名称" name="name">
        <a-input
          v-model:value="spaceForm.spaceName"
          placeholder="更新云空间名称"
          allow-clear
        />
      </a-form-item>
      <a-form-item label="云空间级别">
        <a-select
          v-model:value="spaceForm.spaceLevel"
          placeholder="更新云空间级别"
          :options="SPACE_LEVEL_OPTIONS"
          allow-clear
          style="min-width: 150px"
        />
      </a-form-item>
      <a-form-item>
        <a-button
          type="primary"
          html-type="submit"
          :loading="loading"
          block
          :icon="h(CloudSyncOutlined)"
        >
          提交更新
        </a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script lang="ts" setup>
import { h, onMounted, reactive, ref } from 'vue'
import { listSpaceLevelUsingGet, updateSpaceUsingPost } from '@/api/spaceController.ts'
import { message } from 'ant-design-vue'
import { useRoute, useRouter } from 'vue-router'
import { CloudSyncOutlined } from '@ant-design/icons-vue'
import { SPACE_LEVEL_OPTIONS } from '@/constants/space.ts'
import { getSpaceVoByIdUsingGet } from '@/api/spaceController.ts'

const space = ref<API.SpaceVO>()
// 空间信息表单，类型是编辑空间请求体，默认是空对象
const spaceForm = reactive<API.SpaceUpdateRequest>({})
// 空间级别列表
const spaceLevelList = ref<API.SpaceLevel[]>([])

const loading = ref(false)

const router = useRouter()

/**
 * 提交表单更新空间信息
 * @param values
 */
const handleSubmit = async (values: any) => {
  const oldSpaceId = space.value?.id
  loading.value = true
  const res = await updateSpaceUsingPost({
    id: oldSpaceId,
    ...spaceForm,
  })
  if (res.data.code === 0 && res.data.data) {
    message.success('更新空间信息成功')
    // 跳转到空间详情页
    router.push({
      path: `/space/${res.data.data}`,
    })
  } else {
    message.error('更新空间信息失败，' + res.data.message)
  }
  loading.value = false
}

/**
 * 远程获取空间级别详情列表
 */
const fetchSpaceLevelList = async () => {
  const res = await listSpaceLevelUsingGet()
  if (res.data.code === 0 && res.data.data) {
    spaceLevelList.value = res.data.data
  } else {
    message.error('获取空间级别详情列表失败，' + res.data.message)
  }
}

onMounted(() => {
  fetchSpaceLevelList()
})

const route = useRoute()

/**
 * 根据id获取老空间
 */
const getOldSpace = async () => {
  // 获取到id
  const id = route.query?.id
  if (id) {
    const res = await getSpaceVoByIdUsingGet({
      // @ts-ignore
      id,
    })
    if (res.data.code === 0 && res.data.data) {
      const data = res.data.data
      space.value = data
      // 填充表单值
      spaceForm.spaceName = data.spaceName
      // @ts-ignore
      spaceForm.spaceLevel = data.spaceLevel
    }
  }
}
/**
 * 根据route上的空间id展示老空间
 */
onMounted(() => {
  getOldSpace()
})
</script>

<style scoped>
#updateSpacePage {
  max-width: 550px;
  margin: 0 auto;
}
</style>
