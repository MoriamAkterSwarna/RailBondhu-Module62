export type Pagination = { page: number; limit: number; skip: number };
export type PaginationMeta = { page: number; limit: number; total: number; totalPages: number };

const positiveInt = (value: unknown, fallback: number) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
};

export const getPagination = (
  query: Record<string, unknown>,
  { defaultLimit = 10, maxLimit = 50 } = {},
): Pagination => {
  const page = positiveInt(query.page, 1);
  const limit = Math.min(positiveInt(query.limit, defaultLimit), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
};

export const buildMeta = (page: number, limit: number, total: number): PaginationMeta => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});
