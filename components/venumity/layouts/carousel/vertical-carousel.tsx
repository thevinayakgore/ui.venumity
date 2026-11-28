import {
  Carousel,
  CarouselItem,
  CarouselNext,
  CarouselImage,
  CarouselTitle,
  CarouselCounter,
  CarouselContent,
  CarouselSubtitle,
  CarouselPrevious,
  CarouselTimestamp,
  CarouselDescription,
  CarouselBar,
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

export default function VerticalCarousel() {
  return (
    <Carousel orientation="vertical" loop className="max-w-lg">
      <div className="flex items-center gap-2">
        <CarouselContent className="flex-1">
          {PROFILE_SLIDES.map((slide) => (
            <CarouselItem key={slide.name}>
              <div className="flex h-full w-full items-start gap-3 p-2">
                <CarouselImage
                  src={slide.avatar}
                  alt={slide.name}
                  className="w-auto h-28"
                />
                <div className="min-w-0">
                  <div className="flex w-full items-start justify-between">
                    <CarouselTitle className="truncate px-1 text-lg font-medium text-foreground">
                      {slide.name}
                    </CarouselTitle>
                    <CarouselTimestamp>{slide.updatedAt}</CarouselTimestamp>
                  </div>
                  <CarouselSubtitle className="truncate">
                    {slide.role}
                  </CarouselSubtitle>
                  <CarouselDescription className="mt-2 line-clamp-2">
                    {slide.quote}
                  </CarouselDescription>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselBar className="flex flex-col items-center gap-1.5 p-2">
          <CarouselPrevious />
          <CarouselCounter />
          <CarouselNext />
        </CarouselBar>
      </div>
    </Carousel>
  );
}
