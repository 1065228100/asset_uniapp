/**
 * 手机号验证
 * @param phone 手机号
 */
export const isPhone = (phone: string): boolean => {
  return /^1[3-9]\d{9}$/.test(phone)
}

/**
 * 账号验证
 * @param account 账号
 */
export const validAccount = (account: string): boolean => {
  // 4-30位 仅限输入英文、数字、符号(_-@())
  return /^[a-zA-Z0-9_\-@()]{4,30}$/.test(account)
}

/**
 * 密码验证
 * @param password 密码
 */
export const validPassword = (password: string): boolean => {
  // 8-30位 必须包括英文字母、数字
  return /^(?=.*[A-Za-z])(?=.*\d).{8,30}$/.test(password)
}

/**
 * 表单规则生成
 * @param required 是否必填
 * @param message 错误信息
 * @param validator 验证函数
 */
export const createRule = (required = true, message = '', validator?: (value: any) => boolean) => {
  return [
    { required, message: required ? message || '该字段不能为空' : '' },
    validator ? { validator, message } : null,
  ].filter(Boolean)
}

/**
 * 判断值是否为空
 * @param value 需要判断的值
 */
export function isEmpty(value: any): boolean {
  return (
    value === '' ||
    value === null ||
    value === undefined ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  )
}
