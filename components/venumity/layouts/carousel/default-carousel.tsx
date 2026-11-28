import {
  Carousel,
  CarouselBar,
  CarouselItem,
  CarouselNext,
  CarouselDots,
  CarouselImage,
  CarouselContent,
  CarouselCounter,
  CarouselPrevious,
} from "./index";

const PROFILE_SLIDES = [
  {
    avatar: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b",
  },
  {
    avatar: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
  },
  {
    avatar: "https://images.unsplash.com/photo-1426604966848-d7adac402bff",
  },
  {
    avatar: "https://images.unsplash.com/photo-1593069310094-080326c950a1",
  },
];

export default function DefaultCarousel() {
  return (
    <Carousel loop className="m-auto max-w-lg">
      <CarouselContent className="border-0!">
        {PROFILE_SLIDES.map((slide, idx) => (
          <CarouselItem key={idx}>
            <CarouselImage alt={`Slide-${idx}`} src={slide.avatar} />
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselBar>
        <div className="flex items-center gap-3">
          <CarouselCounter />
          <CarouselDots />
        </div>
        <div className="flex items-center gap-2">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </CarouselBar>
    </Carousel>
  );
}
