import axios, { type Axios, type AxiosError } from 'axios'
import type { AppListItem, CreateAppInput, CreateAppResponse } from '../types/app'
import type { Review, ReviewQueryParams } from '../types/review'
import { constants } from '../utils/constants'

class APIRunway {
  private axiosInstance: Axios

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: constants.api.baseUrl,
    })

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error('[Runway API]', error.message)
        return Promise.reject(error)
      },
    )
  }

  getApps() {
    return this.axiosInstance
      .get<AppListItem[]>('/api/apps')
      .then((res) => res.data)
  }

  getReviews(appId: string, params?: ReviewQueryParams) {
    return this.axiosInstance
      .get<Review[]>(`/api/apps/${appId}/reviews`, { params })
      .then((res) => res.data)
  }

  addApp(input: CreateAppInput) {
    return this.axiosInstance
      .post<CreateAppResponse>('/api/apps', input)
      .then((res) => res.data)
  }
}

const apiRunway = new APIRunway()

export default apiRunway
