import { describe, expect, it } from "vitest";

import { adSchema, photoProblem } from "@/lib/post-ad";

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

  it("keeps the key details optional and refuses an impossible year", () => {
    expect(adSchema.parse(valid).year).toBe("");
    expect(adSchema.safeParse({ ...valid, year: "2021", condition: "good" }).success).toBe(true);
    expect(adSchema.safeParse({ ...valid, year: "1800" }).success).toBe(false);
    expect(adSchema.safeParse({ ...valid, condition: "broken" }).success).toBe(false);
  });

  it("allows up to 8 photos of at most 5 MB each", () => {
    const photo = { type: "image/jpeg", size: 1024 };
    expect(photoProblem(Array(8).fill(photo))).toBeNull();
    expect(photoProblem(Array(9).fill(photo))).not.toBeNull();
    expect(photoProblem([{ type: "image/jpeg", size: 6 * 1024 * 1024 }])).not.toBeNull();
    expect(photoProblem([{ type: "application/pdf", size: 10 }])).not.toBeNull();
  });
});
