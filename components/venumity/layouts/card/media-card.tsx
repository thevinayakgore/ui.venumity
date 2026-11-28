import { Badge } from "../../data-display/badge";
import {
  Card,
  CardTitle,
  CardImage,
  CardFooter,
  CardHeader,
  CardContent,
  CardDescription,
} from "./index";

export default function MediaCardDemo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="pb-1.5">Workspace Setup</CardTitle>
        <CardImage
          src="/banner2.webp"
          alt="Workspace Banner"
          width={2000}
          priority
          unoptimized
          loading="eager"
        />
      </CardHeader>
      <CardContent>
        <CardDescription>
          A minimal workspace layout optimized for focus and modern desktop
          productivity.
        </CardDescription>
      </CardContent>
      <CardFooter>
        <Badge>#design</Badge>
        <Badge>#workspace</Badge>
        <Badge>#setup</Badge>
      </CardFooter>
    </Card>
  );
}
