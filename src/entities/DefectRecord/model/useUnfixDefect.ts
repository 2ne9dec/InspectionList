import { useCallback } from 'react';
import { useConfirm } from '@/shared/ui';
import { toast } from '@/shared/lib/toast';
import { logger } from '@/shared/lib/logger';
import { useUnfixDefectMutation } from '../api/defectsApi';

/**
 * Возврат устранённого дефекта в активные:
 * confirm-вопрос → PATCH isFixed=false → toast.
 */
export function useUnfixDefect() {
  const [unfixDefect, { isLoading }] = useUnfixDefectMutation();
  const { confirm, confirmProps } = useConfirm();

  const handleUnfix = useCallback(
    async (id: number): Promise<boolean> => {
      const ok = await confirm({
        title: 'Вернуть дефект в работу?',
        description: 'Дефект снова появится в активных. Дату и исполнителя устранения нужно будет указать заново.',
        confirmLabel: 'Вернуть',
        variant: 'primary',
      });
      if (!ok) return false;
      try {
        await unfixDefect({ id }).unwrap();
        toast.success('Дефект возвращён в активные');
        return true;
      } catch (err) {
        logger.error('Unfix defect failed', err);
        toast.error('Не удалось вернуть дефект в работу');
        return false;
      }
    },
    [confirm, unfixDefect],
  );

  return { handleUnfix, confirmProps, isLoading };
}
