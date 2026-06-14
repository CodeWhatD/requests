import {
  useMutation,
  type UseMutationOptions,
  type UseMutationReturnType,
} from '@tanstack/vue-query';
import type { RequestError } from '@zj/requests';

export function useMutate<TData, TVariables = void>(
  serviceFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, RequestError, TVariables>, 'mutationFn'>
): UseMutationReturnType<TData, RequestError, TVariables, unknown> {
  return useMutation<TData, RequestError, TVariables>({
    mutationFn: serviceFn,
    ...options,
  });
}
