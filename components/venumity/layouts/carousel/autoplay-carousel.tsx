import {
  Carousel,
  CarouselBar,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselImage,
  CarouselTitle,
  CarouselContent,
  CarouselPrevious,
  CarouselProgress,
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
    tag: "UI Systems",
    updatedAt: "2m ago",
    avatar: "https://i.pravatar.cc/600?img=11",
  },
  {
    name: "Meera Nair",
    role: "Frontend Architect",
    quote:
      "Directional transitions and keyboard roving tabs work cleanly out of the box.",
    tag: "Motion",
    updatedAt: "14m ago",
    avatar: "https://i.pravatar.cc/600?img=32",
  },
  {
    name: "Rohan Deshmukh",
    role: "Staff Engineer",
    quote:
      "Splitting autoplay pause state keeps re-renders tight during heavy interactions.",
    tag: "Performance",
    updatedAt: "38m ago",
    avatar: "https://i.pravatar.cc/600?img=53",
  },
  {
    name: "Ananya Joshi",
    role: "Product Lead",
    quote:
      "Thumbnail syncing and vertical swipe support make galleries feel native.",
    tag: "Experience",
    updatedAt: "1h ago",
    avatar: "https://i.pravatar.cc/600?img=47",
  },
];

export default function AutoplayCarousel() {
  return (
    <Carousel
      loop
      autoplay
      pauseOnHover
      className="max-w-md"
      autoplayInterval={5000}
    >
      <CarouselContent>
        {PROFILE_SLIDES.map((slide, idx) => (
          <CarouselItem
            key={slide.name}
            className="flex items-start gap-3 p-2 w-full"
          >
            <CarouselImage
              src={slide.avatar}
              alt={slide.name}
              className="w-auto h-30"
            />
            <div className="w-full">
              <div className="flex items-center justify-between w-full">
                <span className="px-1 text-xs font-medium text-muted-foreground">
                  0{idx + 1} / {slide.tag}
                </span>

                <CarouselTimestamp>{slide.updatedAt}</CarouselTimestamp>
              </div>
              <div className="mt-1 mb-2">
                <CarouselTitle>{slide.name}</CarouselTitle>
                <CarouselSubtitle className="truncate">
                  {slide.role}
                </CarouselSubtitle>
              </div>
              <CarouselDescription className="line-clamp-2">
                {slide.quote}
              </CarouselDescription>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselBar className="flex-col items-stretch gap-2.5">
        <CarouselProgress />
        <div className="flex items-center justify-between gap-3">
          <CarouselDots />
          <div className="flex items-center gap-1.5">
            <CarouselPrevious />
            <CarouselNext />
          </div>
        </div>
      </CarouselBar>
    </Carousel>
  );
}
