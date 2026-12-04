import { useCallback, useEffect, useState } from 'react'

export function useCollection<T>(
	fetcher: () => Promise<T>,
	onError: (message: string) => void
) {
	const [data, setData] = useState<T | null>(null)
	const [loading, setLoading] = useState(true)

	const load = useCallback(async () => {
		try {
			setData(await fetcher())
		} catch (e) {
			onError((e as Error).message)
		} finally {
			setLoading(false)
		}
	}, [fetcher, onError])

	useEffect(() => {
		load()
	}, [load])

	return { data, setData, loading, load }
}
