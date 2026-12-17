import { isVideoUrl } from "@/lib/videoUtils";

export type HeroLayout = "cutout" | "frame" | "video";

/**
 * How the hero shows its picture. The studio's own illustration is a cut-out figure that
 * stands between the letters; anything the owner uploads keeps its edges, so it is shown
 * in a frame in the same place (a video plays in that frame).
 */
export function heroLayout(customMedia: string | null | undefined): HeroLayout {
  const media = customMedia?.trim();
  if (!media) return "cutout";
  return isVideoUrl(media) ? "video" : "frame";
}
