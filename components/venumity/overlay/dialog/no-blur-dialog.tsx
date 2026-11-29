import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./index";
import { Button } from "../../actions/button";
import { cn } from "@/lib/utils";

const QUOTA_METRICS = [
  { label: "Monthly Requests", value: "14.8M / 25M" },
  { label: "Edge Bandwidth", value: "612 GB / 1 TB" },
  { label: "Build Minutes", value: "420 / 1,000" },
];

export default function NoBlurDialog() {
  return (
    <Dialog staggerBlur={false}>
      <DialogTrigger asChild>
        <Button type="button" size="lg" shimmer>Inspect Quota (No Blur)</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Usage &amp; Quota Breakdown</DialogTitle>
          <DialogDescription>
            staggerBlur is disabled so numeric readouts appear sharp immediately.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="divide-y rounded-lg border bg-muted/30 px-3">
          {QUOTA_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="flex items-center justify-between py-2.5 text-xs"
            >
              <span className="text-muted-foreground">{metric.label}</span>
              <span className={cn("font-mono font-medium text-foreground tabular-nums")}>
                {metric.value}
              </span>
            </div>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}