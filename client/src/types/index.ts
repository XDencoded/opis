export interface Post {
	id: number
	name: string
	_count?: {
		Workers: number
	}
}

export interface Worker {
	id: number
	firstName: string
	lastName: string
	patronymic: string
	isChief: boolean
	departmentId: number
	postId: number | null
	Post?: Post | null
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
		Products: number
	}
}

export interface Product {
	id: number
	name: string
	categoryId: number
	Category?: Category | null
	_count?: {
		Items: number
	}
}

export interface Item {
	id: number
	productId: number
	sku: string
	comment: string
	workerId: number | null
	responsibleId: number | null
	isOff: boolean
	Product?: Product | null
	Worker?: Worker | null
	Responsible?: Worker | null
}

export interface WorkerOption extends Worker {
	departmentName: string
	departmentId: number
}

export type WriteOffStatus = 'all' | 'onBalance' | 'writtenOff'

export interface ItemCreateBody {
	productId: number
	sku?: string
	comment?: string
	workerId?: number | null
	responsibleId?: number | null
	isOff?: boolean
}

export interface ItemBulkBody extends ItemCreateBody {
	productName?: string
	categoryId?: number
	quantity?: number
}

export interface ItemUpdateBody {
	productId?: number
	sku?: string
	comment?: string
	workerId?: number | null
	responsibleId?: number | null
	isOff?: boolean
}
