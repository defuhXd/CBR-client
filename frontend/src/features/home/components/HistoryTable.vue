<script setup lang="ts">
import { DateTime } from 'luxon';
import type { HistoryItem } from '@/lib/types';

defineProps<{
  items: HistoryItem[];
  loading: boolean;
}>();

function fmt(ts: string): string {
  const dt = DateTime.fromISO(ts);
  if (!dt.isValid) return ts;
  return dt.toLocal().toFormat('dd.LL.yyyy HH:mm:ss');
}

function ratesChunks(rates: Record<string, number>): string[] {
  return Object.entries(rates)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k} ${v}`);
}
</script>

<template>
  <div class="history-head d-flex align-items-start justify-content-between">
    <div>
      <div class="history-title">История запросов</div>
      <div class="history-sub">
        Последние 10 записей. Обновляется при загрузке страницы и после успешного получения курсов.
      </div>
    </div>
  </div>

  <div v-if="loading" class="text-muted mt-3">Загружаю историю…</div>
  <div v-else-if="!items.length" class="text-muted mt-3">История пустая — нажми “Получить курсы валют”.</div>

  <div v-else class="table-responsive mt-3">
    <table class="table history-table align-middle mb-0">
      <thead>
        <tr>
          <th style="width: 220px;">Время</th>
          <th style="width: 160px;">IP</th>
          <th>Курсы</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(it, idx) in items" :key="idx">
          <td>{{ fmt(it.timestamp) }}</td>
          <td>{{ it.ip }}</td>
          <td class="text-wrap history-rates">
            <span class="chunk" v-for="(chunk, i) in ratesChunks(it.rates)" :key="chunk + i">
              {{ chunk }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped lang="scss">
.history-head {
  margin-bottom: 6px;
}

.history-title {
  font-size: 32px;
  font-weight: 900;
  color: $teal;
}

.history-sub {
  color: $text-muted;
  font-size: 13px;
}

.history-table {
  border-color: $border-table;
}

.history-rates {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  color: $text;
  line-height: 1.6;
  letter-spacing: 0.15px;
}

.chunk {
  position: relative;
}

.chunk:not(:last-child)::after {
  content: '|';
  color: $teal;
  margin-left: 8px;
}
</style>
