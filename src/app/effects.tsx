"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function PageEffects() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (el.scrollTop / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [pathname]);
  useEffect(() => {
    const main = document.querySelector("main");
    if (main) { main.classList.remove("page-enter"); void (main as HTMLElement).offsetWidth; main.classList.add("page-enter"); }
  }, [pathname]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("button, a") as HTMLElement | null;
      if (!target || target.hasAttribute("disabled")) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const ripple = document.createElement("span");
      ripple.className = "click-ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      if (getComputedStyle(target).position === "static") target.style.position = "relative";
      target.classList.add("has-ripple");
      target.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-black/10">
      <div className="h-full bg-[#B75B45] transition-[width] duration-100 ease-out" style={{ width: `${progress}%` }} />
    </div>
  );
}
