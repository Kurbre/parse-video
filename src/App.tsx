import { useForm } from 'react-hook-form'
import './App.css'
import { fetchVideos } from './utils/fetchVideos'
import { useState } from 'react'
import { CSVLink } from 'react-csv'
import { fetchPosts } from './utils/fetchPosts'

type FormData = {
	keywords: string
	rangeData: string
	totalCount: string
	subreddit: string
}

function App() {
	const { register, handleSubmit, reset } = useForm<FormData>()

	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [csvData, setCsvData] = useState<any[]>([])
	const [progress, setProgress] = useState('')

	const [fetchType, setFetchType] = useState('tiktok')

	const submitHandler = async (data: FormData) => {
		setIsLoading(true)
		setCsvData([]) // Сброс старых данных

		try {
			const results =
				fetchType === 'tiktok'
					? await fetchVideos(
							data.keywords,
							data.rangeData,
							Number(data.totalCount),
							setProgress
						)
					: fetchType === 'reddit'
						? await fetchPosts(
								data.keywords,
								data.subreddit,
								data.rangeData,
								Number(data.totalCount),
								setProgress
							)
						: null
			setCsvData(results || [])
		} catch (error: any) {
			const isTrialError = error.message.includes('429')
			const isNotSubsribeError = error.message.includes('403')
			if (isTrialError)
				setError('У вас закончился пробный период либо нету доступа к API')
			else if (isNotSubsribeError) setError('Вы не подписаны на API')
			else setError('Ошибка при парсинге')
		} finally {
			setIsLoading(false)
		}
	}
	return (
		<form className='form' onSubmit={handleSubmit(submitHandler)}>
			<div className='header'>
				<button
					className={`header__button_tiktok ${fetchType === 'tiktok' && 'active'}`}
					type='button'
					onClick={() => {
						setFetchType('tiktok')
						reset()
					}}
					disabled={isLoading}
				>
					Tiktok
				</button>
				<button
					className={`header__button_reddit ${fetchType === 'reddit' && 'active'}`}
					type='button'
					disabled={isLoading}
					onClick={() => {
						setFetchType('reddit')
						reset()
					}}
				>
					Reddit
				</button>
			</div>
			<h2>
				Парсинг {fetchType === 'tiktok' ? 'видео' : 'постов'} из{' '}
				{fetchType.slice(0, 1).toUpperCase() + fetchType.slice(1)}
			</h2>
			<input
				type='text'
				placeholder='Введите ключевые слова для поиска'
				{...register('keywords')}
			/>
			{fetchType === 'reddit' && (
				<input
					type='text'
					placeholder='Введите саб реддит'
					{...register('subreddit')}
				/>
			)}
			<input
				type='text'
				placeholder='Введите диапазон дат (например, 01/01/2025-01/01/2026)'
				{...register('rangeData')}
			/>
			<input
				type='number'
				placeholder='Введите максимальное количество видео'
				min={0}
				{...register('totalCount')}
			/>
			<div>
				{!isLoading ? (
					<button type='submit' className='button' disabled={isLoading}>
						Выполнить
					</button>
				) : (
					<span>{progress}</span>
				)}
			</div>
			<span className='error'>{error}</span>
			{csvData.length > 0 && !isLoading && (
				<div style={{ marginTop: '10px' }}>
					<CSVLink
						data={csvData}
						filename={`${fetchType}_export_${new Date().getTime()}.csv`}
						className='download-button'
						enclosingCharacter={`"`} // Для корректной обработки запятых в описании
					>
						📥 Скачать файл ({csvData.length} строк)
					</CSVLink>
				</div>
			)}
		</form>
	)
}

export default App
