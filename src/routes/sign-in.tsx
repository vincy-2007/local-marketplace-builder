import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { AuthButtons } from "@/components/auth-buttons";
import { lovable } from "@/integrations/lovable-client";

const searchSchema = z.object({
  error: z.string().optional(),
  error_description: z.string().optional(),
});

export const Route = createFileRoute("/sign-in")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Log in — Vexora" },
      { name: "description", content: "Log in or create a Vexora account to post ads and save favourites." },
      { property: "og:title", content: "Log in — Vexora" },
      { property: "og:description", content: "Log in or create a Vexora account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const search = Route.useSearch();
  const { data: session } = lovable.auth.useSession();

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border bg-card p-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Log in to Vexora</h1>
        {search.error && (
          <p role="alert" className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            Sign-in did not complete. {search.error_description ?? "Please try again."}
          </p>
        )}
        {session ? (
          <p className="mt-4 text-muted-foreground">
            You are logged in.{" "}
            <Link to="/" className="font-semibold text-primary hover:underline">
              Go to the home page
            </Link>
          </p>
        ) : (
          <>
            <p className="mb-5 mt-2 text-muted-foreground">
              Post ads and save the ones you like with a free account.
            </p>
            <AuthButtons />
          </>
        )}
      </div>
    </div>
  );
}
