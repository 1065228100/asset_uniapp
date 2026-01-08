/* eslint-disable */
// @ts-ignore

// 定义登录参数类型
export interface LoginParams {
  account: string;
  password: string;
}

// 定义登录响应类型
export interface LoginResponse {
  code: number;
  msg: string;
  data: {
    token: string;
    userInfo: {
      userId: string;
      nickname: string;
      avatar: string;
      [key: string]: any;
    };
  };
}
