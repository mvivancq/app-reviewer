export type Platform = 'ios'

export interface AppListItem {
  id: string
  name: string
  platform: Platform
}

export interface CreateAppInput {
  id: string
  name: string
}

export interface CreateAppResponse {
  app: AppListItem
  message: string
}
