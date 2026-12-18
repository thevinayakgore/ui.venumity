"use client";
import Link from "next/link";
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/venumity/actions/button";
import {
  Layers,
  Landmark,
  ArrowRight,
  CreditCard,
  UserRound,
} from "lucide-react";

const CURSOR_CIRCULAR_RADIUS = 100;
const GRID_SPACING_X = 80;
const GRID_SPACING_Y = 80;
const GRID_ICON_PX = 30;
const VENUMITY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const HIGHLIGHTED_ICONS_COUNT = 3;

export const PAYMENT_REQUIRED_402_DATA = {
  statusCode: "402",
  badge: "HTTP 402 · PAYMENT REQUIRED",
  heading: "😌 Payment Required",
  description:
    "Access to this resource requires an active subscription, billing settlement, or verified payment authorization before the request can proceed.",
  primaryCta: {
    label: "Complete Payment",
    href: "/billing",
  },
  secondaryCta: {
    label: "View Plans",
    href: "/pricing",
  },
  returnAction: {
    label: "Go back Home",
    href: "/",
  },
  field: {
    color: "color-mix(in oklab, var(--foreground) 22%, transparent)",
    activeColor: "var(--color-primary)",
  },
  transfer: {
    highlightedIconsCount: HIGHLIGHTED_ICONS_COUNT,
    stepPx: 40,
    cycleDurationSec: 4.4,
    spinDurationSec: 18,
  },
} as const;

export interface PaymentRequired402PageProps {
  className?: string;
  spacingX?: number;
  spacingY?: number;
  iconSize?: number;
  textColor?: string;
  activeIconColor?: string;
  highlightedIconsCount?: number;
}

type FinanceIconKind =
  | "dollar"
  | "euro"
  | "coins"
  | "wallet"
  | "card"
  | "bank"
  | "receipt"
  | "piggy"
  | "chart"
  | "badge";

interface GridFinanceIconItem {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  swirlAngle: number;
  swirlRadius: number;
  kind: FinanceIconKind;
  rotation: number;
}

const FINANCE_ICON_KINDS: readonly FinanceIconKind[] = [
  "dollar",
  "euro",
  "coins",
  "wallet",
  "card",
  "bank",
  "receipt",
  "piggy",
  "chart",
  "badge",
];

const MotionDoubleChevronPath = motion.path;

const MotionDoubleChevronIcon = ({
  className = "",
  isHighlighted,
  isLeading,
  prefersReduced,
}: {
  className?: string;
  isHighlighted: boolean;
  isLeading: boolean;
  prefersReduced: boolean | null;
}) => (
  <motion.svg
    xmlns="http://www.w3.org/2000/svg"
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
    initial={false}
    animate={
      prefersReduced
        ? {
            stroke: isHighlighted
              ? "var(--color-primary)"
              : "color-mix(in oklab, var(--foreground) 28%, transparent)",
            rotate: 0,
            scale: 1,
          }
        : {
            stroke: isHighlighted
              ? "var(--color-primary)"
              : "color-mix(in oklab, var(--foreground) 28%, transparent)",
            rotate: 360,
            scale: isLeading ? 1.15 : isHighlighted ? 1.07 : 1,
          }
    }
    style={{
      filter:
        !prefersReduced && isHighlighted
          ? "drop-shadow(0 0 6px color-mix(in oklab, var(--color-primary) 42%, transparent))"
          : "none",
    }}
    transition={
      prefersReduced
        ? { duration: 0.35 }
        : {
            stroke: { duration: 0.45, ease: "easeInOut" },
            scale: { duration: 0.45, ease: "easeInOut" },
            rotate: {
              duration: PAYMENT_REQUIRED_402_DATA.transfer.spinDurationSec,
              repeat: Infinity,
              ease: "linear",
            },
          }
    }
  >
    <MotionDoubleChevronPath
      d="M7 7l5 5l-5 5"
      initial={false}
      animate={{ opacity: isHighlighted ? 1 : 0.5 }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
    />
    <MotionDoubleChevronPath
      d="M13 7l5 5l-5 5"
      initial={false}
      animate={{ opacity: isHighlighted ? 1 : 0.4 }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
    />
  </motion.svg>
);

function ArrowTransferBridge({
  prefersReduced,
  highlightedCount = HIGHLIGHTED_ICONS_COUNT,
}: {
  prefersReduced: boolean | null;
  highlightedCount?: number;
}) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [arrowCount, setArrowCount] = React.useState(8);
  const [headIndex, setHeadIndex] = React.useState(0);

  const safeHighlightCount = Math.max(
    1,
    Math.min(4, Math.floor(highlightedCount)),
  );

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const updateCount = () => {
      const width = el.clientWidth || 0;
      const calculated = Math.max(
        safeHighlightCount + 1,
        Math.floor(width / PAYMENT_REQUIRED_402_DATA.transfer.stepPx),
      );
      setArrowCount(calculated);
    };

    updateCount();
    const observer = new ResizeObserver(updateCount);
    observer.observe(el);
    return () => observer.disconnect();
  }, [safeHighlightCount]);

  React.useEffect(() => {
    if (prefersReduced || arrowCount <= 0) return;

    const intervalMs = Math.max(
      220,
      Math.round(
        (PAYMENT_REQUIRED_402_DATA.transfer.cycleDurationSec * 1000) /
          arrowCount,
      ),
    );

    const timer = window.setInterval(() => {
      setHeadIndex((prev) => (prev + 1) % arrowCount);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [arrowCount, prefersReduced]);

  return (
    <div
      ref={trackRef}
      className="relative flex flex-1 items-center justify-between"
    >
      {Array.from({ length: arrowCount }).map((_, index) => {
        const distanceBehind = (headIndex - index + arrowCount) % arrowCount;
        const isHighlighted =
          !prefersReduced && distanceBehind < safeHighlightCount;
        const isLeading = !prefersReduced && distanceBehind === 0;

        return (
          <div
            key={index}
            className="relative z-10 inline-flex shrink-0 items-center justify-center"
          >
            <MotionDoubleChevronIcon
              className="size-5 md:size-10"
              isHighlighted={isHighlighted}
              isLeading={isLeading}
              prefersReduced={prefersReduced}
            />
          </div>
        );
      })}
    </div>
  );
}

function buildFinanceGrid(
  width: number,
  height: number,
  spacingX: number,
  spacingY: number,
): GridFinanceIconItem[] {
  const safeX = Math.max(28, spacingX);
  const safeY = Math.max(28, spacingY);
  const cols = Math.ceil(width / safeX) + 2;
  const rows = Math.ceil(height / safeY) + 2;

  const items: GridFinanceIconItem[] = [];
  let index = 0;

  for (let r = -1; r < rows; r++) {
    const rowOffset = (Math.abs(r) % 2) * (safeX * 0.5);
    for (let c = -1; c < cols; c++) {
      const originX = c * safeX + rowOffset;
      const originY = r * safeY;
      const seed = Math.sin((r + 10) * 91.7 + (c + 10) * 37.3) * 43758.5453;
      const frac = seed - Math.floor(seed);

      const kind =
        FINANCE_ICON_KINDS[
          Math.abs(r * 7 + c * 13 + index) % FINANCE_ICON_KINDS.length
        ];

      items.push({
        originX,
        originY,
        x: originX,
        y: originY,
        vx: 0,
        vy: 0,
        swirlAngle: frac * Math.PI * 2,
        swirlRadius: 8 + frac * 10,
        kind,
        rotation: ((frac - 0.5) * 18 * Math.PI) / 180,
      });
      index++;
    }
  }
  return items;
}

function drawFinanceIcon(
  ctx: CanvasRenderingContext2D,
  kind: FinanceIconKind,
  x: number,
  y: number,
  size: number,
  rotation: number,
) {
  const half = size * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();

  switch (kind) {
    case "dollar": {
      ctx.moveTo(half * 0.45, -half * 0.55);
      ctx.bezierCurveTo(
        half * 0.45,
        -half * 0.9,
        -half * 0.55,
        -half * 0.9,
        -half * 0.55,
        -half * 0.42,
      );
      ctx.bezierCurveTo(
        -half * 0.55,
        0,
        half * 0.55,
        0,
        half * 0.55,
        half * 0.42,
      );
      ctx.bezierCurveTo(
        half * 0.55,
        half * 0.9,
        -half * 0.45,
        half * 0.9,
        -half * 0.45,
        half * 0.55,
      );
      ctx.moveTo(0, -half * 1.05);
      ctx.lineTo(0, half * 1.05);
      break;
    }
    case "euro": {
      ctx.arc(
        half * 0.1,
        0,
        half * 0.72,
        Math.PI * 0.25,
        Math.PI * 1.75,
        false,
      );
      ctx.moveTo(-half * 0.75, -half * 0.2);
      ctx.lineTo(half * 0.1, -half * 0.2);
      ctx.moveTo(-half * 0.75, half * 0.2);
      ctx.lineTo(half * 0.05, half * 0.2);
      break;
    }
    case "coins": {
      ctx.ellipse(
        -half * 0.25,
        half * 0.25,
        half * 0.55,
        half * 0.28,
        0,
        0,
        Math.PI * 2,
      );
      ctx.moveTo(half * 0.8, -half * 0.25);
      ctx.ellipse(
        half * 0.25,
        -half * 0.25,
        half * 0.55,
        half * 0.28,
        0,
        0,
        Math.PI * 2,
      );
      break;
    }
    case "wallet": {
      ctx.roundRect(-half * 0.9, -half * 0.65, size * 0.9, size * 0.65, 3);
      ctx.moveTo(half * 0.25, -half * 0.12);
      ctx.lineTo(half * 0.9, -half * 0.12);
      break;
    }
    case "card": {
      ctx.roundRect(-half * 0.95, -half * 0.62, size * 0.95, size * 0.62, 3);
      ctx.moveTo(-half * 0.95, -half * 0.15);
      ctx.lineTo(half * 0.95, -half * 0.15);
      break;
    }
    case "bank": {
      ctx.moveTo(0, -half * 0.88);
      ctx.lineTo(half * 0.92, -half * 0.25);
      ctx.lineTo(-half * 0.92, -half * 0.25);
      ctx.closePath();
      ctx.moveTo(-half * 0.6, -half * 0.25);
      ctx.lineTo(-half * 0.6, half * 0.55);
      ctx.moveTo(0, -half * 0.25);
      ctx.lineTo(0, half * 0.55);
      ctx.moveTo(half * 0.6, -half * 0.25);
      ctx.lineTo(half * 0.6, half * 0.55);
      ctx.moveTo(-half * 0.92, half * 0.65);
      ctx.lineTo(half * 0.92, half * 0.65);
      break;
    }
    case "receipt": {
      ctx.roundRect(-half * 0.68, -half * 0.88, half * 1.36, half * 1.76, 2);
      ctx.moveTo(-half * 0.35, -half * 0.35);
      ctx.lineTo(half * 0.35, -half * 0.35);
      ctx.moveTo(-half * 0.35, half * 0.05);
      ctx.lineTo(half * 0.35, half * 0.05);
      ctx.moveTo(-half * 0.35, half * 0.45);
      ctx.lineTo(half * 0.15, half * 0.45);
      break;
    }
    case "piggy": {
      ctx.ellipse(0, half * 0.08, half * 0.78, half * 0.58, 0, 0, Math.PI * 2);
      ctx.moveTo(-half * 0.4, half * 0.62);
      ctx.lineTo(-half * 0.4, half * 0.92);
      ctx.moveTo(half * 0.35, half * 0.62);
      ctx.lineTo(half * 0.35, half * 0.92);
      ctx.moveTo(-half * 0.2, -half * 0.5);
      ctx.lineTo(half * 0.2, -half * 0.5);
      break;
    }
    case "chart": {
      ctx.moveTo(-half * 0.8, half * 0.75);
      ctx.lineTo(-half * 0.8, -half * 0.75);
      ctx.moveTo(-half * 0.8, half * 0.75);
      ctx.lineTo(half * 0.85, half * 0.75);
      ctx.moveTo(-half * 0.45, half * 0.35);
      ctx.lineTo(-half * 0.05, -half * 0.15);
      ctx.lineTo(half * 0.28, half * 0.12);
      ctx.lineTo(half * 0.72, -half * 0.55);
      break;
    }
    case "badge": {
      ctx.arc(0, 0, half * 0.78, 0, Math.PI * 2);
      ctx.moveTo(-half * 0.25, -half * 0.22);
      ctx.lineTo(half * 0.25, -half * 0.22);
      ctx.moveTo(-half * 0.25, half * 0.22);
      ctx.lineTo(half * 0.25, half * 0.22);
      break;
    }
  }

  ctx.stroke();
  ctx.restore();
}

function resolveColor(color: string, fallbackEl: HTMLElement | null): string {
  if (!fallbackEl) return "rgba(128, 128, 128, 0.25)";
  const probe = document.createElement("span");
  probe.style.color = color || PAYMENT_REQUIRED_402_DATA.field.color;
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  fallbackEl.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved || "rgba(128, 128, 128, 0.25)";
}

export default function PaymentRequired402Page({
  className = "",
  spacingX = GRID_SPACING_X,
  spacingY = GRID_SPACING_Y,
  iconSize = GRID_ICON_PX,
  textColor = PAYMENT_REQUIRED_402_DATA.field.color,
  activeIconColor = PAYMENT_REQUIRED_402_DATA.field.activeColor,
  highlightedIconsCount = HIGHLIGHTED_ICONS_COUNT,
}: PaymentRequired402PageProps) {
  const prefersReduced = useReducedMotion();

  const containerRef = React.useRef<HTMLDivElement>(null);
  const fieldCanvasRef = React.useRef<HTMLCanvasElement>(null);

  const pointerPosRef = React.useRef<{
    x: number;
    y: number;
    active: boolean;
  }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  const rafMoveRef = React.useRef<number | null>(null);
  const pendingMoveRef = React.useRef<{
    px: number;
    py: number;
    active: boolean;
  }>({
    px: -9999,
    py: -9999,
    active: false,
  });

  React.useEffect(() => {
    const canvas = fieldCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stroke = resolveColor(textColor, container);
    let activeStroke = resolveColor(activeIconColor, container);

    let items = buildFinanceGrid(width, height, spacingX, spacingY);

    const resize = () => {
      if (!containerRef.current || !fieldCanvasRef.current) return;
      width = containerRef.current.clientWidth || window.innerWidth;
      height = containerRef.current.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      fieldCanvasRef.current.width = Math.floor(width * dpr);
      fieldCanvasRef.current.height = Math.floor(height * dpr);
      fieldCanvasRef.current.style.width = `${width}px`;
      fieldCanvasRef.current.style.height = `${height}px`;

      items = buildFinanceGrid(width, height, spacingX, spacingY);
    };

    const refreshPalette = () => {
      stroke = resolveColor(textColor, container);
      activeStroke = resolveColor(activeIconColor, container);
    };

    resize();

    const observer = new ResizeObserver(() => {
      refreshPalette();
      resize();
    });
    observer.observe(container);

    const themeObserver = new MutationObserver(() => {
      refreshPalette();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });

    let animId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(32, now - lastTime);
      lastTime = now;
      const stepScale = dt / 16.67;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const { x: cx, y: cy, active } = pointerPosRef.current;
      const radiusSq = CURSOR_CIRCULAR_RADIUS * CURSOR_CIRCULAR_RADIUS;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];

        let targetX = item.originX;
        let targetY = item.originY;
        let stiffness = 0.12;
        let damping = 0.76;
        let isHovered = false;

        if (!prefersReduced && active) {
          const dx = item.originX - cx;
          const dy = item.originY - cy;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq) {
            isHovered = true;
            const dist = Math.sqrt(distSq) || 1;
            const falloff = 1 - dist / CURSOR_CIRCULAR_RADIUS;
            const angle = item.swirlAngle + now * 0.0045;
            targetX =
              item.originX + Math.cos(angle) * item.swirlRadius * falloff;
            targetY =
              item.originY + Math.sin(angle) * item.swirlRadius * falloff;
            stiffness = 0.16;
            damping = 0.72;
          }
        }

        const ax = (targetX - item.x) * stiffness * stepScale;
        const ay = (targetY - item.y) * stiffness * stepScale;

        item.vx = (item.vx + ax) * damping;
        item.vy = (item.vy + ay) * damping;
        item.x += item.vx;
        item.y += item.vy;

        ctx.strokeStyle = isHovered ? activeStroke : stroke;
        drawFinanceIcon(
          ctx,
          item.kind,
          item.x,
          item.y,
          iconSize,
          item.rotation,
        );
      }

      if (!prefersReduced || active) {
        animId = window.requestAnimationFrame(step);
      }
    };

    animId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(animId);
      if (rafMoveRef.current !== null) {
        window.cancelAnimationFrame(rafMoveRef.current);
      }
      observer.disconnect();
      themeObserver.disconnect();
    };
  }, [
    spacingX,
    spacingY,
    iconSize,
    textColor,
    activeIconColor,
    prefersReduced,
  ]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    pendingMoveRef.current = { px, py, active: true };

    if (rafMoveRef.current === null) {
      rafMoveRef.current = window.requestAnimationFrame(() => {
        const next = pendingMoveRef.current;
        pointerPosRef.current = {
          x: next.px,
          y: next.py,
          active: next.active,
        };
        rafMoveRef.current = null;
      });
    }
  };

  const handlePointerLeave = () => {
    pointerPosRef.current = {
      x: -9999,
      y: -9999,
      active: false,
    };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background p-5 select-none md:p-10 ${className}`}
    >
      {/* Layer 1: Full-Page Finance Icon Grid (Cursor-Reactive Only) */}
      <canvas
        ref={fieldCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Layer 2: Center Content */}
      <motion.div
        initial={
          prefersReduced
            ? false
            : { opacity: 0, y: 14, scale: 0.985, filter: "blur(6px)" }
        }
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.35, ease: VENUMITY_EASE }}
        className="relative z-30 flex flex-col items-center text-center p-5 md:p-10 bg-background/20 backdrop-blur-xs border rounded-3xl md:rounded-[2.5rem] w-full max-w-2xl"
      >
        <span className="font-mono text-xs font-semibold tracking-widest uppercase">
          {PAYMENT_REQUIRED_402_DATA.badge}
        </span>

        <h1 className="mt-2 text-4xl sm:text-6xl font-semibold tracking-tight">
          {PAYMENT_REQUIRED_402_DATA.heading}
        </h1>

        <p className="mt-3 text-sm sm:text-base font-medium text-muted-foreground mx-auto max-w-xl">
          {PAYMENT_REQUIRED_402_DATA.description}
        </p>

        {/* User -> Width-Calculated Chevron Wave -> Bank */}
        <div
          aria-hidden="true"
          className="flex items-center gap-3 my-5 md:my-10 w-full"
        >
          <div className="size-10 md:size-15 shrink-0 grid">
            <UserRound className="stroke-1 w-full h-full" />
          </div>

          <ArrowTransferBridge
            prefersReduced={prefersReduced}
            highlightedCount={highlightedIconsCount}
          />

          <div className="size-10 md:size-15 shrink-0 grid">
            <Landmark className="stroke-1 w-full h-full" />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-3">
          <Link href={PAYMENT_REQUIRED_402_DATA.primaryCta.href}>
            <Button
              className="group rounded-xl border border-primary p-6! text-base font-medium text-shadow-lg/10 inset-shadow-sm inset-shadow-white/50 shadow-xl/10"
              leftIcon={<CreditCard className="size-4! md:size-5!" />}
              rightIcon={
                <ArrowRight className="size-4! md:size-5! transition-transform duration-500 group-hover:translate-x-3" />
              }
            >
              {PAYMENT_REQUIRED_402_DATA.primaryCta.label}
            </Button>
          </Link>

          <Link href={PAYMENT_REQUIRED_402_DATA.secondaryCta.href}>
            <Button
              variant="outline"
              className="group rounded-xl border-primary/70 bg-background! p-6! text-base font-medium shadow-xl/10"
              leftIcon={<Layers className="size-4! md:size-5!" />}
              rightIcon={
                <ArrowRight className="size-4! md:size-5! transition-transform duration-500 group-hover:translate-x-3" />
              }
            >
              {PAYMENT_REQUIRED_402_DATA.secondaryCta.label}
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Layer 3: Large 402 Anchor at Bottom Center */}
      <h1 className="pointer-events-none oswald absolute -bottom-1/5 left-1/2 z-20 -translate-x-1/2 translate-y-1/5 text-[30vw] font-extrabold leading-none tracking-tighter text-background [-webkit-text-stroke:2px_color-mix(in_oklab,var(--color-foreground)_40%,transparent)] sm:text-[40vw] lg:text-[50vw]">
        {PAYMENT_REQUIRED_402_DATA.statusCode}
      </h1>

      {/* Edge Vignette Overlays */}
      <div className="pointer-events-none absolute bottom-0 left-0 z-25 h-1/6 w-full bg-linear-to-t from-background via-background/60 to-transparent" />
    </div>
  );
}