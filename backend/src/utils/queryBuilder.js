const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 10;

export const parsePaginationParams = (query = {}) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || DEFAULT_LIMIT;
  const limit = Math.min(MAX_LIMIT, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

export const buildSortObject = (sortParam, allowedFields = [], defaultSort = '-createdAt') => {
  const raw = typeof sortParam === 'string' && sortParam.trim() ? sortParam.trim() : defaultSort;
  const direction = raw.startsWith('-') ? -1 : 1;
  const field = raw.replace(/^-/, '');

  if (allowedFields.length > 0 && !allowedFields.includes(field)) {
    const fallbackField = defaultSort.replace(/^-/, '');
    const fallbackDir = defaultSort.startsWith('-') ? -1 : 1;
    return { [fallbackField]: fallbackDir };
  }

  return { [field]: direction };
};

export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const paginateQuery = async (
  Model,
  {
    filter = {},
    search = '',
    searchFields = [],
    page = 1,
    limit = DEFAULT_LIMIT,
    sort = '-createdAt',
    allowedSortFields = ['createdAt', 'updatedAt'],
    select = '',
    populate = null,
    lean = false,
  } = {}
) => {
  const { page: safePage, limit: safeLimit, skip } = parsePaginationParams({ page, limit });
  const sortObj = buildSortObject(sort, allowedSortFields);

  const finalFilter = { ...filter };

  if (search && typeof search === 'string' && search.trim() && searchFields.length > 0) {
    const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
    finalFilter.$or = searchFields.map((field) => ({ [field]: safePattern }));
  }

  let query = Model.find(finalFilter).sort(sortObj).skip(skip).limit(safeLimit);

  if (select) {
    query = query.select(select);
  }
  if (populate) {
    query = query.populate(populate);
  }
  if (lean) {
    query = query.lean();
  }

  const [items, totalItems] = await Promise.all([
    query.exec(),
    Model.countDocuments(finalFilter),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));

  return {
    items,
    meta: {
      page: safePage,
      limit: safeLimit,
      totalItems,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPrevPage: safePage > 1,
    },
  };
};
