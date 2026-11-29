import { Button } from "../../actions/button";
import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogHeader,
  DialogFooter,
  DialogTrigger,
  DialogContent,
  DialogBlurItem,
  DialogScrollBody,
  DialogDescription,
} from "./index";

const BUNDLE_MODULES = [
  { name: "dialog/index.tsx", size: "6.4 kB", status: "Tree-shaken" },
  { name: "@base-ui/react/dialog", size: "11.2 kB", status: "Shared chunk" },
  { name: "framer-motion", size: "18.9 kB", status: "Shared chunk" },
  { name: "lucide-react (X)", size: "0.9 kB", status: "Inlined icon" },
  { name: "button/index.tsx", size: "4.8 kB", status: "Tree-shaken" },
  { name: "@base-ui/react/button", size: "8.6 kB", status: "Shared chunk" },
  { name: "lucide-react (ArrowRight)", size: "1.1 kB", status: "Inlined icon" },
  { name: "next/image", size: "12.4 kB", status: "Framework" },
  { name: "next/link", size: "6.2 kB", status: "Framework" },
  { name: "react-dom/client", size: "38.7 kB", status: "Framework" },
  { name: "motion/react", size: "14.6 kB", status: "Shared chunk" },
  { name: "lib/utils.ts", size: "1.8 kB", status: "Tree-shaken" },
  { name: "components/ui/card.tsx", size: "3.2 kB", status: "Tree-shaken" },
  { name: "components/ui/badge.tsx", size: "2.4 kB", status: "Tree-shaken" },
  {
    name: "components/ui/separator.tsx",
    size: "1.6 kB",
    status: "Tree-shaken",
  },
  { name: "components/ui/skeleton.tsx", size: "1.2 kB", status: "Tree-shaken" },
  { name: "hooks/use-mounted.ts", size: "0.6 kB", status: "Tree-shaken" },
  { name: "components/site/footer.tsx", size: "7.9 kB", status: "Route chunk" },
  {
    name: "components/site/header.tsx",
    size: "11.3 kB",
    status: "Route chunk",
  },
];

export default function FullscreenDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button shimmer size="lg" type="button">
          Fullscreen Inspector
        </Button>
      </DialogTrigger>
      <DialogContent variant="fullscreen">
        <DialogHeader blurIndex={0}>
          <DialogTitle>Bundle &amp; Surface Inspector</DialogTitle>
          <DialogDescription>
            Fullscreen variant gives extra room for inspecting module
            footprints.
          </DialogDescription>
        </DialogHeader>
        <DialogScrollBody
          blurIndex={1}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 w-full h-full"
        >
          {BUNDLE_MODULES.map((mod, idx) => (
            <DialogBlurItem
              key={mod.name}
              index={idx}
              className="flex flex-col justify-between rounded-xl border bg-muted/40 p-4 text-xs"
            >
              <span className="font-mono font-medium text-foreground">
                {mod.name}
              </span>
              <div className="mt-3 flex items-center justify-between text-muted-foreground">
                <span>{mod.status}</span>
                <span className="font-mono tabular-nums">{mod.size}</span>
              </div>
            </DialogBlurItem>
          ))}
        </DialogScrollBody>
        <DialogFooter blurIndex={2}>
          <DialogClose asChild>
            <Button type="button">Exit Fullscreen</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
