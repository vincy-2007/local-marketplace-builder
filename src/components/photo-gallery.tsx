import { ImageOff, Maximize2 } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Follows which photo a carousel is showing. */
function useSelected(api: CarouselApi | undefined) {
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    if (!api) return;
    const update = () => setSelected(api.selectedScrollSnap());
    update();
    api.on("select", update);
    return () => {
      api.off("select", update);
    };
  }, [api]);
  return selected;
}

export function PhotoGallery({ photos, title }: { photos: string[]; title: string }) {
  const [api, setApi] = useState<CarouselApi>();
  const [fullApi, setFullApi] = useState<CarouselApi>();
  const [fullOpen, setFullOpen] = useState(false);
  const selected = useSelected(api);
  const fullSelected = useSelected(fullApi);
  const many = photos.length > 1;

  if (photos.length === 0) {
    return (
      <div className="flex aspect-4/3 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <ImageOff className="size-12" />
      </div>
    );
  }

  const closeFull = (open: boolean) => {
    setFullOpen(open);
    // Return to the photo the visitor was looking at full screen.
    if (!open) api?.scrollTo(fullSelected, true);
  };

  return (
    <section aria-label="Photos" className="space-y-3">
      <Carousel setApi={setApi} className="overflow-hidden rounded-2xl bg-muted">
        <CarouselContent className="ml-0">
          {photos.map((photo, index) => (
            <CarouselItem key={photo} className="pl-0">
              <button
                type="button"
                onClick={() => setFullOpen(true)}
                aria-label={`Open photo ${index + 1} of ${photos.length} full screen`}
                className="relative block aspect-4/3 w-full cursor-zoom-in sm:aspect-16/10"
              >
                <img
                  src={photo}
                  alt={many ? `${title}, photo ${index + 1}` : title}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  loading={index === 0 ? "eager" : "lazy"}
                  className="absolute inset-0 size-full object-contain"
                />
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
        {many && (
          <>
            <CarouselPrevious className="left-3 size-10 bg-card/90" />
            <CarouselNext className="right-3 size-10 bg-card/90" />
          </>
        )}
        <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-card/90 px-3 py-1 text-xs font-semibold text-card-foreground shadow-sm">
          <Maximize2 className="size-3.5" />
          {selected + 1} / {photos.length}
        </div>
      </Carousel>

      {many && (
        <ul className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((photo, index) => (
            <li key={photo} className="shrink-0">
              <button
                type="button"
                onClick={() => api?.scrollTo(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-current={index === selected}
                className={cn(
                  "block size-16 overflow-hidden rounded-lg border-2 bg-muted sm:size-20",
                  index === selected ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <img src={photo} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={fullOpen} onOpenChange={closeFull}>
        <DialogContent className="h-dvh w-screen max-w-none gap-0 rounded-none border-0 bg-background p-0 sm:max-w-none sm:rounded-none">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only">
            Photo {fullSelected + 1} of {photos.length}
          </DialogDescription>
          <Carousel setApi={setFullApi} opts={{ startIndex: selected }} className="h-dvh">
            <CarouselContent className="ml-0">
              {photos.map((photo, index) => (
                <CarouselItem key={photo} className="flex h-dvh items-center justify-center pl-0">
                  <img
                    src={photo}
                    alt={many ? `${title}, photo ${index + 1}` : title}
                    className="max-h-full max-w-full object-contain"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            {many && (
              <>
                <CarouselPrevious className="left-3 size-11 bg-card/90" />
                <CarouselNext className="right-3 size-11 bg-card/90" />
              </>
            )}
            <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-card/90 px-3 py-1 text-sm font-semibold text-card-foreground shadow-sm">
              {fullSelected + 1} / {photos.length}
            </p>
          </Carousel>
        </DialogContent>
      </Dialog>
    </section>
  );
}
