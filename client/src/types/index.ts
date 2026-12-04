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
		Units: number
	}
}

export type UnitAction = 'issue' | 'return' | 'break' | 'repair' | 'writeoff' | 'lost'

export interface Unit {
	id: number
	name: string
	categoryId: number | null
	inventoryNumber: string | null
	comment: string | null
	isBroken: boolean
	isWrittenOff: boolean
	isLost: boolean
	issuedTo: number | null
	issuedAt: string | null
	createdAt: string
	Category?: Category | null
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

export interface UnitCreateBody {
	name: string
	categoryId?: number | null
	inventoryNumber?: string
	comment?: string
	employeeId?: number | null
	isBroken?: boolean
	isWrittenOff?: boolean
	isLost?: boolean
}

export interface UnitUpdateBody
	extends Partial<Omit<UnitCreateBody, 'categoryId' | 'inventoryNumber' | 'comment' | 'employeeId'>> {
	categoryId?: number | null
	inventoryNumber?: string | null
	comment?: string | null
	employeeId?: number | null
}

export interface MovementBody {
	action: UnitAction
	employeeId?: number | null
	note?: string
}
