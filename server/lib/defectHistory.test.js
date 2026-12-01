// @vitest-environment node
'use strict';

process.env.FB_PASSWORD = process.env.FB_PASSWORD || 'test-password';

const {
  defectLocationLabel,
  buildDefectLabel,
  changedFieldLabels,
} = require('./defectHistory');

describe('defectLocationLabel', () => {
  it('показывает опору', () => {
    expect(defectLocationLabel({ poleNumber: 12 })).toBe('Опора 12');
  });

  it('показывает пролёты', () => {
    expect(defectLocationLabel({ poleNumber: 0, spanRange: '12-15' })).toBe('Пролёты 12-15');
  });
});

describe('buildDefectLabel', () => {
  it('использует название вида дефекта', () => {
    expect(buildDefectLabel({ poleNumber: 12, defectId: 5, defectName: 'Скол' }))
      .toBe('Опора 12 → Скол');
  });

  it('использует свободное описание для линейной арматуры', () => {
    expect(buildDefectLabel({
      poleNumber: 0,
      spanRange: '3-4',
      customName: 'Разрушена арматура',
    })).toBe('Пролёты 3-4 → Разрушена арматура');
  });

  it('не падает без названия', () => {
    expect(buildDefectLabel({ poleNumber: 7, defectId: 9 })).toBe('Опора 7 → дефект #9');
  });
});

describe('changedFieldLabels', () => {
  it('возвращает подписи изменившихся полей', () => {
    const before = {
      poleNumber: 10,
      defectId: 5,
      dateFound: '2026-01-01',
      notes: null,
      isFixed: false,
    };
    const after = {
      poleNumber: 11,
      defectId: 6,
      dateFound: '2026-01-01',
      notes: 'Примечание',
      isFixed: false,
    };

    expect(changedFieldLabels(before, after)).toEqual([
      'опора', 'вид дефекта', 'примечание',
    ]);
  });

  it('не считает изменение пустого значения на пустое', () => {
    expect(changedFieldLabels(
      { notes: null, customName: '' },
      { notes: '', customName: null },
    )).toEqual([]);
  });

  it('одинаковые значения не считаются изменением', () => {
    const value = {
      poleNumber: 1,
      spanRange: null,
      defectId: 2,
      phaseId: null,
      insulatorCount: 3,
      dateFound: '2026-02-03',
      notes: 'текст',
      status: 'active',
      dateFixed: null,
      inspectorFix: null,
    };

    expect(changedFieldLabels(value, { ...value })).toEqual([]);
  });
});
