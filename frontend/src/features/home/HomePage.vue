<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useCurrencyStore } from '@/stores/currency.store';

import CurrencyPanel from './components/CurrencyPanel.vue';
import PreferencesEditor from './components/PreferencesEditor.vue';
import HistoryTable from './components/HistoryTable.vue';

const store = useCurrencyStore();

const isBusy = computed(() => store.isBusy);

async function fetchWithHistory() {
  try {
    await store.fetchCurrency();
    await store.loadHistory();
  } catch {
    // ошибка уже выставлена в сторе
  }
}

onMounted(() => {
  void store.init();
});
</script>

<template>
  <div class="page">
    <div class="page__header">
      <div>
        <h1 class="page__title">Курсы валют (ЦБ РФ)</h1>
        <div class="page__subtitle">
          Данные за опубликованный день + предыдущий рабочий
        </div>
      </div>

      <div class="page__actions">
        <button class="btn btn-primary" type="button" :disabled="store.loading.currency" @click="fetchWithHistory">
          {{ store.loading.currency ? 'Загрузка…' : 'Получить курсы валют' }}
        </button>
        <button class="btn btn-outline-secondary" type="button" :disabled="isBusy" @click="store.init">
          Обновить всё
        </button>
      </div>
    </div>

    <div v-if="store.error" class="alert alert-danger mt-3" role="alert">
      {{ store.error }}
    </div>

    <div class="dash">
      <section class="panel panel--stretch">
        <CurrencyPanel
          :rows="store.ratesRows"
          :published="store.publishedInfo"
          :loading="store.loading.currency"
        />
      </section>

      <section class="panel">
        <PreferencesEditor
          :catalog="store.catalog"
          :selected="store.selectedSafe"
          :busy="store.loading.save || store.loading.preferences"
          @save="(next) => store.savePreferences(next).catch(() => {})"
        />
      </section>

      <section class="panel" style="grid-column: 1 / -1;">
        <HistoryTable :items="store.history" :loading="store.loading.history" />
      </section>
    </div>
  </div>
</template>
