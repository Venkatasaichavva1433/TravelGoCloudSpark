import apiHandler from './[...path].js'

export default function handler(request, response) {
  const routedPath = request.query?.path
  if (typeof routedPath === 'string' && routedPath) {
    const requestUrl = new URL(request.url, 'http://localhost')
    requestUrl.searchParams.delete('path')
    const query = requestUrl.searchParams.toString()
    request.url = `/api/${routedPath}${query ? `?${query}` : ''}`
  }
  return apiHandler(request, response)
}
