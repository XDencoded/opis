import { useCallback, useEffect, useState } from 'react'

import { api } from '../api'
import type { Department, DepartmentWithWorkers, Worker } from '../types'

export function DepartmentsTab({ onError }: { onError: (message: string) => void }) {
	const [departments, setDepartments] = useState<Department[]>([])
	const [openId, setOpenId] = useState<number | null>(null)
	const [workers, setWorkers] = useState<Worker[]>([])
	const [name, setName] = useState('')
	const [workerForm, setWorkerForm] = useState({ firstName: '', lastName: '', patronymic: '' })

	const load = useCallback(async () => {
		try {
			setDepartments(await api.departments.list())
		} catch (e) {
			onError((e as Error).message)
		}
	}, [onError])

	useEffect(() => {
		load()
	}, [load])

	const openWorkers = async (department: Department) => {
		if (openId === department.id) {
			setOpenId(null)
			return
		}
		try {
			const full: DepartmentWithWorkers = await api.departments.get(department.id)
			setWorkers(full.Workers)
			setOpenId(department.id)
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const addDepartment = async () => {
		if (!name.trim()) return
		try {
			await api.departments.create(name.trim())
			setName('')
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const renameDepartment = async (department: Department) => {
		const newName = prompt('Новое название отдела', department.name)
		if (!newName || newName === department.name) return
		try {
			await api.departments.update(department.id, newName.trim())
			await load()
			if (openId === department.id) await openWorkers({ ...department, name: newName })
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const removeDepartment = async (department: Department) => {
		if (!confirm(`Удалить отдел «${department.name}» вместе с работниками?`)) return
		try {
			await api.departments.remove(department.id)
			if (openId === department.id) setOpenId(null)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const addWorker = async () => {
		if (openId === null || !workerForm.firstName.trim() || !workerForm.lastName.trim()) return
		try {
			await api.departments.workers.create(openId, {
				firstName: workerForm.firstName.trim(),
				lastName: workerForm.lastName.trim(),
				patronymic: workerForm.patronymic.trim() || undefined,
				postId: workerForm.postId.trim() || undefined
			})
			setWorkerForm({ firstName: '', lastName: '', patronymic: '' })
			await openWorkers(departments.find(d => d.id === openId)!)
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	const removeWorker = async (worker: Worker) => {
		if (!confirm(`Удалить работника ${worker.lastName} ${worker.firstName}?`)) return
		try {
			await api.departments.workers.remove(worker.departmentId, worker.id)
			setWorkers(workers.filter(w => w.id !== worker.id))
			await load()
		} catch (e) {
			onError((e as Error).message)
		}
	}

	return (
		<div>
			<div className="row">
				<input
					value={name}
					placeholder="Название отдела"
					onChange={e => setName(e.target.value)}
					onKeyDown={e => e.key === 'Enter' && addDepartment()}
				/>
				<button onClick={addDepartment}>Добавить отдел</button>
			</div>

			<ul className="list">
				{departments.map(department => (
					<li key={department.id}>
						<div className="row">
							<button className="link" onClick={() => openWorkers(department)}>
								{openId === department.id ? '▾' : '▸'} {department.name}
							</button>
							<span className="muted">работников: {department._count?.Workers ?? 0}</span>
							<button onClick={() => renameDepartment(department)}>Переименовать</button>
							<button className="danger" onClick={() => removeDepartment(department)}>
								Удалить
							</button>
						</div>

						{openId === department.id && (
							<div className="nested">
								{workers.length === 0 && <p className="muted">Работников нет</p>}
								<ul className="list">
									{workers.map(worker => (
										<li key={worker.id} className="row">
											<span>
												{worker.lastName} {worker.firstName} {worker.patronymic}
											</span>
											<button className="danger" onClick={() => removeWorker(worker)}>
												Удалить
											</button>
										</li>
									))}
								</ul>
								<div className="row">
									<input
										value={workerForm.lastName}
										placeholder="Фамилия"
										onChange={e => setWorkerForm({ ...workerForm, lastName: e.target.value })}
									/>
									<input
										value={workerForm.firstName}
										placeholder="Имя"
										onChange={e => setWorkerForm({ ...workerForm, firstName: e.target.value })}
									/>
									<input
										value={workerForm.patronymic}
										placeholder="Отчество (необязательно)"
										onChange={e => setWorkerForm({ ...workerForm, patronymic: e.target.value })}
									/>
									<button onClick={addWorker}>Добавить работника</button>
								</div>
							</div>
						)}
					</li>
				))}
			</ul>
		</div>
	)
}
