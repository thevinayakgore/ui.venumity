"use client";
import Link from "next/link";
import * as React from "react";
import { Button } from "@/components/venumity/actions/button";
import { motion, useReducedMotion } from "motion/react";
import { Mail, ArrowLeft, ArrowRight, ChevronsLeft } from "lucide-react";
import {
  Card,
  CardTitle,
  CardFooter,
  CardHeader,
  CardContent,
  CardSubtitle,
  CardDescription,
} from "@/components/venumity/layouts/card";

// Minimum pointer travel (px) before spawning another status replica stamp
const STAMP_MIN_DISTANCE = 3;
// Upper cap on concurrent replica stamps to keep the canvas trail bounded
const STAMP_MAX_COUNT = 80;
// Lifetime (ms) of each replica stamp before fading out completely
const STAMP_LIFETIME_MS = 1500;
// Font size (px) used when rendering replica stamps on the canvas
const REPLICA_FONT_PX = 50;

type AuthStage = "idle" | "redirecting" | "verifying" | "authorized";

export const UNAUTHORIZED_401_DATA = {
  statusCode: "401",
  heading: "Authorise",
  badge: "HTTP 401 · UNAUTHORIZED",
  description:
    "Your request lacks valid authentication credentials or your session has expired. Sign in with a provider or email to continue.",
  secondaryCta: {
    label: "Go Back Home",
    href: "/",
  },
  signupLink: {
    label: "Create account · Sign up",
    href: "/signup",
  },
  returnAction: {
    label: "Go back Home",
    href: "/",
  },
} as const;

export interface Unauthorized401PageProps {
  className?: string;
}

const MotionLink = motion.create(Link);

interface CursorStamp {
  id: number;
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  bornAt: number;
}

function resolveColor(color: string, fallbackEl: HTMLElement | null): string {
  if (!fallbackEl) return "rgba(128, 128, 128, 0.6)";
  const probe = document.createElement("span");
  probe.style.color = color;
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.pointerEvents = "none";
  fallbackEl.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved || "rgba(128, 128, 128, 0.6)";
}

function isPointInsideRect(
  x: number,
  y: number,
  rect: DOMRect,
  padding = 0,
): boolean {
  return (
    x >= rect.left - padding &&
    x <= rect.right + padding &&
    y >= rect.top - padding &&
    y <= rect.bottom + padding
  );
}

export default function Unauthorized401Page({
  className = "",
}: Unauthorized401PageProps) {
  const prefersReduced = useReducedMotion();
  const [authStage] = React.useState<AuthStage>("idle");

  const stageTimersRef = React.useRef<number[]>([]);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const cardWrapperRef = React.useRef<HTMLDivElement>(null);
  const replicaCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const particleCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const customCursorRef = React.useRef<HTMLSpanElement>(null);

  const pointerPosRef = React.useRef<{
    x: number;
    y: number;
    prevX: number;
    prevY: number;
    active: boolean;
  }>({
    x: -9999,
    y: -9999,
    prevX: -9999,
    prevY: -9999,
    active: false,
  });

  const stampsRef = React.useRef<CursorStamp[]>([]);
  const stampIdRef = React.useRef(0);
  const lastStampPosRef = React.useRef<{ x: number; y: number }>({
    x: -9999,
    y: -9999,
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

  const statusLabel =
    authStage === "authorized" ? "200" : UNAUTHORIZED_401_DATA.statusCode;

  const clearStageTimers = React.useCallback(() => {
    stageTimersRef.current.forEach((t) => window.clearTimeout(t));
    stageTimersRef.current = [];
  }, []);

  React.useEffect(() => clearStageTimers, [clearStageTimers]);

  const syncCustomCursor = React.useCallback(
    (clientX: number, clientY: number, active: boolean) => {
      const cursorEl = customCursorRef.current;
      const containerEl = containerRef.current;
      if (!cursorEl || !containerEl) return;

      if (!active) {
        cursorEl.style.opacity = "0";
        return;
      }

      const cardRect = cardWrapperRef.current?.getBoundingClientRect();
      const overCard = cardRect
        ? isPointInsideRect(clientX, clientY, cardRect)
        : false;

      if (overCard) {
        cursorEl.style.opacity = "0";
        return;
      }

      const containerRect = containerEl.getBoundingClientRect();
      const localX = clientX - containerRect.left;
      const localY = clientY - containerRect.top;
      cursorEl.style.transform = `translate3d(${localX}px, ${localY}px, 0) translate(-50%, -50%)`;
      cursorEl.style.opacity = "1";
    },
    [],
  );

  React.useEffect(() => {
    const replicaCanvas = replicaCanvasRef.current;
    const container = containerRef.current;
    if (!replicaCanvas || !container) return;

    const rCtx = replicaCanvas.getContext("2d", { alpha: true });
    if (!rCtx) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let replicaColors = [
      resolveColor("var(--color-primary)", container),
      resolveColor("var(--color-foreground)", container),
      resolveColor("var(--color-background)", container),
    ];
    let replicaOutlineColor = resolveColor(
      "color-mix(in oklab, var(--color-foreground) 45%, transparent)",
      container,
    );

    const resize = () => {
      if (!containerRef.current || !replicaCanvasRef.current) return;
      width = containerRef.current.clientWidth || window.innerWidth;
      height = containerRef.current.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const scaledW = Math.floor(width * dpr);
      const scaledH = Math.floor(height * dpr);

      replicaCanvasRef.current.width = scaledW;
      replicaCanvasRef.current.height = scaledH;
      replicaCanvasRef.current.style.width = `${width}px`;
      replicaCanvasRef.current.style.height = `${height}px`;
    };

    const refreshPalette = () => {
      replicaColors = [
        resolveColor("var(--color-primary)", container),
        resolveColor("var(--color-foreground)", container),
        resolveColor("var(--color-background)", container),
      ];
      replicaOutlineColor = resolveColor(
        "color-mix(in oklab, var(--color-foreground) 45%, transparent)",
        container,
      );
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

      rCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rCtx.clearRect(0, 0, width, height);

      if (!prefersReduced && stampsRef.current.length > 0) {
        const activeStamps: CursorStamp[] = [];
        rCtx.save();

        const cardEl = cardWrapperRef.current;
        if (cardEl) {
          const cRect = container.getBoundingClientRect();
          const fRect = cardEl.getBoundingClientRect();
          const fx = fRect.left - cRect.left;
          const fy = fRect.top - cRect.top;

          rCtx.beginPath();
          rCtx.rect(0, 0, width, height);
          rCtx.moveTo(fx, fy);
          rCtx.lineTo(fx, fy + fRect.height);
          rCtx.lineTo(fx + fRect.width, fy + fRect.height);
          rCtx.lineTo(fx + fRect.width, fy);
          rCtx.closePath();
          rCtx.clip("evenodd");
        }

        rCtx.font = `900 ${REPLICA_FONT_PX}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        rCtx.textAlign = "center";
        rCtx.textBaseline = "middle";
        rCtx.lineWidth = 1.5;

        const springK = 0.14;
        const springDamping = 0.72;

        for (let i = 0; i < stampsRef.current.length; i++) {
          const s = stampsRef.current[i];
          const age = now - s.bornAt;
          if (age >= STAMP_LIFETIME_MS) continue;

          const ax = (s.originX - s.x) * springK * stepScale;
          const ay = (s.originY - s.y) * springK * stepScale;
          s.vx = (s.vx + ax) * springDamping;
          s.vy = (s.vy + ay) * springDamping;
          s.x += s.vx * stepScale;
          s.y += s.vy * stepScale;

          const progress = age / STAMP_LIFETIME_MS;
          const alpha = Math.pow(1 - progress, 1.35);
          const springScale =
            1 + Math.sin(progress * Math.PI) * 0.12 - progress * 0.16;

          const colorIndex = s.id % 3;
          const fillSwatch = replicaColors[colorIndex];

          rCtx.save();
          rCtx.translate(s.x, s.y);
          rCtx.scale(springScale, springScale);
          rCtx.globalAlpha = alpha;
          rCtx.fillStyle = fillSwatch;
          rCtx.strokeStyle =
            colorIndex === 2 ? replicaOutlineColor : "transparent";

          rCtx.fillText(statusLabel, 0, 0);
          if (colorIndex === 2) {
            rCtx.strokeText(statusLabel, 0, 0);
          }
          rCtx.restore();

          activeStamps.push(s);
        }

        stampsRef.current = activeStamps;
        rCtx.restore();
      }

      if (
        !prefersReduced ||
        pointerPosRef.current.active ||
        stampsRef.current.length > 0
      ) {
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
  }, [prefersReduced, statusLabel]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    syncCustomCursor(e.clientX, e.clientY, true);

    if (prefersReduced) return;
    if (cardWrapperRef.current?.contains(e.target as Node)) return;

    pendingMoveRef.current = { px, py, active: true };

    if (rafMoveRef.current === null) {
      rafMoveRef.current = window.requestAnimationFrame(() => {
        const next = pendingMoveRef.current;
        const prev = pointerPosRef.current;
        const dx = prev.active ? next.px - prev.x : 0;
        const dy = prev.active ? next.py - prev.y : 0;

        pointerPosRef.current = {
          x: next.px,
          y: next.py,
          prevX: prev.active ? prev.x : next.px,
          prevY: prev.active ? prev.y : next.py,
          active: next.active,
        };

        const stampDx = next.px - lastStampPosRef.current.x;
        const stampDy = next.py - lastStampPosRef.current.y;
        if (Math.hypot(stampDx, stampDy) >= STAMP_MIN_DISTANCE) {
          lastStampPosRef.current = { x: next.px, y: next.py };
          const id = stampIdRef.current++;
          const nextStamps = stampsRef.current;
          nextStamps.push({
            id,
            originX: next.px,
            originY: next.py,
            x: next.px,
            y: next.py,
            vx: dx * 0.22,
            vy: dy * 0.22,
            bornAt: performance.now(),
          });
          if (nextStamps.length > STAMP_MAX_COUNT) {
            nextStamps.splice(0, nextStamps.length - STAMP_MAX_COUNT);
          }
        }

        rafMoveRef.current = null;
      });
    }
  };

  const handlePointerLeave = () => {
    syncCustomCursor(-9999, -9999, false);
    pointerPosRef.current = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      active: false,
    };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative flex items-start justify-between p-5 md:p-10 lg:p-15 overflow-hidden cursor-none ${className} w-full h-screen`}
    >
      {/* Layer 1: Full-Page Particle Canvas */}
      <canvas
        ref={particleCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />
      <h1 className="pointer-events-none absolute -left-1/5 -bottom-1/5 translate-x-1/5 -z-10 oswald leading-none font-extrabold tracking-tighter text-background [-webkit-text-stroke:2px_color-mix(in_oklab,var(--color-foreground)_40%,transparent)] text-[30vw] sm:text-[50vw] lg:text-[60vw]">
        {statusLabel}
      </h1>

      {/* Right-Anchored Venumity Card with Provider Login Buttons (Preserved) */}
      <div
        ref={cardWrapperRef}
        onPointerEnter={() => syncCustomCursor(-9999, -9999, false)}
        className="z-20 ml-auto cursor-auto"
      >
        <Card className="bg-linear-to-b from-primary via-background to-background border border-primary inset-shadow-sm inset-shadow-white/50 rounded-3xl min-w-md">
          <CardHeader className="p-3 md:p-5 font-medium">
            <CardSubtitle className="font-mono text-xs font-semibold tracking-wider uppercase text-primary-foreground text-shadow-lg/5">
              {authStage === "authorized"
                ? "HTTP 200 · AUTHORIZED"
                : UNAUTHORIZED_401_DATA.badge}
            </CardSubtitle>
            <CardTitle className="mt-1 text-5xl font-black tracking-tighter sm:text-6xl text-primary-foreground text-shadow-lg/10">
              {UNAUTHORIZED_401_DATA.heading}
            </CardTitle>
            <CardDescription className="mt-2 text-sm sm:text-base text-foreground">
              {UNAUTHORIZED_401_DATA.description}
            </CardDescription>
          </CardHeader>

          <CardContent className="gap-2! p-3 md:p-5 shadow-lg/5 rounded-2xl w-full">
            {OAUTH_PROVIDERS.map(({ id, label, Icon }) => (
              <Button
                size="lg"
                key={id}
                variant="outline"
                leftIcon={<Icon />}
                className="group bg-card! border-foreground/15 w-full"
              >
                {label}
              </Button>
            ))}

            <Button
              leftIcon={<Mail className="size-5! shrink-0" />}
              rightIcon={
                <ArrowRight className="size-5! transition-transform duration-300 group-hover/email:translate-x-3" />
              }
              className="group/email p-6! mt-3 text-base font-medium text-shadow-lg/10 border border-primary inset-shadow-sm inset-shadow-white/50 shadow-xl/10 rounded-lg"
            >
              Continue with Email
            </Button>
          </CardContent>

          <CardFooter className="flex items-start justify-between gap-3 p-3 md:p-5 w-full">
            <Link
              href={UNAUTHORIZED_401_DATA.signupLink.href}
              className="text-sm font-semibold text-primary underline underline-offset-4"
            >
              {UNAUTHORIZED_401_DATA.signupLink.label}
            </Link>

            <MotionLink
              href={UNAUTHORIZED_401_DATA.returnAction.href}
              initial="rest"
              animate="rest"
              whileHover="hover"
              className="group inline-flex items-center gap-3 text-sm font-medium"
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
                    hover: { opacity: 1, x: 0, scale: 1.3 },
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="absolute"
                >
                  <ChevronsLeft className="size-5" />
                </motion.span>
              </span>
              {UNAUTHORIZED_401_DATA.returnAction.label}
            </MotionLink>
          </CardFooter>
        </Card>
      </div>

      {/* Edge Vignette Overlays */}
      <div className="pointer-events-none absolute bottom-0 left-0 z-25 h-1/6 w-full bg-linear-to-t from-background via-background/60 to-transparent" />
      <div className="pointer-events-none absolute top-0 left-0 z-25 h-full w-1/6 bg-linear-to-r from-background via-background/60 to-transparent" />

      {/* Topmost Replicas Canvas */}
      <canvas
        ref={replicaCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 h-full w-full"
      />

      {/* Plain 401 Cursor Outside the Card */}
      <span
        ref={customCursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 font-mono font-black leading-none tracking-tighter text-foreground will-change-transform"
        style={{ fontSize: `${REPLICA_FONT_PX}px`, opacity: 0 }}
      >
        {statusLabel}
      </span>
    </div>
  );
}

const GoogleIcon = () => (
  <svg
    width="24"
    height="24"
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-4 shrink-0"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
    />
  </svg>
);

const XIcon = () => (
  <svg
    width="24"
    height="24"
    fill="currentColor"
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-4 shrink-0"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const GitHubIcon = () => (
  <svg
    width="24"
    height="24"
    fill="currentColor"
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-4 shrink-0"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z"
    />
  </svg>
);

export const OAUTH_PROVIDERS = [
  { id: "google", label: "Continue with Google", Icon: GoogleIcon },
  { id: "twitter", label: "Continue with Twitter", Icon: XIcon },
  { id: "github", label: "Continue with GitHub", Icon: GitHubIcon },
] as const;
