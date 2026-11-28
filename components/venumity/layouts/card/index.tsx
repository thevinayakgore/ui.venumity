"use client";
import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/* ───────────────────────────── Card Base ───────────────────────────── */

export function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group flex flex-col p-2 gap-1.5 bg-sidebar border rounded-2xl overflow-hidden max-w-sm w-full h-fit text-card-foreground",
        className,
      )}
      {...props}
    />
  );
}
Card.displayName = "Card";

/* ───────────────────────────── Header Parts ───────────────────────────── */

export function CardHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start rounded-t-xl has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        className,
      )}
      {...props}
    />
  );
}
CardHeader.displayName = "CardHeader";

export function CardTitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "truncate px-1 text-xl font-medium group-data-[size=sm]/card:text-sm text-foreground min-w-0",
        className,
      )}
      {...props}
    />
  );
}
CardTitle.displayName = "CardTitle";

export function CardSubtitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-subtitle"
      className={cn(
        "px-1.5 text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
CardSubtitle.displayName = "CardSubtitle";

export function CardDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "px-1 text-sm text-muted-foreground leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}
CardDescription.displayName = "CardDescription";

/* ───────────────────────────── Content & Media ───────────────────────────── */

export function CardContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "flex flex-col gap-5 px-3 py-4 bg-background border shadow-md rounded-xl w-full",
        className,
      )}
      {...props}
    />
  );
}
CardContent.displayName = "CardContent";

export function CardImage({
  src = "",
  alt = "",
  width = 2000,
  height = 2000,
  className,
  ...props
}: React.ComponentProps<typeof Image>) {
  return (
    <div className="border shadow-md rounded-xl overflow-hidden w-full">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority
        unoptimized
        className={cn(
          "object-cover group-hover:scale-110 transition-all duration-500 w-full",
          className,
        )}
        {...props}
      />
    </div>
  );
}
CardImage.displayName = "CardImage";

export function CardThumbnail({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-thumbnail"
      className={cn(
        "shrink-0 relative bg-muted border rounded-lg overflow-hidden",
        className,
      )}
      {...props}
    />
  );
}
CardThumbnail.displayName = "CardThumbnail";


export function CardValue({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
    data-slot="card-value"
    className={cn(
      "px-1 text-2xl font-bold tracking-tight text-foreground",
      className,
    )}
    {...props}
    />
  );
}
CardValue.displayName = "CardValue";

export function CardTimestamp({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
    data-slot="card-timestamp"
    className={cn(
      "px-1 text-[0.65rem] font-medium text-muted-foreground",
      className,
    )}
    {...props}
    />
  );
}
CardTimestamp.displayName = "CardTimestamp";

/* ───────────────────────────── Footer ───────────────────────────── */

export function CardFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center gap-1.5 p-1", className)}
      {...props}
    />
  );
}
CardFooter.displayName = "CardFooter";