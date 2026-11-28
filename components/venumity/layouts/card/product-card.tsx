import Image from "next/image";
import { Button } from "../../actions/button";
import {
  Card,
  CardTitle,
  CardValue,
  CardFooter,
  CardContent,
  CardSubtitle,
  CardThumbnail,
} from "./index";

export default function ProductCardDemo() {
  return (
    <Card className="max-w-md">
      <CardContent className="flex-row gap-3 p-2">
        <CardThumbnail className="h-30">
          <Image
            src="/cover.webp"
            alt="Product"
            width={500}
            height={500}
            className="object-cover w-full h-full"
          />
        </CardThumbnail>
        <div className="flex flex-col gap-1 flex-1">
          <CardTitle className="text-base">Premium Plan</CardTitle>
          <CardSubtitle>Monthly subscription</CardSubtitle>
          <CardValue>$29.00</CardValue>
        </div>
      </CardContent>
      <CardFooter>
        <Button size="lg" className="w-full">
          Subscribe
        </Button>
      </CardFooter>
    </Card>
  );
}