const fs = require("fs")
const path = require("path")

const REGIONS = ["CN", "US", "EU", "JP", "KR"]
const PRODUCT_LINES = ["Cloud", "OnPrem", "API", "Mobile"]

const REGION_WEIGHTS = {
  CN: 0.35,
  US: 0.3,
  EU: 0.2,
  JP: 0.1,
  KR: 0.05,
}

const PRODUCT_LINE_WEIGHTS = {
  Cloud: 0.5,
  OnPrem: 0.25,
  API: 0.15,
  Mobile: 0.1,
}

function getRandomElement(array, weights = null) {
  if (weights) {
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0)
    let random = Math.random() * totalWeight
    for (const item of array) {
      if (random < weights[item]) return item
      random -= weights[item]
    }
    return array[array.length - 1]
  }
  return array[Math.floor(Math.random() * array.length)]
}

function generateRandomData(
  previousValue,
  min,
  max,
  variance,
  isWeekend,
  weekendReduction,
  momentum,
) {
  let drift = (Math.random() - 0.5) * 2 * variance
  drift += momentum

  let randomValue = previousValue * (1 + drift)

  if (randomValue < min) {
    randomValue = min + (min - randomValue) * 0.2
  } else if (randomValue > max) {
    randomValue = max - (randomValue - max) * 0.2
  }

  if (isWeekend && weekendReduction) {
    const reductionFactor = 1 - (Math.random() * 0.15 + 0.1)
    randomValue *= reductionFactor
  }

  momentum = drift * 0.5

  return {
    value: Math.round(randomValue),
    momentum,
  }
}

function getRegionMultiplier(region) {
  const multipliers = {
    CN: 1.2,
    US: 1.0,
    EU: 0.8,
    JP: 0.6,
    KR: 0.4,
  }
  return multipliers[region] || 1
}

function getProductLineMultiplier(productLine) {
  const multipliers = {
    Cloud: 1.5,
    OnPrem: 1.0,
    API: 0.7,
    Mobile: 0.5,
  }
  return multipliers[productLine] || 1
}

function generateData(startDate, endDate, categories) {
  const overviews = []
  let currentDate = new Date(startDate)
  const endDateObj = new Date(endDate)

  const stateByKey = {}
  REGIONS.forEach((region) => {
    PRODUCT_LINES.forEach((productLine) => {
      const key = `${region}-${productLine}`
      stateByKey[key] = {
        previousValues: {},
        momenta: {},
      }
      categories.forEach((category) => {
        const regionMultiplier = getRegionMultiplier(region)
        const productLineMultiplier = getProductLineMultiplier(productLine)
        stateByKey[key].previousValues[category.name] =
          ((category.min + category.max) / 2) *
          regionMultiplier *
          productLineMultiplier
        stateByKey[key].momenta[category.name] = 0
      })
    })
  })

  while (currentDate <= endDateObj) {
    const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6

    REGIONS.forEach((region) => {
      PRODUCT_LINES.forEach((productLine) => {
        const key = `${region}-${productLine}`
        const state = stateByKey[key]

        const dataEntry = {
          date: currentDate.toISOString().split("T")[0] + "T00:00:00",
          region,
          productLine,
        }

        categories.forEach((category) => {
          const result = generateRandomData(
            state.previousValues[category.name],
            category.min *
            getRegionMultiplier(region) *
            getProductLineMultiplier(productLine),
            category.max *
            getRegionMultiplier(region) *
            getProductLineMultiplier(productLine),
            category.variance,
            isWeekend,
            category.weekendReduction,
            state.momenta[category.name],
          )
          dataEntry[category.name] = result.value
          state.previousValues[category.name] = result.value
          state.momenta[category.name] = result.momentum
        })

        overviews.push(dataEntry)
      })
    })

    currentDate.setDate(currentDate.getDate() + 1)
  }

  return overviews
}

const categories = [
  {
    name: "Rows written",
    min: 2500,
    max: 3700,
    variance: 0.01,
    weekendReduction: false,
  },
  {
    name: "Rows read",
    min: 18000,
    max: 28000,
    variance: 0.03,
    weekendReduction: false,
  },
  {
    name: "Queries",
    min: 478,
    max: 612,
    variance: 0.01,
    weekendReduction: true,
  },
  {
    name: "Payments completed",
    min: 80,
    max: 125,
    variance: 0.5,
    weekendReduction: true,
  },
  {
    name: "Sign ups",
    min: 60,
    max: 80,
    variance: 0.5,
    weekendReduction: true,
  },
  {
    name: "Logins",
    min: 844,
    max: 2048,
    variance: 0.2,
    weekendReduction: false,
  },
]

const startDate = "2023-01-01"
const endDate = "2024-05-17"

const overviews = generateData(startDate, endDate, categories)

const dataString = `import { OverviewData } from "./schema";

export const overviews: OverviewData[] = ${JSON.stringify(overviews, null, 2)};
`

const outputPath = path.join(__dirname, "overview-data.ts")

fs.writeFile(outputPath, dataString, (err) => {
  if (err) throw err
  console.log(`Data has been written to ${outputPath}`)
})
