import { sql } from "drizzle-orm";

import { users } from "@/src/db/schema";

// Cocok persis tanpa beda huruf besar/kecil; memakai indeks lower(email).
export function emailEquals(email: string) {
  return sql`lower(${users.email}) = ${email.trim().toLowerCase()}`;
}
