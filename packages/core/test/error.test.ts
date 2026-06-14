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

  it('仅传 message 构造时，status 和 data 为 undefined', () => {
    const err = new RequestError('foo');
    expect(err.message).toBe('foo');
    expect(err.status).toBeUndefined();
    expect(err.data).toBeUndefined();
    expect(err.name).toBe('RequestError');
  });

  it('isRequestError 对非 RequestError 值返回 false', () => {
    expect(isRequestError(null)).toBe(false);
    expect(isRequestError(undefined)).toBe(false);
    expect(isRequestError({})).toBe(false);
    expect(isRequestError('error')).toBe(false);
  });

  it('new RequestError("foo") instanceof RequestError 为 true', () => {
    expect(new RequestError('foo')).toBeInstanceOf(RequestError);
  });

  it('new RequestError("foo") instanceof Error 为 true', () => {
    expect(new RequestError('foo')).toBeInstanceOf(Error);
  });
});
