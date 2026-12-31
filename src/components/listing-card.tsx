import { Link } from "@tanstack/react-router";
import { Heart, ImageOff } from "lucide-react";

import { useFavorites } from "@/hooks/use-favorites";
import { formatPosted, formatPrice } from "@/lib/categories";
import type { ListingSummary } from "@/lib/listings";
import { cn } from "@/lib/utils";

export function ListingGrid({ listings, priorityCount = 0 }: { listings: ListingSummary[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing, index) => (
        <ListingCard key={listing.id} listing={listing} priority={index < priorityCount} />
      ))}
    </div>
  );
}

export function ListingCard({ listing, priority = false }: { listing: ListingSummary; priority?: boolean }) {
  const favorites = useFavorites();
  const saved = favorites.isSaved(listing.id);

  return (
    <article className="group relative overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg">
      <Link to="/item/$id" params={{ id: listing.id }} className="block">
        <div className="aspect-4/3 overflow-hidden bg-muted">
          {listing.image_url ? (
            <img
              src={listing.image_url}
              alt={listing.title}
              loading={priority ? "eager" : "lazy"}
              className="size-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ImageOff className="size-8" />
            </div>
          )}
        </div>
        <div className="space-y-1 p-4">
          <p className="text-xl font-extrabold">{formatPrice(listing.price_inr)}</p>
          <h3 className="line-clamp-2 min-h-12 text-base font-semibold">{listing.title}</h3>
          <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">{listing.description}</p>
          <p className="flex justify-between gap-2 pt-1 text-xs text-muted-foreground">
            <span className="truncate">{listing.city}</span>
            <span className="shrink-0">{formatPosted(listing.created_at)}</span>
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => favorites.toggle(listing.id)}
        aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        aria-pressed={saved}
        className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-card/90 shadow-sm transition-colors hover:bg-card"
      >
        <Heart className={cn("size-5", saved ? "fill-primary text-primary" : "text-foreground")} />
      </button>
    </article>
  );
}
