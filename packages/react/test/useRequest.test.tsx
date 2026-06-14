// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import React from 'react';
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

  it('service 函数抛错时返回 error', async () => {
    const getUser = () => Promise.reject(new Error('fail'));

    const { result } = renderHook(() => useRequest(getUser), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.error).toBeTruthy());
  });
});
