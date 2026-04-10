import axios from 'axios'
import { sortDate } from './sortDate'
import type { Dispatch, SetStateAction } from 'react'

export async function fetchVideos(
	keywords: string,
	sortRange: string,
	totalCount: number,
	onProgress: Dispatch<SetStateAction<string>>
) {
	const [startDate, endDate] = sortDate(sortRange)

	const startUnix = Math.floor(startDate.getTime() / 1000)
	const endUnix = Math.floor(endDate.getTime() / 1000)

	let offset = 0
	const videos: any[] = []
	let hasMore = true

	onProgress('🔍 Начинаю поиск через Scraptik API...')

	while (hasMore && videos.length < totalCount) {
		try {
			const response = await axios.get(
				'https://scraptik.p.rapidapi.com/search-posts',
				{
					params: {
						keyword: keywords,
						count: '30',
						offset: offset.toString(),
						use_filters: '0',
						publish_time: '0',
						sort_type: '0'
					},
					headers: {
						'x-rapidapi-key': import.meta.env.VITE_RAPIDAPI_KEY,
						'x-rapidapi-host': 'scraptik.p.rapidapi.com',
						'Content-Type': 'application/json'
					}
				}
			)

			const data = response.data

			// В новом API список элементов лежит в search_item_list
			const items = data.search_item_list || []

			// Обновляем флаг пагинации и смещение
			hasMore = data.has_more === 1 || data.has_more === true
			offset = data.cursor || offset + 30 // API возвращает следующий offset в поле cursor

			if (items.length > 0) {
				const filteredBatch = items
					.map((item: any) => item.aweme_info) // Извлекаем данные видео
					.filter((video: any) => {
						if (!video) return false
						return (
							video.create_time >= startUnix && video.create_time <= endUnix
						)
					})

				videos.push(...filteredBatch)
				if (onProgress) onProgress(`Поиск видео... Найдено: ${videos.length}`)
				console.log(
					`Обработано: ${items.length}, Подходит: ${filteredBatch.length}, Всего: ${videos.length}`
				)
			} else {
				throw new Error('API вернуло пустой список.')
				break
			}

			// Небольшая задержка между страницами
			await new Promise(r => setTimeout(r, 1500))
		} catch (error: any) {
			throw new Error('Ошибка запроса ' + error.message)
			break
		}
	}

	return videos.map((video: any) => ({
		'Creation Date': new Date(video.create_time * 1000).toLocaleDateString(),
		Author: video.author?.unique_id,
		Views: video.statistics?.play_count,
		Likes: video.statistics?.digg_count,
		Comments: video.statistics?.comment_count,
		Description: video.desc?.replace(/\n/g, ' '),
		Link: `https://www.tiktok.com/@${video.author?.unique_id}/video/${video.aweme_id}`
	}))
}
