<template>
  <div id="userManagePage">
    <!-- 搜索表单 -->
    <a-form layout="inline" :model="searchParams" @finish="doSearch">
      <a-form-item label="用户Id" class="userId">
        <a-input v-model:value="searchParams.id" placeholder="输入要搜索的用户Id" allow-clear />
      </a-form-item>
      <a-form-item label="账号">
        <a-input
          v-model:value="searchParams.userAccount"
          placeholder="输入要搜索的账号"
          allow-clear
        />
      </a-form-item>
      <a-form-item label="昵称">
        <a-input v-model:value="searchParams.userName" placeholder="输入要搜索的昵称" allow-clear />
      </a-form-item>
      <a-form-item label="个性签名">
        <a-input
          v-model:value="searchParams.userProfile"
          placeholder="输入要搜索的个签"
          allow-clear
        />
      </a-form-item>
      <a-form-item>
        <a-button type="primary" :icon="h(SearchOutlined)" html-type="submit">搜索</a-button>
      </a-form-item>
    </a-form>
    <div style="margin-bottom: 16px" />
    <!-- 用户数据表单 -->
    <a-table
      :columns="columns"
      :data-source="dataList"
      :pagination="pagination"
      @change="doTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'userAvatar'">
          <a-image :src="record.userAvatar" style="width: 75px" />
        </template>
        <template v-else-if="column.dataIndex === 'userRole'">
          <div v-if="record.userRole === 'admin'">
            <a-tag color="green">管理员</a-tag>
          </div>
          <div v-else>
            <a-tag color="blue">普通用户</a-tag>
          </div>
        </template>
        <template v-if="column.dataIndex === 'createTime'">
          {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-button type="primary" @click="doEdit(record.id)" class="editButton">编辑</a-button>
          <!-- 气泡确认框 -->
          <a-popconfirm
            title="确定删除该用户吗？"
            ok-text="确认"
            cancel-text="取消"
            @confirm="doDelete(record.id)"
            @cancel="cancelDelete"
          >
            <a href="#">
              <a-button type="primary" danger>删除</a-button>
            </a>
          </a-popconfirm>
        </template>
      </template>
    </a-table>
  </div>
</template>
<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { deleteUserUsingPost, listMaskedUserVoByPageUsingPost } from '@/api/userController.ts'
import { message } from 'ant-design-vue'
import { h } from 'vue'
import { SearchOutlined, QuestionCircleOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'

// 用户管理表格第一行信息
const columns = [
  {
    title: '用户Id',
    dataIndex: 'id',
  },
  {
    title: '账号',
    dataIndex: 'userAccount',
  },
  {
    title: '昵称',
    dataIndex: 'userName',
  },
  {
    title: '头像',
    dataIndex: 'userAvatar',
  },
  {
    title: '个性签名',
    dataIndex: 'userProfile',
  },
  {
    title: '权限',
    dataIndex: 'userRole',
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
  },
  {
    title: '操作',
    key: 'action',
  },
]

// 定义数据类型
const dataList = ref<API.MaskedUserVO[]>([])

// 分页数据总数
const total = ref(0)

// 定义搜索条件
const searchParams = reactive<API.UserQueryRequest>({
  current: 1,
  pageSize: 18,
  sortFiled: '',
  sortOrder: 'ascend',
})

// 根据搜索条件，远程获取数据
const fetchData = async () => {
  const res = await listMaskedUserVoByPageUsingPost({
    // ... 是展开运算符，它主要用于将 searchParams 对象中的所有可枚举属性展开并合并到另一个对象中，
    // 从而保证 searchParams 不会受到 fetchData 函数内其他操作的污染
    ...searchParams,
  })
  if (res.data.code === 0 && res.data.data) {
    dataList.value = res.data.data.records ?? []
    total.value = res.data.data.total ?? 0
  } else {
    message.error('获取用户数据失败' + res.data.message)
  }
}

// 首次进入用户管理页面，请求一次默认搜索的用户数据
onMounted(() => {
  fetchData()
})

// 定义分页器参数
const pagination = computed(() => {
  return {
    current: searchParams.current,
    pageSize: searchParams.pageSize,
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

// 搜索用户数据
const doSearch = () => {
  // 重置页码 搜索结束回到第一页
  searchParams.current = 1
  fetchData()
}

// 删除用户
const doDelete = async (id: String) => {
  // 前端校验一下id是否有效
  if (!id) {
    return
  }
  // @ts-ignore
  const res = await deleteUserUsingPost({ id })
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

const doEdit = () => {
  // todo
}
</script>

<style scoped>
.userId {
  margin-left: 170px;
}

.editButton {
  margin-right: 8px;
}
</style>
