import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/Pages/HomePage.vue'
import UserLoginPage from '@/Pages/user/UserLoginPage.vue'
import UserRegisterPage from '@/Pages/user/UserRegisterPage.vue'
import UserManagePage from '@/Pages/admin/UserManagePage.vue'
import AddPicturePage from '@/Pages/AddPicturePage.vue'
import PictureManagePage from '@/Pages/admin/PictureManagePage.vue'
import EditPicturePage from '@/Pages/EditPicturePage.vue'
import PictureDetailPage from '@/Pages/PictureDetailPage.vue'
import AddPictureBatchPage from '@/Pages/AddPictureBatchPage.vue'
import SpaceManagePage from '@/Pages/admin/SpaceManagePage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
    },
    {
      path: '/add_picture',
      name: '创建图片',
      component: AddPicturePage,
    },
    {
      path: '/add_picture/batch',
      name: '批量创建图片',
      component: AddPictureBatchPage,
    },
    {
      path: '/edit_picture',
      name: '修改图片',
      component: EditPicturePage,
    },
    {
      path: '/picture/:id',
      name: '图片详情页',
      component: PictureDetailPage,
      props: true,
    },
    {
      path: '/user/login',
      name: '用户登录',
      component: UserLoginPage,
    },
    {
      path: '/user/register',
      name: '用户注册',
      component: UserRegisterPage,
    },
    {
      path: '/admin/userManage',
      name: '用户管理',
      component: UserManagePage,
    },
    {
      path: '/admin/pictureManage',
      name: '图片管理',
      component: PictureManagePage,
    },
    {
      path: '/admin/spaceManage',
      name: '空间管理',
      component: SpaceManagePage,
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

export default router
