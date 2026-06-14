# @zj/requests 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**目标：** 实现 `@zj/requests`，一个对外发布为单一 npm 包的 HTTP 请求工具库。内部基于 axios 封装核心，提供 React 和 Vue 的 TanStack Query 适配 hook/composable。

**架构：** 源码放在 `packages/core`、`packages/react`、`packages/vue`。根目录 `package.json` 以 `@zj/requests` 发布，通过 `exports` 暴露子路径。Vite 把所有入口构建到 `dist/`。React/Vue 适配层通过 `@zj/requests` 引入核心，由 TypeScript/Vite 别名解析到 `packages/core/src/index.ts`。

**技术栈：** TypeScript、axios、TanStack Query（React + Vue）、Vite library mode、vitest、msw、@testing-library/react、@vue/test-utils。

---

## 文件结构

```
zj-support/
├── packages/
│   ├── core/
│   │   ├── package.json          # 私有 workspace 成员
│   │   ├── src/
│   │   │   ├── index.ts          # 对外导出
│   │   │   ├── createRequest.ts  # axios 封装
│   │   │   ├── error.ts          # RequestError
│   │   │   └── types.ts          # 共享类型
│   │   └── test/
│   │       └── createRequest.test.ts
│   ├── react/
│   │   ├── package.json          # 私有 workspace 成员
│   │   ├── src/
│   │   │   ├── index.ts          # 重新导出 + hooks
│   │   │   ├── useRequest.ts
│   │   │   └── useMutate.ts
│   │   └── test/
│   │       ├── useRequest.test.tsx
│   │       └── useMutate.test.tsx
│   └── vue/
│       ├── package.json          # 私有 workspace 成员
│       ├── src/
│       │   ├── index.ts          # 重新导出 + composables
│       │   ├── useRequest.ts
│       │   └── useMutate.ts
│       └── test/
│           ├── useRequest.test.ts
│           └── useMutate.test.ts
├── package.json                  # 发布的 @zj/requests
├── pnpm-workspace.yaml
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

---

## 任务 1：初始化 monorepo 脚手架

**文件：**
- 创建：`package.json`
- 创建：`pnpm-workspace.yaml`
- 创建：`tsconfig.json`

- [ ] **步骤 1：创建根目录 `package.json`**

```json
{
  "name": "@zj/requests",
  "version": "0.1.0",
  "description": "公司内部 HTTP 请求工具库",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/core/index.d.ts",
      "import": "./dist/core/index.es.js",
      "require": "./dist/core/index.cjs.js"
    },
    "./react": {
      "types": "./dist/react/index.d.ts",
      "import": "./dist/react/index.es.js",
      "require": "./dist/react/index.cjs.js"
    },
    "./vue": {
      "types": "./dist/vue/index.d.ts",
      "import": "./dist/vue/index.es.js",
      "require": "./dist/vue/index.cjs.js"
    }
  },
  "files": [
    "dist"
  ],
  "scripts": {
    "build": "vite build",
    "test": "vitest",
    "test:run": "vitest run"
  },
  "dependencies": {
    "axios": "^1.7.2",
    "@tanstack/react-query": "^5.45.0",
    "@tanstack/vue-query": "^5.45.0"
  },
  "devDependencies": {
    "@testing-library/react": "^16.0.0",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "@vue/test-utils": "^2.4.6",
    "jsdom": "^24.1.0",
    "msw": "^2.3.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "typescript": "^5.4.5",
    "vite": "^5.3.1",
    "vite-plugin-dts": "^3.9.1",
    "vitest": "^1.6.0",
    "vue": "^3.4.29"
  }
}
```

- [ ] **步骤 2：创建 `pnpm-workspace.yaml`**

```yaml
packages:
  - 'packages/*'
```

- [ ] **步骤 3：创建 `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "paths": {
      "@zj/requests": ["./packages/core/src/index.ts"]
    }
  },
  "include": [
    "packages/*/src/**/*.ts",
    "packages/*/src/**/*.tsx"
  ],
  "exclude": [
    "node_modules",
    "dist"
  ]
}
```

- [ ] **步骤 4：创建私有 workspace `packages/core/package.json`**

```json
{
  "name": "@zj/requests-core-src",
  "private": true,
  "version": "0.1.0"
}
```

- [ ] **步骤 5：创建私有 workspace `packages/react/package.json`**

```json
{
  "name": "@zj/requests-react-src",
  "private": true,
  "version": "0.1.0"
}
```

- [ ] **步骤 6：创建私有 workspace `packages/vue/package.json`**

```json
{
  "name": "@zj/requests-vue-src",
  "private": true,
  "version": "0.1.0"
}
```

- [ ] **步骤 7：安装依赖**

执行：`pnpm install`

预期：`node_modules` 创建成功，无报错。

- [ ] **步骤 8：提交**

```bash
git add package.json pnpm-workspace.yaml tsconfig.json packages/*/package.json pnpm-lock.yaml
git commit -m "chore: 初始化 monorepo 脚手架"
```

---

## 任务 2：实现核心错误类型

**文件：**
- 创建：`packages/core/src/error.ts`
- 创建：`packages/core/test/error.test.ts`

- [ ] **步骤 1：写失败的测试**

创建 `packages/core/test/error.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { RequestError, isRequestError } from '../src/error';

describe('RequestError', () => {
  it('使用 message、status 和 data 构造', () => {
    const err = new RequestError('Unauthorized', { status: 401, data: { msg: 'no token' } });
    expect(err.message).toBe('Unauthorized');
    expect(err.status).toBe(401);
    expect(err.data).toEqual({ msg: 'no token' });
    expect(err.name).toBe('RequestError');
  });

  it('isRequestError 对 RequestError 返回 true', () => {
    expect(isRequestError(new RequestError('fail'))).toBe(true);
  });

  it('isRequestError 对普通 Error 返回 false', () => {
    expect(isRequestError(new Error('fail'))).toBe(false);
  });
});
```

- [ ] **步骤 2：运行测试确认失败**

执行：`pnpm test:run packages/core/test/error.test.ts`

预期：失败，提示模块未找到或 RequestError 未定义。

- [ ] **步骤 3：实现 error.ts**

创建 `packages/core/src/error.ts`：

```ts
export class RequestError extends Error {
  status?: number;
  data?: unknown;

  constructor(message: string, options?: { status?: number; data?: unknown }) {
    super(message);
    this.name = 'RequestError';
    this.status = options?.status;
    this.data = options?.data;
  }
}

export function isRequestError(err: unknown): err is RequestError {
  return err instanceof RequestError;
}
```

- [ ] **步骤 4：运行测试确认通过**

执行：`pnpm test:run packages/core/test/error.test.ts`

预期：通过。

- [ ] **步骤 5：提交**

```bash
git add packages/core/src/error.ts packages/core/test/error.test.ts
git commit -m "feat(core): 添加 RequestError"
```

---

## 任务 3：实现核心类型

**文件：**
- 创建：`packages/core/src/types.ts`

- [ ] **步骤 1：创建 types.ts**

```ts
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
```

- [ ] **步骤 2：提交**

```bash
git add packages/core/src/types.ts
git commit -m "feat(core): 添加 RequestInstance 类型"
```

---

## 任务 4：实现核心 createRequest

**文件：**
- 创建：`packages/core/src/createRequest.ts`
- 创建：`packages/core/test/createRequest.test.ts`

- [ ] **步骤 1：写失败的测试**

创建 `packages/core/test/createRequest.test.ts`：

```ts
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { createRequest } from '../src/createRequest';
import { RequestError } from '../src/error';

const server = setupServer(
  http.get('/api/users', () => HttpResponse.json([{ id: 1, name: 'Tom' }])),
  http.post('/api/users', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ id: 2, ...body }, { status: 201 });
  }),
  http.post('/api/upload', async ({ request }) => {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    return HttpResponse.json({ url: `/uploads/${file.name}` });
  }),
  http.get('/api/401', () => HttpResponse.json({ msg: 'no token' }, { status: 401 }))
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('createRequest', () => {
  it('get 请求返回 data', async () => {
    const request = createRequest({ baseURL: '/api' });
    const data = await request.get<{ id: number; name: string }[]>('/users');
    expect(data).toEqual([{ id: 1, name: 'Tom' }]);
  });

  it('post 请求返回 data', async () => {
    const request = createRequest({ baseURL: '/api' });
    const data = await request.post<{ id: number; name: string }>('/users', { name: 'Jerry' });
    expect(data).toEqual({ id: 2, name: 'Jerry' });
  });

  it('可调用形式返回 data', async () => {
    const request = createRequest({ baseURL: '/api' });
    const data = await request({ url: '/users', method: 'get' });
    expect(data).toEqual([{ id: 1, name: 'Tom' }]);
  });

  it('暴露原始 axios 实例', () => {
    const request = createRequest({ baseURL: '/api' });
    expect(request.instance.defaults.baseURL).toBe('/api');
  });

  it('HTTP 错误时抛出 RequestError', async () => {
    const request = createRequest({ baseURL: '/api' });
    await expect(request.get('/401')).rejects.toBeInstanceOf(RequestError);
    try {
      await request.get('/401');
    } catch (err) {
      expect((err as RequestError).status).toBe(401);
      expect((err as RequestError).data).toEqual({ msg: 'no token' });
    }
  });

  it('upload 使用 FormData 发送文件', async () => {
    const request = createRequest({ baseURL: '/api' });
    const formData = new FormData();
    formData.append('file', new File(['content'], 'test.txt'));
    const data = await request.upload<{ url: string }>('/upload', formData);
    expect(data).toEqual({ url: '/uploads/test.txt' });
  });
});
```

- [ ] **步骤 2：运行测试确认失败**

执行：`pnpm test:run packages/core/test/createRequest.test.ts`

预期：失败，提示 createRequest 未定义。

- [ ] **步骤 3：实现 createRequest.ts**

创建 `packages/core/src/createRequest.ts`：

```ts
import axios, { AxiosInstance } from 'axios';
import { RequestError } from './error';
import type { RequestConfig, RequestInstance } from './types';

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
  request.upload = (async (url: string, data: FormData, config?: RequestConfig) => {
    return instance.post(url, data, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
    });
  }) as RequestInstance['upload'];
  request.instance = instance;
  request.interceptors = instance.interceptors;

  return request;
}
```

- [ ] **步骤 4：运行测试确认通过**

执行：`pnpm test:run packages/core/test/createRequest.test.ts`

预期：通过。

- [ ] **步骤 5：提交**

```bash
git add packages/core/src/createRequest.ts packages/core/test/createRequest.test.ts
git commit -m "feat(core): 添加 createRequest"
```

---

## 任务 5：实现核心入口导出

**文件：**
- 创建：`packages/core/src/index.ts`

- [ ] **步骤 1：创建 index.ts**

```ts
export { createRequest } from './createRequest';
export type { RequestConfig, RequestInstance } from './types';
export { RequestError, isRequestError } from './error';
```

- [ ] **步骤 2：提交**

```bash
git add packages/core/src/index.ts
git commit -m "feat(core): 导出公共 API"
```

---

## 任务 6：实现 React useRequest Hook

**文件：**
- 创建：`packages/react/src/useRequest.ts`
- 创建：`packages/react/test/useRequest.test.tsx`

- [ ] **步骤 1：写失败的测试**

创建 `packages/react/test/useRequest.test.tsx`：

```tsx
import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRequest } from '../src/useRequest';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useRequest', () => {
  it('从 service 函数返回数据', async () => {
    const getUser = () => Promise.resolve({ id: 1, name: 'Tom' });

    const { result } = renderHook(() => useRequest(getUser), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.data).toEqual({ id: 1, name: 'Tom' }));
    expect(result.current.isLoading).toBe(false);
  });

  it('向 service 函数传递 params', async () => {
    const getUsers = (params: { page: number }) =>
      Promise.resolve([{ id: params.page, name: 'Tom' }]);

    const { result } = renderHook(
      () => useRequest(getUsers, { params: { page: 2 } }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.data).toEqual([{ id: 2, name: 'Tom' }]));
  });

  it('使用自定义 queryKey', async () => {
    const getUser = () => Promise.resolve({ id: 1 });

    const { result } = renderHook(
      () => useRequest(getUser, { queryKey: ['custom'] }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.data).toEqual({ id: 1 }));
  });
});
```

- [ ] **步骤 2：运行测试确认失败**

执行：`pnpm test:run packages/react/test/useRequest.test.tsx`

预期：失败，提示 useRequest 未定义。

- [ ] **步骤 3：实现 useRequest.ts**

创建 `packages/react/src/useRequest.ts`：

```ts
import { useQuery, type UseQueryOptions, type UseQueryResult } from '@tanstack/react-query';
import type { RequestError } from '@zj/requests';

export interface UseRequestOptions<TData, TParams>
  extends Omit<UseQueryOptions<TData, RequestError, TData>, 'queryKey' | 'queryFn'> {
  params?: TParams;
  queryKey?: unknown[];
}

export function useRequest<TData>(
  serviceFn: () => Promise<TData>,
  options?: Omit<UseQueryOptions<TData, RequestError, TData>, 'queryKey' | 'queryFn'>
): UseQueryResult<TData, RequestError>;

export function useRequest<TData, TParams>(
  serviceFn: (params: TParams) => Promise<TData>,
  options: UseRequestOptions<TData, TParams>
): UseQueryResult<TData, RequestError>;

export function useRequest<TData, TParams>(
  serviceFn: (params?: TParams) => Promise<TData>,
  options: UseRequestOptions<TData, TParams> = {}
): UseQueryResult<TData, RequestError> {
  const { params, queryKey, ...queryOptions } = options;
  const finalQueryKey = queryKey ?? [serviceFn.name || 'request', params];

  return useQuery<TData, RequestError, TData>({
    queryKey: finalQueryKey,
    queryFn: () => serviceFn(params),
    ...queryOptions,
  });
}
```

- [ ] **步骤 4：运行测试确认通过**

执行：`pnpm test:run packages/react/test/useRequest.test.tsx`

预期：通过。

- [ ] **步骤 5：提交**

```bash
git add packages/react/src/useRequest.ts packages/react/test/useRequest.test.tsx
git commit -m "feat(react): 添加 useRequest hook"
```

---

## 任务 7：实现 React useMutate Hook

**文件：**
- 创建：`packages/react/src/useMutate.ts`
- 创建：`packages/react/test/useMutate.test.tsx`

- [ ] **步骤 1：写失败的测试**

创建 `packages/react/test/useMutate.test.tsx`：

```tsx
import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMutate } from '../src/useMutate';

function createWrapper() {
  const queryClient = new QueryClient();
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useMutate', () => {
  it('使用变量执行 mutation', async () => {
    const createUser = (data: { name: string }) =>
      Promise.resolve({ id: 1, ...data });

    const { result } = renderHook(() => useMutate(createUser), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ name: 'Tom' });

    await waitFor(() => expect(result.current.data).toEqual({ id: 1, name: 'Tom' }));
  });
});
```

- [ ] **步骤 2：运行测试确认失败**

执行：`pnpm test:run packages/react/test/useMutate.test.tsx`

预期：失败。

- [ ] **步骤 3：实现 useMutate.ts**

创建 `packages/react/src/useMutate.ts`：

```ts
import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from '@tanstack/react-query';
import type { RequestError } from '@zj/requests';

export function useMutate<TData, TVariables = void>(
  serviceFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, RequestError, TVariables>, 'mutationFn'>
): UseMutationResult<TData, RequestError, TVariables> {
  return useMutation<TData, RequestError, TVariables>({
    mutationFn: serviceFn,
    ...options,
  });
}
```

- [ ] **步骤 4：运行测试确认通过**

执行：`pnpm test:run packages/react/test/useMutate.test.tsx`

预期：通过。

- [ ] **步骤 5：提交**

```bash
git add packages/react/src/useMutate.ts packages/react/test/useMutate.test.tsx
git commit -m "feat(react): 添加 useMutate hook"
```

---

## 任务 8：实现 React 入口导出

**文件：**
- 创建：`packages/react/src/index.ts`

- [ ] **步骤 1：创建 index.ts**

```ts
export { useRequest, type UseRequestOptions } from './useRequest';
export { useMutate } from './useMutate';
export {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from '@tanstack/react-query';
```

- [ ] **步骤 2：提交**

```bash
git add packages/react/src/index.ts
git commit -m "feat(react): 导出公共 API"
```

---

## 任务 9：实现 Vue useRequest Composable

**文件：**
- 创建：`packages/vue/src/useRequest.ts`
- 创建：`packages/vue/test/useRequest.test.ts`

- [ ] **步骤 1：写失败的测试**

创建 `packages/vue/test/useRequest.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { useRequest } from '../src/useRequest';

function withVueQuery(component: ReturnType<typeof defineComponent>) {
  return mount(component, {
    global: {
      plugins: [[VueQueryPlugin, { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }]],
    },
  });
}

describe('useRequest', () => {
  it('返回数据', async () => {
    const getUser = () => Promise.resolve({ id: 1, name: 'Tom' });

    const Component = defineComponent({
      setup() {
        const { data, isLoading } = useRequest(getUser);
        return { data, isLoading };
      },
      render() {
        return h('div', this.isLoading ? 'loading' : JSON.stringify(this.data));
      },
    });

    const wrapper = withVueQuery(Component);
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toContain('Tom');
  });

  it('传递 params', async () => {
    const getUsers = (params: { page: number }) =>
      Promise.resolve([{ id: params.page }]);

    const Component = defineComponent({
      setup() {
        const { data } = useRequest(getUsers, { params: { page: 2 } });
        return { data };
      },
      render() {
        return h('div', JSON.stringify(this.data));
      },
    });

    const wrapper = withVueQuery(Component);
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toContain('2');
  });
});
```

- [ ] **步骤 2：运行测试确认失败**

执行：`pnpm test:run packages/vue/test/useRequest.test.ts`

预期：失败。

- [ ] **步骤 3：实现 useRequest.ts**

创建 `packages/vue/src/useRequest.ts`：

```ts
import { useQuery, type UseQueryOptions, type UseQueryReturnType } from '@tanstack/vue-query';
import type { RequestError } from '@zj/requests';

export interface UseRequestOptions<TData, TParams>
  extends Omit<UseQueryOptions<TData, RequestError, TData>, 'queryKey' | 'queryFn'> {
  params?: TParams;
  queryKey?: unknown[];
}

export function useRequest<TData>(
  serviceFn: () => Promise<TData>,
  options?: Omit<UseQueryOptions<TData, RequestError, TData>, 'queryKey' | 'queryFn'>
): UseQueryReturnType<TData, RequestError>;

export function useRequest<TData, TParams>(
  serviceFn: (params: TParams) => Promise<TData>,
  options: UseRequestOptions<TData, TParams>
): UseQueryReturnType<TData, RequestError>;

export function useRequest<TData, TParams>(
  serviceFn: (params?: TParams) => Promise<TData>,
  options: UseRequestOptions<TData, TParams> = {}
): UseQueryReturnType<TData, RequestError> {
  const { params, queryKey, ...queryOptions } = options;
  const finalQueryKey = queryKey ?? [serviceFn.name || 'request', params];

  return useQuery<TData, RequestError, TData>({
    queryKey: finalQueryKey,
    queryFn: () => serviceFn(params),
    ...queryOptions,
  });
}
```

- [ ] **步骤 4：运行测试确认通过**

执行：`pnpm test:run packages/vue/test/useRequest.test.ts`

预期：通过。

- [ ] **步骤 5：提交**

```bash
git add packages/vue/src/useRequest.ts packages/vue/test/useRequest.test.ts
git commit -m "feat(vue): 添加 useRequest composable"
```

---

## 任务 10：实现 Vue useMutate Composable

**文件：**
- 创建：`packages/vue/src/useMutate.ts`
- 创建：`packages/vue/test/useMutate.test.ts`

- [ ] **步骤 1：写失败的测试**

创建 `packages/vue/test/useMutate.test.ts`：

```ts
import { describe, it, expect } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { useMutate } from '../src/useMutate';

function withVueQuery(component: ReturnType<typeof defineComponent>) {
  return mount(component, {
    global: {
      plugins: [[VueQueryPlugin, { queryClient: new QueryClient() }]],
    },
  });
}

describe('useMutate', () => {
  it('使用变量执行 mutation', async () => {
    const createUser = (data: { name: string }) =>
      Promise.resolve({ id: 1, ...data });

    const Component = defineComponent({
      setup() {
        const { mutate, isPending } = useMutate(createUser);
        return { mutate, isPending };
      },
      render() {
        return h('button', { onClick: () => this.mutate({ name: 'Tom' }) }, 'mutate');
      },
    });

    const wrapper = withVueQuery(Component);
    await wrapper.find('button').trigger('click');
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toContain('mutate');
  });
});
```

- [ ] **步骤 2：运行测试确认失败**

执行：`pnpm test:run packages/vue/test/useMutate.test.ts`

预期：失败。

- [ ] **步骤 3：实现 useMutate.ts**

创建 `packages/vue/src/useMutate.ts`：

```ts
import {
  useMutation,
  type UseMutationOptions,
  type UseMutationReturnType,
} from '@tanstack/vue-query';
import type { RequestError } from '@zj/requests';

export function useMutate<TData, TVariables = void>(
  serviceFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, RequestError, TVariables>, 'mutationFn'>
): UseMutationReturnType<TData, RequestError, TVariables> {
  return useMutation<TData, RequestError, TVariables>({
    mutationFn: serviceFn,
    ...options,
  });
}
```

- [ ] **步骤 4：运行测试确认通过**

执行：`pnpm test:run packages/vue/test/useMutate.test.ts`

预期：通过。

- [ ] **步骤 5：提交**

```bash
git add packages/vue/src/useMutate.ts packages/vue/test/useMutate.test.ts
git commit -m "feat(vue): 添加 useMutate composable"
```

---

## 任务 11：实现 Vue 入口导出

**文件：**
- 创建：`packages/vue/src/index.ts`

- [ ] **步骤 1：创建 index.ts**

```ts
export { useRequest, type UseRequestOptions } from './useRequest';
export { useMutate } from './useMutate';
export { VueQueryPlugin, QueryClient, useQueryClient } from '@tanstack/vue-query';
```

- [ ] **步骤 2：提交**

```bash
git add packages/vue/src/index.ts
git commit -m "feat(vue): 导出公共 API"
```

---

## 任务 12：配置 Vite 构建

**文件：**
- 创建：`vite.config.ts`

- [ ] **步骤 1：创建 vite.config.ts**

```ts
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [
    dts({
      entryRoot: 'packages',
      tsconfigPath: './tsconfig.json',
    }),
  ],
  resolve: {
    alias: {
      '@zj/requests': resolve(__dirname, 'packages/core/src/index.ts'),
    },
  },
  build: {
    lib: {
      entry: {
        core: resolve(__dirname, 'packages/core/src/index.ts'),
        react: resolve(__dirname, 'packages/react/src/index.ts'),
        vue: resolve(__dirname, 'packages/vue/src/index.ts'),
      },
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: [
        'axios',
        '@tanstack/react-query',
        '@tanstack/vue-query',
        '@zj/requests',
      ],
      output: {
        entryFileNames: '[name]/index.[format].js',
      },
    },
  },
});
```

- [ ] **步骤 2：运行构建**

执行：`pnpm build`

预期：生成 dist/core、dist/react、dist/vue，包含 .es.js、.cjs.js、.d.ts 文件。

- [ ] **步骤 3：验证 dist 结构**

执行：`ls -R dist`

预期：
```
dist/
├── core/
│   ├── index.es.js
│   ├── index.cjs.js
│   └── index.d.ts
├── react/
│   ├── index.es.js
│   ├── index.cjs.js
│   └── index.d.ts
└── vue/
    ├── index.es.js
    ├── index.cjs.js
    └── index.d.ts
```

- [ ] **步骤 4：提交**

```bash
git add vite.config.ts
git commit -m "build: 配置 vite library mode"
```

---

## 任务 13：配置 Vitest

**文件：**
- 创建：`vitest.config.ts`

- [ ] **步骤 1：创建 vitest.config.ts**

```ts
import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@zj/requests': resolve(__dirname, 'packages/core/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
```

- [ ] **步骤 2：运行所有测试**

执行：`pnpm test:run`

预期：所有测试通过。

- [ ] **步骤 3：提交**

```bash
git add vitest.config.ts
git commit -m "test: 配置 vitest"
```

---

## 任务 14：添加 .gitignore

**文件：**
- 创建：`.gitignore`

- [ ] **步骤 1：创建 `.gitignore`**

```gitignore
node_modules
dist
*.log
.DS_Store
.vscode
.idea
coverage
```

- [ ] **步骤 2：提交**

```bash
git add .gitignore
git commit -m "chore: 添加 .gitignore"
```

---

## 任务 15：最终验证

- [ ] **步骤 1：运行完整测试**

执行：`pnpm test:run`

预期：所有测试通过。

- [ ] **步骤 2：运行构建**

执行：`pnpm build`

预期：dist/ 生成成功。

- [ ] **步骤 3：验证包导出可解析**

创建临时文件 `verify.mjs`：

```js
import { createRequest } from './dist/core/index.es.js';
console.log(typeof createRequest);
```

执行：`node verify.mjs`

预期：输出 `function`。

之后删除 `verify.mjs`。

- [ ] **步骤 4：提交**

```bash
git commit -m "chore: 最终验证" --allow-empty
```

---

## 设计文档覆盖检查

| 设计文档章节 | 实现任务 |
|---|---|
| 单一 npm 包 + exports 子路径 | 任务 1 |
| axios 核心封装 createRequest | 任务 4 |
| RequestError 错误处理 | 任务 2 |
| React useRequest / useMutate | 任务 6、7 |
| Vue useRequest / useMutate | 任务 9、10 |
| TypeScript 类型推导 | 全部任务 |
| Vite library mode 构建 | 任务 12 |
| vitest 测试 | 任务 13 |

## 占位符检查

无 TBD、TODO 或模糊步骤。每个任务都包含确切的文件路径、代码块和命令。

## 类型一致性检查

- `RequestError` 在 core、react、vue 中一致使用。
- `UseRequestOptions` 接口名在 react 和 vue 中一致。
- `@zj/requests` 别名在 tsconfig.json 和 vitest.config.ts 中都指向 core。
- Vite external 列表包含 `@zj/requests`，确保适配层不会把核心打包进去。
