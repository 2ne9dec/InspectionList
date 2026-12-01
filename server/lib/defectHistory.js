'use strict';

/**
 * defectHistory.js — журнал изменений дефектов.
 *
 * Каждая запись фиксирует, кто и что сделал: добавил, изменил, устранил,
 * вернул в работу или удалил дефект. Подпись дефекта сохраняется на момент
 * события, поэтому история удалённых дефектов остаётся читаемой.
 */

const { queryOne, execute, nextId, MAIN_DB } = require('./fbDb');

/** Человекочитаемые названия изменяемых полей. */
const FIELD_LABELS = {
  poleNumber:         'опора',
  spanRange:          'пролёты',
  defectId:           'вид дефекта',
  phaseId:            'фаза',
  insulatorCount:     'изоляторы',
  dateFound:          'дата обнаружения',
  customName:         'свой дефект',
  inspectorFind:      'обнаружил',
  notes:              'примечание',
  status:             'статус',
  dateFixed:          'дата устранения',
  inspectorFix:       'устранил',
  masterConclusion:   'мероприятия',
  resolutionDeadline: 'срок устранения',
  masterName:         'мастер',
  fixWorkVolume:      'объём работ',
};

function normalizeValue(value) {
  if (value == null) return '';
  if (typeof value === 'boolean') return value ? '1' : '0';
  return String(value).trim();
}

/** Подпись места: «Опора 12» или «Пролёты 12-15». */
function defectLocationLabel(defect) {
  if (defect?.spanRange) return `Пролёты ${defect.spanRange}`;
  return `Опора ${defect?.poleNumber ?? '—'}`;
}

/** Подпись дефекта для истории: «Опора 12 → Скол». */
function buildDefectLabel(defect) {
  const name = defect?.customName
    || defect?.defectName
    || (defect?.defectId != null ? `дефект #${defect.defectId}` : 'дефект');
  return `${defectLocationLabel(defect)} → ${name}`;
}

/** Список изменившихся полей (по подписям). */
function changedFieldLabels(before, after) {
  const changed = [];
  for (const [key, label] of Object.entries(FIELD_LABELS)) {
    if (normalizeValue(before?.[key]) !== normalizeValue(after?.[key])) {
      changed.push(label);
    }
  }
  return changed;
}

/** Имя пользователя для записи истории. */
async function resolveActor(req) {
  const id = req?.userId != null ? String(req.userId) : null;
  const role = req?.role ?? null;
  if (!id) return { id: null, name: 'Система', role };

  const sql = 'SELECT DISPLAY_NAME, USERNAME FROM USERS WHERE ID = ?';
  let row = null;
  try {
    row = await queryOne(sql, [id], MAIN_DB);
  } catch {
    // В режиме без отдельной базы пользователей MAIN_DB может быть базой
    // другого филиала — ниже пробуем базу текущего запроса.
  }
  if (!row) {
    try {
      row = await queryOne(sql, [id]);
    } catch {
      // Историю всё равно пишем: подставим ID пользователя.
    }
  }
  return {
    id,
    name: row?.display_name || row?.username || id,
    role,
  };
}

/** Запись события в историю (в базе текущего филиала). */
async function recordDefectHistory({ sheetId, defectId = null, action, actor, defectLabel = null, details = null }) {
  const id = await nextId('defectHistory');
  await execute(
    `INSERT INTO DEFECT_HISTORY
       (ID, SHEET_ID, DEFECT_ID, ACTION, ACTOR_ID, ACTOR_NAME, ACTOR_ROLE,
        DEFECT_LABEL, DETAILS, CHANGED_AT)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [
      id,
      Number(sheetId),
      defectId != null ? Number(defectId) : null,
      action,
      actor?.id ?? null,
      actor?.name ?? null,
      actor?.role ?? null,
      defectLabel,
      details,
    ],
  );
}

module.exports = {
  FIELD_LABELS,
  defectLocationLabel,
  buildDefectLabel,
  changedFieldLabels,
  resolveActor,
  recordDefectHistory,
};
