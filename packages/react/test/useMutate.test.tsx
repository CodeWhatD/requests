// @vitest-environment jsdom
import React from 'react';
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

  it('mutation 错误时返回 error', async () => {
    const createUser = () => Promise.reject(new Error('fail'));

    const { result } = renderHook(() => useMutate(createUser), {
      wrapper: createWrapper(),
    });

    result.current.mutate();

    await waitFor(() => expect(result.current.error).toBeTruthy());
  });
});
