import { useEffect, useState } from "react";
import { IMAGES } from "../assets/images";

const cache = new Map<string, string>();

function fetchJsonpCover(q: string): Promise<string | null> {
  return new Promise((resolve) => {
    const cb = `__dz_cb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement("script");
    const timer = window.setTimeout(() => {
      cleanup();
      resolve(null);
    }, 5000);

    function cleanup() {
      clearTimeout(timer);
      delete (window as any)[cb];
      script.remove();
    }

    (window as any)[cb] = (res: any) => {
      cleanup();
      const pic = res?.data?.[0]?.album?.cover_big || res?.data?.[0]?.album?.cover_medium;
      resolve(pic || null);
    };

    const host = ["api", "deezer", "com"].join(".");
    script.src = `https://${host}/search?q=${encodeURIComponent(q)}&limit=1&output=jsonp&callback=${cb}`;
    script.onerror = () => {
      cleanup();
      resolve(null);
    };
    document.body.appendChild(script);
  });
}

export function useTrackCover(artist: string, title: string, rawImg?: string) {
  const [cover, setCover] = useState<string>(IMAGES.cover);

  useEffect(() => {
    if (rawImg && rawImg.startsWith("http") && !rawImg.includes("nocover")) {
      setCover(rawImg);
      return;
    }

    const q = `${artist} ${title}`.trim();
    if (!q || title.includes("Загрузка") || title.includes("Автоподбор")) {
      setCover(IMAGES.cover);
      return;
    }

    if (cache.has(q)) {
      setCover(cache.get(q)!);
      return;
    }

    let cancelled = false;
    fetchJsonpCover(q).then((url) => {
      if (cancelled) return;
      const finalUrl = url || IMAGES.cover;
      cache.set(q, finalUrl);
      setCover(finalUrl);
    });

    return () => {
      cancelled = true;
    };
  }, [artist, title, rawImg]);

  return cover;
}
