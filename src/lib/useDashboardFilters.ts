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

    const updateURL = React.useCallback(
        (newFilters: FilterState) => {
            const params = new URLSearchParams()

            if (newFilters.dateRange?.from) {
                params.set("from", format(newFilters.dateRange.from, "yyyy-MM-dd"))
            }
            if (newFilters.dateRange?.to) {
                params.set("to", format(newFilters.dateRange.to, "yyyy-MM-dd"))
            }

            if (newFilters.regions.length > 0 && newFilters.regions.length < REGIONS.length) {
                params.set("regions", newFilters.regions.join(","))
            }

            if (
                newFilters.productLines.length > 0 &&
                newFilters.productLines.length < PRODUCT_LINES.length
            ) {
                params.set("productLines", newFilters.productLines.join(","))
            }

            const queryString = params.toString()
            const url = queryString ? `?${queryString}` : window.location.pathname
            router.replace(url, { scroll: false })
        },
        [router],
    )

    const setDateRange = React.useCallback(
        (range: DateRange | undefined) => {
            setFilters((prev) => {
                const newFilters = { ...prev, dateRange: range }
                updateURL(newFilters)
                return newFilters
            })
        },
        [updateURL],
    )

    const toggleRegion = React.useCallback(
        (region: Region) => {
            setFilters((prev) => {
                const newRegions = prev.regions.includes(region)
                    ? prev.regions.filter((r) => r !== region)
                    : [...prev.regions, region]

                const newFilters = { ...prev, regions: newRegions }
                updateURL(newFilters)
                return newFilters
            })
        },
        [updateURL],
    )

    const toggleProductLine = React.useCallback(
        (productLine: ProductLine) => {
            setFilters((prev) => {
                const newProductLines = prev.productLines.includes(productLine)
                    ? prev.productLines.filter((p) => p !== productLine)
                    : [...prev.productLines, productLine]

                const newFilters = { ...prev, productLines: newProductLines }
                updateURL(newFilters)
                return newFilters
            })
        },
        [updateURL],
    )

    const setRegions = React.useCallback(
        (regions: Region[]) => {
            setFilters((prev) => {
                const newFilters = { ...prev, regions }
                updateURL(newFilters)
                return newFilters
            })
        },
        [updateURL],
    )

    const setProductLines = React.useCallback(
        (productLines: ProductLine[]) => {
            setFilters((prev) => {
                const newFilters = { ...prev, productLines }
                updateURL(newFilters)
                return newFilters
            })
        },
        [updateURL],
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
