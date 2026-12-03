interface PageHeaderProps {
	title: string
	subtitle?: string
	children?: React.ReactNode
}

export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
	return (
		<header className="mb-6 flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-bold tracking-tight">{title}</h1>
				{subtitle && <p className="text-sm text-zinc-500 mt-0.5">{subtitle}</p>}
			</div>
			{children && <div className="flex gap-2">{children}</div>}
		</header>
	)
}
