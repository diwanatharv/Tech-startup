import { CONTAINER_TYPES } from "@packing-app/types";
import { z } from "zod";

const positiveFinite = z.coerce
  .number({ invalid_type_error: "Must be a number" })
  .positive("Must be greater than 0")
  .lt(10000, "Must be under 10,000 cm");

export const calculatorFormSchema = z.object({
  l: positiveFinite,
  w: positiveFinite,
  h: positiveFinite,
  qty: z.coerce
    .number()
    .int("Must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(100000, "Quantity must be 100,000 or less"),
  container: z.enum(CONTAINER_TYPES),
  units: z.enum(["cm", "in"]).default("cm"),
});

export type CalculatorFormValues = z.infer<typeof calculatorFormSchema>;
