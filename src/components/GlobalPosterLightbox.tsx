import { useEffect, useState } from "react";

export function GlobalPosterLightbox() {
  const [active, setActive] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const img = (target.tagName === "IMG" ? target : target.closest("img")) as HTMLImageElement | null;
      if (!img) return;

      if (img.closest("[data-no-lightbox]")) return;
      if (img.closest("[data-poster-lightbox]")) return;

      const src = img.currentSrc || img.getAttribute("src") || "";
      if (!src) return;

      const width = img.clientWidth || img.naturalWidth || 0;
      if (width > 0 && width < 48) return;

      e.preventDefault();
      e.stopPropagation();
      setActive({ src, alt: img.alt || "Locandina evento" });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      data-poster-lightbox="true"
      role="dialog"
      aria-modal="true"
      aria-label={active.alt}
      onClick={() => setActive(null)}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] max-w-[95vw] items-center justify-center"
      >
        <button
          type="button"
          onClick={() => setActive(null)}
          aria-label="Chiudi locandina"
          className="absolute -top-3 -right-3 rounded-full bg-white px-2.5 py-1 text-sm font-semibold text-black shadow hover:bg-neutral-200"
        >
          ✕
        </button>
        <img
          src={active.src}
          alt={active.alt}
          className="max-h-[88vh] max-w-[92vw] rounded object-contain shadow-2xl"
        />
      </div>
    </div>
  );
}
