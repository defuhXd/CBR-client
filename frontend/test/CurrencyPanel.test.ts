import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import CurrencyPanel from '@/features/home/components/CurrencyPanel.vue';

describe('CurrencyPanel', () => {
  it('renders rows with trend badges', () => {
    const wrapper = mount(CurrencyPanel, {
      props: {
        loading: false,
        published: { date: '15/12/2025', prevDate: '12/12/2025' },
        rows: [
          { code: 'USD', today: 91, prev: 90, delta: 1, trend: 'up' },
          { code: 'EUR', today: 100, prev: 101, delta: -1, trend: 'down' }
        ]
      }
    });

    expect(wrapper.text()).toContain('USD');
    expect(wrapper.text()).toContain('EUR');
    const badges = wrapper.findAll('.rate-card__badge');
    expect(badges[0].text()).toContain('↑');
    expect(badges[1].text()).toContain('↓');
  });
});
