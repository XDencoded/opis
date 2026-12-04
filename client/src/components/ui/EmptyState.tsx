import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
	icon: LucideIcon
	text: string
}

export function EmptyState({ icon: Icon, text }: EmptyStateProps) {
	return (
		<div className="text-center text-zinc-400 py-12">
			<Icon className="w-8 h-8 mx-auto mb-3 text-zinc-300" />
			{text}
		</div>
	)
}
