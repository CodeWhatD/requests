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
    const file = formData.get('file') as File;
    return HttpResponse.json({ url: `/uploads/${file.name}` });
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
    await expect(request.get('/401')).rejects.toMatchObject({
      status: 401,
      data: { msg: 'no token' },
    });
  });

  it('upload 使用 FormData 发送文件', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const formData = new FormData();
    formData.append('file', new File(['content'], 'test.txt'));
    const data = await request.upload<{ url: string }>('/upload', formData);
    expect(data).toEqual({ url: '/uploads/test.txt' });
  });

  it('upload 支持传入普通对象并自动转成 FormData', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api` });
    const file = new File(['content'], 'test.txt');
    const data = await request.upload<{ url: string }>('/upload', { file, name: 'test' });
    expect(data).toEqual({ url: '/uploads/test.txt' });
  });

  it('网络错误时抛出 RequestError 且 status 为 undefined', async () => {
    const request = createRequest({ baseURL: `${BASE_URL}/api`, timeout: 10 });
    server.use(
      http.get('/api/timeout', async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        return HttpResponse.json({});
      })
    );
    await expect(request.get('/timeout')).rejects.toBeInstanceOf(RequestError);
    try {
      await request.get('/timeout');
    } catch (err) {
      expect((err as RequestError).status).toBeUndefined();
    }
  });
});
