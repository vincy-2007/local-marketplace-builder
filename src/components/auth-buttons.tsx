import { SignInButton, SignUpButton } from "@lovable.dev/lovable-auth-js";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";

export function AuthButtons({ callbackURL = "/", compact = false }: { callbackURL?: string; compact?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const shared = {
    client: lovable.auth,
    callbackURL,
    errorCallbackURL: "/sign-in",
    locale: "en",
    onSignedIn: () => {
      void router.invalidate();
    },
    onError: (e: unknown) => setError(e instanceof Error ? e.message : "Sign-in could not start"),
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-2">
        <SignInButton {...shared}>
          <Button variant="ghost" size={compact ? "sm" : "default"} className="font-semibold">
            Login
          </Button>
        </SignInButton>
        <SignUpButton {...shared}>
          <Button variant="outline" size={compact ? "sm" : "default"} className="font-semibold">
            Create account
          </Button>
        </SignUpButton>
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
