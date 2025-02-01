// 空间级别枚举
export const SPACE_LEVEL_ENUM = {
  COMMON: 0,
  VIP: 1,
  SVIP: 2,
} as const

// 空间级别文本映射
export const SPACE_LEVEL_MAP: Record<number, string> = {
  0: '普通版',
  1: '会员版',
  2: '超级会员版',
}

// 空间级别操作选项映射
export const SPACE_LEVEL_OPTIONS = Object.keys(SPACE_LEVEL_MAP).map((key) => {
  const value = Number(key) // Convert string key to number
  return {
    label: SPACE_LEVEL_MAP[value],
    value,
  }
})

// 空间级别详细文本映射
export const SPACE_LEVEL_DETAIL_MAP: Record<number, string> = {
  0: '普通版【免费使用，最大容量512MB，可上传2000张图片】',
  1: '会员版【最大容量2GB，可上传8000张图片，扩容包八折】',
  2: '超级会员版【最大容量8GB，可上传32000张图片，扩容包七折】',
}

// 空间级别操作选项映射（含空间详细文本）
export const SPACE_LEVEL_DETAIL_OPTIONS = Object.keys(SPACE_LEVEL_DETAIL_MAP).map((key) => {
  const value = Number(key)
  return {
    label: SPACE_LEVEL_DETAIL_MAP[value],
    value,
  }
})

// 空间类型枚举
export const SPACE_TYPE_ENUM = {
  PRIVATE: 0,
  TEAM: 1,
}

// 空间类型文本映射
export const SPACE_TYPE_MAP: Record<number, string> = {
  0: '个人云',
  1: '团队云',
}

// 空间类型选项映射
export const SPACE_TYPE_OPTIONS = Object.keys(SPACE_TYPE_MAP).map((key) => {
  const value = Number(key) // 将字符串 key 转换为数字
  return {
    label: SPACE_TYPE_MAP[value],
    value,
  }
})

// 空间角色枚举
export const SPACE_ROLE_ENUM = {
  VIEWER: "viewer",
  EDITOR: "editor",
  ADMIN: "admin",
} as const;

// 空间角色文本映射
export const SPACE_ROLE_MAP: Record<string, string> = {
  viewer: "浏览者",
  editor: "编辑者",
  admin: "管理员",
};

// 空间角色选项映射
export const SPACE_ROLE_OPTIONS = Object.keys(SPACE_ROLE_MAP).map((key) => {
  return {
    label: SPACE_ROLE_MAP[key],
    value: key,
  };
});

/**
 * 空间权限常量
 */
export const SPACE_PERMISSION_ENUM = {
  SPACE_USER_MANAGE: "spaceUser:manage",
  PICTURE_VIEW: "picture:view",
  PICTURE_UPLOAD: "picture:upload",
  PICTURE_EDIT: "picture:edit",
  PICTURE_DELETE: "picture:delete",
} as const;

