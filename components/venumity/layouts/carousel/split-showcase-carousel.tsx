import {
  Carousel,
  CarouselBar,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselImage,
  CarouselContent,
  CarouselPrevious,
  CarouselSubtitle,
  CarouselTimestamp,
} from "./index";

const BIRDS = [
  {
    name: "Indian Peafowl",
    species: "Pavo cristatus",
    habitat: "Indian subcontinent",
    wingspan: "1.4–1.6 m",
    info: "Known for its iridescent blue-green plumage and dramatic fan-shaped tail display, the Indian peafowl is India’s national bird.",
    updatedAt: "2m ago",
    image: "https://images.unsplash.com/photo-1554658506-487b008909d1",
  },
  {
    name: "Scarlet Macaw",
    species: "Ara macao",
    habitat: "Central and South America",
    wingspan: "81–96 cm",
    info: "A large, social parrot with vivid red, blue, and yellow feathers. Scarlet macaws are highly intelligent and can live for several decades.",
    updatedAt: "14m ago",
    image: "https://images.unsplash.com/photo-1766487362055-0959ea1ea34e",
  },
  {
    name: "Bald Eagle",
    species: "Haliaeetus leucocephalus",
    habitat: "North America",
    wingspan: "1.8–2.3 m",
    info: "A powerful bird of prey found near lakes, rivers, and coasts. Bald eagles are known for their white heads, yellow beaks, and impressive hunting ability.",
    updatedAt: "38m ago",
    image: "https://images.unsplash.com/photo-1486578077620-8a022ddd481f",
  },
  {
    name: "Kingfisher",
    species: "Alcedo atthis",
    habitat: "Europe, Asia, and North Africa",
    wingspan: "24–26 cm",
    info: "A small, brightly colored bird that hunts by diving headfirst into water. Kingfishers are often seen perched quietly beside rivers and ponds.",
    updatedAt: "1h ago",
    image: "https://images.unsplash.com/photo-1784324982977-2fa1c790bd54",
  },
  {
    name: "Atlantic Puffin",
    species: "Fratercula arctica",
    habitat: "North Atlantic coasts",
    wingspan: "47–63 cm",
    info: "Often called the ‘sea parrot,’ the Atlantic puffin has a colorful beak and spends much of its life at sea, returning to cliffs to breed.",
    updatedAt: "3h ago",
    image: "https://images.unsplash.com/photo-1767636417773-e9f5fc579468",
  },
  {
    name: "Snowy Owl",
    species: "Bubo scandiacus",
    habitat: "Arctic tundra",
    wingspan: "1.25–1.5 m",
    info: "A large white owl adapted to cold northern habitats. Snowy owls hunt primarily lemmings and can travel long distances outside the breeding season.",
    updatedAt: "5h ago",
    image: "https://images.unsplash.com/photo-1777710399569-9da06b2c7dcd",
  },
];

export default function SplitShowcaseCarousel() {
  return (
    <Carousel loop className="max-w-3xl w-full max-h-max">
      <CarouselContent>
        {BIRDS.map((bird) => (
          <CarouselItem
            key={bird.name}
            className="grid grid-cols-1 md:grid-cols-5 items-center w-full h-60"
          >
            <div className="relative md:col-span-2 border-b md:border-b-0 md:border-r w-full h-full">
              <CarouselImage
                src={bird.image}
                alt={bird.name}
                className="border-0 rounded-none"
              />
            </div>

            <div className="md:col-span-3 flex flex-col items-start p-5 w-full h-full">
              <div className="flex items-start justify-between g w-full">
                <h3 className="px-1 text-xl font-medium tracking-tight text-foreground">
                  {bird.name}
                </h3>
                <CarouselTimestamp>{bird.updatedAt}</CarouselTimestamp>
              </div>

              <CarouselSubtitle>{bird.species}</CarouselSubtitle>

              <p className="my-2 px-1 text-sm leading-relaxed text-muted-foreground">
                {bird.info}
              </p>

              <div className="flex flex-wrap gap-1.5 px-1 pt-1">
                <span className="rounded-md border bg-muted px-2 py-1 text-[0.65rem] font-medium text-muted-foreground">
                  Habitat: {bird.habitat}
                </span>

                <span className="rounded-md border bg-muted px-2 py-1 text-[0.65rem] font-medium text-muted-foreground">
                  Wingspan: {bird.wingspan}
                </span>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <CarouselBar>
        <CarouselDots />

        <div className="flex items-center gap-1.5">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </CarouselBar>
    </Carousel>
  );
}
