import { Sparkles } from "lucide-react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetBlurItem,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetScrollBody,
  SheetSection,
  SheetTitle,
  SheetTrigger,
} from "./index";

const UPDATES = [
  {
    tag: "v4.2",
    title: "Blur Stagger Choreography",
    summary: "Progressive de-blur across sheet sections and list items.",
  },
  {
    tag: "v4.1",
    title: "Composable Sheet Parts",
    summary:
      "Added SheetToolbar, SheetMetaRow, SheetCodeBlock, and SheetDivider.",
  },
  {
    tag: "v4.0",
    title: "Base UI Dialog Foundation",
    summary: "Accessible portal, focus trap, and Escape key handling.",
  },
];

export default function TopSheetDemo() {
  return (
    <div className="flex w-full items-center justify-center p-5 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border bg-sidebar p-5 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="shiny" size="lg">
            <Sparkles className="size-3.5" />
            side=&quot;top&quot;
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {UPDATES.length} notes
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold md:text-xl">Top Sheet</h1>
          <p className="text-sm text-muted-foreground">
            Drops down from the top edge for release announcements and alerts.
          </p>
        </div>

        <Separator />

        <Sheet>
          <SheetTrigger asChild>
            <Button
              shimmer
              size="lg"
              leftIcon={<Sparkles />}
            >
              What&apos;s Update
            </Button>
          </SheetTrigger>
          <SheetContent side="top">
            <SheetHeader className="border-b pb-4">
              <SheetTitle>What&apos;s Update</SheetTitle>
              <SheetDescription>
                Highlights from recent sheet and motion updates.
              </SheetDescription>
            </SheetHeader>
            <SheetScrollBody className="space-y-3">
              <SheetSection
                label="Changelog"
                blurIndex={0}
                className="space-y-2.5"
              >
                {UPDATES.map((item, idx) => (
                  <SheetBlurItem
                    key={item.tag}
                    index={idx}
                    className="rounded-xl border bg-muted/35 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                      <span>{item.tag}</span>
                      <span>Released</span>
                    </div>
                    <p className="mt-1 font-medium text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.summary}
                    </p>
                  </SheetBlurItem>
                ))}
              </SheetSection>
            </SheetScrollBody>
            <SheetFooter className="border-t">
              <SheetClose asChild>
                <Button shimmer type="button">
                  Got it
                </Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
