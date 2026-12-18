import { test } from "node:test";
import assert from "node:assert/strict";
import { preflight } from "../lib/image.ts";
test("preflight PNG dimensions without allocating a bitmap", async () => {
  const bytes = Buffer.from(
    "89504e470d0a1a0a0000000d494844520000040000000200",
    "hex",
  );
  const file = () => new File([bytes], "test.png", { type: "image/png" });
  await preflight(file());
  bytes.writeUInt32BE(100000, 16);
  await assert.rejects(preflight(file()));
});
test("preflight JPEG and mismatched headers", async () => {
  const bytes = Buffer.from("ffd8ffe000040000ffc00008080200040000", "hex");
  await preflight(new File([bytes], "test.jpg", { type: "image/jpeg" }));
  await assert.rejects(
    preflight(new File([bytes], "test.png", { type: "image/png" })),
  );
  await assert.rejects(
    preflight(
      new File([bytes.slice(0, 4)], "test.jpg", { type: "image/jpeg" }),
    ),
  );
});
