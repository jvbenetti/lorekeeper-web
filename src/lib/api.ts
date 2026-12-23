import type {
  HealthCheckResponse,
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  UserResponse,
  CharacterSummaryResponse,
  CharacterResponse,
  CreateCharacterRequest,
  UpdateCharacterRequest,
  MinimalResource,
  EntityType,
  EntityResponse,
  CreateEntityRequest,
  UpdateEntityRequest,
  LocationType,
  LocationResponse,
  CreateLocationRequest,
  UpdateLocationRequest,
  ItemType,
  ItemResponse,
  CreateItemRequest,
  UpdateItemRequest,
  ApiMessageResponse,
} from '@/types/api';

export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

export const HEALTH_URL = BASE_URL.replace(/\/api\/v1\/?$/, '') + '/health';

export const TOKEN_STORAGE_KEY = 'lorekeeper_jwt';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface ApiFetchOptions extends RequestInit {
  skipAuth?: boolean;
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { skipAuth = false, ...fetchOptions } = options;

  const token =
    !skipAuth && typeof window !== 'undefined'
      ? window.localStorage.getItem(TOKEN_STORAGE_KEY)
      : null;

  const headers = new Headers(fetchOptions.headers);

  if (
    fetchOptions.body !== undefined &&
    !headers.has('Content-Type') &&
    !(fetchOptions.body instanceof FormData)
  ) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const normalizedEndpoint = endpoint.startsWith('/')
    ? endpoint
    : `/${endpoint}`;

  const response = await fetch(`${BASE_URL}${normalizedEndpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `Erro HTTP ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData && typeof errorData.error === 'string') {
        errorMessage = errorData.error;
      }
    } catch {
      // Ignora falha ao fazer parse de JSON de erro
    }
    throw new ApiError(errorMessage, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

// ============================================================================
// Todos os Endpoints do API_CONTRACT.md (v1)
// ============================================================================

export const lorekeeperApi = {
  // Health Check: GET http://localhost:8080/health
  getHealth: async (): Promise<HealthCheckResponse> => {
    const res = await fetch(HEALTH_URL);
    if (!res.ok) {
      throw new ApiError(`Health check falhou (${res.status})`, res.status);
    }
    return res.json();
  },

  // --------------------------------------------------------------------------
  // Auth
  // --------------------------------------------------------------------------
  register: (payload: RegisterRequest) =>
    apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    }),

  login: (credentials: LoginRequest) =>
    apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      skipAuth: true,
    }),

  getMe: () => apiFetch<UserResponse>('/auth/me'),

  // --------------------------------------------------------------------------
  // Characters (Fichas de Personagem D&D 5e)
  // --------------------------------------------------------------------------
  getCharacters: (params?: { all?: boolean }) => {
    const searchParams = new URLSearchParams();
    if (params?.all) searchParams.set('all', 'true');
    const qs = searchParams.toString();
    return apiFetch<CharacterSummaryResponse[]>(
      `/characters${qs ? `?${qs}` : ''}`
    );
  },

  getCharacterById: (id: number | string) =>
    apiFetch<CharacterResponse>(`/characters/${id}`),

  createCharacter: (payload: CreateCharacterRequest) =>
    apiFetch<CharacterResponse>('/characters', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCharacter: (id: number | string, payload: UpdateCharacterRequest) =>
    apiFetch<CharacterResponse>(`/characters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteCharacter: (id: number | string) =>
    apiFetch<ApiMessageResponse>(`/characters/${id}`, {
      method: 'DELETE',
    }),

  // --------------------------------------------------------------------------
  // Entities
  // --------------------------------------------------------------------------
  getEntities: (params?: { type?: EntityType | ''; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.set('type', params.type);
    if (params?.search?.trim()) searchParams.set('search', params.search.trim());
    const qs = searchParams.toString();
    return apiFetch<MinimalResource[]>(`/entities${qs ? `?${qs}` : ''}`);
  },

  getEntityById: (id: number | string) =>
    apiFetch<EntityResponse>(`/entities/${id}`),

  createEntity: (payload: CreateEntityRequest) =>
    apiFetch<EntityResponse>('/entities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateEntity: (id: number | string, payload: UpdateEntityRequest) =>
    apiFetch<EntityResponse>(`/entities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteEntity: (id: number | string) =>
    apiFetch<ApiMessageResponse>(`/entities/${id}`, {
      method: 'DELETE',
    }),

  addEntityDrop: (entityId: number | string, itemId: number | string) =>
    apiFetch<ApiMessageResponse>(`/entities/${entityId}/drops/${itemId}`, {
      method: 'POST',
    }),

  removeEntityDrop: (entityId: number | string, itemId: number | string) =>
    apiFetch<ApiMessageResponse>(`/entities/${entityId}/drops/${itemId}`, {
      method: 'DELETE',
    }),

  // --------------------------------------------------------------------------
  // Locations
  // --------------------------------------------------------------------------
  getLocations: (params?: { type?: LocationType | ''; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.set('type', params.type);
    if (params?.search?.trim()) searchParams.set('search', params.search.trim());
    const qs = searchParams.toString();
    return apiFetch<MinimalResource[]>(`/locations${qs ? `?${qs}` : ''}`);
  },

  getLocationById: (id: number | string) =>
    apiFetch<LocationResponse>(`/locations/${id}`),

  createLocation: (payload: CreateLocationRequest) =>
    apiFetch<LocationResponse>('/locations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateLocation: (id: number | string, payload: UpdateLocationRequest) =>
    apiFetch<LocationResponse>(`/locations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteLocation: (id: number | string) =>
    apiFetch<ApiMessageResponse>(`/locations/${id}`, {
      method: 'DELETE',
    }),

  addLocationEntity: (locationId: number | string, entityId: number | string) =>
    apiFetch<ApiMessageResponse>(
      `/locations/${locationId}/entities/${entityId}`,
      {
        method: 'POST',
      }
    ),

  removeLocationEntity: (
    locationId: number | string,
    entityId: number | string
  ) =>
    apiFetch<ApiMessageResponse>(
      `/locations/${locationId}/entities/${entityId}`,
      {
        method: 'DELETE',
      }
    ),

  addLocationItem: (locationId: number | string, itemId: number | string) =>
    apiFetch<ApiMessageResponse>(`/locations/${locationId}/items/${itemId}`, {
      method: 'POST',
    }),

  removeLocationItem: (locationId: number | string, itemId: number | string) =>
    apiFetch<ApiMessageResponse>(`/locations/${locationId}/items/${itemId}`, {
      method: 'DELETE',
    }),

  // --------------------------------------------------------------------------
  // Items
  // --------------------------------------------------------------------------
  getItems: (params?: {
    type?: ItemType | '';
    search?: string;
    rarity?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.set('type', params.type);
    if (params?.search?.trim()) searchParams.set('search', params.search.trim());
    if (params?.rarity?.trim()) searchParams.set('rarity', params.rarity.trim());
    const qs = searchParams.toString();
    return apiFetch<MinimalResource[]>(`/items${qs ? `?${qs}` : ''}`);
  },

  getItemById: (id: number | string) =>
    apiFetch<ItemResponse>(`/items/${id}`),

  createItem: (payload: CreateItemRequest) =>
    apiFetch<ItemResponse>('/items', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateItem: (id: number | string, payload: UpdateItemRequest) =>
    apiFetch<ItemResponse>(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteItem: (id: number | string) =>
    apiFetch<ApiMessageResponse>(`/items/${id}`, {
      method: 'DELETE',
    }),
};
