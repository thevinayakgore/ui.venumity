import { Button } from "../../actions/button";
import { ArrowUpRight, Settings } from "lucide-react";
import {
  Card,
  CardTitle,
  CardImage,
  CardValue,
  CardFooter,
  CardHeader,
  CardContent,
  CardSubtitle,
  CardThumbnail,
  CardTimestamp,
  CardDescription,
} from "./index";
import Image from "next/image";

export default function CardDemo() {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-row justify-between mb-2">
          <div className="flex flex-col gap-0.5">
            <CardTitle>Project Dashboard</CardTitle>
            <CardSubtitle>Q4 2024 Overview</CardSubtitle>
          </div>
          <Button variant="ghost" size="icon" leftIcon={<Settings />} iconMotion="wiggle" />
        </div>
        <CardImage src="/banner2.webp" alt="Project Banner" />
      </CardHeader>

      <CardContent>
        <CardDescription>
          Complete overview of Q3 project metrics, team performance, and
          deployment status across all environments.
        </CardDescription>
        <div className="flex items-center justify-between w-full">
          <CardValue>$48,210</CardValue>
          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600">
            <ArrowUpRight className="size-3.5" />
            +14.2%
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <CardThumbnail className="size-10 rounded-md">
          <Image
            src="/brand-logo.webp"
            alt="Product"
            width={500}
            height={500}
            className="object-cover w-full h-full"
          />
        </CardThumbnail>
        <div className="flex flex-col flex-1 min-w-0">
          <CardDescription className="text-foreground">
            Deployment Complete
          </CardDescription>
          <CardTimestamp>Today, 2:45 PM</CardTimestamp>
        </div>
      </CardFooter>
    </Card>
  );
}
