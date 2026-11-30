import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import type { DefectType, Element } from '@/entities/InspectionLine';
import { DefectTypeFilter } from './DefectTypeFilter';

const elements: Element[] = [{ id: 1, name: 'опора' }];
const defectTypes: DefectType[] = [
  { id: 10, name: 'скол', elementId: 1 },
  { id: 11, name: 'трещина', elementId: 1 },
];

beforeAll(() => {
  // В jsdom рендерится мобильный поповер: явно включаем этот режим.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

function renderFilter(selectedIds: Set<number>) {
  const onChange = vi.fn();
  const view = render(
    <DefectTypeFilter
      elements={elements}
      defectTypes={defectTypes}
      selectedIds={selectedIds}
      onChange={onChange}
    />,
  );
  return { ...view, onChange };
}

function pickDefect(triggerLabel: string, defectLabel: string) {
  fireEvent.click(screen.getByText(triggerLabel));
  fireEvent.click(screen.getByText('Опора'));
  fireEvent.click(screen.getByText(defectLabel));
}

describe('DefectTypeFilter', () => {
  it('выбирает один дефект и закрывает поповер', () => {
    const { onChange } = renderFilter(new Set());

    pickDefect('Элемент / дефект…', 'Скол');

    expect(onChange).toHaveBeenCalledWith(new Set([10]));
    expect(screen.queryByText('Трещина')).not.toBeInTheDocument();
  });

  it('второй выбранный дефект заменяет первый, а не добавляется', () => {
    const { onChange, rerender } = renderFilter(new Set());
    pickDefect('Элемент / дефект…', 'Скол');

    rerender(
      <DefectTypeFilter
        elements={elements}
        defectTypes={defectTypes}
        selectedIds={new Set([10])}
        onChange={onChange}
      />,
    );
    pickDefect('Опора: Скол', 'Трещина');

    const last = onChange.mock.calls.at(-1)?.[0] as Set<number>;
    expect([...last]).toEqual([11]);
  });
});
