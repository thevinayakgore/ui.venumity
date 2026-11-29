import { Button } from "../../actions/button";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Lock } from "lucide-react";
import {
  Sheet,
  SheetActionGroup,
  SheetBlurItem,
  SheetClose,
  SheetCodeBlock,
  SheetContent,
  SheetDescription,
  SheetDivider,
  SheetFooter,
  SheetHeader,
  SheetMetaRow,
  SheetScrollBody,
  SheetSection,
  SheetTitle,
  SheetToolbar,
  SheetTrigger,
  type SheetSide,
} from "./index";

interface SheetLaunchConfig {
  id: string;
  label: string;
  title: string;
  side: SheetSide;
  persistent: boolean;
  staggerBlur: boolean;
  summary: string;
}

const SHEET_LAUNCHERS: SheetLaunchConfig[] = [
  {
    id: "left",
    label: "Left Dock",
    title: "Left Dock Sheet",
    side: "left",
    persistent: false,
    staggerBlur: true,
    summary: "Slides in from the left edge with staggered blur.",
  },
  {
    id: "right",
    label: "Right Inspector",
    title: "Right Inspector Sheet",
    side: "right",
    persistent: false,
    staggerBlur: true,
    summary: "Slides in from the right edge with staggered blur.",
  },
  {
    id: "top",
    label: "Top Notice",
    title: "Top Notice Sheet",
    side: "top",
    persistent: false,
    staggerBlur: true,
    summary: "Drops down from the top edge with staggered blur.",
  },
  {
    id: "bottom",
    label: "Bottom Tray",
    title: "Bottom Tray Sheet",
    side: "bottom",
    persistent: false,
    staggerBlur: true,
    summary: "Rises up from the bottom edge with staggered blur.",
  },
  {
    id: "pinned",
    label: "Pinned Sheet",
    title: "Pinned Sheet",
    side: "right",
    persistent: true,
    staggerBlur: true,
    summary: "Stays open on backdrop click until closed or Escape is pressed.",
  },
];

function renderTriggerIcon(item: SheetLaunchConfig) {
  if (item.persistent) return <Lock className="size-4" />;
  if (item.side === "left") return <ArrowLeft className="size-4" />;
  if (item.side === "top") return <ArrowUp className="size-4" />;
  if (item.side === "bottom") return <ArrowDown className="size-4" />;
  return <ArrowRight className="size-4" />;
}

export default function SpecialSheetDemoPage() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-6">
      {SHEET_LAUNCHERS.map((item) => {
        const snippet = `<Sheet persistent={${item.persistent}}>\n  <SheetTrigger asChild>\n    <Button>${item.label}</Button>\n  </SheetTrigger>\n  <SheetContent side="${item.side}" staggerBlur={${item.staggerBlur}} />\n</Sheet>`;

        return (
          <Sheet key={item.id} persistent={item.persistent}>
            <SheetTrigger asChild>
              <Button
                shimmer={item.persistent || item.side === "left"}
                variant={
                  item.persistent || item.side === "left"
                    ? "default"
                    : "outline"
                }
                size="lg"
                leftIcon={renderTriggerIcon(item)}
              >
                {item.label}
              </Button>
            </SheetTrigger>

            <SheetContent side={item.side} staggerBlur={item.staggerBlur}>
              <SheetHeader className="border-b pb-4">
                <SheetTitle>{item.title}</SheetTitle>
                <SheetDescription>{item.summary}</SheetDescription>
              </SheetHeader>
              <SheetToolbar>
                <span className="font-mono text-xs text-muted-foreground">
                  side=&quot;{item.side}&quot;
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  persistent={String(item.persistent)}
                </span>
              </SheetToolbar>
              <SheetScrollBody className="space-y-4">
                <SheetSection
                  label="Details"
                  blurIndex={0}
                  className="space-y-2"
                >
                  <SheetMetaRow label="Side" value={item.side} blurIndex={0} />
                  <SheetMetaRow
                    label="Persistent"
                    value={String(item.persistent)}
                    blurIndex={1}
                  />
                  <SheetMetaRow
                    label="Stagger Blur"
                    value={String(item.staggerBlur)}
                    blurIndex={2}
                  />
                </SheetSection>
                <SheetDivider label="Snippet" />
                <SheetBlurItem index={3}>
                  <SheetCodeBlock code={snippet} blurIndex={3} />
                </SheetBlurItem>
              </SheetScrollBody>
              <SheetFooter className="border-t">
                <SheetActionGroup>
                  <SheetClose asChild>
                    <Button shimmer type="button">
                      Close
                    </Button>
                  </SheetClose>
                </SheetActionGroup>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        );
      })}
    </div>
  );
}
