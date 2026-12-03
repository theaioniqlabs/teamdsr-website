import { useEffect, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { InfiniteSlider } from "@/components/ui/infinite-slider";
import { cn } from "@/lib/utils";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function TestimonialsCard({ item, className, ...props }) {
  const { quote, name, role } = item;
  return (
    <figure
      className={cn(
        "w-full max-w-xs rounded-3xl border bg-card p-8 shadow-lg shadow-foreground/10",
        className
      )}
      {...props}
    >
      <blockquote className="text-sm leading-relaxed text-card-foreground">{quote}</blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <Avatar size="lg" className="bg-accent text-accent-foreground">
          <AvatarFallback className="bg-accent text-sm font-medium text-accent-foreground">
            {name.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-medium text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{role}</p>
        </div>
      </figcaption>
    </figure>
  );
}

export function TestimonialsSection({ items = [] }) {
  const reduced = useReducedMotion();
  const firstColumn = items.slice(0, 3);
  const secondColumn = items.slice(3, 6);
  const thirdColumn = items.slice(6, 9);

  return (
    <div
      className={cn(
        "mt-2 flex justify-center gap-3",
        !reduced &&
          "max-h-[40rem] overflow-hidden mask-[linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]"
      )}
    >
      <InfiniteSlider direction="vertical" gap={10} speed={50} speedOnHover={25}>
        {firstColumn.map((item) => (
          <TestimonialsCard key={item.name} item={item} />
        ))}
      </InfiniteSlider>
      <InfiniteSlider
        className="hidden md:block"
        direction="vertical"
        gap={10}
        reverse
        speed={50}
        speedOnHover={25}
      >
        {secondColumn.map((item) => (
          <TestimonialsCard key={item.name} item={item} />
        ))}
      </InfiniteSlider>
      <InfiniteSlider
        className="hidden lg:block"
        direction="vertical"
        gap={10}
        speed={35}
        speedOnHover={17}
      >
        {thirdColumn.map((item) => (
          <TestimonialsCard key={item.name} item={item} />
        ))}
      </InfiniteSlider>
    </div>
  );
}
