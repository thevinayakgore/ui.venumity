import {
  Carousel,
  CarouselBar,
  CarouselItem,
  CarouselNext,
  CarouselImage,
  CarouselContent,
  CarouselCounter,
  CarouselPrevious,
  CarouselSubtitle,
  CarouselTimestamp,
  CarouselDescription,
} from "./index";

const PROFILE_SLIDES = [
  {
    name: "Aarav Kulkarni",
    role: "Design Engineer",
    quote:
      "Composable primitives let us build custom sliders with zero layout friction.",
    updatedAt: "2m ago",
    avatar: "https://i.pravatar.cc/600?img=11",
  },
  {
    name: "Meera Nair",
    role: "Frontend Architect",
    quote:
      "Directional transitions and keyboard roving tabs work cleanly out of the box.",
    updatedAt: "14m ago",
    avatar: "https://i.pravatar.cc/600?img=32",
  },
  {
    name: "Rohan Deshmukh",
    role: "Staff Engineer",
    quote:
      "Splitting autoplay pause state keeps re-renders tight during heavy interactions.",
    updatedAt: "38m ago",
    avatar: "https://i.pravatar.cc/600?img=53",
  },
  {
    name: "Ananya Joshi",
    role: "Product Lead",
    quote:
      "Thumbnail syncing and vertical swipe support make galleries feel native.",
    updatedAt: "1h ago",
    avatar: "https://i.pravatar.cc/600?img=47",
  },
];

export default function CompactCounterCarousel() {
  return (
    <Carousel loop className="max-w-md">
      <CarouselContent>
        {PROFILE_SLIDES.map((slide) => (
          <CarouselItem
            key={slide.name}
            className="flex items-start justify-between p-2"
          >
            <div className="flex min-w-0 items-start gap-3">
              <CarouselImage
                src={slide.avatar}
                alt={slide.name}
                className="w-auto h-25"
              />
              <div className="min-w-0">
                <p className="truncate px-1 text-sm font-medium text-foreground">
                  {slide.name}
                </p>
                <CarouselSubtitle className="truncate">
                  {slide.role}
                </CarouselSubtitle>
                <CarouselDescription className="mt-2 text-xs">
                  {slide.quote}
                </CarouselDescription>
              </div>
            </div>
            <CarouselTimestamp className="shrink-0">
              {slide.updatedAt}
            </CarouselTimestamp>
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselBar>
        <CarouselCounter />
        <div className="flex items-center gap-1.5">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </CarouselBar>
    </Carousel>
  );
}
