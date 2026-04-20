export type Usage = {
  owner: string
  status: string
  costs: number
  region: string
  stability: number
  lastEdited: string
}

export type Region = "CN" | "US" | "EU" | "JP" | "KR"

export type ProductLine = "Cloud" | "OnPrem" | "API" | "Mobile"

export type OverviewData = {
  date: string
  region: Region
  productLine: ProductLine
  "Rows written": number
  "Rows read": number
  Queries: number
  "Payments completed": number
  "Sign ups": number
  Logins: number
}

export const REGIONS: Region[] = ["CN", "US", "EU", "JP", "KR"]

export const PRODUCT_LINES: ProductLine[] = ["Cloud", "OnPrem", "API", "Mobile"]
