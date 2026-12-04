import type {
	Category,
	Department,
	Employee,
	EmployeeCreateBody,
	EmployeeUpdateBody,
	Item,
	ItemCreateBody,
	ItemUpdateBody,
	Kit,
	Movement,
	MovementBody,
	Position,
	Unit,
	UnitCreateBody,
	UnitUpdateBody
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
		get: (id: number) => request<Department>(`/api/departments/${id}`),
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
		remove: (id: number) => request<unknown>(`/api/departments/${id}`, { method: 'DELETE' })
	},
	employees: {
		list: (departmentId?: number) =>
			request<Employee[]>(
				departmentId ? `/api/employees?departmentId=${departmentId}` : '/api/employees'
			),
		create: (body: EmployeeCreateBody) =>
			request<Employee>('/api/employees', {
				method: 'POST',
				body: JSON.stringify(body)
			}),
		update: (id: number, body: EmployeeUpdateBody) =>
			request<Employee>(`/api/employees/${id}`, {
				method: 'PUT',
				body: JSON.stringify(body)
			}),
		remove: (id: number) => request<unknown>(`/api/employees/${id}`, { method: 'DELETE' })
	},
	positions: {
		list: () => request<Position[]>('/api/positions'),
		create: (name: string) =>
			request<Position>('/api/positions', { method: 'POST', body: JSON.stringify({ name }) }),
		update: (id: number, name: string) =>
			request<Position>(`/api/positions/${id}`, {
				method: 'PUT',
				body: JSON.stringify({ name })
			}),
		remove: (id: number) => request<unknown>(`/api/positions/${id}`, { method: 'DELETE' })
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
	items: {
		list: () => request<Item[]>('/api/items'),
		create: (body: ItemCreateBody) =>
			request<Item>('/api/items', { method: 'POST', body: JSON.stringify(body) }),
		update: (id: number, body: ItemUpdateBody) =>
			request<Item>(`/api/items/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
		remove: (id: number) => request<unknown>(`/api/items/${id}`, { method: 'DELETE' })
	},
	units: {
		list: () => request<Unit[]>('/api/units'),
		create: (body: UnitCreateBody) =>
			request<Unit>('/api/units', { method: 'POST', body: JSON.stringify(body) }),
		update: (id: number, body: UnitUpdateBody) =>
			request<Unit>(`/api/units/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
		move: (id: number, body: MovementBody) =>
			request<{ unit: Unit; movement: Movement }>(`/api/units/${id}/movements`, {
				method: 'POST',
				body: JSON.stringify(body)
			}),
		remove: (id: number) => request<unknown>(`/api/units/${id}`, { method: 'DELETE' })
	},
	kits: {
		list: () => request<Kit[]>('/api/kits'),
		create: (name: string) =>
			request<Kit>('/api/kits', { method: 'POST', body: JSON.stringify({ name }) }),
		addComponent: (kitId: number, unitId: number) =>
			request<Kit>(`/api/kits/${kitId}/components`, {
				method: 'POST',
				body: JSON.stringify({ unitId })
			}),
		removeComponent: (kitId: number, unitId: number) =>
			request<Kit>(`/api/kits/${kitId}/components/${unitId}`, { method: 'DELETE' }),
		remove: (kitId: number) => request<unknown>(`/api/kits/${kitId}`, { method: 'DELETE' })
	},
	movements: {
		list: () => request<Movement[]>('/api/movements')
	}
}
