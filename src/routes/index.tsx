import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { ListingGrid } from "@/components/listing-card";
import { CATEGORIES } from "@/lib/categories";
import { listingsQuery } from "@/lib/listings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vexora — Buy and sell cars, phones, furniture and more" },
      {
        name: "description",
        content:
          "Browse fresh ads near you or post your own for free on Vexora, the classifieds marketplace for India.",
      },
      { property: "og:title", content: "Vexora — Buy and sell near you" },
      {
        property: "og:description",
        content: "Browse fresh ads near you or post your own for free.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(listingsQuery()),
  errorComponent: () => (
    <p className="mx-auto max-w-7xl px-4 py-16 text-center text-muted-foreground">
      The ads could not be loaded. Please refresh the page.
    </p>
  ),
  notFoundComponent: () => (
    <p className="mx-auto max-w-7xl px-4 py-16 text-center text-muted-foreground">Page not found.</p>
  ),
  component: Index,
});

function Index() {
  const { data: listings } = useSuspenseQuery(listingsQuery());

  return (
    <div className="mx-auto max-w-7xl px-4">
      <section className="relative mt-4 overflow-hidden rounded-2xl bg-linear-to-br from-primary-deep to-banner-end px-6 py-12 text-center text-primary-deep-foreground sm:py-16">
        <div className="pointer-events-none absolute -left-10 -top-10 size-48 rounded-full border-2 border-highlight/50" />
        <div className="pointer-events-none absolute -left-4 -top-4 size-48 rounded-full border-2 border-highlight/30" />
        <div className="pointer-events-none absolute -bottom-16 -right-8 size-64 rounded-full border-2 border-highlight/40" />
        <h1 className="relative mx-auto max-w-2xl text-3xl font-extrabold italic tracking-tight sm:text-5xl">
          GOT SOMETHING TO SELL?
        </h1>
        <p className="relative mx-auto mt-3 max-w-xl text-primary-deep-foreground/85">
          Post your ad in a minute and reach buyers in your city. It's free.
        </p>
        <Link
          to="/post"
          className="relative mt-6 inline-flex items-center gap-1 rounded-full bg-highlight px-6 py-3 text-sm font-extrabold tracking-wide text-highlight-foreground transition-transform hover:-translate-y-0.5"
        >
          <Plus className="size-4" strokeWidth={3} />
          POST YOUR AD
        </Link>
      </section>

      <section aria-label="Browse categories" className="mt-10">
        <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-5">
          {CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link
                to="/search"
                search={{ category: category.slug }}
                className="group flex flex-col items-center gap-2 text-center"
              >
                <span className="flex aspect-square w-full max-w-36 items-center justify-center overflow-hidden rounded-2xl bg-tile transition-shadow group-hover:shadow-md">
                  <img
                    src={category.image}
                    alt=""
                    width={400}
                    height={400}
                    className="size-full object-cover mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                  />
                </span>
                <span className="text-sm font-semibold group-hover:text-primary">{category.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight">Fresh recommendations</h2>
        {listings.length > 0 ? (
          <ListingGrid listings={listings} />
        ) : (
          <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
            No ads yet. Be the first to post one.
          </p>
        )}
      </section>
    </div>
  );
}
