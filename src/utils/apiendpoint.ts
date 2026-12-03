const BASE = "/mock-api/items";

export const ENDPOINTS = {
  list: BASE,
  getById: (id: number) => `${BASE}/${id}`,
  create: BASE,
  update: (id: number) => `${BASE}/${id}`,
  remove: (id: number) => `${BASE}/${id}`,
} as const;
