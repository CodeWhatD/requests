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
