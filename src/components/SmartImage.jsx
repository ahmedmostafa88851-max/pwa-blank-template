import { useEffect, useRef, useState } from "react";

const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".JPG", ".JPEG", ".PNG", ".WEBP"];

function buildCandidates(src) {
  if (!src || typeof src !== "string") return [];
  const trimmed = src.trim();
  if (!trimmed) return [];

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return [trimmed];
  }

  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const lastDot = cleanPath.lastIndexOf(".");
  const lastSlash = cleanPath.lastIndexOf("/");

  if (lastDot > lastSlash) {
    const baseWithoutExt = cleanPath.slice(0, lastDot);
    const currentExt = cleanPath.slice(lastDot);
    const list = [cleanPath];

    for (const ext of EXTENSIONS) {
      const candidate = `${baseWithoutExt}${ext}`;
      if (candidate.toLowerCase() !== currentExt.toLowerCase() && !list.includes(candidate)) {
        list.push(candidate);
      }
    }
    return list;
  }

  return EXTENSIONS.map((ext) => `${cleanPath}${ext}`);
}

export default function SmartImage({
  src,
  alt = "",
  fallbackSrc = "",
  className = "",
  onAllFailed,
  onError: externalOnError,
  ...rest
}) {
  const candidates = buildCandidates(src);
  const candidatesKey = candidates.join("|");
  const [index, setIndex] = useState(0);
  const [fallbackBroken, setFallbackBroken] = useState(false);
  const notifiedRef = useRef(false);

  useEffect(() => {
    setIndex(0);
    setFallbackBroken(false);
    notifiedRef.current = false;
  }, [candidatesKey, fallbackSrc]);

  useEffect(() => {
    const hasFallback = Boolean(fallbackSrc) && !fallbackBroken;
    if (candidates.length === 0 && !hasFallback && !notifiedRef.current) {
      notifiedRef.current = true;
      onAllFailed?.();
    }
  }, [candidates.length, fallbackSrc, fallbackBroken, onAllFailed]);

  const handleError = (e) => {
    externalOnError?.(e);
    setIndex((prev) => {
      if (prev + 1 < candidates.length) {
        return prev + 1;
      }
      const hasFallback = Boolean(fallbackSrc) && !fallbackBroken;
      if (!hasFallback && !notifiedRef.current) {
        notifiedRef.current = true;
        onAllFailed?.();
      }
      return candidates.length;
    });
  };

  if (index < candidates.length) {
    return (
      <img
        src={candidates[index]}
        alt={alt}
        decoding="async"
        className={className}
        onError={handleError}
        {...rest}
      />
    );
  }

  if (fallbackSrc && !fallbackBroken) {
    return (
      <img
        src={fallbackSrc}
        alt={alt}
        decoding="async"
        className={className}
        onError={(e) => {
          externalOnError?.(e);
          setFallbackBroken(true);
          if (!notifiedRef.current) {
            notifiedRef.current = true;
            onAllFailed?.();
          }
        }}
        {...rest}
      />
    );
  }

  return null;
}
