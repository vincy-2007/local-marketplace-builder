import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-primary-deep text-primary-deep-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="font-bold">vexora — buy and sell near you</p>
        <div className="flex gap-5">
          <Link to="/search" className="hover:underline">
            Browse ads
          </Link>
          <Link to="/post" className="hover:underline">
            Post an ad
          </Link>
          <Link to="/wishlist" className="hover:underline">
            Wishlist
          </Link>
        </div>
      </div>
    </footer>
  );
}
