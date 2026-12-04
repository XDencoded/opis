export interface Position {
	id: number
	name: string
	_count?: {
		Employees: number
	}
}

export interface Department {
	id: number
	name: string
	_count?: {
		Employees: number
	}
}

export interface Employee {
	id: number
	lastName: string
	firstName: string
	middleName: string | null
	positionId: number
	departmentId: number | null
	isHead: boolean
	Position?: Position | null
	Department?: Department | null
}

export interface EmployeeOption extends Employee {
	departmentName: string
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
	description: string
	categoryId: number | null
	needsInventoryNumber: boolean
	stockQuantity: number
	issuedCount?: number
	inactiveCount?: number
	Category?: Category | null
	_count?: {
		Units: number
	}
}

export type UnitAction = 'issue' | 'return' | 'break' | 'repair' | 'writeoff' | 'lost'

export interface Unit {
	id: number
	itemId: number
	inventoryNumber: string | null
	comment: string | null
	isIssued: boolean
	isBroken: boolean
	isWrittenOff: boolean
	isLost: boolean
	issuedTo: number | null
	location: string | null
	issuedAt: string | null
	createdAt: string
	Item?: Item | null
	Holder?: Employee | null
}

export interface Movement {
	id: number
	unitId: number
	action: UnitAction
	employeeId: number | null
	note: string | null
	movedAt: string
	Unit?: Unit | null
	Employee?: Employee | null
}


export interface EmployeeCreateBody {
	lastName: string
	firstName: string
	middleName?: string
	positionId: number
	departmentId?: number | null
	isHead?: boolean
}

export interface EmployeeUpdateBody {
	lastName?: string
	firstName?: string
	middleName?: string | null
	positionId?: number
	departmentId?: number | null
	isHead?: boolean
}

export interface ItemCreateBody {
	name: string
	description?: string
	categoryId?: number | null
	needsInventoryNumber?: boolean
	stockQuantity?: number
}

export interface ItemUpdateBody extends Partial<ItemCreateBody> {}

export interface UnitCreateBody {
	itemId: number
	inventoryNumber?: string
	location?: string
	comment?: string
	employeeId?: number
}

export interface UnitUpdateBody {
	itemId?: number
	inventoryNumber?: string | null
	location?: string | null
	comment?: string | null
}

export interface MovementBody {
	action: UnitAction
	employeeId?: number | null
	note?: string
}
