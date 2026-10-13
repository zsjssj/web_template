import ApiHttp from '../request';
import type { AxiosRequestConfig } from 'axios';

type ConfigMsg = Pick<AxiosRequestConfig, 'errorMsg' | 'successMsg' | 'catchErrorMsg'>;
interface UserList {
  items: User[];
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}
interface User {
  public_id: string;
  username: string;
  email: string;
  nickname: string | null;
  created_at: string;
  updated_at: string;
}
export function getUser(id: number): Promise<Api.Res<User>>;
export function getUser(): Promise<Api.Res<UserList>>;
export function getUser(id?: number) {
  let url = id ? `/users/${id}` : '/users';
  let config = { errorMsg: '', catchErrorMsg: '' } as ConfigMsg;
  if (id) return ApiHttp.get<User>(url, { ...config, cancelKey: 'getUser' });
  else return ApiHttp.get<UserList>(url, { ...config, cancelKey: 'getUserList' });
}

export function login(data: { username: string; password: string }) {
  return ApiHttp.post('/login', data, { skipRefresh: true });
}
