// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { useRequest } from '../src/useRequest';

function withVueQuery(component: ReturnType<typeof defineComponent>) {
  return mount(component, {
    global: {
      plugins: [[VueQueryPlugin, { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }]],
    },
  });
}

describe('useRequest', () => {
  it('返回数据', async () => {
    const getUser = () => Promise.resolve({ id: 1, name: 'Tom' });

    const Component = defineComponent({
      setup() {
        const { data, isLoading } = useRequest(getUser);
        return { data, isLoading };
      },
      render() {
        return h('div', this.isLoading ? 'loading' : JSON.stringify(this.data));
      },
    });

    const wrapper = withVueQuery(Component);
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toContain('Tom');
  });

  it('传递 params', async () => {
    const getUsers = (params: { page: number }) =>
      Promise.resolve([{ id: params.page }]);

    const Component = defineComponent({
      setup() {
        const { data } = useRequest(getUsers, { params: { page: 2 } });
        return { data };
      },
      render() {
        return h('div', JSON.stringify(this.data));
      },
    });

    const wrapper = withVueQuery(Component);
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toContain('2');
  });

  it('service 函数抛错时返回 error', async () => {
    const getUser = () => Promise.reject(new Error('fail'));

    const Component = defineComponent({
      setup() {
        const { error } = useRequest(getUser);
        return { error };
      },
      render() {
        return h('div', this.error ? 'error' : 'loading');
      },
    });

    const wrapper = withVueQuery(Component);
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toBe('error');
  });
});
