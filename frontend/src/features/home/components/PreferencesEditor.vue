<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue';
import type { CurrencyInfo } from '@/lib/types';

const props = defineProps<{
  catalog: CurrencyInfo[];
  selected: string[];
  busy: boolean;
}>();

const emit = defineEmits<{
  (e: 'save', next: string[]): void;
}>();

const draft = ref<string[]>([]);
const query = ref('');
const open = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);
const dropdownWrapperRef = ref<HTMLElement | null>(null);

watch(
  () => props.selected,
  (v) => (draft.value = [...v]),
  { immediate: true }
);

function norm(s: string) {
  return s.toLowerCase().trim().normalize('NFKD');
}

const selectedSet = computed(() => new Set(draft.value));

const suggestions = computed(() => {
  const q = norm(query.value);
  let items = props.catalog;

  if (q) {
    items = items.filter((x) => {
      const a = norm(x.code);
      const b = norm(x.name ?? '');
      return a.includes(q) || b.includes(q);
    });
  }

  items = items.filter((x) => !selectedSet.value.has(x.code));
  return items.slice(0, 25);
});

function add(code: string) {
  if (!draft.value.includes(code)) {
    draft.value = [...draft.value, code].sort();
  }
  query.value = '';
  open.value = false;
}

function removeCode(code: string) {
  draft.value = draft.value.filter((c) => c !== code);
}

function save() {
  emit('save', draft.value);
}

function onClickOutside(ev: MouseEvent) {
  if (!open.value) return;
  const target = ev.target as HTMLElement;
  const inDropdown =
    (dropdownRef.value && dropdownRef.value.contains(target)) ||
    (dropdownWrapperRef.value && dropdownWrapperRef.value.contains(target));
  if (!inDropdown) {
    open.value = false;
  }
}

function onEsc(ev: KeyboardEvent) {
  if (ev.key === 'Escape') open.value = false;
}

onMounted(() => {
  document.addEventListener('click', onClickOutside);
  document.addEventListener('keydown', onEsc);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onClickOutside);
  document.removeEventListener('keydown', onEsc);
});
</script>

<template>
  <div class="prefs">
    <h2 class="panel__title">Настройки валют</h2>
    <div class="muted small">
    </div>

    <hr class="sep" />

    <div class="muted small mb-2">Выбранные:</div>

    <div v-if="draft.length" class="chips">
      <span v-for="c in draft" :key="c" class="chip">
        <span class="chip__code">{{ c }}</span>
        <button class="chip__x" type="button" :disabled="busy" @click="removeCode(c)">×</button>
      </span>
    </div>

    <div v-else class="muted">Пока пусто.</div>

    <div ref="dropdownWrapperRef" class="mt-3 position-relative">
      <label class="form-label small muted">Добавить валюту (код или название)</label>

      <input
        class="form-control"
        v-model="query"
        placeholder="Например: USD или дирхам"
        @focus="open = true"
        @keydown.esc="open = false"
        :disabled="busy"
      />

      <div
        v-if="open && (suggestions.length || query)"
        ref="dropdownRef"
        class="dropdown-panel mt-2"
      >
        <div v-if="!suggestions.length" class="dropdown-empty">Ничего не найдено</div>

        <button
          v-for="it in suggestions"
          :key="it.code"
          type="button"
          class="dropdown-item"
          @click="add(it.code)"
        >
          <span class="code">{{ it.code }}</span>
          <span class="name">— {{ it.name }}</span>
        </button>
      </div>
    </div>

    <div class="mt-3 d-flex flex-wrap gap-2 align-items-center">
      <button class="btn btn-primary" type="button" :disabled="busy" @click="save">
        Сохранить
      </button>
      <!-- <div class="muted small">
      </div> -->
    </div>
  </div>
</template>

<style scoped lang="scss">
.prefs {
  padding-bottom: 6px; // чтобы визуально не “липло” к бордеру
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 999px;
  border: $border;
  background: $chip-bg;
  box-shadow: $chip-shadow;
  font-size: 13px;
}

.chip__code {
  font-weight: 800;
  letter-spacing: 0.25px;
}

.chip__x {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  border: $border;
  background: $chip-bg;
  color: $teal;
  font-weight: 900;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.18s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: $chip-shadow;
  }
}

.dropdown-panel {
  position: absolute;
  z-index: 60;
  left: 0;
  right: 0;
  max-height: 320px;
  overflow: auto;
  border-radius: 16px;
  border: $border;
  background: #111;
  box-shadow: $shadow;
}

.dropdown-item {
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border: none;
  background: transparent;
  color: #fff;
  cursor: pointer;

  &:hover {
    background: $dropdown-bg;
  }

  .code {
    color: $teal;
    font-weight: 900;
  }

  .name {
    color: $dropdown-name;
    margin-left: 6px;
  }
}

.dropdown-empty {
  padding: 12px;
  color: $dropdown-name;
}
</style>
