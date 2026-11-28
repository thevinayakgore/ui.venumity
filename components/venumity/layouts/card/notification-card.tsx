import { Bell, ShieldCheck } from "lucide-react";
import {
  Card,
  CardTitle,
  CardContent,
  CardThumbnail,
  CardTimestamp,
  CardDescription,
} from "./index";

export default function NotificationCardDemo() {
  return (
    <Card className="p-1.5">
      <CardContent className="flex-row items-center gap-3 p-2">
        <CardThumbnail className="size-14">
          <div className="bg-linear-to-tl from-emerald-500 to-teal-500 flex items-center justify-center w-full h-full">
            <ShieldCheck className="size-7 text-white" />
          </div>
        </CardThumbnail>
        <div className="flex flex-col gap-0.5 flex-1 min-w-0">
          <CardTitle className="text-base">Security Patch Applied</CardTitle>
          <CardDescription className="text-xs line-clamp-1">
            Two-factor authentication system updated successfully.
          </CardDescription>
          <CardTimestamp>Today, 2:45 PM</CardTimestamp>
        </div>
      </CardContent>
      <CardContent className="flex-row items-center gap-3 p-2">
        <CardThumbnail className="size-14">
          <div className="bg-linear-to-tl from-primary to-amber-400 flex items-center justify-center w-full h-full">
            <Bell className="size-7 text-white" />
          </div>
        </CardThumbnail>
        <div className="flex flex-col gap-0.5 flex-1 min-w-0">
          <CardTitle className="text-base">Deployment Complete</CardTitle>
          <CardDescription className="text-xs line-clamp-1">
            Version 2.4.1 has been deployed to production.
          </CardDescription>
          <CardTimestamp>Yesterday, 4:10 PM</CardTimestamp>
        </div>
      </CardContent>
    </Card>
  );
}