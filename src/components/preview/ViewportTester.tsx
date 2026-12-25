import { useEffect, useRef, useState } from "react";
import { Laptop, Maximize2, Monitor, RotateCcw, Smartphone, Tablet, X } from "lucide-react";

type DeviceCategory = "mobile" | "tablet" | "laptop" | "desktop";

interface DevicePreset {
  id: DeviceCategory;
  label: string;
  widths: number[];
  defaultWidth: number;
}

const DEVICE_CATEGORIES: DevicePreset[] = [
  { id: "mobile", label: "Mobile", widths: [320, 375, 390, 430], defaultWidth: 390 },
  { id: "tablet", label: "Tablet", widths: [768], defaultWidth: 768 },
  { id: "laptop", label: "Laptop", widths: [1024, 1280], defaultWidth: 1280 },
  { id: "desktop", label: "Desktop", widths: [1440, 1920], defaultWidth: 1440 },
];

const MIN_WIDTH = 280;
const MAX_WIDTH = 2560;
const FRAME_NAME = "zobayer-preview-frame";

function CategoryIcon({ id }: { id: DeviceCategory }) {
  const cls = "size-3.5 shrink-0";
  switch (id) {
    case "mobile":
      return <Smartphone className={cls} aria-hidden="true" />;
    case "tablet":
      return <Tablet className={cls} aria-hidden="true" />;
    case "laptop":
      return <Laptop className={cls} aria-hidden="true" />;
    case "desktop":
      return <Monitor className={cls} aria-hidden="true" />;
  }
}

function categoryForWidth(width: number): DeviceCategory {
  if (width <= 480) return "mobile";
  if (width <= 900) return "tablet";
  if (width <= 1366) return "laptop";
  return "desktop";
}

export function ViewportTester({
  initialPath = "/",
  onClose,
}: {
  initialPath?: string;
  onClose?: () => void;
}) {
  const [category, setCategory] = useState<DeviceCategory>("desktop");
  const [width, setWidth] = useState<number | null>(null);
  const [customInput, setCustomInput] = useState<string>("1440");
  const [fitToScreen, setFitToScreen] = useState(true);
  const [routePath, setRoutePath] = useState<string>(initialPath === "/resume" ? "/resume" : "/");

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 1200, height: 800 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const update = () => {
      setStageSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeCategoryConfig =
    DEVICE_CATEGORIES.find((item) => item.id === category) ?? DEVICE_CATEGORIES[3]!;

  const selectCategory = (next: DevicePreset) => {
    setCategory(next.id);
    setWidth(next.defaultWidth);
    setCustomInput(String(next.defaultWidth));
  };

  const selectWidth = (nextWidth: number) => {
    setWidth(nextWidth);
    setCustomInput(String(nextWidth));
    setCategory(categoryForWidth(nextWidth));
  };

  const applyCustomWidth = (raw: string) => {
    setCustomInput(raw);
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed) && parsed >= MIN_WIDTH && parsed <= MAX_WIDTH) {
      setWidth(parsed);
      setCategory(categoryForWidth(parsed));
    }
  };

  const resetFullWidth = () => {
    setWidth(null);
    setCategory("desktop");
    setCustomInput("1440");
  };

  const paddingX = 32;
  const paddingY = 32;
  const availableWidth = Math.max(280, stageSize.width - paddingX);
  const availableHeight = Math.max(320, stageSize.height - paddingY);

  const targetWidth = width ?? availableWidth;
  const scale =
    width !== null && fitToScreen && width > availableWidth
      ? Math.max(0.2, availableWidth / width)
      : 1;
  const iframeHeight = Math.round(availableHeight / scale);

  const iframeSrc = `${routePath}?standalone=1`;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0e0d0c] text-[#f3eee6]">
      {/* Compact Device Selector Bar */}
      <div
        role="region"
        aria-label="Responsive viewport tester"
        className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-[#171513] px-3 py-2 text-xs"
      >
        {/* Left: Route switcher */}
        <div className="flex items-center gap-2">
          <span className="font-semibold tracking-wider text-[#d87b5b] uppercase">Viewport</span>
          <div className="flex items-center rounded-sm border border-white/10 bg-[#11100f] p-0.5">
            <button
              type="button"
              onClick={() => setRoutePath("/")}
              className={`rounded-xs px-2 py-1 text-[11px] font-medium transition-colors ${
                routePath === "/"
                  ? "bg-white/12 text-[#f3eee6]"
                  : "text-white/60 hover:text-[#f3eee6]"
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setRoutePath("/resume")}
              className={`rounded-xs px-2 py-1 text-[11px] font-medium transition-colors ${
                routePath === "/resume"
                  ? "bg-white/12 text-[#f3eee6]"
                  : "text-white/60 hover:text-[#f3eee6]"
              }`}
            >
              Résumé
            </button>
          </div>
        </div>

        {/* Center: Device category selector + width presets + custom width */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-sm border border-white/10 bg-[#11100f] p-0.5">
            {DEVICE_CATEGORIES.map((item) => {
              const selected = width !== null && category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectCategory(item)}
                  className={`inline-flex items-center gap-1.5 rounded-xs px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    selected ? "bg-[#c06040] text-[#0e0d0c]" : "text-white/70 hover:text-[#f3eee6]"
                  }`}
                >
                  <CategoryIcon id={item.id} />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Preset widths for active category */}
          <div
            className="flex items-center gap-1 rounded-sm border border-white/10 bg-[#11100f] p-0.5"
            aria-label={`${activeCategoryConfig.label} width presets`}
          >
            {activeCategoryConfig.widths.map((preset) => {
              const active = width === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectWidth(preset)}
                  className={`rounded-xs px-2 py-1 font-mono text-[11px] tabular-nums transition-colors ${
                    active
                      ? "bg-white/15 font-semibold text-[#f3eee6]"
                      : "text-white/60 hover:text-[#f3eee6]"
                  }`}
                >
                  {preset}px
                </button>
              );
            })}
          </div>

          {/* Custom width input */}
          <label className="flex items-center gap-1 rounded-sm border border-white/10 bg-[#11100f] px-2 py-0.5">
            <span className="text-[11px] text-white/55">W</span>
            <input
              type="number"
              aria-label="Custom viewport width in pixels"
              min={MIN_WIDTH}
              max={MAX_WIDTH}
              value={customInput}
              onChange={(e) => applyCustomWidth(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.currentTarget.blur();
                }
              }}
              onBlur={() => {
                const parsed = Number.parseInt(customInput, 10);
                if (Number.isNaN(parsed)) {
                  setCustomInput(String(width ?? Math.round(availableWidth)));
                } else {
                  const clamped = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, parsed));
                  setWidth(clamped);
                  setCustomInput(String(clamped));
                  setCategory(categoryForWidth(clamped));
                }
              }}
              className="w-14 bg-transparent py-0.5 font-mono text-[11px] text-[#f3eee6] tabular-nums focus:outline-none"
            />
            <span className="font-mono text-[11px] text-white/45">px</span>
          </label>
        </div>

        {/* Right: Scale toggle, reset, and close */}
        <div className="flex items-center gap-1.5">
          <span className="hidden font-mono text-[11px] text-white/60 tabular-nums md:inline">
            {width === null
              ? "Auto 100%"
              : `${width}px${scale < 1 ? ` · ${Math.round(scale * 100)}%` : ""}`}
          </span>

          {width !== null ? (
            <>
              <button
                type="button"
                aria-pressed={fitToScreen}
                onClick={() => setFitToScreen((v) => !v)}
                title={fitToScreen ? "Showing scaled to fit pane" : "Showing true 1:1 pixel scale"}
                className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 text-[11px] font-medium transition-colors ${
                  fitToScreen
                    ? "border-[#c06040]/60 bg-[#c06040]/15 text-[#f3eee6]"
                    : "border-white/10 bg-[#11100f] text-white/65 hover:text-[#f3eee6]"
                }`}
              >
                <Maximize2 className="size-3" aria-hidden="true" />
                {fitToScreen ? "Fit" : "1:1"}
              </button>
              <button
                type="button"
                onClick={resetFullWidth}
                title="Reset to full preview width"
                aria-label="Reset viewport width to auto"
                className="inline-flex items-center gap-1 rounded-sm border border-white/10 bg-[#11100f] px-2 py-1 text-[11px] text-white/70 transition-colors hover:text-[#f3eee6]"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span className="hidden sm:inline">Auto</span>
              </button>
            </>
          ) : null}

          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              title="Close viewport tester and view full site"
              aria-label="Close viewport tester"
              className="inline-flex items-center justify-center rounded-sm border border-white/10 bg-[#11100f] p-1.5 text-white/70 transition-colors hover:border-white/25 hover:text-[#f3eee6]"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Resizable Website Preview Stage */}
      <div
        ref={stageRef}
        className={`relative flex-1 overflow-auto ${width === null ? "p-0" : "p-4"}`}
      >
        {width === null ? (
          <iframe
            name={FRAME_NAME}
            title="Portfolio responsive preview"
            src={iframeSrc}
            className="block h-full w-full border-0 bg-[#141312]"
          />
        ) : (
          <div
            style={{
              width: Math.round(targetWidth * scale),
              height: availableHeight,
            }}
            className="mx-auto shrink-0 overflow-hidden"
          >
            <div
              style={{
                width: targetWidth,
                height: iframeHeight,
                transform: scale < 1 ? `scale(${scale})` : undefined,
                transformOrigin: "top left",
              }}
              className="overflow-hidden rounded-sm border border-white/15 bg-[#141312] shadow-2xl transition-[width] duration-200 ease-out"
            >
              <iframe
                name={FRAME_NAME}
                title={`Portfolio preview at ${targetWidth}px`}
                src={iframeSrc}
                className="block h-full w-full border-0 bg-[#141312]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
