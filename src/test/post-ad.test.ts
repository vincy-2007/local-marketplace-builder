import { describe, expect, it } from "vitest";

import { adSchema } from "@/lib/post-ad";

const valid = {
  title: "Grey fabric sofa",
  category: "furniture",
  price: "12000",
  city: "Chennai",
  description: "",
  sellerName: "Vincy",
  phone: "",
};

describe("posting an ad", () => {
  it("accepts a complete ad and reads the price as rupees", () => {
    expect(adSchema.parse(valid).price).toBe(12000);
  });

  it("refuses a negative price", () => {
    expect(adSchema.safeParse({ ...valid, price: "-5" }).success).toBe(false);
  });

  it("refuses a phone number that is not a 10-digit Indian mobile", () => {
    expect(adSchema.safeParse({ ...valid, phone: "12345" }).success).toBe(false);
    expect(adSchema.safeParse({ ...valid, phone: "9876543210" }).success).toBe(true);
  });
});
