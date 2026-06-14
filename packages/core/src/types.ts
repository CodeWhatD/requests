import type { AxiosInstance, AxiosRequestConfig } from 'axios';

export interface RequestConfig extends AxiosRequestConfig {}

export interface RequestInstance {
  <T = unknown>(config: RequestConfig): Promise<T>;
  <T = unknown>(url: string, config?: RequestConfig): Promise<T>;
  get<T = unknown>(url: string, config?: RequestConfig): Promise<T>;
  post<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  put<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  patch<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<T>;
  delete<T = unknown>(url: string, config?: RequestConfig): Promise<T>;
  upload<T = unknown>(url: string, data: FormData, config?: RequestConfig): Promise<T>;
  instance: AxiosInstance;
  interceptors: AxiosInstance['interceptors'];
}
