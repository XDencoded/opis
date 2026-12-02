export interface Worker {
	id: number
	firstName: string
	lastName: string
	patronymic: string
	departmentId: number
}

export interface Department {
	id: number
	name: string
	_count?: {
		Workers: number
	}
}

export interface DepartmentWithWorkers extends Department {
	Workers: Worker[]
}

export interface Category {
	id: number
	name: string
	_count?: {
		Items: number
	}
}

export interface Item {
	id: number
	name: string
	sku: string
	description: string
	categoryId: number
	workerId: number | null
	Category?: Category | null
	Worker?: Worker | null
}
