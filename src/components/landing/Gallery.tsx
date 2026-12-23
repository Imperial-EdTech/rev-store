"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { galleryRing } from "@/components/landing/gallery-ring";
import { GALLERY_VIDEOS, videoLink, videoThumb } from "@/lib/gallery";

/* eslint-disable @next/next/no-img-element -- YouTube thumbnails, moved by gallery-ring.ts */

/** Rev Gallery: the videos on a turning ring. Hidden until there are at least two. */
export function Gallery({ snow }: { snow: boolean }) {
  const root = useRef<HTMLElement>(null);
  // The film already plays higher up this page, so here it comes after the YouTube videos.
  const videos = [...GALLERY_VIDEOS.filter((v) => v.youtubeId), ...GALLERY_VIDEOS.filter((v) => !v.youtubeId)].slice(0, 5);
  const show = videos.length > 1;
  useEffect(() => (show ? galleryRing(root.current!, { snow }) : undefined), [show, snow]);
  if (!show) return null;
  return (
    <section aria-label="Rev Gallery" className="ld-gal" ref={root}>
      <div aria-hidden className="ld-amb2">
        {videos.map((v) => (
          <img alt="" key={v.id} loading="lazy" src={videoThumb(v)} />
        ))}
      </div>
      <div className="rv-wrap ld-gal-head">
        <h2 className="rv-h2">Rev Gallery</h2>
        <p className="rv-muted">Rev in classrooms, offices and homes.</p>
      </div>
      <div className="ld-ring">
        {videos.map((v, i) => (
          <a {...videoLink(v)} className="ld-card" data-i={i} data-title={v.title} draggable={false} key={v.id}>
            <img alt="" draggable={false} loading="lazy" src={videoThumb(v)} />
            <span className="ld-shade" />
            <span className="ld-shine" />
            <span className="ld-play">
              <Play aria-hidden fill="currentColor" />
            </span>
          </a>
        ))}
        <canvas aria-hidden className="ld-gsnow" />
      </div>
      <div className="ld-bar">
        <button aria-label="Previous video" className="ld-nav" data-go="-1" type="button">
          <ChevronLeft aria-hidden size={24} />
        </button>
        {/* gallery-ring.ts writes the title here, word by word */}
        <p
          aria-live="polite"
          className="ld-title"
          dangerouslySetInnerHTML={{ __html: videos[0].title.replace(/&/g, "&amp;").replace(/</g, "&lt;") }}
        />
        <button aria-label="Next video" className="ld-nav" data-go="1" type="button">
          <ChevronRight aria-hidden size={24} />
        </button>
      </div>
      <p className="ld-all">
        <Link className="rv-link" href="/gallery">
          See all videos and photos →
        </Link>
      </p>
    </section>
  );
}
