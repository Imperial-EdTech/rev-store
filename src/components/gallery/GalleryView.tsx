"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  GALLERY_PHOTOS,
  GALLERY_VIDEOS,
  SOCIAL,
  VIDEO_CATEGORIES,
  videoLink,
  videoThumb,
  videoUrl,
  type GalleryVideo,
} from "@/lib/gallery";

function VideoCard({ v, large = false }: { v: GalleryVideo; large?: boolean }) {
  if (v.file) {
    return (
      <video
        aria-label={v.title}
        className="rv-video"
        controls
        id={v.id}
        playsInline
        poster={v.poster}
        preload="none"
        src={v.file}
        style={{ borderRadius: large ? 24 : 20, scrollMarginTop: 100 }}
      />
    );
  }
  return (
    <a {...videoLink(v)} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <span className="rv-video" style={{ background: `center/cover url(${videoThumb(v)})`, borderRadius: large ? 24 : 20 }}>
        <span
          className="rv-play"
          style={{ width: large ? 72 : 52, height: large ? 72 : 52, margin: large ? "-36px 0 0 -36px" : "-26px 0 0 -26px" }}
        >
          <Play aria-hidden fill="currentColor" size={large ? 32 : 22} />
        </span>
      </span>
      {!large && (
        <>
          <strong style={{ fontSize: 17, lineHeight: 1.35 }}>{v.title}</strong>
          <span className="rv-note">
            {v.category}
            {v.length ? ` · ${v.length}` : ""}
          </span>
        </>
      )}
    </a>
  );
}

/** Gallery and videos page: featured film, filterable videos, photo wall, YouTube link. */
export function GalleryView() {
  const [filter, setFilter] = useState<GalleryVideo["category"] | "All">("All");
  const [featured, ...rest] = GALLERY_VIDEOS;
  const shown = rest.filter((v) => filter === "All" || v.category === filter);
  const empty = GALLERY_VIDEOS.length === 0 && GALLERY_PHOTOS.length === 0;

  return (
    <>
      <section className="rv-pagehero">
        <div className="rv-wrap">
          <span className="rv-eyebrow">Gallery and videos</span>
          <h1>See Rev at work, in class and at home</h1>
          <p>Films from Revrica, and the people using Rev every day.</p>
        </div>
      </section>
      <main className="rv-main rv-wrap" style={{ paddingTop: 48, paddingBottom: 72, gap: 56 }}>
        {empty && (
          <section className="rv-youtube" style={{ flexDirection: "column", alignItems: "flex-start" }}>
            <h2 style={{ fontSize: 28 }}>Videos and photos are on the way</h2>
            <p className="rv-muted">
              We are filming unboxings, classroom visits and how-to guides. Ask us anything about Rev in the meantime.
            </p>
          </section>
        )}

        {featured && (
          <section className="rv-feature">
            <VideoCard large v={featured} />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <span style={{ color: "var(--link)", fontWeight: 800, fontSize: 14 }}>Featured film</span>
              <h2 style={{ fontSize: 34, lineHeight: 1.15 }}>{featured.title}</h2>
              <div>
                {featured.file ? (
                  <Link className="rv-btn" href="/products?category=laptops">
                    Shop now
                  </Link>
                ) : (
                  <a className="rv-btn" href={videoUrl(featured)} rel="noopener noreferrer" target="_blank">
                    Watch on YouTube
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {rest.length > 0 && (
          <section style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div className="rv-filters" role="group" aria-label="Filter videos">
              {(["All", ...VIDEO_CATEGORIES.filter((c) => rest.some((v) => v.category === c))] as const).map((c) => (
                <button aria-pressed={filter === c} className="rv-pillbtn" key={c} onClick={() => setFilter(c)} type="button">
                  {c}
                </button>
              ))}
            </div>
            <div className="rv-grid3" style={{ gap: "28px 24px" }}>
              {shown.map((v) => (
                <VideoCard key={v.id} v={v} />
              ))}
            </div>
          </section>
        )}

        {GALLERY_PHOTOS.length > 0 && (
          <section style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <h2 style={{ fontSize: 34 }}>Photo gallery</h2>
            <div className="rv-masonry">
              {GALLERY_PHOTOS.map((p) => (
                <div key={p.id}>
                  <Image
                    alt={p.alt}
                    height={p.height}
                    sizes="(max-width: 900px) 50vw, 25vw"
                    src={p.src}
                    style={{ width: "100%", height: "auto" }}
                    width={p.width}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {SOCIAL.instagramUrl && (
          <section className="rv-youtube">
            <div>
              <h2 style={{ fontSize: 28 }}>Follow Revrica on Instagram</h2>
              <p className="rv-muted" style={{ marginTop: 6 }}>
                Photos from classrooms and offices at {SOCIAL.instagramHandle}.
              </p>
            </div>
            <a className="rv-btn" href={SOCIAL.instagramUrl} rel="noopener noreferrer" target="_blank">
              Follow on Instagram
            </a>
          </section>
        )}

        {SOCIAL.youtubeChannelUrl && (
          <section className="rv-youtube">
            <div>
              <h2 style={{ fontSize: 28 }}>More on our YouTube channel</h2>
              <p className="rv-muted" style={{ marginTop: 6 }}>
                More films from Revrica.
              </p>
            </div>
            <a
              className="rv-btn"
              href={SOCIAL.youtubeChannelUrl}
              rel="noopener noreferrer"
              style={{ background: "#E5383B", color: "#fff" }}
              target="_blank"
            >
              Subscribe on YouTube
            </a>
          </section>
        )}
      </main>
    </>
  );
}
