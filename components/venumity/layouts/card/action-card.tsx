import { Button } from "../../actions/button";
import {
  Card,
  CardTitle,
  CardFooter,
  CardHeader,
  CardContent,
  CardDescription,
} from "./index";

export default function ActionCardDemo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Delete Workspace</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>
          This will permanently remove all associated analytics, team members,
          and databases.
        </CardDescription>
        <CardFooter className="justify-end p-0!">
          <Button variant="outline" size="sm">
            Cancel
          </Button>
          <Button variant="destructive" size="sm">
            Delete
          </Button>
        </CardFooter>
      </CardContent>
    </Card>
  );
}