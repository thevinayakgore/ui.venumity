"use client";
import Link from "next/link";
import * as React from "react";
import { Button } from "../../actions/button";
import { motion, useReducedMotion } from "motion/react";
import {
  Home,
  Layers,
  ArrowLeft,
  ArrowRight,
  ChevronsLeft,
} from "lucide-react";

const CURSOR_CIRCULAR_RADIUS = 160;
const VENUMITY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const BAD_REQUEST_400_DATA = {
  statusCode: "400",
  title: "😕 Bad Request",
  description:
    "HTTP 400 means the server could not process your request due to malformed syntax, invalid parameters, or a corrupted payload.",
  primaryCta: {
    label: "Go Back Home",
    href: "/",
  },
  secondaryCta: {
    label: "Components",
    href: "/components",
  },
  returnAction: {
    label: "Return to previous page",
    href: "/",
  },
  particles: {
    count: 3000,
    minSize: 1.5,
    maxSize: 4,
    color: "color-mix(in oklab, var(--foreground) 40%, transparent)",
  },
} as const;

export const BAD_REQUEST_400_ACTIONS = [
  {
    id: "primary",
    label: BAD_REQUEST_400_DATA.primaryCta.label,
    href: BAD_REQUEST_400_DATA.primaryCta.href,
    variant: "primary",
  },
  {
    id: "secondary",
    label: BAD_REQUEST_400_DATA.secondaryCta.label,
    href: BAD_REQUEST_400_DATA.secondaryCta.href,
    variant: "secondary",
  },
] as const;

export interface BadRequest400PageProps {
  particleCount?: number;
  minParticleSize?: number;
  maxParticleSize?: number;
  particleColor?: string;
}

const MotionLink = motion.create(Link);

interface CanvasParticle {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  swirlAngle: number;
  swirlRadius: number;
}

function clampSize(value: number): number {
  if (Number.isNaN(value)) return 2;
  return Math.max(1.5, Math.min(4.5, value));
}

function buildParticles(
  count: number,
  width: number,
  height: number,
  minSize: number,
  maxSize: number,
): CanvasParticle[] {
  const safeCount = Math.max(
    0,
    Math.min(25000, Number.isNaN(count) ? 0 : Math.floor(count)),
  );
  const low = clampSize(Math.min(minSize, maxSize));
  const high = clampSize(Math.max(minSize, maxSize));
  const span = Math.max(0, high - low);

  const items: CanvasParticle[] = new Array(safeCount);
  for (let i = 0; i < safeCount; i++) {
    const s1 = Math.sin((i + 1) * 12.9898) * 43758.5453;
    const r1 = s1 - Math.floor(s1);

    const s2 = Math.sin((i + 1) * 78.233) * 24634.6345;
    const r2 = s2 - Math.floor(s2);

    const s3 = Math.sin((i + 1) * 39.425) * 19283.4712;
    const r3 = s3 - Math.floor(s3);

    const s4 = Math.sin((i + 1) * 93.989) * 67345.8913;
    const r4 = s4 - Math.floor(s4);

    const originX = r1 * width;
    const originY = r2 * height;

    items[i] = {
      originX,
      originY,
      x: originX,
      y: originY,
      vx: 0,
      vy: 0,
      size: low + r3 * span,
      phase: r1 * Math.PI * 2,
      speed: 0.001 + r4 * 0.0016,
      swirlAngle: r3 * Math.PI * 2,
      swirlRadius: 5 + r4 * 10,
    };
  }
  return items;
}

function resolveColor(color: string, fallbackEl: HTMLElement | null): string {
  if (!fallbackEl) return "rgba(128, 128, 128, 0.6)";
  const probe = document.createElement("span");
  probe.style.color = color || BAD_REQUEST_400_DATA.particles.color;
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  fallbackEl.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved || "rgba(128, 128, 128, 0.6)";
}

export default function BadRequest400Page({
  particleCount = BAD_REQUEST_400_DATA.particles.count,
  minParticleSize = BAD_REQUEST_400_DATA.particles.minSize,
  maxParticleSize = BAD_REQUEST_400_DATA.particles.maxSize,
  particleColor = BAD_REQUEST_400_DATA.particles.color,
}: BadRequest400PageProps) {
  const prefersReduced = useReducedMotion();

  const containerRef = React.useRef<HTMLDivElement>(null);
  const particleCanvasRef = React.useRef<HTMLCanvasElement>(null);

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
    const particleCanvas = particleCanvasRef.current;
    const container = containerRef.current;
    if (!particleCanvas || !container) return;

    const pCtx = particleCanvas.getContext("2d", { alpha: true });
    if (!pCtx) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let fill = resolveColor(particleColor, container);

    let particles = buildParticles(
      particleCount,
      width,
      height,
      minParticleSize,
      maxParticleSize,
    );

    const resize = () => {
      if (!containerRef.current || !particleCanvasRef.current) return;
      width = containerRef.current.clientWidth || window.innerWidth;
      height = containerRef.current.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const scaledW = Math.floor(width * dpr);
      const scaledH = Math.floor(height * dpr);

      particleCanvasRef.current.width = scaledW;
      particleCanvasRef.current.height = scaledH;
      particleCanvasRef.current.style.width = `${width}px`;
      particleCanvasRef.current.style.height = `${height}px`;

      particles = buildParticles(
        particleCount,
        width,
        height,
        minParticleSize,
        maxParticleSize,
      );
    };

    const refreshPalette = () => {
      fill = resolveColor(particleColor, container);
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

      pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pCtx.clearRect(0, 0, width, height);
      pCtx.fillStyle = fill;

      const { x: cx, y: cy, active } = pointerPosRef.current;
      const radiusSq = CURSOR_CIRCULAR_RADIUS * CURSOR_CIRCULAR_RADIUS;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const baseX = prefersReduced
          ? p.originX
          : p.originX + Math.cos(now * p.speed + p.phase) * 4;
        const baseY = prefersReduced
          ? p.originY
          : p.originY + Math.sin(now * p.speed * 1.15 + p.phase) * 4;

        let targetX = baseX;
        let targetY = baseY;
        let stiffness = 0.1;
        let damping = 0.78;

        if (!prefersReduced && active) {
          const dx = p.originX - cx;
          const dy = p.originY - cy;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq) || 1;
            const falloff = 1 - dist / CURSOR_CIRCULAR_RADIUS;
            const angle = p.swirlAngle + now * 0.0055;
            targetX = baseX + Math.cos(angle) * p.swirlRadius * falloff;
            targetY = baseY + Math.sin(angle) * p.swirlRadius * falloff;
            stiffness = 0.16;
            damping = 0.72;
          }
        }

        const ax = (targetX - p.x) * stiffness * stepScale;
        const ay = (targetY - p.y) * stiffness * stepScale;

        p.vx = (p.vx + ax) * damping;
        p.vy = (p.vy + ay) * damping;
        p.x += p.vx;
        p.y += p.vy;

        pCtx.beginPath();
        pCtx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        pCtx.fill();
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
  }, [particleCount, minParticleSize, maxParticleSize, particleColor, prefersReduced]);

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
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background p-5 select-none md:p-10"
    >
      {/* Layer 1: Full-Page Particle Canvas */}
      <canvas
        ref={particleCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Layer 2: Full-Page Giant Backdrop Number */}
      <h1 className="pointer-events-none oswald absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-[30vw] font-extrabold leading-none tracking-tighter text-background [-webkit-text-stroke:2px_color-mix(in_oklab,var(--color-foreground)_40%,transparent)] sm:text-[40vw] lg:text-[50vw]">
        {BAD_REQUEST_400_DATA.statusCode}
      </h1>

      {/* Layer 3: Centered Frosted Content Card */}
      <motion.div
        initial={
          prefersReduced
            ? false
            : { opacity: 0, y: 14, scale: 0.98, filter: "blur(6px)" }
        }
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.35, ease: VENUMITY_EASE }}
        className="relative z-30 w-full max-w-xl overflow-hidden rounded-3xl border border-foreground/20 bg-card/5 p-5 text-center text-foreground shadow-xl backdrop-blur-sm md:rounded-[2.5rem] md:p-10"
      >
        <div className="relative z-10 w-full">
          <p className="text-3xl font-medium tracking-tight sm:text-5xl">
            {BAD_REQUEST_400_DATA.title}
          </p>

          <p className="mx-auto mt-3 w-full text-sm font-medium leading-relaxed text-muted-foreground md:text-base">
            {BAD_REQUEST_400_DATA.description}
          </p>

          <div className="my-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-3">
            {BAD_REQUEST_400_ACTIONS.map((action) =>
              action.variant === "primary" ? (
                <Link key={action.id} href={action.href}>
                  <Button
                    className="group p-6! text-base font-medium text-shadow-lg/10 border border-primary inset-shadow-sm inset-shadow-white/50 shadow-xl/10 rounded-xl"
                    leftIcon={
                      <ArrowLeft className="size-4! md:size-5! group-hover:-translate-x-3 transition-transform duration-500" />
                    }
                    rightIcon={<Home className="size-4! md:size-5!" />}
                  >
                    {action.label}
                  </Button>
                </Link>
              ) : (
                <Link key={action.id} href={action.href}>
                  <Button
                    variant="outline"
                    className="group p-6! bg-background! border-primary/70 text-base font-medium shadow-xl/10 rounded-xl"
                    leftIcon={<Layers className="size-4! md:size-5!" />}
                    rightIcon={
                      <ArrowRight className="size-4! md:size-5! group-hover:translate-x-3 transition-transform duration-500" />
                    }
                  >
                    {action.label}
                  </Button>
                </Link>
              ),
            )}
          </div>

          <div className="flex items-center justify-center">
            <MotionLink
              href={BAD_REQUEST_400_DATA.returnAction.href}
              initial="rest"
              animate="rest"
              whileHover="hover"
              className="group inline-flex items-center gap-3 text-sm md:text-base text-primary-foreground font-medium text-shadow-lg/10"
            >
              <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
                <motion.span
                  variants={{
                    rest: { opacity: 1, x: 0, scale: 1 },
                    hover: { opacity: 0, x: -20, scale: 0 },
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="absolute"
                >
                  <ArrowLeft className="size-5" />
                </motion.span>

                <motion.span
                  variants={{
                    rest: { opacity: 0, x: 20, scale: 0 },
                    hover: { opacity: 1, x: 0, scale: 1.5 },
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="absolute"
                >
                  <ChevronsLeft className="size-5" />
                </motion.span>
              </span>
              {BAD_REQUEST_400_DATA.returnAction.label}
            </MotionLink>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 z-0 bg-linear-to-t from-primary via-transparent opacity-90 h-full w-full" />
      </motion.div>

      {/* Edge Vignette Overlays */}
      <div className="pointer-events-none absolute bottom-0 left-0 z-25 h-1/6 w-full bg-linear-to-t from-background via-background/60 to-transparent" />
      <div className="pointer-events-none absolute top-0 left-0 z-25 h-1/6 w-full bg-linear-to-b from-background via-background/60 to-transparent" />
      <div className="pointer-events-none absolute top-0 left-0 z-25 h-full w-1/6 bg-linear-to-r from-background via-background/60 to-transparent" />
      <div className="pointer-events-none absolute top-0 right-0 z-25 h-full w-1/6 bg-linear-to-l from-background via-background/60 to-transparent" />
    </div>
  );
}