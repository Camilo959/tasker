import { expect, it } from "vitest";
import { validateNewPassword } from "./password.utils";

it("aplica los límites de longitud y la confirmación", () => {
  expect(validateNewPassword("a".repeat(11))).toContain("at least 12");
  expect(validateNewPassword("a".repeat(12))).toBe("");
  expect(validateNewPassword("ñ".repeat(37))).toContain("too long");
  expect(validateNewPassword("a".repeat(12), "otra")).toContain("match");
});
