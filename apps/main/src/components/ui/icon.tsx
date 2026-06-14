import React from "react";

type IconName =
  | "qr" | "cart" | "plus" | "minus" | "arrow-right" | "arrow-left"
  | "check" | "x" | "search" | "menu" | "settings" | "bell"
  | "chevron-right" | "chevron-down" | "clock" | "flame" | "home"
  | "list" | "grid" | "chart" | "users" | "table" | "kitchen"
  | "eye" | "edit" | "trash" | "wifi" | "battery" | "signal"
  | "star" | "leaf" | "download" | "printer" | "utensils"
  | "log-out" | "user" | "image" | "refresh" | "copy" | "link"
  | "chevron-up" | "filter" | "sort" | "upload" | "check-circle" | "tag"
  | "sun" | "moon" | "message-circle" | "eye-off" | "credit-card"
  | "info" | "alert-triangle";

interface IconProps {
  name: IconName;
  size?: number;
  stroke?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function Icon({ name, size = 18, stroke = 1.6, className, style }: IconProps) {
  const s: React.SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    viewBox: "0 0 24 24",
    className,
    style,
  };

  switch (name) {
    case "qr": return <svg {...s}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M20 14v.01M14 20h.01M17 17v4M20 17h.01M20 20h.01"/></svg>;
    case "cart": return <svg {...s}><path d="M3 4h2l2.5 12.5a2 2 0 0 0 2 1.5h8.5a2 2 0 0 0 2-1.5L22 8H6"/><circle cx="10" cy="21" r="1"/><circle cx="18" cy="21" r="1"/></svg>;
    case "plus": return <svg {...s}><path d="M12 5v14M5 12h14"/></svg>;
    case "minus": return <svg {...s}><path d="M5 12h14"/></svg>;
    case "arrow-right": return <svg {...s}><path d="M5 12h14M13 5l7 7-7 7"/></svg>;
    case "arrow-left": return <svg {...s}><path d="M19 12H5M11 5l-7 7 7 7"/></svg>;
    case "check": return <svg {...s}><path d="M20 6L9 17l-5-5"/></svg>;
    case "check-circle": return <svg {...s}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
    case "x": return <svg {...s}><path d="M18 6L6 18M6 6l12 12"/></svg>;
    case "search": return <svg {...s}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>;
    case "menu": return <svg {...s}><path d="M4 6h16M4 12h16M4 18h16"/></svg>;
    case "settings": return <svg {...s}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>;
    case "bell": return <svg {...s}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>;
    case "chevron-right": return <svg {...s}><path d="M9 6l6 6-6 6"/></svg>;
    case "chevron-down": return <svg {...s}><path d="M6 9l6 6 6-6"/></svg>;
    case "chevron-up": return <svg {...s}><path d="M18 15l-6-6-6 6"/></svg>;
    case "clock": return <svg {...s}><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>;
    case "flame": return <svg {...s}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c3 0 5-2 5-5 0-2-1-3.5-2-5-1.5 1-3 2.5-3 4 0 1-1 2-2 2s-2-1-2-2.5C7 8 8 6 9 5c-3 1-5.5 4-5.5 7.5C3.5 17 7 21 12 21s8.5-4 8.5-8.5"/></svg>;
    case "home": return <svg {...s}><path d="M3 12l9-9 9 9M5 10v10h14V10"/></svg>;
    case "list": return <svg {...s}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>;
    case "grid": return <svg {...s}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>;
    case "chart": return <svg {...s}><path d="M3 3v18h18M7 14l4-4 4 4 5-5"/></svg>;
    case "users": return <svg {...s}><circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M17 11a4 4 0 1 0 0-6M22 21v-1a6 6 0 0 0-4-5.7"/></svg>;
    case "table": return <svg {...s}><path d="M4 9h16M4 9c0-2 1-4 8-4s8 2 8 4M4 9c0 1.5 1 3 3 3h10c2 0 3-1.5 3-3M7 12v8M17 12v8"/></svg>;
    case "kitchen": return <svg {...s}><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M7 6h.01M11 6h.01"/></svg>;
    case "eye": return <svg {...s}><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "eye-off": return <svg {...s}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"/></svg>;
    case "edit": return <svg {...s}><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>;
    case "trash": return <svg {...s}><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>;
    case "wifi": return <svg {...s}><path d="M5 12.55a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M2 8.82a15 15 0 0 1 20 0"/><circle cx="12" cy="20" r="0.5" fill="currentColor"/></svg>;
    case "battery": return <svg {...s}><rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2"/></svg>;
    case "signal": return <svg {...s}><path d="M2 18v2M7 14v6M12 10v10M17 6v14M22 2v18"/></svg>;
    case "star": return <svg {...s}><path d="M12 2l3 7h7l-6 4 2 8-6-4-6 4 2-8-6-4h7z"/></svg>;
    case "leaf": return <svg {...s}><path d="M21 3c-7 0-14 4-14 12 0 2 1 4 2 5 5-2 10-7 11-12M3 21c0-4 4-8 8-10"/></svg>;
    case "download": return <svg {...s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>;
    case "printer": return <svg {...s}><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg>;
    case "utensils": return <svg {...s}><path d="M3 2v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2M5 11v11M14 2c-1 0-2 2-2 5s1 5 2 5h1v9"/></svg>;
    case "log-out": return <svg {...s}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>;
    case "user": return <svg {...s}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
    case "image": return <svg {...s}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>;
    case "refresh": return <svg {...s}><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.8-3.3L23 10M1 14l4.7 4.3A9 9 0 0 0 20.5 15"/></svg>;
    case "copy": return <svg {...s}><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
    case "link": return <svg {...s}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
    case "filter": return <svg {...s}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>;
    case "sort": return <svg {...s}><path d="M3 6h18M6 12h12M9 18h6"/></svg>;
    case "upload": return <svg {...s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>;
    case "tag": return <svg {...s}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;
    case "sun": return <svg {...s}><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>;
    case "moon": return <svg {...s}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>;
    case "message-circle": return <svg {...s}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
    case "credit-card": return <svg {...s}><rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/></svg>;
    case "info": return <svg {...s}><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>;
    case "alert-triangle": return <svg {...s}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
    default: return null;
  }
}
