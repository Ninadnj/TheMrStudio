import { describe, expect, it } from "vitest";
import { offerPercent } from "@/lib/offerPercent";

describe("offerPercent", () => {
  it.each([
    ["ლაზერულ ეპილაციაზე 30% ფასდაკლება", 30],
    ["-20% on laser epilation until Friday", 20],
    ["ფასდაკლება 15 % მანიკურზე", 15],
    ["100% გელ-ლაქი", 100],
    ["5% first, then 40% later", 5],
  ])("finds the percentage in %j", (message, expected) => {
    expect(offerPercent(message)).toBe(expected);
  });

  it.each([["ახალი სერვისი: კოსმეტოლოგია"], ["New treatment this week"], [""], [null], [undefined]])(
    "returns null without a percentage (%j)",
    (message) => {
      expect(offerPercent(message)).toBeNull();
    },
  );

  it.each([
    ["მანიკური 35 ₾-დან 2026 წლის 31 დეკემბრამდე"],
    ["Call +995 551 287 555"],
    ["0% არაფერი"],
    ["250% is not a discount"],
    ["%"],
    [`${"ა".repeat(3000)} 12`],
  ])("ignores other numbers (%j)", (message) => {
    expect(offerPercent(message)).toBeNull();
  });
});
