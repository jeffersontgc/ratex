import { z } from 'zod'

export const FrankfurterRateItemSchema = z.object({
  date: z.string(),
  base: z.string(),
  quote: z.string(),
  rate: z.number(),
})

export type FrankfurterRateItem = z.infer<typeof FrankfurterRateItemSchema>

export const FrankfurterRatesResponseSchema = z.array(FrankfurterRateItemSchema)

export type FrankfurterRatesResponse = z.infer<typeof FrankfurterRatesResponseSchema>

export const RatesDictionarySchema = z.record(z.string(), z.number())

export type RatesDictionary = z.infer<typeof RatesDictionarySchema>

export const NormalizedRatesSchema = z.object({
  base: z.string(),
  date: z.string(),
  rates: RatesDictionarySchema,
})

export type NormalizedRates = z.infer<typeof NormalizedRatesSchema>

export const ServiceErrorSchema = z.object({
  message: z.string(),
  statusCode: z.number().optional(),
})

export type ServiceError = z.infer<typeof ServiceErrorSchema>
