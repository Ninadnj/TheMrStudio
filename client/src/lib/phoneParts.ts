export type PhoneParts = { dialCode: string | null; number: string };

/** Splits "+995 551 287 555" into its dial code and the rest, for the contact block. */
export function phoneParts(display: string | null | undefined): PhoneParts {
  const text = display?.trim() ?? "";
  const match = /^(\+\d{1,4})\s+(\S.*)$/.exec(text);
  return match ? { dialCode: match[1], number: match[2] } : { dialCode: null, number: text };
}
