import cars from "@/assets/cat-cars.webp.asset.json";
import bikes from "@/assets/cat-bikes.webp.asset.json";
import properties from "@/assets/cat-properties.webp.asset.json";
import electronics from "@/assets/cat-electronics.webp.asset.json";
import mobiles from "@/assets/cat-mobiles.webp.asset.json";
import jobs from "@/assets/cat-jobs.webp.asset.json";
import furniture from "@/assets/cat-furniture.webp.asset.json";
import fashion from "@/assets/cat-fashion.webp.asset.json";
import pets from "@/assets/cat-pets.webp.asset.json";
import hobbies from "@/assets/cat-hobbies.webp.asset.json";

export const CATEGORIES = [
  { slug: "cars", label: "Cars", image: cars.url },
  { slug: "bikes", label: "Bikes", image: bikes.url },
  { slug: "properties", label: "Properties", image: properties.url },
  { slug: "electronics", label: "Electronics & Appliances", image: electronics.url },
  { slug: "mobiles", label: "Mobiles", image: mobiles.url },
  { slug: "jobs", label: "Jobs", image: jobs.url },
  { slug: "furniture", label: "Furniture", image: furniture.url },
  { slug: "fashion", label: "Fashion", image: fashion.url },
  { slug: "pets", label: "Pets", image: pets.url },
  { slug: "hobbies", label: "Books, Sports & Hobbies", image: hobbies.url },
];

export const CITIES = [
  "Ahmedabad",
  "Bengaluru",
  "Chennai",
  "Coimbatore",
  "Delhi",
  "Hyderabad",
  "Jaipur",
  "Kochi",
  "Kolkata",
  "Lucknow",
  "Madurai",
  "Mumbai",
  "Pune",
];

export const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like new" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

export function conditionLabel(value: string | null): string | null {
  return CONDITIONS.find((c) => c.value === value)?.label ?? null;
}

export function categoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

const priceFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatPrice(rupees: number): string {
  return priceFormat.format(rupees);
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});

export function formatPosted(iso: string): string {
  return dateFormat.format(new Date(iso));
}
