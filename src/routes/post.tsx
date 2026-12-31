import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthButtons } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, CITIES, CONDITIONS } from "@/lib/categories";
import { adSchema, MAX_PHOTOS, photoProblem } from "@/lib/post-ad";

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

export const Route = createFileRoute("/post")({
  head: () => ({
    meta: [
      { title: "Post your ad — Vexora" },
      { name: "description", content: "Sell your car, phone, furniture or anything else. Post a free ad on Vexora." },
      { property: "og:title", content: "Post your ad — Vexora" },
      { property: "og:description", content: "Post a free ad on Vexora in a minute." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PostPage,
});

function PostPage() {
  const { data: session } = lovable.auth.useSession();
  const user = session?.user;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-extrabold tracking-tight">Post your ad</h1>
      {user ? (
        <PostForm userId={user.id} defaultName={user.name ?? ""} />
      ) : (
        <div className="mt-6 rounded-xl border border-dashed p-10">
          <p className="mb-4 font-semibold">Log in or create a free account to post an ad.</p>
          <AuthButtons callbackURL="/post" />
        </div>
      )}
    </div>
  );
}

function PostForm({ userId, defaultName }: { userId: string; defaultName: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [condition, setCondition] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const post = useMutation({
    mutationFn: async (form: FormData) => {
      const parsed = adSchema.safeParse({
        title: form.get("title"),
        category,
        price: form.get("price"),
        city,
        description: form.get("description"),
        sellerName: form.get("sellerName"),
        phone: form.get("phone"),
        condition,
        brand: form.get("brand"),
        model: form.get("model"),
        year: form.get("year"),
      });
      const files = form.getAll("photo").filter((f): f is File => f instanceof File && f.size > 0);
      const found: Record<string, string> = {};
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const field = String(issue.path[0] ?? "form");
          found[field] ??= issue.message;
        }
      }
      const problem = photoProblem(files);
      if (problem) found["photo"] = problem;
      setErrors(found);
      if (!parsed.success || Object.keys(found).length > 0) throw new Error("Please fix the highlighted fields");

      const imageUrls: string[] = [];
      for (const file of files) {
        const extension = file.name.includes(".") ? file.name.split(".").pop() : "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${extension}`;
        const upload = await supabase.storage.from("listing-photos").upload(path, file, { contentType: file.type });
        if (upload.error) throw new Error("The photo could not be uploaded. Please try again.");
        const signed = await supabase.storage.from("listing-photos").createSignedUrl(path, TEN_YEARS);
        if (signed.error) throw new Error("The photo could not be saved. Please try again.");
        imageUrls.push(signed.data.signedUrl);
      }

      const { data, error } = await supabase
        .from("listings")
        .insert({
          user_id: userId,
          title: parsed.data.title,
          category: parsed.data.category,
          price_inr: parsed.data.price,
          city: parsed.data.city,
          description: parsed.data.description,
          seller_name: parsed.data.sellerName,
          phone: parsed.data.phone || null,
          image_url: imageUrls[0] ?? null,
          image_urls: imageUrls,
          condition: parsed.data.condition || null,
          brand: parsed.data.brand || null,
          model: parsed.data.model || null,
          year: parsed.data.year ? Number(parsed.data.year) : null,
        })
        .select("id")
        .single();
      if (error) throw new Error("Your ad could not be posted. Please try again.");
      return data.id;
    },
    onSuccess: async (id) => {
      toast.success("Your ad is live");
      await queryClient.invalidateQueries({ queryKey: ["listings"] });
      void queryClient.invalidateQueries({ queryKey: ["my-ads"] });
      void navigate({ to: "/item/$id", params: { id } });
    },
    onError: (error) => toast.error(error.message),
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    post.mutate(new FormData(event.currentTarget));
  };

  const fieldError = (name: string) =>
    errors[name] ? (
      <p role="alert" className="text-sm text-destructive">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5 rounded-2xl border bg-card p-6">
      <div className="space-y-2">
        <Label htmlFor="title">Ad title</Label>
        <Input id="title" name="title" placeholder="e.g. Maruti Swift 2019, petrol, single owner" />
        {fieldError("title")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="category" className="w-full">
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.slug} value={c.slug}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldError("category")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Select value={city} onValueChange={setCity}>
            <SelectTrigger id="city" className="w-full">
              <SelectValue placeholder="Choose a city" />
            </SelectTrigger>
            <SelectContent>
              {CITIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldError("city")}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="price">Price (₹)</Label>
        <Input id="price" name="price" inputMode="numeric" placeholder="e.g. 25000" />
        {fieldError("price")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="condition">Condition (optional)</Label>
          <Select value={condition} onValueChange={setCondition}>
            <SelectTrigger id="condition" className="w-full">
              <SelectValue placeholder="Choose a condition" />
            </SelectTrigger>
            <SelectContent>
              {CONDITIONS.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldError("condition")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="year">Year (optional)</Label>
          <Input id="year" name="year" inputMode="numeric" placeholder="e.g. 2021" />
          {fieldError("year")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="brand">Brand (optional)</Label>
          <Input id="brand" name="brand" placeholder="e.g. Maruti Suzuki" />
          {fieldError("brand")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="model">Model (optional)</Label>
          <Input id="model" name="model" placeholder="e.g. Swift VXI" />
          {fieldError("model")}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={5} placeholder="Condition, age, reason for selling…" />
        {fieldError("description")}
      </div>

      <div className="space-y-2">
        <Label htmlFor="photo">Photos</Label>
        <Input id="photo" name="photo" type="file" accept="image/*" multiple />
        <p className="text-xs text-muted-foreground">
          Up to {MAX_PHOTOS} photos, 5 MB each. Show the front, back and sides. The first photo is the cover.
        </p>
        {fieldError("photo")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sellerName">Your name</Label>
          <Input id="sellerName" name="sellerName" defaultValue={defaultName} />
          {fieldError("sellerName")}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Mobile number</Label>
          <Input id="phone" name="phone" inputMode="tel" placeholder="10 digits" />
          <p className="text-xs text-muted-foreground">Shown on your ad so buyers can call you.</p>
          {fieldError("phone")}
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full font-bold" disabled={post.isPending}>
        {post.isPending ? "Posting…" : "Post ad"}
      </Button>
    </form>
  );
}
