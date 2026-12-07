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
  /** YouTube video id (the part after v=). */
  youtubeId: string;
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

export const VIDEO_CATEGORIES: GalleryVideo["category"][] = ["About Revrica", "Unboxing", "In the classroom", "Tips and how-to", "Christmas"];

/** Newest first. The first entry is the featured film. */
export const GALLERY_VIDEOS: readonly GalleryVideo[] = [
  { id: "revrica-company", title: "Revrica Technologies Limited", category: "About Revrica", youtubeId: "mvpC1O40VJw" },
  { id: "assembly-documentary", title: "Inside Revrica: Building Africa's Educational Devices", category: "About Revrica", youtubeId: "DWD51LfGzjE" },
  { id: "local-assembly-line", title: "The Rev Center: Inside the Revrica Local Assembly Line", category: "About Revrica", youtubeId: "2jaSrbdsd9M" },
];

export const GALLERY_PHOTOS: readonly GalleryPhoto[] = [];

/** Channel and handle details. null hides the links that need them. */
export const SOCIAL = {
  youtubeChannelUrl: "https://www.youtube.com/@revrica" as string | null,
  instagramUrl: "https://www.instagram.com/revricaltd/" as string | null,
  instagramHandle: "@revricaltd",
};

export const videoThumb = (v: GalleryVideo) => v.poster ?? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`;
export const videoUrl = (v: GalleryVideo) => `https://www.youtube.com/watch?v=${v.youtubeId}`;
