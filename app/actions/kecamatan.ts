"use server";

import { randomInt } from "node:crypto";

import { hash } from "bcryptjs";
import { eq, sql } from "drizzle-orm";

import { getCurrentDbUser } from "@/lib/current-authz";
import { emailEquals } from "@/lib/email-match";
import { KECAMATAN_ROLE, KECAMATAN_SAMPANG, kecamatanUsername, toLoginEmail } from "@/lib/kecamatan";
import { db } from "@/src/db";
import { auditLogs, users } from "@/src/db/schema";

export type KecamatanState = {
  error: string | null;
  accounts: { name: string; username: string; password: string }[];
};

// Tanpa karakter yang mudah tertukar (0/O, 1/l/I).
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

function newPassword() {
  return Array.from({ length: 16 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

export async function generateKecamatanAccounts(
  _prev: KecamatanState,
  formData: FormData,
): Promise<KecamatanState> {
  const admin = await getCurrentDbUser();

  if (!admin || admin.role !== "ADMIN") {
    return { error: "Hanya ADMIN yang boleh membuat akun kecamatan.", accounts: [] };
  }

  const target = String(formData.get("target") || "");
  const names = KECAMATAN_SAMPANG.filter(
    (name) => target === "all" || kecamatanUsername(name) === target,
  );

  if (names.length === 0) {
    return { error: "Pilih kecamatan.", accounts: [] };
  }

  try {
    await db.execute(sql`ALTER TYPE "role" ADD VALUE IF NOT EXISTS 'ADMIN_KECAMATAN'`);

    const prepared = await Promise.all(
      names.map(async (name) => {
        const username = kecamatanUsername(name);
        const password = newPassword();
        return { name, username, password, passwordHash: await hash(password, 12) };
      }),
    );

    await db.transaction(async (tx) => {
      for (const item of prepared) {
        const email = toLoginEmail(item.username);
        const [existing] = await tx
          .select({ id: users.id, role: users.role })
          .from(users)
          .where(emailEquals(email))
          .limit(1);

        if (existing && existing.role !== KECAMATAN_ROLE) {
          throw new Error(`Akun ${item.username} sudah dipakai peran lain.`);
        }

        let id = existing?.id;

        if (id) {
          // Password baru sekaligus mengeluarkan sesi lama.
          await tx
            .update(users)
            .set({ passwordHash: item.passwordHash, sessionVersion: sql`${users.sessionVersion} + 1` })
            .where(eq(users.id, id));
        } else {
          const [created] = await tx
            .insert(users)
            .values({
              name: `Admin Kecamatan ${item.name}`,
              email,
              passwordHash: item.passwordHash,
              role: KECAMATAN_ROLE,
            })
            .returning({ id: users.id });
          id = created.id;
        }

        await tx.insert(auditLogs).values({
          userId: admin.id,
          action: existing ? "UPDATE" : "CREATE",
          tableName: "users",
          recordId: id,
          newData: { username: item.username, role: KECAMATAN_ROLE },
        });
      }
    });

    return {
      error: null,
      accounts: prepared.map(({ name, username, password }) => ({ name, username, password })),
    };
  } catch (error) {
    console.error("Generate kecamatan accounts failed:", error);
    return { error: "Gagal membuat akun. Periksa log server di Vercel.", accounts: [] };
  }
}
