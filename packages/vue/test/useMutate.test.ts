// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query';
import { useMutate } from '../src/useMutate';

function withVueQuery(component: ReturnType<typeof defineComponent>) {
  return mount(component, {
    global: {
      plugins: [[VueQueryPlugin, { queryClient: new QueryClient() }]],
    },
  });
}

describe('useMutate', () => {
  it('使用变量执行 mutation', async () => {
    const createUser = (data: { name: string }) =>
      Promise.resolve({ id: 1, ...data });

    const Component = defineComponent({
      setup() {
        const { mutate, data } = useMutate(createUser);
        return { mutate, data };
      },
      render() {
        return h('div', [
          h('button', { onClick: () => this.mutate({ name: 'Tom' }) }, 'mutate'),
          h('span', JSON.stringify(this.data)),
        ]);
      },
    });

    const wrapper = withVueQuery(Component);
    await wrapper.find('button').trigger('click');
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('Tom');
  });

  it('mutation 错误时返回 error', async () => {
    const createUser = () => Promise.reject(new Error('fail'));

    const Component = defineComponent({
      setup() {
        const { mutate, error } = useMutate(createUser);
        return { mutate, error };
      },
      render() {
        return h('button', { onClick: () => this.mutate() }, this.error ? 'error' : 'mutate');
      },
    });

    const wrapper = withVueQuery(Component);
    await wrapper.find('button').trigger('click');
    await wrapper.vm.$nextTick();
    await new Promise((r) => setTimeout(r, 0));
    expect(wrapper.text()).toBe('error');
  });
});
