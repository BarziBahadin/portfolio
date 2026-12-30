"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useTravel, warmGallery, type Place } from "./travel";

/** A normal link, so it can still open in a new tab, that travels when clicked */
export default function PlaceLink({ to, onClick, ...rest }: { to: Place } & Omit<ComponentProps<typeof Link>, "href">) {
  const travel = useTravel();
  const ready = () => { if (to === "gallery") warmGallery(); };
  return (
    <Link
      {...rest}
      href={to === "os" ? "/" : `/${to}`}
      onPointerEnter={ready}
      onFocus={ready}
      onClick={(e) => {
        onClick?.(e);
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        travel(to);
      }}
    />
  );
}
