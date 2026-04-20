import { PeriodValue } from "@/app/(main)/overview/page"
import { Badge } from "@/components/Badge"
import { LineChart } from "@/components/LineChart"
import { overviews } from "@/data/overview-data"
import { OverviewData, ProductLine, Region } from "@/data/schema"
import { cx, formatters, percentageFormatter } from "@/lib/utils"
import {
  eachDayOfInterval,
  formatDate,
  interval,
  isWithinInterval,
} from "date-fns"
import { DateRange } from "react-day-picker"
import { getPeriod } from "./DashboardFilterbar"

export type CardProps = {
  title: keyof OverviewData
  type: "currency" | "unit"
  selectedDates: DateRange | undefined
  selectedRegions: Region[]
  selectedProductLines: ProductLine[]
  selectedPeriod: PeriodValue
  isThumbnail?: boolean
}

const formattingMap = {
  currency: formatters.currency,
  unit: formatters.unit,
}

export const getBadgeType = (value: number) => {
  if (value > 0) {
    return "success"
  } else if (value < 0) {
    if (value < -50) {
      return "warning"
    }
    return "error"
  } else {
    return "neutral"
  }
}

function aggregateDataByDate(
  data: OverviewData[],
  title: keyof OverviewData,
): Map<string, number> {
  const aggregated = new Map<string, number>()

  data.forEach((item) => {
    const dateKey = item.date
    const currentValue = aggregated.get(dateKey) || 0
    const itemValue = (item[title] as number) || 0
    aggregated.set(dateKey, currentValue + itemValue)
  })

  return aggregated
}

export function ChartCard({
  title,
  type,
  selectedDates,
  selectedRegions,
  selectedProductLines,
  selectedPeriod,
  isThumbnail,
}: CardProps) {
  const formatter = formattingMap[type]
  const selectedDatesInterval =
    selectedDates?.from && selectedDates?.to
      ? interval(selectedDates.from, selectedDates.to)
      : null
  const allDatesInInterval =
    selectedDates?.from && selectedDates?.to
      ? eachDayOfInterval(interval(selectedDates.from, selectedDates.to))
      : null
  const prevDates = getPeriod(selectedDates)

  const prevDatesInterval =
    prevDates?.from && prevDates?.to
      ? interval(prevDates.from, prevDates.to)
      : null

  const data = overviews
    .filter((overview) => {
      if (selectedDatesInterval) {
        if (!isWithinInterval(overview.date, selectedDatesInterval)) {
          return false
        }
      }
      if (selectedRegions.length > 0) {
        if (!selectedRegions.includes(overview.region)) {
          return false
        }
      }
      if (selectedProductLines.length > 0) {
        if (!selectedProductLines.includes(overview.productLine)) {
          return false
        }
      }
      return true
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const prevData = overviews
    .filter((overview) => {
      if (prevDatesInterval) {
        if (!isWithinInterval(overview.date, prevDatesInterval)) {
          return false
        }
      } else {
        return false
      }
      if (selectedRegions.length > 0) {
        if (!selectedRegions.includes(overview.region)) {
          return false
        }
      }
      if (selectedProductLines.length > 0) {
        if (!selectedProductLines.includes(overview.productLine)) {
          return false
        }
      }
      return true
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const aggregatedData = aggregateDataByDate(data, title)
  const aggregatedPrevData = aggregateDataByDate(prevData, title)

  const chartData = allDatesInInterval
    ?.map((date) => {
      const dateKey = date.toISOString().split("T")[0] + "T00:00:00"
      const prevDate = prevDates?.from
        ? new Date(
            date.getTime() -
              (selectedDates?.from?.getTime() || 0) +
              (prevDates?.from?.getTime() || 0),
          )
        : null
      const prevDateKey = prevDate
        ? prevDate.toISOString().split("T")[0] + "T00:00:00"
        : null

      const value = aggregatedData.get(dateKey) || 0
      const previousValue = prevDateKey
        ? aggregatedPrevData.get(prevDateKey) || 0
        : 0

      return {
        title,
        date: date,
        formattedDate: formatDate(date, "dd/MM/yyyy"),
        value: value > 0 ? value : null,
        previousDate: prevDate,
        previousFormattedDate: prevDate
          ? formatDate(prevDate, "dd/MM/yyyy")
          : null,
        previousValue:
          selectedPeriod !== "no-comparison" && previousValue > 0
            ? previousValue
            : null,
        evolution:
          selectedPeriod !== "no-comparison" && value > 0 && previousValue > 0
            ? (value - previousValue) / previousValue
            : undefined,
      }
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const categories =
    selectedPeriod === "no-comparison" ? ["value"] : ["value", "previousValue"]
  const value =
    chartData?.reduce((acc, item) => acc + (item.value || 0), 0) || 0
  const previousValue =
    chartData?.reduce((acc, item) => acc + (item.previousValue || 0), 0) || 0
  const evolution =
    selectedPeriod !== "no-comparison" && previousValue > 0
      ? (value - previousValue) / previousValue
      : 0

  return (
    <div className={cx("transition")}>
      <div className="flex items-center justify-between gap-x-2">
        <div className="flex items-center gap-x-2">
          <dt className="font-bold text-gray-900 sm:text-sm dark:text-gray-50">
            {title}
          </dt>
          {selectedPeriod !== "no-comparison" && previousValue > 0 && (
            <Badge variant={getBadgeType(evolution)}>
              {percentageFormatter(evolution)}
            </Badge>
          )}
        </div>
      </div>
      <div className="mt-2 flex items-baseline justify-between">
        <dd className="text-xl text-gray-900 dark:text-gray-50">
          {formatter(value)}
        </dd>
        {selectedPeriod !== "no-comparison" && previousValue > 0 && (
          <dd className="text-sm text-gray-500">
            from {formatter(previousValue)}
          </dd>
        )}
      </div>
      <LineChart
        className="mt-6 h-32"
        data={chartData || []}
        index="formattedDate"
        colors={["indigo", "gray"]}
        startEndOnly={true}
        valueFormatter={(value) => formatter(value as number)}
        showYAxis={false}
        showLegend={false}
        categories={categories}
        showTooltip={isThumbnail ? false : true}
        autoMinValue
      />
    </div>
  )
}
