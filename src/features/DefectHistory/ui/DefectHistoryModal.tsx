import { memo } from 'react';
import type { DefectHistoryAction, DefectHistoryEntry } from '@/entities/DefectRecord';
import { useGetDefectHistoryQuery } from '@/entities/DefectRecord';
import { Button, EmptyState, Loader, Modal } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/helpers';
import cls from './DefectHistoryModal.module.scss';

const ACTION_LABELS: Record<DefectHistoryAction, string> = {
  create: 'Добавил дефект',
  edit:   'Изменил дефект',
  fix:    'Устранил дефект',
  unfix:  'Вернул в работу',
  delete: 'Удалил дефект',
};

interface DefectHistoryModalProps {
  sheetId: number;
  isOpen: boolean;
  onClose: () => void;
}

function HistoryItem({ entry }: { entry: DefectHistoryEntry }) {
  return (
    <li className={cls.item}>
      <div className={cls.head}>
        <span className={cls.action}>{ACTION_LABELS[entry.action] ?? entry.action}</span>
        <span className={cls.when}>{formatDateTime(entry.changedAt)}</span>
      </div>
      <div className={cls.label}>{entry.defectLabel ?? 'Дефект'}</div>
      <div className={cls.meta}>
        <strong className={cls.actor}>{entry.actorName ?? 'Система'}</strong>
        {entry.details ? <span className={cls.details}>{entry.details}</span> : null}
      </div>
    </li>
  );
}

/** История изменений дефектов листка: кто, что и когда сделал. */
export const DefectHistoryModal = memo(({ sheetId, isOpen, onClose }: DefectHistoryModalProps) => {
  const { data = [], isLoading } = useGetDefectHistoryQuery(sheetId, { skip: !isOpen });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title='История изменений'
      size='l'
      footer={(
        <Button variant='secondary' size='m' onClick={onClose}>
          Закрыть
        </Button>
      )}
    >
      {isLoading ? (
        <div className={cls.center}><Loader /></div>
      ) : data.length === 0 ? (
        <EmptyState compact title='Изменений пока нет' />
      ) : (
        <ul className={cls.list}>
          {data.map((entry) => (
            <HistoryItem key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </Modal>
  );
});

DefectHistoryModal.displayName = 'DefectHistoryModal';
