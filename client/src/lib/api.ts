import type {
	Category,
	Department,
	DepartmentWithWorkers,
	Item,
	ItemBulkBody,
	ItemCreateBody,
	ItemUpdateBody,
	Post,
	Product,
	Worker
} from '../types'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
	const res = await fetch(path, {
		headers: { 'Content-Type': 'application/json' },
		...options
	})
	const data = await res.json().catch(() => null)
	if (!res.ok) {
		throw new Error(
			(data as { message?: string } | null)?.message ?? `Ошибка ${res.status}`
		)
	}
	return data as T
}

export const api = {
	departments: {
		list: () => request<Department[]>('/api/departments'),
		get: (id: number) => request<DepartmentWithWorkers>(`/api/departments/${id}`),
		create: (name: string) =>
			request<Department>('/api/departments', {
				method: 'POST',
				body: JSON.stringify({ name })
			}),
		update: (id: number, name: string) =>
			request<Department>(`/api/departments/${id}`, {
				method: 'PUT',
				body: JSON.stringify({ name })
			}),
		remove: (id: number) => request<unknown>(`/api/departments/${id}`, { method: 'DELETE' }),
		workers: {
			list: (departmentId: number) =>
				request<Worker[]>(`/api/departments/${departmentId}/workers`),
			create: (
				departmentId: number,
				body: {
					firstName: string
					lastName: string
					patronymic?: string
					postId?: number | null
					isChief?: boolean
				}
			) =>
				request<Worker>(`/api/departments/${departmentId}/workers`, {
					method: 'POST',
					body: JSON.stringify(body)
				}),
			update: (
				departmentId: number,
				workerId: number,
				body: {
					firstName?: string
					lastName?: string
					patronymic?: string
					postId?: number | null
					isChief?: boolean
				}
			) =>
				request<Worker>(`/api/departments/${departmentId}/workers/${workerId}`, {
					method: 'PUT',
					body: JSON.stringify(body)
				}),
			remove: (departmentId: number, workerId: number) =>
				request<unknown>(`/api/departments/${departmentId}/workers/${workerId}`, {
					method: 'DELETE'
				})
		}
	},
	categories: {
		list: () => request<Category[]>('/api/categories'),
		create: (name: string) =>
			request<Category>('/api/categories', { method: 'POST', body: JSON.stringify({ name }) }),
		update: (id: number, name: string) =>
			request<Category>(`/api/categories/${id}`, {
				method: 'PUT',
				body: JSON.stringify({ name })
			}),
		remove: (id: number) => request<unknown>(`/api/categories/${id}`, { method: 'DELETE' })
	},
	posts: {
		list: () => request<Post[]>('/api/posts'),
		create: (name: string) =>
			request<Post>('/api/posts', { method: 'POST', body: JSON.stringify({ name }) }),
		update: (id: number, name: string) =>
			request<Post>(`/api/posts/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),
		remove: (id: number) => request<unknown>(`/api/posts/${id}`, { method: 'DELETE' })
	},
	products: {
		list: () => request<Product[]>('/api/products'),
		create: (name: string, categoryId: number, quantity = 1) =>
			request<Product>('/api/products', {
				method: 'POST',
				body: JSON.stringify({ name, categoryId, quantity })
			}),
		update: (id: number, name: string, categoryId?: number) =>
			request<Product>(`/api/products/${id}`, {
				method: 'PUT',
				body: JSON.stringify({ name, categoryId })
			}),
		remove: (id: number) => request<unknown>(`/api/products/${id}`, { method: 'DELETE' })
	},
	items: {
		list: () => request<Item[]>('/api/items'),
		create: (body: ItemCreateBody) =>
			request<Item>('/api/items', { method: 'POST', body: JSON.stringify(body) }),
		bulk: (body: ItemBulkBody) =>
			request<Item[]>('/api/items/bulk', { method: 'POST', body: JSON.stringify(body) }),
		update: (id: number, body: ItemUpdateBody) =>
			request<Item>(`/api/items/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
		remove: (id: number) => request<unknown>(`/api/items/${id}`, { method: 'DELETE' })
	}
}
