import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '@/pages/LandingPage.vue'
import UserLoginPage from '@/pages/user/UserLoginPage.vue'
import UserRegisterPage from '@/pages/user/UserRegisterPage.vue'
import UserManagerPage from '@/pages/admin/UserManagerPage.vue'
import AddPicturePage from '@/pages/AddPicturePage.vue'
import PictureManagePage from '@/pages/admin/pictureManagePage.vue'
import PictureDetailPage from '@/pages/PictureDetailPage.vue'
import AddPictureBatchPage from '@/pages/AddPictureBatchPage.vue'
import SpaceManagePage from '@/pages/admin/spaceManagePage.vue'
import UserProfilePage from '@/pages/user/UserProfilePage.vue'
import ChatPage from '@/pages/ChatPage.vue'
import MyAlbumsPage from '@/pages/MyAlbumsPage.vue'
import MyPicturesPage from '@/pages/MyPicturesPage.vue'
import SquarePage from '@/pages/SquarePage.vue'
import AlbumDetailPage from '@/pages/AlbumDetailPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: '首页',
      component: LandingPage,
    },
    {
      path: '/pictures',
      name: '图片库',
      redirect: '/square',
    },
    {
      path: '/my-pictures',
      name: '我的图库',
      component: MyPicturesPage,
    },
    {
      path: '/my-albums',
      name: '我的相册',
      component: MyAlbumsPage,
    },
    {
      path: '/square',
      name: '分享广场',
      component: SquarePage,
    },
    {
      path: '/album/:id',
      name: '相册详情',
      component: AlbumDetailPage,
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
      path: '/user/profile',
      name: '个人中心',
      component: UserProfilePage,
    },
    {
      path: '/admin/userManage',
      name: '用户管理',
      component: UserManagerPage,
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
      path: '/picture/:id',
      name: '图片详情',
      component: PictureDetailPage,
      props: true,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/add_picture',
      name: '创建图片',
      component: AddPicturePage,
    },
    {
      path: '/add_space',
      name: '创建空间',
      redirect: '/my-albums',
    },
    {
      path: '/my_space',
      name: '我的空间',
      redirect: '/my-albums',
    },
    {
      path: '/space/:id',
      name: '空间详情',
      redirect: '/my-albums',
    },
    {
      path: '/add_picture/batch',
      name: '批量创建图片',
      component: AddPictureBatchPage,
    },
    {
      path: '/chat',
      name: 'AI助手',
      component: ChatPage,
    },
  ],
})

export default router
