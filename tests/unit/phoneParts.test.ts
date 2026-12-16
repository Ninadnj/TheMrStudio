import { describe, expect, it } from "vitest";
import { phoneParts } from "@/lib/phoneParts";

describe("phoneParts (contact block: small dial code, large number)", () => {
  it.each([
    ["+995 551 287 555", { dialCode: "+995", number: "551 287 555" }],
    ["+995  551 28 75 55", { dialCode: "+995", number: "551 28 75 55" }],
    ["  +33 6 12 34 56 78 ", { dialCode: "+33", number: "6 12 34 56 78" }],
  ])("splits %j at the dial code", (display, parts) => {
    expect(phoneParts(display)).toEqual(parts);
  });

  it.each([["551 287 555"], ["+995551287555"], ["+995"], ["ტელეფონი: 551 287 555"], ["(+995) 551 287 555"]])(
    "keeps %j whole when there is no separate dial code",
    (display) => {
      expect(phoneParts(display)).toEqual({ dialCode: null, number: display });
    },
  );

  it.each([[""], ["   "], [null], [undefined]])("has no number for %j", (display) => {
    expect(phoneParts(display)).toEqual({ dialCode: null, number: "" });
  });
});
