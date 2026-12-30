import { z } from "zod";

import { CATEGORIES, CITIES } from "@/lib/categories";

// What a seller must fill in before an ad can be posted.
export const adSchema = z.object({
  title: z.string().trim().min(5, "Write a title of at least 5 characters").max(100, "Keep the title under 100 characters"),
  category: z.string().refine((v) => CATEGORIES.some((c) => c.slug === v), "Choose a category"),
  price: z.coerce
    .number({ message: "Enter a price in rupees" })
    .int("Enter a whole number of rupees")
    .min(0, "The price cannot be negative")
    .max(2_000_000_000, "That price is too high"),
  city: z.string().refine((v) => CITIES.includes(v), "Choose a city"),
  description: z.string().trim().max(2000, "Keep the description under 2000 characters"),
  sellerName: z.string().trim().min(2, "Enter your name").max(60, "Keep the name under 60 characters"),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[6-9]\d{9}$/.test(v), "Enter a 10-digit Indian mobile number, or leave it empty"),
});
