"use client"

import { DateRangePicker } from "@/components/DatePicker"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/Dropdown"
import { ProductLine, Region, REGIONS, PRODUCT_LINES } from "@/data/schema"
import { subYears } from "date-fns"
import { DateRange } from "react-day-picker"

export const getPeriod = (
  dateRange: DateRange | undefined,
): DateRange | undefined => {
  if (!dateRange) return undefined
  const from = dateRange.from
  const to = dateRange.to
  let lastYearFrom
  let lastYearTo
  if (from) {
    lastYearFrom = subYears(from, 1)
  }
  if (to) {
    lastYearTo = subYears(to, 1)
  }
  return { from: lastYearFrom, to: lastYearTo }
}

type FilterbarProps = {
  maxDate?: Date
  minDate?: Date
  selectedDates: DateRange | undefined
  selectedRegions: Region[]
  selectedProductLines: ProductLine[]
  onDatesChange: (dates: DateRange | undefined) => void
  onRegionsChange: (regions: Region[]) => void
  onProductLinesChange: (productLines: ProductLine[]) => void
}

const regionLabels: Record<Region, string> = {
  CN: "中国",
  US: "美国",
  EU: "欧洲",
  JP: "日本",
  KR: "韩国",
}

const productLineLabels: Record<ProductLine, string> = {
  Cloud: "云服务",
  OnPrem: "本地部署",
  API: "API服务",
  Mobile: "移动端",
}

export function Filterbar({
  maxDate,
  minDate,
  selectedDates,
  selectedRegions,
  selectedProductLines,
  onDatesChange,
  onRegionsChange,
  onProductLinesChange,
}: FilterbarProps) {
  const toggleRegion = (region: Region) => {
    if (selectedRegions.includes(region)) {
      onRegionsChange(selectedRegions.filter((r) => r !== region))
    } else {
      onRegionsChange([...selectedRegions, region])
    }
  }

  const toggleProductLine = (productLine: ProductLine) => {
    if (selectedProductLines.includes(productLine)) {
      onProductLinesChange(selectedProductLines.filter((p) => p !== productLine))
    } else {
      onProductLinesChange([...selectedProductLines, productLine])
    }
  }

  const regionsDisplayText =
    selectedRegions.length === 0
      ? "未选择"
      : selectedRegions.length === REGIONS.length
        ? "全部地区"
        : `${selectedRegions.length} 个地区`

  const productLinesDisplayText =
    selectedProductLines.length === 0
      ? "未选择"
      : selectedProductLines.length === PRODUCT_LINES.length
        ? "全部产品线"
        : `${selectedProductLines.length} 个产品线`

  return (
    <div className="w-full flex flex-wrap items-center gap-2">
      <DateRangePicker
        value={selectedDates}
        onChange={onDatesChange}
        className="w-full sm:w-fit"
        toDate={maxDate}
        fromDate={minDate}
        align="start"
      />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center justify-between gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none transition hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-50 dark:hover:bg-gray-950/50 sm:w-fit w-full">
            <span className="truncate">
              地区: {regionsDisplayText}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          {REGIONS.map((region) => (
            <DropdownMenuCheckboxItem
              key={region}
              checked={selectedRegions.includes(region)}
              onCheckedChange={() => toggleRegion(region)}
            >
              {regionLabels[region]}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center justify-between gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none transition hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-50 dark:hover:bg-gray-950/50 sm:w-fit w-full">
            <span className="truncate">
              产品线: {productLinesDisplayText}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          {PRODUCT_LINES.map((productLine) => (
            <DropdownMenuCheckboxItem
              key={productLine}
              checked={selectedProductLines.includes(productLine)}
              onCheckedChange={() => toggleProductLine(productLine)}
            >
              {productLineLabels[productLine]}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
