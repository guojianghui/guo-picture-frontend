import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import myAxios from '@/request.ts'
import { getLoginMaskedUserUsingGet } from '@/api/userController.ts'

/**
 * 存储用户登录信息的状态
 */
export const useLoginUserStore = defineStore('loginUser', () => {
  // 定义状态的初始值
  const loginUser = ref<API.LoginMaskedUserVO>({
    userName: '未登录'
  })

  /**
   * 远程获取登录用户信息
   */
  async function fetchLoginUser() {
    const res = await getLoginMaskedUserUsingGet()
    if (res.data.code === 0 && res.data.data) {
      loginUser.value = res.data.data
    }
    // // 测试用户登录，三秒后自动登录
    // setTimeout(() => {
    //   loginUser.value = { userName: '果酱', id: 1 }
    // }, 3000)
  }

  /**
   * 设置登录用户
   * @param newLoginUser
   */
  function setLoginUser(newLoginUser: any) {
    loginUser.value = newLoginUser
  }

  // 返回
  return { loginUser, fetchLoginUser, setLoginUser }
})
