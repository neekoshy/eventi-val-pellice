import { cn } from "@/lib/utils";

export function Mountains({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 320"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("block w-full", className)}
    >
      <path
        className="fill-ridge-far"
        d="M0 210 120 150 210 185 330 90 430 160 520 120 640 40 760 150 850 105 980 175 1090 80 1210 165 1320 120 1440 180V320H0Z"
      />
      <path
        className="fill-ridge-mid"
        d="M0 260 110 215 220 245 360 170 470 235 600 190 720 250 860 180 990 245 1120 200 1260 255 1360 215 1440 240V320H0Z"
      />
      <path
        className="fill-primary"
        d="M0 300 150 270 300 295 460 255 620 300 800 265 960 300 1130 270 1290 300 1440 280V320H0Z"
      />
    </svg>
  );
}
