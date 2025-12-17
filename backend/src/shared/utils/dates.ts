import { DateTime } from 'luxon';
import { AppError } from '../errors/AppError.js';

// query: DD/MM/YYYY
export function toCbrQueryDate(dt: DateTime): string {
  return dt.setZone('Europe/Moscow').toFormat('dd/LL/yyyy');
}

// response: "15.12.2025"
export function parseCbrResponseDate(dateStr: string): DateTime {
  const dt = DateTime.fromFormat(dateStr, 'dd.LL.yyyy', { zone: 'Europe/Moscow' });
  if (!dt.isValid) throw new AppError('Некорректная дата в ответе ЦБ', 502, { dateStr });
  return dt;
}

// "рабочий день" для ЦБ мы определяем прагматично:
// ищем ближайший предыдущий опубликованный день, дергая API
export function todayMsk(): DateTime {
  return DateTime.now().setZone('Europe/Moscow').startOf('day');
}
