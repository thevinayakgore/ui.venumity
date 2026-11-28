import { ArrowUpRight } from "lucide-react";
import {
  Card,
  CardTitle,
  CardValue,
  CardHeader,
  CardContent,
  CardSubtitle,
  CardDescription,
} from "./index";

export default function StatsCardDemo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Net Revenue</CardTitle>
        <CardSubtitle>Q4 Overview</CardSubtitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between w-full">
          <CardValue>$48,210</CardValue>
          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600">
            <ArrowUpRight className="size-3.5" />
            +14.2%
          </div>
        </div>
        <CardDescription>
          Revenue exceeded quarterly target by 12% driven by enterprise plans.
        </CardDescription>
      </CardContent>
    </Card>
  );
}