// src/lib/server/pagination.ts
export type Pagination<T> = {
	data: T[];
	pagination: {
		total: number;
		limit: number;
		page: number;
		pages: number;
		remaining: number;
	};
};

export const paginate = <T>(items: T[], total: number, page = 1, limit = 10): Pagination<T> => {
	return {
		data: items,
		pagination: {
			total: total,
			limit: limit,
			page: page,
			pages: Math.ceil(total / limit),
			remaining: Math.max(0, total - page * limit)
		}
	};
};
