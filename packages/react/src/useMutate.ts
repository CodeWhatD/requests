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
