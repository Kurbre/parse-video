export const downloadCsv = (csvContent: string, fileName: string) => {
	const blob = new Blob(['\uFEFF' + csvContent], {
		type: 'text/csv;charset=utf-8;'
	})
	const url = URL.createObjectURL(blob)
	const link = document.createElement('a')
	link.setAttribute('href', url)
	link.setAttribute('download', fileName)
	link.style.visibility = 'hidden'
	document.body.appendChild(link)
	link.click()
	document.body.removeChild(link)
}
