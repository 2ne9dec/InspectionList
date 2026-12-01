export interface DefectRecord {
  id: number;
  sheetId: number;
  poleNumber: number;
  defectId: number;
  phaseId: number | null;
  dateFound: string;
  inspectorFind: string;
  dateFixed: string | null;
  inspectorFix: string | null;
  isFixed: boolean;
  notes?: string | null;
  insulatorCount?: number | null;
  spanRange?: string | null;
  garlandNumber?: number | null;
  /** Свободное описание дефекта (вид «Линейная арматура»). */
  customName?: string | null;
  createdAt?: string | null;
  masterConclusion?: string | null;
  resolutionDeadline?: string | null;
  masterName?: string | null;
  fixWorkVolume?: string | null;
  /** SAP-код опоры (код линии из LineVision). Только для Жлобинских ЭС. */
  sapCode?: string | null;
}

export interface DefectRecordFull extends DefectRecord {
  elementName: string;
  defectName: string;
  phaseName: string | null;
}

/** Исправление ошибочно внесённого дефекта (пока он не устранён). */
export interface EditDefectParams {
  id: number;
  poleNumber: number;
  spanRange: string | null;
  defectId: number;
  phaseId: number | null;
  insulatorCount: number | null;
  dateFound: string;
  inspectorFind: string;
  /** Свободное описание дефекта (вид «Линейная арматура»). */
  customName?: string | null;
}

export interface CreateDefectParams {
  sheetId: number;
  poleNumber: number;
  defectId: number;
  phaseId: number | null;
  dateFound: string;
  inspectorFind: string;
  notes?: string | null;
  insulatorCount?: number | null;
  spanRange?: string | null;
  garlandNumber?: number | null;
  /** Свободное описание дефекта (вид «Линейная арматура»). */
  customName?: string | null;
}

export interface FixDefectParams {
  id: number;
  dateFixed: string;
  inspectorFix: string;
  isFixed: boolean;
  masterConclusion?: string | null;
  resolutionDeadline?: string | null;
  masterName?: string | null;
  fixWorkVolume?: string | null;
}

export interface DefectCount {
  sheetId: number;
  active: number;
  fixed: number;
}

/** Действие в журнале изменений дефекта. */
export type DefectHistoryAction = 'create' | 'edit' | 'fix' | 'unfix' | 'delete';

/** Запись журнала изменений дефектов листка. */
export interface DefectHistoryEntry {
  id: number;
  sheetId: number;
  defectId: number | null;
  action: DefectHistoryAction;
  actorId: string | null;
  actorName: string | null;
  actorRole: string | null;
  /** Подпись дефекта на момент события: «Опора 12 → Скол». */
  defectLabel: string | null;
  details: string | null;
  /** ISO-время события. */
  changedAt: string;
}
