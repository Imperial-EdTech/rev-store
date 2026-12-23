/**
 * Content for the Gallery page and the home page's Rev Gallery strip.
 * Both are data driven: add an entry and it shows up; while a list is empty the
 * matching section hides, so the store never shows empty placeholder boxes.
 */

export type GalleryVideo = {
  id: string;
  title: string;
  category: "About Revrica" | "Unboxing" | "In the classroom" | "Tips and how-to" | "Christmas";
  /** Length for the card, e.g. "3 min". */
  length?: string;
  /** YouTube video id (the part after v=), or `file` for a film kept in /public, which plays on the Gallery page. */
  youtubeId?: string;
  file?: string;
  /** Optional poster in /public; defaults to YouTube's thumbnail. */
  poster?: string;
};

export type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const VIDEO_CATEGORIES: GalleryVideo["category"][] = [
  "About Revrica",
  "Unboxing",
  "In the classroom",
  "Tips and how-to",
  "Christmas",
];

/** Newest first. The first entry is the featured film. Every entry needs a youtubeId, or a file and a poster. */
export const GALLERY_VIDEOS: readonly GalleryVideo[] = [
  {
    id: "give-a-rev",
    title: "Give a Rev this Christmas",
    category: "Christmas",
    file: "/promo/give-a-rev-wide.mp4",
    poster: "/promo/give-a-rev-wide-poster.jpg",
  },
  { id: "revrica-company", title: "Revrica Technologies Limited", category: "About Revrica", youtubeId: "mvpC1O40VJw" },
  {
    id: "assembly-documentary",
    title: "Inside Revrica: Building Africa's Educational Devices",
    category: "About Revrica",
    youtubeId: "DWD51LfGzjE",
  },
  {
    id: "local-assembly-line",
    title: "The Rev Center: Inside the Revrica Local Assembly Line",
    category: "About Revrica",
    youtubeId: "2jaSrbdsd9M",
  },
];

export const GALLERY_PHOTOS: readonly GalleryPhoto[] = [];

/** Channel and handle details. null hides the links that need them. */
export const SOCIAL = {
  youtubeChannelUrl: "https://www.youtube.com/@revrica" as string | null,
  instagramUrl: "https://www.instagram.com/revricaltd/" as string | null,
  instagramHandle: "@revricaltd",
};

export const videoThumb = (v: GalleryVideo) => v.poster ?? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`;
export const videoUrl = (v: GalleryVideo) => (v.youtubeId ? `https://www.youtube.com/watch?v=${v.youtubeId}` : `/gallery#${v.id}`);
/** Films of our own open on our Gallery page; the rest open YouTube in a new tab. */
export const videoLink = (v: GalleryVideo) =>
  v.youtubeId
    ? { href: videoUrl(v), rel: "noopener noreferrer", target: "_blank", "aria-label": `Watch ${v.title} on YouTube` }
    : { href: videoUrl(v), "aria-label": `Watch ${v.title}` };
