import { describe, expect, it } from "vitest";
import { heroLayout } from "@/lib/heroLayout";

describe("heroLayout", () => {
  it.each([[null], [undefined], [""], ["   "]])("default art is a cutout (%j)", (media) => {
    expect(heroLayout(media)).toBe("cutout");
  });

  it.each([
    ["/uploads/hero-portrait.jpg"],
    ["https://res.cloudinary.com/demo/image/upload/v1/სტუდია.webp"],
    ["/uploads/HERO.PNG"],
    [`/uploads/${"a".repeat(600)}.jpg`],
  ])("uploaded photo is framed (%s)", (media) => {
    expect(heroLayout(media)).toBe("frame");
  });

  it.each([
    ["/uploads/hero.mp4"],
    ["/uploads/HERO.MOV"],
    ["https://res.cloudinary.com/demo/video/upload/v1/hero.webm?x=1"],
  ])("uploaded video is video (%s)", (media) => {
    expect(heroLayout(media)).toBe("video");
  });
});
