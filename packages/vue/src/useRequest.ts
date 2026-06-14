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
