"use client"

import { PRODUCT_LINES, ProductLine, Region, REGIONS } from "@/data/schema"
import { format, parseISO } from "date-fns"
import { useRouter, useSearchParams } from "next/navigation"
import React from "react"
import { DateRange } from "react-day-picker"

export type FilterState = {
    dateRange: DateRange | undefined
    regions: Region[]
    productLines: ProductLine[]
}

function parseDateRange(params: URLSearchParams): DateRange | undefined {
    const from = params.get("from")
    const to = params.get("to")

    if (!from && !to) return undefined

    return {
        from: from ? parseISO(from) : undefined,
        to: to ? parseISO(to) : undefined,
    }
}

function parseRegions(params: URLSearchParams): Region[] {
    const regions = params.get("regions")
    if (!regions) return [...REGIONS]

    const parsed = regions.split(",")
    return parsed.filter((r): r is Region => REGIONS.includes(r as Region))
}

function parseProductLines(params: URLSearchParams): ProductLine[] {
    const productLines = params.get("productLines")
    if (!productLines) return [...PRODUCT_LINES]

    const parsed = productLines.split(",")
    return parsed.filter((p): p is ProductLine =>
        PRODUCT_LINES.includes(p as ProductLine),
    )
}

function filtersToURL(
    filters: FilterState,
    searchParams: URLSearchParams,
): string | null {
    const params = new URLSearchParams()

    if (filters.dateRange?.from) {
        params.set("from", format(filters.dateRange.from, "yyyy-MM-dd"))
    }
    if (filters.dateRange?.to) {
        params.set("to", format(filters.dateRange.to, "yyyy-MM-dd"))
    }

    if (filters.regions.length > 0 && filters.regions.length < REGIONS.length) {
        params.set("regions", filters.regions.join(","))
    }

    if (
        filters.productLines.length > 0 &&
        filters.productLines.length < PRODUCT_LINES.length
    ) {
        params.set("productLines", filters.productLines.join(","))
    }

    const newQueryString = params.toString()
    const currentQueryString = searchParams.toString()

    if (newQueryString === currentQueryString) {
        return null
    }

    return newQueryString ? `?${newQueryString}` : window.location.pathname
}

export function useDashboardFilters(): {
    filters: FilterState
    setDateRange: (range: DateRange | undefined) => void
    toggleRegion: (region: Region) => void
    toggleProductLine: (productLine: ProductLine) => void
    setRegions: (regions: Region[]) => void
    setProductLines: (productLines: ProductLine[]) => void
} {
    const router = useRouter()
    const searchParams = useSearchParams()

    const [filters, setFilters] = React.useState<FilterState>(() => ({
        dateRange: parseDateRange(searchParams),
        regions: parseRegions(searchParams),
        productLines: parseProductLines(searchParams),
    }))

    const isUpdatingFromURL = React.useRef(false)

    React.useEffect(() => {
        if (isUpdatingFromURL.current) {
            return
        }

        const newFilters: FilterState = {
            dateRange: parseDateRange(searchParams),
            regions: parseRegions(searchParams),
            productLines: parseProductLines(searchParams),
        }

        const dateRangeChanged =
            JSON.stringify(newFilters.dateRange) !==
            JSON.stringify(filters.dateRange)
        const regionsChanged =
            JSON.stringify(newFilters.regions) !==
            JSON.stringify(filters.regions)
        const productLinesChanged =
            JSON.stringify(newFilters.productLines) !==
            JSON.stringify(filters.productLines)

        if (dateRangeChanged || regionsChanged || productLinesChanged) {
            isUpdatingFromURL.current = true
            setFilters(newFilters)
            setTimeout(() => {
                isUpdatingFromURL.current = false
            }, 0)
        }
    }, [searchParams])

    React.useEffect(() => {
        if (isUpdatingFromURL.current) {
            return
        }

        const url = filtersToURL(filters, searchParams)
        if (url) {
            router.replace(url, { scroll: false })
        }
    }, [filters])

    const setDateRange = React.useCallback(
        (range: DateRange | undefined) => {
            setFilters((prev) => ({ ...prev, dateRange: range }))
        },
        [],
    )

    const toggleRegion = React.useCallback(
        (region: Region) => {
            setFilters((prev) => {
                const newRegions = prev.regions.includes(region)
                    ? prev.regions.filter((r) => r !== region)
                    : [...prev.regions, region]

                return { ...prev, regions: newRegions }
            })
        },
        [],
    )

    const toggleProductLine = React.useCallback(
        (productLine: ProductLine) => {
            setFilters((prev) => {
                const newProductLines = prev.productLines.includes(productLine)
                    ? prev.productLines.filter((p) => p !== productLine)
                    : [...prev.productLines, productLine]

                return { ...prev, productLines: newProductLines }
            })
        },
        [],
    )

    const setRegions = React.useCallback(
        (regions: Region[]) => {
            setFilters((prev) => ({ ...prev, regions }))
        },
        [],
    )

    const setProductLines = React.useCallback(
        (productLines: ProductLine[]) => {
            setFilters((prev) => ({ ...prev, productLines }))
        },
        [],
    )

    return {
        filters,
        setDateRange,
        toggleRegion,
        toggleProductLine,
        setRegions,
        setProductLines,
    }
}
