import assert from "node:assert/strict";
import { signToken, verifyToken } from "./token";
const run = async () => {
  const id = "11111111-2222-3333-4444-555555555555";
  const tok = await signToken("secret-one", id, 1000, 5000);
  assert.equal(await verifyToken("secret-one", tok, 5500), id);          // valid
  assert.equal(await verifyToken("secret-one", tok, 6001), null);        // expired
  assert.equal(await verifyToken("other-secret", tok, 5500), null);      // wrong secret
  const [b, s] = tok.split(".");
  assert.equal(await verifyToken("secret-one", `${b}x.${s}`, 5500), null); // tampered body
  assert.equal(await verifyToken("secret-one", "garbage", 5500), null);
  assert.equal(await verifyToken("secret-one", "", 5500), null);
  console.log("ok token tests");
};
run();
