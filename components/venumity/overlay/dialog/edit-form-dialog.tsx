"use client";
import * as React from "react";
import { Button } from "../../actions/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogTitle,
  DialogHeader,
  DialogFooter,
  DialogTrigger,
  DialogContent,
  DialogBlurItem,
  DialogDescription,
} from "./index";

export default function EditFormDialog({
  onSaved,
}: {
  onSaved?: (name: string, slug: string) => void;
}) {
  const [name, setName] = React.useState("Venumity UI");
  const [slug, setSlug] = React.useState("venumity-ui");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSaved?.(name.trim() || "Untitled Project", slug.trim() || "untitled");
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button shimmer size="lg" type="button">Edit Project</Button>
      </DialogTrigger>
      <DialogContent variant="form">
        <DialogHeader blurIndex={0}>
          <DialogTitle>Project Configuration</DialogTitle>
          <DialogDescription>
            Update the public name and workspace identifier for this repository.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <DialogBody blurIndex={1} className="space-y-3">
            <DialogBlurItem index={1} className="flex flex-col gap-1.5">
              <label
                htmlFor="dialog-project-name"
                className="text-xs font-medium text-foreground"
              >
                Project Name
              </label>
              <input
                id="dialog-project-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 rounded-lg border bg-muted/40 px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </DialogBlurItem>
            <DialogBlurItem index={2} className="flex flex-col gap-1.5">
              <label
                htmlFor="dialog-project-slug"
                className="text-xs font-medium text-foreground"
              >
                Workspace Slug
              </label>
              <input
                id="dialog-project-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="h-9 rounded-lg border bg-muted/40 px-3 font-mono text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </DialogBlurItem>
          </DialogBody>
          <DialogFooter blurIndex={3}>
            <DialogClose asChild>
              <Button type="button">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button type="submit">Save Changes</Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}