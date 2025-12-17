<script setup lang="ts">
import type { RateRow } from '@/stores/currency.store';

const props = defineProps<{
  rows: RateRow[];
  published: { date: string; prevDate: string } | null;
  loading: boolean;
}>();

const trendClass = (trend: RateRow['trend']) => ({
  'is-up': trend === 'up',
  'is-down': trend === 'down',
  'is-flat': trend === 'flat',
  'is-none': trend === 'none'
});

function trendLabel(row: RateRow) {
  if (row.trend === 'up') return `↑ +${row.delta}`;
  if (row.trend === 'down') return `↓ ${row.delta}`;
  if (row.trend === 'flat') return '= 0';
  return 'нет данных';
}
</script>

<template>
  <div class="panel__head">
    <div>
      <h2 class="panel__title">Актуальные курсы</h2>
      <div class="muted small">
        <template v-if="published">
          Опубликовано: <b>{{ published.date }}</b> · предыдущий рабочий: {{ published.prevDate }}
        </template>
        <template v-else>
          Нажми “Получить курсы валют”.
        </template>
      </div>
    </div>

    <span v-if="loading" class="badge text-bg-info">Обновляю…</span>
  </div>

  <div v-if="!rows.length" class="muted mt-2">Данные ещё не загружены — нажми “Получить курсы валют”.</div>

  <div v-else class="rates">
    <div v-for="row in rows" :key="row.code" class="rate-card">
      <div class="rate-card__head">
        <span class="rate-card__code">{{ row.code }}</span>
        <span class="rate-card__badge" :class="trendClass(row.trend)">
          {{ trendLabel(row) }}
        </span>
      </div>

      <div class="rate-card__body">
        <div class="rate-card__value">
          <div class="muted small">Сегодня</div>
          <div class="num">{{ row.today ?? '—' }} ₽</div>
        </div>

        <div class="rate-card__value">
          <div class="muted small">Предыдущий день</div>
          <div class="num">{{ row.prev ?? '—' }} ₽</div>
        </div>

        <div class="rate-card__delta" :class="trendClass(row.trend)">
          Δ {{ row.delta ?? '—' }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.rates {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin-top: 10px;
}

.rate-card {
  border: $border;
  border-radius: 16px;
  padding: 12px;
  background: $bg;
  box-shadow: $shadow-soft;
}

.rate-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.rate-card__code {
  font-weight: 900;
  font-size: 22px;
  letter-spacing: 0.5px;
}

.rate-card__badge {
  border-radius: 999px;
  padding: 6px 10px;
  font-weight: 700;
  font-size: 13px;
  border: $border-rate;
}

.rate-card__body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  align-items: end;
}

.rate-card__value .num {
  font-size: 20px;
  font-weight: 800;
}

.rate-card__delta {
  grid-column: 1 / -1;
  padding: 8px 10px;
  border-radius: 12px;
  font-weight: 800;
  text-align: center;
  background: $bg;
  border: $border-rate;
}

.is-up {
  color: $is-up;
}

.is-down {
  color: $is-down;
}

.is-flat {
  color: $is-flat;
}

.is-none {
  color: $text-muted;
}
</style>
