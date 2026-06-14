import axios, { AxiosInstance } from 'axios';
import { RequestError } from './error';
import type { RequestConfig, RequestInstance } from './types';

/**
 * 将普通对象转换成 FormData。
 * 支持 Blob/File、数组、字符串、数字。
 * 不处理嵌套对象，嵌套对象会被转成 `[object Object]`。
 */
function toFormData(data: unknown): FormData {
  if (data instanceof FormData) {
    return data;
  }
  const formData = new FormData();
  if (data && typeof data === 'object') {
    Object.entries(data as Record<string, unknown>).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (item instanceof Blob) {
            formData.append(key, item);
          } else if (item !== undefined && item !== null) {
            formData.append(key, String(item));
          }
        });
      } else if (value instanceof Blob) {
        formData.append(key, value);
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
  }
  return formData;
}

export function createRequest(config: RequestConfig = {}): RequestInstance {
  const instance: AxiosInstance = axios.create(config);

  instance.interceptors.response.use(
    (res) => res.data,
    (err) => {
      const status = err.response?.status;
      const data = err.response?.data;
      const message = err.message || 'Request failed';
      return Promise.reject(new RequestError(message, { status, data }));
    }
  );

  const request = ((
    urlOrConfig: string | RequestConfig,
    config?: RequestConfig
  ) => {
    if (typeof urlOrConfig === 'string') {
      return instance.request({ url: urlOrConfig, ...config });
    }
    return instance.request(urlOrConfig);
  }) as RequestInstance;

  request.get = instance.get.bind(instance) as RequestInstance['get'];
  request.post = instance.post.bind(instance) as RequestInstance['post'];
  request.put = instance.put.bind(instance) as RequestInstance['put'];
  request.patch = instance.patch.bind(instance) as RequestInstance['patch'];
  request.delete = instance.delete.bind(instance) as RequestInstance['delete'];
  request.upload = (async (url: string, data?: unknown, config?: RequestConfig) => {
    const uploadConfig: RequestConfig = { ...config };
    if (uploadConfig.headers) {
      const headers = { ...uploadConfig.headers } as Record<string, unknown>;
      const contentTypeKey = Object.keys(headers).find(
        (k) => k.toLowerCase() === 'content-type'
      );
      if (contentTypeKey) {
        delete headers[contentTypeKey];
      }
      uploadConfig.headers = headers as any;
    }
    return instance.post(url, toFormData(data), uploadConfig);
  }) as RequestInstance['upload'];
  request.instance = instance;
  request.interceptors = instance.interceptors;

  return request;
}
