"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * next/image with a graceful fallback: remote avatars can fail (CDN throttling,
 * offline, hotlink protection) and a broken image leaks its alt text into the
 * card. On error we paint a neutral placeholder instead.
 */
export function SafeImage({ alt, className, fill, ...props }: Omit<ImageProps, "onError">) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center bg-surface-hover text-muted-foreground",
          fill && "absolute inset-0",
          className
        )}
      >
        <UserRound aria-hidden="true" size={fill ? 72 : 56} className="opacity-35" />
      </div>
    );
  }

  return (
    <Image
      {...props}
      fill={fill}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
