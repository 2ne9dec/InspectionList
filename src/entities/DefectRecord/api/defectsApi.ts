import { rtkApi } from '@/shared/api/rtkApi';
import type {
  DefectRecord, DefectCount, CreateDefectParams, EditDefectParams, FixDefectParams,
  DefectHistoryEntry,
} from '../model/types';

const DEFECT_COUNT_TAG = { type: 'DefectCount' as const, id: 'LIST' };

const defectsApi = rtkApi.injectEndpoints({
  endpoints: (build) => ({

    getDefectCounts: build.query<DefectCount[], void>({
      query: () => '/defectCounts',
      providesTags: [DEFECT_COUNT_TAG],
    }),

    getAllDefects: build.query<DefectRecord[], void>({
      query: () => '/defectRecords',
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Defect' as const, id })), { type: 'Defect', id: 'LIST' }]
          : [{ type: 'Defect', id: 'LIST' }],
    }),

    getDefectsBySheet: build.query<DefectRecord[], number>({
      query: (sheetId) => `/defectRecords?sheetId=${sheetId}`,
      providesTags: (result, _err, sheetId) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Defect' as const, id })),
              { type: 'Defect', id: `SHEET_${sheetId}` },
              { type: 'Defect', id: 'LIST' },
            ]
          : [{ type: 'Defect', id: 'LIST' }],
    }),

    getDefectHistory: build.query<DefectHistoryEntry[], number>({
      query: (sheetId) => `/defectHistory?sheetId=${sheetId}`,
      providesTags: (_result, _err, sheetId) => [
        { type: 'DefectHistory' as const, id: `SHEET_${sheetId}` },
      ],
    }),

    createDefect: build.mutation<DefectRecord, CreateDefectParams>({
      query: (body) => ({
        url: '/defectRecords',
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _err, { sheetId }) => [
        { type: 'Defect', id: `SHEET_${sheetId}` },
        { type: 'Defect', id: 'LIST' },
        { type: 'Sheet', id: sheetId },
        DEFECT_COUNT_TAG,
        'DefectHistory',
      ],
    }),

    fixDefect: build.mutation<DefectRecord, FixDefectParams>({
      query: ({ id, ...patch }) => ({
        url: `/defectRecords/${id}`,
        method: 'PATCH',
        body: patch,
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Defect', id },
        { type: 'Defect', id: 'LIST' },
        DEFECT_COUNT_TAG,
        'DefectHistory',
      ],
    }),

    /** Вернуть устранённый дефект в активные (очистить дату и исполнителя). */
    unfixDefect: build.mutation<DefectRecord, { id: number }>({
      query: ({ id }) => ({
        url: `/defectRecords/${id}`,
        method: 'PATCH',
        body: { isFixed: false, dateFixed: null, inspectorFix: null },
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Defect', id },
        { type: 'Defect', id: 'LIST' },
        DEFECT_COUNT_TAG,
        'DefectHistory',
      ],
    }),

    deleteDefect: build.mutation<void, number>({
      query: (id) => ({
        url: `/defectRecords/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _err, id) => [
        { type: 'Defect', id },
        { type: 'Defect', id: 'LIST' },
        DEFECT_COUNT_TAG,
        'DefectHistory',
      ],
    }),

    patchDefectNotes: build.mutation<DefectRecord, { id: number; notes: string }>({
      query: ({ id, notes }) => ({
        url: `/defectRecords/${id}`,
        method: 'PATCH',
        body: { notes },
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Defect', id },
        { type: 'Defect', id: 'LIST' },
        'DefectHistory',
      ],
    }),

    patchDefectStatus: build.mutation<
      { id: number; status: string; isFixed: boolean },
      { id: number; status: 'active' | 'approved' | 'in_progress' | 'rejected' | 'fixed'; inspector?: string }
    >({
      query: ({ id, status, inspector }) => ({
        url: `/defectRecords/${id}`,
        method: 'PATCH',
        body: {
          status,
          isFixed: status === 'fixed',
          ...(status === 'fixed'
            ? { dateFixed: new Date().toISOString().slice(0, 10), inspectorFix: inspector ?? '' }
            : { dateFixed: null, inspectorFix: null }),
        },
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Defect', id },
        { type: 'Defect', id: 'LIST' },
        DEFECT_COUNT_TAG,
        'DefectHistory',
      ],
    }),

    patchDefectMaster: build.mutation<DefectRecord, {
      id: number;
      masterConclusion?: string | null;
      resolutionDeadline?: string | null;
      masterName?: string | null;
      dateFixed?: string | null;
      fixWorkVolume?: string | null;
      inspectorFix?: string | null;
    }>({
      query: ({ id, dateFixed, inspectorFix, ...rest }) => ({
        url: `/defectRecords/${id}`,
        method: 'PATCH',
        body: {
          ...rest,
          ...(dateFixed ? { dateFixed, inspectorFix: inspectorFix ?? null, isFixed: true } : {}),
        },
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Defect' as const, id },
        { type: 'Defect' as const, id: 'LIST' },
        DEFECT_COUNT_TAG,
        'DefectHistory',
      ],
    }),

    patchDefectBasic: build.mutation<DefectRecord, { id: number; inspectorFind: string }>({
      query: ({ id, inspectorFind }) => ({
        url: `/defectRecords/${id}`,
        method: 'PATCH',
        body: { inspectorFind },
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Defect' as const, id },
        { type: 'Defect' as const, id: 'LIST' },
        'DefectHistory',
      ],
    }),

    editDefect: build.mutation<DefectRecord, EditDefectParams>({
      query: ({ id, ...body }) => ({
        url: `/defectRecords/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _err, { id }) => [
        { type: 'Defect' as const, id },
        { type: 'Defect' as const, id: 'LIST' },
        'DefectHistory',
      ],
    }),

    deleteDefectsBySheet: build.mutation<void, number>({
      query: (sheetId) => ({
        url: `/defectRecordsBySheet/${sheetId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Defect', id: 'LIST' }, DEFECT_COUNT_TAG, 'DefectHistory'],
    }),
  }),
});

export const {
  useGetDefectCountsQuery,
  useGetAllDefectsQuery,
  useGetDefectsBySheetQuery,
  useGetDefectHistoryQuery,
  useCreateDefectMutation,
  useFixDefectMutation,
  useUnfixDefectMutation,
  useDeleteDefectMutation,
  usePatchDefectNotesMutation,
  usePatchDefectStatusMutation,
  usePatchDefectMasterMutation,
  usePatchDefectBasicMutation,
  useEditDefectMutation,
  useDeleteDefectsBySheetMutation,
} = defectsApi;
