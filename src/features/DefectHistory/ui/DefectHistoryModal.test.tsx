import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import type { DefectHistoryEntry } from '@/entities/DefectRecord';
import { DefectHistoryModal } from './DefectHistoryModal';

const { history } = vi.hoisted(() => ({
  history: [
    {
      id: 2,
      sheetId: 8,
      defectId: 77,
      action: 'delete',
      actorId: '900',
      actorName: 'История Тест',
      actorRole: 'admin',
      defectLabel: 'Опора 9383 → Разрушен',
      details: 'Удалён активный дефект',
      changedAt: '2026-12-01T14:05:00',
    },
    {
      id: 1,
      sheetId: 8,
      defectId: 77,
      action: 'unfix',
      actorId: '900',
      actorName: 'История Тест',
      actorRole: 'admin',
      defectLabel: 'Опора 9383 → Разрушен',
      details: 'Дефект возвращён в активные',
      changedAt: '2026-12-01T14:00:00',
    },
  ] as DefectHistoryEntry[],
}));

vi.mock('@/entities/DefectRecord', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/entities/DefectRecord')>();
  return {
    ...actual,
    useGetDefectHistoryQuery: () => ({ data: history, isLoading: false }),
  };
});

describe('DefectHistoryModal', () => {
  it('показывает кто, что и когда изменил', () => {
    render(<DefectHistoryModal sheetId={8} isOpen onClose={vi.fn()} />);

    expect(screen.getByText('Удалил дефект')).toBeInTheDocument();
    expect(screen.getByText('Вернул в работу')).toBeInTheDocument();
    expect(screen.getAllByText('Опора 9383 → Разрушен')).toHaveLength(2);
    expect(screen.getAllByText('История Тест')).toHaveLength(2);
    expect(screen.getByText('Удалён активный дефект')).toBeInTheDocument();
    expect(screen.getByText('01.12.2026 14:05')).toBeInTheDocument();
  });
});
