import { formatDateTime } from './formatDateTime';

describe('formatDateTime', () => {
  it('форматирует ISO-дату и время', () => {
    // Локальное время: используем дату без Z, чтобы тест не зависел от часового пояса.
    expect(formatDateTime('2026-12-01T14:05:00')).toBe('01.12.2026 14:05');
  });

  it('возвращает прочерк для пустого значения', () => {
    expect(formatDateTime(null)).toBe('—');
    expect(formatDateTime('')).toBe('—');
  });

  it('возвращает прочерк для некорректной даты', () => {
    expect(formatDateTime('не дата')).toBe('—');
  });

  it('подставляет свой текст для пустого значения', () => {
    expect(formatDateTime(undefined, '')).toBe('');
  });
});
