import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { createRequest } from '../src/createRequest';
import { RequestError } from '../src/error';

const BASE_URL = 'http://localhost';

const server = setupServer(
  http.get(`${BASE_URL}/api/users`, () => HttpResponse.json([{ id: 1, name: 'Tom' }])),
  http.post(`${BASE_URL}/api/users`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ id: 2, ...body }, { status: 201 });
  }),
  http.post(`${BASE_URL}/api/upload`, async ({ request }) => {
    const formData = await request.formData();
    const received: string[] = [];
    const fields: string[] = [];
    formData.forEach((value, key) => {
      fields.push(key);
      received.push(value instanceof File ? value.name : String(value));
    });
    return HttpResponse.json({ received, fields });
  }),
  http.get(`${BASE_URL}/api/401`, () => HttpResponse.json({ msg: 'no token' }, { status: 401 }))
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('createRequest', () => {
  it('get 请求返回 data', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const data = await request.get<{ id: number; name: string }[]>('/users');
    expect(data).toEqual([{ id: 1, name: 'Tom' }]);
  });

  it('post 请求返回 data', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const data = await request.post<{ id: number; name: string }>('/users', { name: 'Jerry' });
    expect(data).toEqual({ id: 2, name: 'Jerry' });
  });

  it('可调用形式返回 data', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const data = await request({ url: '/users', method: 'get' });
    expect(data).toEqual([{ id: 1, name: 'Tom' }]);
  });

  it('暴露原始 axios 实例', () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    expect(request.instance.defaults.baseURL).toBe(`${BASE_URL}/api`);
  });

  it('HTTP 错误时抛出 RequestError', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    await expect(request.get('/401')).rejects.toSatisfy((err: unknown) => {
      return err instanceof RequestError && err.status === 401 && err.data?.msg === 'no token';
    });
  });

  it('upload 使用 FormData 发送文件', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const formData = new FormData();
    formData.append('file', new File(['content'], 'test.txt'));
    const data = await request.upload<{ received: string[] }>('/upload', formData);
    expect(data.received).toContain('test.txt');
  });

  it('upload 清除小写的 content-type', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const formData = new FormData();
    formData.append('file', new File(['content'], 'test.txt'));
    const data = await request.upload<{ received: string[] }>('/upload', formData, {
      headers: { 'content-type': 'application/json' },
    });
    expect(data.received).toContain('test.txt');
  });

  it('upload 支持传入普通对象并自动转成 FormData', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const file = new File(['content'], 'test.txt');
    const data = await request.upload<{ received: string[] }>('/upload', { file, name: 'test' });
    expect(data.received).toContain('test.txt');
  });

  it('upload 支持数组字段', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const data = await request.upload<{ received: string[] }>('/upload', { tags: ['a', 'b'] });
    expect(data.received).toContain('a');
    expect(data.received).toContain('b');
  });

  it('upload 过滤 null 和 undefined 字段', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const data = await request.upload<{ fields: string[] }>('/upload', { a: null, b: undefined, c: 'x' });
    expect(data.fields).not.toContain('a');
    expect(data.fields).not.toContain('b');
    expect(data.fields).toContain('c');
  });

  it('网络错误时抛出 RequestError 且 status 为 undefined', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api`, timeout: 10 });
    server.use(
      http.get('/api/timeout', async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        return HttpResponse.json({});
      })
    );
    await expect(request.get('/timeout')).rejects.toSatisfy((err: unknown) => {
      return err instanceof RequestError && err.status === undefined;
    });
  });
});
