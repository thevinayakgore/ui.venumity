import { Button } from "../../actions/button";
import {
  Card,
  CardTitle,
  CardFooter,
  CardHeader,
  CardContent,
  CardSubtitle,
  CardTimestamp,
  CardDescription,
} from "./index";

export default function UpdateCardDemo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Update Available</CardTitle>
        <CardSubtitle>v2.4.1</CardSubtitle>
      </CardHeader>
      <CardContent>
        <CardDescription>
          A new version is ready to install. Restart the app to apply the latest
          improvements, bug fixes, and performance updates.
        </CardDescription>
      </CardContent>
      <CardFooter className="justify-between">
        <CardTimestamp>Released 2 hours ago</CardTimestamp>
        <Button size="sm" shimmer>Update</Button>
      </CardFooter>
    </Card>
  );
}
