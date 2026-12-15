import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("check-in dibatasi 200 dan profil memakai user dari requireStudent", () => {
  const checkin = readFileSync("src/app/api/checkin/route.js", "utf8");
  const auth = readFileSync("src/lib/auth.js", "utf8");
  const profile = readFileSync("src/app/api/profile/route.js", "utf8");

  assert.match(checkin, /\.limit\(200\)/);
  assert.match(auth, /select\("-password_hash"\)/);
  assert.match(profile, /const \{ session, user, errorResponse \} = await requireStudent\(\)/);
  assert.equal((profile.match(/User\.findById\(session\.uid\)/g) || []).length, 1);
});
