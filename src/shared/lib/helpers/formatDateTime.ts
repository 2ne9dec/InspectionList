/**
 * Форматирует дату-время из ISO-строки → «дд.мм.гггг чч:мм».
 * @param emptyValue — что вернуть для пустого/некорректного значения.
 */
export function formatDateTime(value: string | null | undefined, emptyValue = '—'): string {
  if (!value) return emptyValue;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return emptyValue;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} `
    + `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
