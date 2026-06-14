# @zj/requests 设计文档

## 1. 项目目标

`@zj/requests` 是公司内部 HTTP 请求工具库，面向 Figma 生成、AI 通过 skills 写代码的前端项目。核心目标：

1. **业务方只装一个包**：`npm install @zj/requests`。
2. **AI 写代码时 token 尽量少**：API 简单直观，避免样板代码。
3. **同时支持 React 和 Vue**：通过子路径 `@zj/requests/react` 和 `@zj/requests/vue` 引入。
4. **保持通用和灵活**：基于 axios 薄封装，不替业务方做过多决策。
5. **TypeScript 优先**：服务函数和 hook 自动推导类型。

## 2. 核心决策

| 项 | 选择 |
|---|---|
| HTTP 底层 | axios |
| 数据状态/缓存 | TanStack Query（React + Vue 官方支持） |
| 支持框架 | React、Vue |
| 发布形态 | 单一 npm 包 `@zj/requests` |
| 仓库结构 | monorepo（packages/core、packages/react、packages/vue） |
| 开发语言 | TypeScript |
| 构建工具 | Vite library mode |
| 测试 | vitest + msw + @testing-library/react + @vue/test-utils |

## 3. 安装方式

### React 项目

```bash
npm install @zj/requests
```

### Vue 项目

```bash
npm install @zj/requests
```

## 4. 对外入口

通过 `package.json` 的 `exports` 字段暴露子路径：

```json
{
  "name": "@zj/requests",
  "version": "0.1.0",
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
  "dependencies": {
    "axios": "^1.0.0",
    "@tanstack/react-query": "^5.0.0",
    "@tanstack/vue-query": "^5.0.0"
  }
}
```

## 5. 仓库结构

```
zj-support/
├── packages/
│   ├── core/
│   │   └── src/
│   │       ├── index.ts
│   │       ├── createRequest.ts
│   │       ├── error.ts
│   │       └── types.ts
│   ├── react/
│   │   └── src/
│   │       ├── index.ts
│   │       ├── useRequest.ts
│   │       └── useMutate.ts
│   └── vue/
│       └── src/
│           ├── index.ts
│           ├── useRequest.ts
│           └── useMutate.ts
├── docs/superpowers/specs/2026-06-14-@zj-requests-design.md
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## 6. 核心层 API 设计

### 创建请求实例

```ts
import { createRequest } from '@zj/requests';

export const request = createRequest({
  baseURL: '/api',
  timeout: 10000,
});
```

`createRequest` 返回的实例用法和 axios 基本一致。默认响应拦截器会提取 `response.data`，所以方法直接返回业务数据：

```ts
const users = await request.get<User[]>('/users');
const user = await request.post<User>('/users', { name: 'Tom' });
const updated = await request.put<User>('/users/1', { name: 'Jerry' });
await request.delete('/users/1');
```

### 拦截器

```ts
request.interceptors.request.use(config => {
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

request.interceptors.response.use(
  res => res.data,
  err => Promise.reject(err)
);
```

### 错误处理

`createRequest` 默认把错误包装成统一的 `RequestError`：

```ts
interface RequestError {
  message: string;
  status?: number;
  data?: any;
}

try {
  await request.get('/users');
} catch (err) {
  if (err.status === 401) {
    // 处理未授权
  }
}
```

### 暴露原始 axios 实例

如需底层控制，可拿到原始 axios 实例：

```ts
request.instance;
```

## 7. React 适配 API 设计

### 初始化 QueryClient

```tsx
import { QueryClient, QueryClientProvider } from '@zj/requests/react';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserList />
    </QueryClientProvider>
  );
}
```

### useRequest — 查询数据

```ts
// services/user.ts
import { request } from './request';

export function getUsers(params: { page: number; size: number }) {
  return request.get<UserListResponse>('/users', { params });
}
```

```tsx
// pages/UserList.tsx
import { useRequest } from '@zj/requests/react';
import { getUsers } from '@/services/user';

function UserList() {
  const { data, isLoading, error, refetch } = useRequest(getUsers, {
    params: { page: 1, size: 20 },
  });

  if (isLoading) return <div>loading...</div>;
  if (error) return <div>error</div>;

  return <ul>{data?.list.map(...)}</ul>;
}
```

### 无参数查询

```tsx
const { data } = useRequest(getCurrentUser);
```

### useMutate — 修改数据

```tsx
import { useMutate } from '@zj/requests/react';
import { createUser } from '@/services/user';

function CreateUser() {
  const { mutate, isPending } = useMutate(createUser);

  const onSubmit = (values: UserForm) => {
    mutate(values, {
      onSuccess: () => alert('创建成功'),
    });
  };

  return <Form onSubmit={onSubmit} loading={isPending} />;
}
```

### 自定义 queryKey

```tsx
const { data } = useRequest(getUsers, {
  params: { page },
  queryKey: ['users', page],
});
```

### queryKey 自动生成策略

`useRequest` 默认根据 service 函数名和 `params` 生成 queryKey。例如 `useRequest(getUsers, { params: { page: 1 } })` 的默认 key 为 `['getUsers', { page: 1 }]`。如果业务方传入 `queryKey`，则使用传入的值覆盖。

## 8. Vue 适配 API 设计

### 初始化 QueryClient

```ts
import { VueQueryPlugin } from '@zj/requests/vue';
import { createApp } from 'vue';
import App from './App.vue';

const app = createApp(App);
app.use(VueQueryPlugin);
app.mount('#app');
```

### useRequest

```vue
<script setup lang="ts">
import { useRequest } from '@zj/requests/vue';
import { getUsers } from '@/services/user';

const { data, isLoading, error, refetch } = useRequest(getUsers, {
  params: { page: 1, size: 20 },
});
</script>

<template>
  <div v-if="isLoading">loading...</div>
  <div v-else-if="error">error</div>
  <ul v-else>
    <li v-for="user in data?.list" :key="user.id">{{ user.name }}</li>
  </ul>
</template>
```

### useMutate

```vue
<script setup lang="ts">
import { useMutate } from '@zj/requests/vue';
import { createUser } from '@/services/user';

const { mutate, isPending } = useMutate(createUser);

const onSubmit = (values: UserForm) => {
  mutate(values, {
    onSuccess: () => alert('创建成功'),
  });
};
</script>
```

## 9. TypeScript 类型设计

### 核心层泛型

```ts
request.get<User[]>('/users');
request.post<User>('/users', data);
```

### hooks 类型推导

```ts
const { data } = useRequest(getUsers, {
  params: { page: 1, size: 20 },
});
// data: UserListResponse | undefined
```

### 错误类型

```ts
interface RequestError {
  message: string;
  status?: number;
  data?: any;
}
```

## 10. 构建方案

使用 **Vite library mode**，从根目录统一构建到 `dist/`：

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
  plugins: [dts()],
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
      external: ['axios', '@tanstack/react-query', '@tanstack/vue-query'],
      output: {
        entryFileNames: '[name]/index.[format].js',
      },
    },
  },
});
```

注意：`axios` 和 TanStack Query 作为 dependencies，在构建时标记为 `external`，不会被打包进产物，但会在业务方安装 `@zj/requests` 时自动安装。

## 11. 测试方案

### 工具

- **vitest**：测试运行器
- **msw**：mock HTTP 请求
- **@testing-library/react**：测试 React hook
- **@vue/test-utils**：测试 Vue composable

### 核心层测试

```ts
import { describe, it, expect } from 'vitest';
import { createRequest } from '../src';

describe('createRequest', () => {
  it('get 请求返回 data', async () => {
    const request = createRequest({ baseURL: '/api' });
    const data = await request.get('/users');
    expect(data).toEqual([{ id: 1, name: 'Tom' }]);
  });
});
```

### React hook 测试

```ts
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRequest } from '../src';

const queryClient = new QueryClient();
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useRequest', () => {
  it('返回数据', async () => {
    const { result } = renderHook(
      () => useRequest(getUsers, { params: { page: 1 } }),
      { wrapper }
    );
    await waitFor(() => expect(result.current.data).toBeDefined());
  });
});
```

### Vue composable 测试

使用 `@vue/test-utils` 挂载测试组件，验证 composable 行为。

## 12. 已知风险与注意事项

1. **依赖内置风险**：`@tanstack/react-query`、`@tanstack/vue-query`、axios 作为 `@zj/requests` 的 dependencies，如果业务方自己又装了这些库，可能出现多份实例。对于 Figma + skills 生成的项目，统一走 `@zj/requests` 的子路径引入，风险可控。
2. **Vue 项目会安装 React Query**：由于单包包含两个框架适配，Vue 项目安装 `@zj/requests` 时也会把 `@tanstack/react-query` 装到 node_modules。ESM tree-shaking 会保证不会打包进最终产物。
3. **bundle 体积**：相比 peer dep 方案，单包内置依赖会略微增加 node_modules 体积，但不影响打包产物体积。

## 13. 后续可扩展方向

- 支持文件上传进度 hooks
- 提供分页/无限滚动封装
- 提供乐观更新辅助函数
- 支持请求取消

## 14. 设计原则

- **简单优先**：能一行完成的，不拆多行。
- **薄封装**：核心层只处理最通用场景。
- **类型友好**：从 service 到 hook 自动推导类型。
- **避免过度工程**：不为未来可能的需求提前抽象。
- **AI 友好**：API 直观可预测，减少生成时代码长度。
