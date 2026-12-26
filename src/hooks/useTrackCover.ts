import { useEffect, useState } from "react";
import { IMAGES } from "../assets/images";

const cache = new Map<string, string>();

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
    const api = ["https://apple.com", "search"].join("/") + `?term=${encodeURIComponent(q)}&media=music&limit=1`;
    fetch(api)
    
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const art: string | undefined = data?.results?.[0]?.artworkUrl100;
        if (art) {
          const big = art.replace("100x100bb", "500x500bb");
          cache.set(q, big);
          setCover(big);
        } else {
          cache.set(q, IMAGES.cover);
          setCover(IMAGES.cover);
        }
      })
      .catch(() => {
        if (!cancelled) setCover(IMAGES.cover);
      });

    return () => {
      cancelled = true;
    };
  }, [artist, title, rawImg]);

  return cover;
}
