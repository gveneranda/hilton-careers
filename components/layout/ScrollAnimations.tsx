"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const selector = [
  "main h1",
  "main h2",
  "main h3",
  "main p",
  "main article",
  "main .editorial-card",
  "main img",
  "main iframe",
  "footer"
].join(",");

export function ScrollAnimations() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
    );

    function register(root: ParentNode = document) {
      const elements = Array.from(root.querySelectorAll<HTMLElement>(selector))
        .filter((element) => !element.closest("[data-no-scroll-reveal]"))
        .filter((element) => !element.classList.contains("scroll-reveal"));

      elements.forEach((element, index) => {
        element.classList.add("scroll-reveal");
        element.style.setProperty("--scroll-reveal-delay", `${Math.min(index % 6, 5) * 70}ms`);

        if (reduceMotion) {
          element.classList.add("is-visible");
        } else {
          observer.observe(element);
        }
      });
    }

    register();

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) register(node);
        });
      });
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
