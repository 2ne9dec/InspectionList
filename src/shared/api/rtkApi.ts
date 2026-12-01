import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { STORAGE_KEYS } from '@/shared/const/storageKeys';
import { getApiUrl } from '@/shared/lib/api/apiUrl';

/** Минимальный срез состояния для заголовков (shared не зависит от app). */
interface ApiRootState {
  user?: {
    authData?: {
      id?: string | number | null;
      token?: string | null;
      filialId?: number | null;
    } | null;
    viewFilialId?: number | null;
  };
}

/**
 * Корневой RTK Query API.
 * baseQuery — динамический: читает URL из sessionStorage при каждом запросе.
 * Это позволяет менять адрес сервера без пересборки (нужно для Capacitor/Android).
 */
const dynamicBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const baseUrl = getApiUrl();
  const raw = fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as ApiRootState;
      const user  = state.user?.authData;

      const token = user?.token ?? sessionStorage.getItem(STORAGE_KEYS.TOKEN);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
        // Пользователь без филиала (наблюдатель РУП) — база выбранного в шапке филиала
        const viewFilialId = state.user?.viewFilialId;
        if (user && user.filialId == null && viewFilialId != null) {
          headers.set('X-Filial-Id', String(viewFilialId));
        }
      } else {
        if (user?.filialId != null) headers.set('X-Filial-Id', String(user.filialId));
        if (user?.id)               headers.set('X-User-Id',   String(user.id));
      }

      return headers;
    },
  });
  return raw(args, api, extraOptions);
};

/**
 * Обёртка с перехватом 401.
 * При истёкшем / недействительном токене очищаем sessionStorage и
 * перезагружаем страницу — SPA покажет экран входа.
 */
// Защита от множественных редиректов: если несколько запросов вернут 401 одновременно,
// location.href = '/login' вызовется по единственному разу.
let redirecting401 = false;

const baseQueryWith401: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await dynamicBaseQuery(args, api, extraOptions);
  if (result.error && (result.error as FetchBaseQueryError).status === 401) {
    if (!redirecting401) {
      redirecting401 = true;
      sessionStorage.clear();
      window.location.href = '/login';
    }
  }
  return result;
};

export const rtkApi = createApi({
  reducerPath: 'api',
  baseQuery:   baseQueryWith401,
  tagTypes:    ['References', 'Sheet', 'Sheets', 'Defect', 'Defects', 'DefectCount', 'DefectHistory', 'User', 'Permissions'],
  endpoints:   () => ({}),
});
