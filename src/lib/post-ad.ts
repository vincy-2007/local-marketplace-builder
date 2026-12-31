import { z } from "zod";

import { CATEGORIES, CITIES, CONDITIONS } from "@/lib/categories";

// What a seller must fill in before an ad can be posted.
export const MAX_PHOTOS = 8;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** The problem with the chosen photos, or null when they can be uploaded. */
export function photoProblem(files: { type: string; size: number }[]): string | null {
  if (files.length > MAX_PHOTOS) return `Choose up to ${MAX_PHOTOS} photos`;
  if (files.some((f) => !f.type.startsWith("image/"))) return "Choose image files only";
  if (files.some((f) => f.size > MAX_PHOTO_BYTES)) return "Each photo must be smaller than 5 MB";
  return null;
}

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
  // Optional key details shown on the ad.
  condition: z
    .string()
    .default("")
    .refine((v) => v === "" || CONDITIONS.some((c) => c.value === v), "Choose a condition"),
  brand: z.string().trim().max(60, "Keep the brand under 60 characters").default(""),
  model: z.string().trim().max(60, "Keep the model under 60 characters").default(""),
  year: z
    .string()
    .trim()
    .default("")
    .refine(
      (v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1950 && Number(v) <= new Date().getFullYear() + 1),
      "Enter a year like 2021, or leave it empty",
    ),
});
