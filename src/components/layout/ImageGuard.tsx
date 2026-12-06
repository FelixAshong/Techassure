"use client";

import { useEffect } from "react";

/**
 * Makes product photos harder to save on the storefront: no right-click menu or dragging on images,
 * and (through the data-protect-images CSS in globals.css) no long-press "Save image" on phones.
 * This only deters casual saving; anything shown in a browser can still be screenshotted.
 */
export function ImageGuard() {
  useEffect(() => {
    const root = document.documentElement;
    const onImage = (e: Event) => {
      if (e.target instanceof HTMLImageElement) e.preventDefault();
    };
    root.dataset.protectImages = "";
    document.addEventListener("contextmenu", onImage);
    document.addEventListener("dragstart", onImage);
    return () => {
      delete root.dataset.protectImages;
      document.removeEventListener("contextmenu", onImage);
      document.removeEventListener("dragstart", onImage);
    };
  }, []);
  return null;
}
