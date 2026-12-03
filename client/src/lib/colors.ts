export interface DepartmentColor {
	key: string
	tile: string
	avatar: string
	dot: string
	border: string
	bar: string
	badge: string
	soft: string
}

const palette: DepartmentColor[] = [
	{
		key: 'blue',
		tile: 'bg-blue-50 text-blue-600',
		avatar: 'bg-blue-100 text-blue-700',
		dot: 'bg-blue-500',
		border: 'border-blue-400',
		bar: 'bg-blue-500',
		badge: 'bg-blue-50 text-blue-700 border-blue-200',
		soft: 'bg-blue-50/70'
	},
	{
		key: 'emerald',
		tile: 'bg-emerald-50 text-emerald-600',
		avatar: 'bg-emerald-100 text-emerald-700',
		dot: 'bg-emerald-500',
		border: 'border-emerald-400',
		bar: 'bg-emerald-500',
		badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
		soft: 'bg-emerald-50/70'
	},
	{
		key: 'violet',
		tile: 'bg-violet-50 text-violet-600',
		avatar: 'bg-violet-100 text-violet-700',
		dot: 'bg-violet-500',
		border: 'border-violet-400',
		bar: 'bg-violet-500',
		badge: 'bg-violet-50 text-violet-700 border-violet-200',
		soft: 'bg-violet-50/70'
	},
	{
		key: 'amber',
		tile: 'bg-amber-50 text-amber-600',
		avatar: 'bg-amber-100 text-amber-700',
		dot: 'bg-amber-500',
		border: 'border-amber-400',
		bar: 'bg-amber-500',
		badge: 'bg-amber-50 text-amber-700 border-amber-200',
		soft: 'bg-amber-50/70'
	},
	{
		key: 'rose',
		tile: 'bg-rose-50 text-rose-600',
		avatar: 'bg-rose-100 text-rose-700',
		dot: 'bg-rose-500',
		border: 'border-rose-400',
		bar: 'bg-rose-500',
		badge: 'bg-rose-50 text-rose-700 border-rose-200',
		soft: 'bg-rose-50/70'
	},
	{
		key: 'cyan',
		tile: 'bg-cyan-50 text-cyan-600',
		avatar: 'bg-cyan-100 text-cyan-700',
		dot: 'bg-cyan-500',
		border: 'border-cyan-400',
		bar: 'bg-cyan-500',
		badge: 'bg-cyan-50 text-cyan-700 border-cyan-200',
		soft: 'bg-cyan-50/70'
	},
	{
		key: 'indigo',
		tile: 'bg-indigo-50 text-indigo-600',
		avatar: 'bg-indigo-100 text-indigo-700',
		dot: 'bg-indigo-500',
		border: 'border-indigo-400',
		bar: 'bg-indigo-500',
		badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
		soft: 'bg-indigo-50/70'
	},
	{
		key: 'orange',
		tile: 'bg-orange-50 text-orange-600',
		avatar: 'bg-orange-100 text-orange-700',
		dot: 'bg-orange-500',
		border: 'border-orange-400',
		bar: 'bg-orange-500',
		badge: 'bg-orange-50 text-orange-700 border-orange-200',
		soft: 'bg-orange-50/70'
	},
	{
		key: 'teal',
		tile: 'bg-teal-50 text-teal-600',
		avatar: 'bg-teal-100 text-teal-700',
		dot: 'bg-teal-500',
		border: 'border-teal-400',
		bar: 'bg-teal-500',
		badge: 'bg-teal-50 text-teal-700 border-teal-200',
		soft: 'bg-teal-50/70'
	},
	{
		key: 'fuchsia',
		tile: 'bg-fuchsia-50 text-fuchsia-600',
		avatar: 'bg-fuchsia-100 text-fuchsia-700',
		dot: 'bg-fuchsia-500',
		border: 'border-fuchsia-400',
		bar: 'bg-fuchsia-500',
		badge: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
		soft: 'bg-fuchsia-50/70'
	}
]

export function getDepartmentColor(departmentId: number): DepartmentColor {
	return palette[departmentId % palette.length]
}

export function isChief(worker: { Post?: { name: string } | null }): boolean {
	const name = worker.Post?.name?.toLowerCase() ?? ''
	return (
		name.includes('начальник') ||
		name.includes('директор') ||
		name.includes('руководител')
	)
}
