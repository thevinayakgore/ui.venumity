import { Settings } from "lucide-react";
import { Button } from "../../actions/button";
import {
  Card,
  CardTitle,
  CardHeader,
  CardContent,
  CardDescription,
} from "./index";

export default function SettingsCardDemo() {
  return (
    <Card>
      <CardHeader className="flex flex-row justify-between">
        <CardTitle>Settings</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          leftIcon={<Settings />}
          iconMotion="wiggle"
        />
      </CardHeader>
      <CardContent>
        <CardDescription>
          Manage your account preferences and security settings.
        </CardDescription>
      </CardContent>
    </Card>
  );
}
