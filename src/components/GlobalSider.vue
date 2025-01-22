<template>
  <div id="globalSider">
    <a-layout-sider width="145" collapsible defaultCollapsed >
      <a-menu
        v-model:selectedKeys="current"
        mode="inline"
        :items="menuItems"
        @click="doMenuClick"
      />
    </a-layout-sider>
  </div>
</template>

<script lang="ts" setup>
import { computed, h, ref } from 'vue'
import {
  HomeOutlined,
  UserOutlined,
  CloudOutlined,
} from '@ant-design/icons-vue'
// @ts-ignore
import { MenuProps } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { useLoginUserStore } from '@/stores/useLoginUserStores.ts'

const loginUserStore = useLoginUserStore()
// 使用 computed 属性获取登录用户的信息
const loginUser = computed(() => loginUserStore.loginUser)
// 使用 computed 属性获取登录用户的角色
const loginUserRole = computed(() => loginUserStore.loginUser.userRole)
const router = useRouter()

// 未经过权限过滤的原始菜单
const menuItems = [
  {
    key: '/',
    icon: () => h(HomeOutlined),
    label: '公共云图库',
    title: '公共云图库',
  },
  {
    key: '/my_space',
    icon: () => h(CloudOutlined),
    label: '我的云空间',
    title: '我的云空间',
  },
]

// 过滤菜单项
const filterMenus = (menus = [] as MenuProps['items']) => {
  // 管理员才能看到 /admin 开头的菜单
  return menus?.filter((menu) => {
    // @ts-ignore
    if (menu?.key?.startsWith('/admin')) {
      const loginUser = loginUserStore.loginUser
      if (!loginUser || loginUser.userRole !== 'admin') {
        return false
      }
    }
    return true
  })
}

// 经过权限过滤的菜单
// @ts-ignore
const items = computed<MenuProps['items']>(() => filterMenus(originItems))

/**
 * 菜单路由跳转
 */
// @ts-ignore
const doMenuClick = ({ key }) => {
  if (key !== 'others') {
    router.push({
      path: key,
    })
  } else {
    router.push({
      path: '/',
    })
  }
}

const current = ref<string[]>([])
router.afterEach((to, from, next) => {
  current.value = [to.path]
})

/**
 * 跳转编辑个人资料页面
 */
const toEditMyselfPage = async () => {
  // todo
}
</script>

<style scoped>
#globalSider .ant-layout-sider {
  background: none;
}
</style>
