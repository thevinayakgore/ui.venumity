import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogContent,
  DialogTrigger,
  DialogBlurItem,
  DialogDescription,
} from "./index";
import { Button } from "../../actions/button";

const UPDATE_STEPS = [
  "Backdrop blurs the underlying canvas while the outer frame settles.",
  "Inner surface locks into place with crisp borders and contrast.",
  "Content blocks sharpen one by one from blur(10px) into focus.",
];

export default function DefaultBlurDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" shimmer size="lg">
          Preview Blur Reveal
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader blurIndex={0}>
          <DialogTitle>Layered Blur Entrance</DialogTitle>
          <DialogDescription>
            Staggered motion guides attention from the outer shell into the
            active panel.
          </DialogDescription>
        </DialogHeader>
        <DialogBody blurIndex={1} className="space-y-2">
          {UPDATE_STEPS.map((step, idx) => (
            <DialogBlurItem
              key={step}
              index={idx + 1}
              className="rounded-lg border bg-muted/40 px-3 py-2 text-xs text-foreground"
            >
              {step}
            </DialogBlurItem>
          ))}
        </DialogBody>
        <DialogFooter blurIndex={4}>
          <DialogClose asChild>
            <Button type="button">Got it</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
