import type { Metadata } from "next";
import { GalleryView } from "@/components/gallery/GalleryView";
import { StorefrontFooter } from "@/components/StorefrontFooter";
import { StorefrontHeader } from "@/components/StorefrontHeader";

export const metadata: Metadata = {
  title: "Gallery and videos",
  description: "See Rev laptops, tablets and more at work in classrooms, offices and homes in Nigeria.",
};

export default function GalleryPage() {
  return (
    <div className="rv-page">
      <StorefrontHeader />
      <GalleryView />
      <StorefrontFooter />
    </div>
  );
}
