import {
  Carousel,
  CarouselBar,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselTitle,
  CarouselImage,
  CarouselContent,
  CarouselCounter,
  CarouselPrevious,
  CarouselSubtitle,
  CarouselTimestamp,
  CarouselThumbnails,
  CarouselDescription,
} from "./index";

const WONDERS = [
  {
    name: "Taj Mahal",
    location: "Agra, Uttar Pradesh, India",
    summary:
      "White marble mausoleum complex set within formal charbagh gardens along the Yamuna River bank.",
    era: "1632 : 1653 CE",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada",
  },
  {
    name: "Great Wall of China",
    location: "Northern China",
    summary:
      "Fortifications stretching across mountain ridges, valleys, and deserts built across multiple imperial dynasties.",
    era: "7th c. BCE : 1644 CE",
    image: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d",
  },
  {
    name: "Petra",
    location: "Ma'an Governorate, Jordan",
    summary:
      "Ancient Nabataean caravan city carved directly into rose-red sandstone cliffs with rock-cut facades and water conduits.",
    era: "4th c. BCE",
    image: "https://images.unsplash.com/photo-1714577745268-efa729c2ae4b",
  },
  {
    name: "Christ the Redeemer",
    location: "Rio de Janeiro, Brazil",
    summary:
      "Art Deco soapstone and reinforced-concrete monument overlooking Rio de Janeiro from the peak of Corcovado.",
    era: "1922 : 1931 CE",
    image: "https://images.unsplash.com/photo-1758480230859-3d71c0078420",
  },
  {
    name: "Machu Picchu",
    location: "Cusco Region, Peru",
    summary:
      "High-altitude Inca citadel set above the Sacred Valley with dry-stone walls, agricultural terraces, and ceremonial plazas.",
    era: "c. 1450 CE",
    image: "https://images.unsplash.com/photo-1723134084358-20a2dc177ff1",
  },
  {
    name: "Chichen Itza",
    location: "Yucatán, Mexico",
    summary:
      "Pre-Columbian Maya city anchored by the stepped pyramid of El Castillo and ceremonial ball courts.",
    era: "c. 600 : 1200 CE",
    image: "https://images.unsplash.com/photo-1688330392649-a2206bccf794",
  },
  {
    name: "Colosseum",
    location: "Rome, Italy",
    summary:
      "Monumental elliptical amphitheatre of travertine, tuff, and brick-faced concrete engineered for public spectacles.",
    era: "70 : 80 CE",
    image: "https://images.unsplash.com/photo-1699012462295-bace478f27bc",
  },
];

export default function CarouselDemoPage() {
  return (
    <Carousel
      loop
      autoplay
      pauseOnHover
      className="max-w-4xl"
      autoplayInterval={10000}
    >
      <div className="relative">
        <CarouselContent>
          {WONDERS.map((wonder, idx) => (
            <CarouselItem key={wonder.name}>
              <div className="grid grid-cols-1 sm:grid-cols-12 sm:items-start p-2 w-full h-full">
                <div className="relative sm:col-span-7 w-full h-80">
                  <CarouselImage src={wonder.image} alt={wonder.name} />
                </div>

                <div className="flex flex-col justify-between gap-3 p-2 sm:col-span-5 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-1 text-xs font-medium text-muted-foreground">
                      Wonder 0{idx + 1} / 07
                    </span>
                    <CarouselTimestamp>{wonder.era}</CarouselTimestamp>
                  </div>

                  <div className="space-y-1">
                    <CarouselTitle className="truncate">
                      {wonder.name}
                    </CarouselTitle>
                    <CarouselSubtitle>{wonder.location}</CarouselSubtitle>
                  </div>

                  <CarouselDescription>{wonder.summary}</CarouselDescription>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>

      <CarouselBar className="flex flex-wrap items-end justify-between gap-3 w-full">
        <CarouselThumbnails>
          {WONDERS.map((wonder) => (
            <CarouselImage
              key={wonder.name}
              src={wonder.image}
              alt={wonder.name}
              className="size-15 border-0 rounded-none"
            />
          ))}
        </CarouselThumbnails>

        <div className="flex flex-col items-start justify-between gap-2 h-full">
          <CarouselDots />
          <div className="flex items-center ml-auto gap-2">
            <CarouselPrevious />
            <CarouselCounter className="py-2 px-3" />
            <CarouselNext />
          </div>
        </div>
      </CarouselBar>
    </Carousel>
  );
}
