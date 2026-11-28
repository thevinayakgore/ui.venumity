import {
  Carousel,
  CarouselBar,
  CarouselItem,
  CarouselNext,
  CarouselImage,
  CarouselContent,
  CarouselPrevious,
  CarouselSubtitle,
  CarouselTimestamp,
  CarouselThumbnails,
} from "./index";

const DATA = [
  {
    name: "Aarav Kulkarni",
    role: "Design Engineer",
    updatedAt: "2m ago",
    avatar: "https://i.pravatar.cc/600?img=11",
  },
  {
    name: "Meera Nair",
    role: "Frontend Architect",
    updatedAt: "14m ago",
    avatar: "https://i.pravatar.cc/600?img=32",
  },
  {
    name: "Rohan Deshmukh",
    role: "Staff Engineer",
    updatedAt: "38m ago",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde",
  },
  {
    name: "Ananya Joshi",
    role: "Product Lead",
    updatedAt: "1h ago",
    avatar: "https://i.pravatar.cc/600?img=47",
  },
];

export default function ThumbnailsCarousel() {
  return (
    <Carousel loop draggable className="max-w-md">
      <CarouselContent className="p-2">
        {DATA.map((slide) => (
          <CarouselItem key={slide.name}>
            <div className="relative h-full w-full">
              <CarouselImage src={slide.avatar} alt={slide.name} />

              <div className="pointer-events-none absolute inset-0 flex flex-col items-start justify-end mt-auto rounded-b-xl bg-linear-to-t from-black/75 via-black/35 to-transparent p-5 text-white w-full h-1/2">
                <p className="px-1 text-base font-medium">{slide.name}</p>

                <CarouselSubtitle className="text-white/80">
                  {slide.role}
                </CarouselSubtitle>
             
                <CarouselTimestamp className="text-white/75">
                  {slide.updatedAt}
                </CarouselTimestamp>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselBar>
        <CarouselThumbnails>
          {DATA.map((slide) => (
            <CarouselImage
              key={slide.name}
              src={slide.avatar}
              alt={slide.name}
              className="border-0 rounded-none h-12"
            />
          ))}
        </CarouselThumbnails>

        <div className="flex items-center gap-1.5">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </CarouselBar>
    </Carousel>
  );
}
