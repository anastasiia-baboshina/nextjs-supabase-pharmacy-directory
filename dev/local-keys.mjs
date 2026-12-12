// Prints anon / service_role JWTs for the local dev stack (signed with the public dev secret).
import { createHmac } from "node:crypto";
const secret = "super-secret-jwt-token-with-at-least-32-characters-long";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const sign = (role) => {
  const h = b64({ alg: "HS256", typ: "JWT" });
  const p = b64({ role, iss: "local-dev", exp: 4102444800 });
  return `${h}.${p}.${createHmac("sha256", secret).update(`${h}.${p}`).digest("base64url")}`;
};
console.log(`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`);
console.log(`NEXT_PUBLIC_SUPABASE_ANON_KEY=${sign("anon")}`);
console.log(`SUPABASE_SERVICE_ROLE_KEY=${sign("service_role")}`);
