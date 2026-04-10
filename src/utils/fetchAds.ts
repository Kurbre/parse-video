import axios from 'axios'
import { sortDate } from './sortDate'
import type { Dispatch, SetStateAction } from 'react'

export async function fetchPosts(
	keywords: string,
	subReddit: string,
	sortRange: string,
	totalCount: number,
	onProgress: Dispatch<SetStateAction<string>>
) {
	const [startDate, endDate] = sortDate(sortRange)

	const startUnix = Math.floor(startDate.getTime() / 1000)
	const endUnix = Math.floor(endDate.getTime() / 1000)

	// В предоставленном JSON cursor является строкой (например, "t3_1kqu90p")
	let cursor: string | null = null
	const posts: any[] = []
	let hasMore = true

	onProgress('🔍 Начинаю поиск через Reddit API...')

	while (hasMore && posts.length < totalCount) {
		try {
			const response = await axios.get(
				'https://reddit34.p.rapidapi.com/getSearchPosts',
				{
					params: {
						query: keywords,
						subreddit: subReddit,
						cursor
					},
					headers: {
						'x-rapidapi-key': import.meta.env.VITE_RAPIDAPI_KEY,
						'x-rapidapi-host': 'reddit34.p.rapidapi.com',
						'Content-Type': 'application/json'
					}
				}
			)

			const result: any = response.data

			// Данные находятся в data.posts
			const items = result.data?.posts || []

			if (items.length > 0) {
				const filteredBatch = items.filter((item: any) => {
					const postData = item.data
					if (!postData) return false

					// Используем поле created_utc для фильтрации по времени
					const isWithinDate =
						postData.created_utc >= startUnix && postData.created_utc <= endUnix
					// Фильтруем по полю реклама
					const postIsAd = !!(
						postData.is_created_from_ads_ui || postData.promoted
					)

					return isWithinDate && matchesAdsFilter
				})

				posts.push(...filteredBatch)

				// Обновляем курсор для следующей страницы
				cursor = result.data?.cursor || null
				hasMore = !!cursor

				if (onProgress) onProgress(`Поиск постов... Найдено: ${posts.length}`)
			} else {
				hasMore = false
			}

			// Небольшая задержка между страницами
			await new Promise(r => setTimeout(r, 1000))
		} catch (error: any) {
			console.error('Ошибка запроса:', error.message)
			break
		}
	}

	// Маппинг полей согласно структуре предоставленного JSON
	return posts.map((item: any) => {
		const p = item.data
		return {
			'Creation Date': new Date(p.created_utc * 1000).toLocaleDateString(), //
			Author: p.author, //
			Views: p.view_count || 0, //
			Likes: p.ups, //
			Comments: p.num_comments, //
			Description: p.title?.replace(/\n/g, ' '), // Используем title как основное описание
			Link: `https://www.reddit.com${p.permalink}` //
		}
	})
}
