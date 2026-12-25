import { and, eq, sql } from "drizzle-orm";

import { getCurrentDbUser, type CurrentDbUser } from "@/lib/current-authz";
import { KECAMATAN_ROLE } from "@/lib/kecamatan";
import { db } from "@/src/db";
import { activities, articles, auditLogs } from "@/src/db/schema";

// Pengurus yang boleh mengelola berita dan kegiatan.
export async function getCurrentContentUser() {
  const user = await getCurrentDbUser();

  return user && ["ADMIN", "OPERATOR", KECAMATAN_ROLE].includes(user.role)
    ? user
    : null;
}

export function ownActivitiesFilter(userId: string) {
  return sql`${activities.id}::text in (select ${auditLogs.recordId} from ${auditLogs} where ${auditLogs.userId} = ${userId} and ${auditLogs.tableName} = 'activities' and ${auditLogs.action} = 'CREATE')`;
}

// Admin kecamatan hanya boleh mengubah konten buatannya sendiri.
export async function canManageArticle(user: CurrentDbUser | null, id: string) {
  if (!user) return false;
  if (user.role !== KECAMATAN_ROLE) return true;

  const [row] = await db
    .select({ id: articles.id })
    .from(articles)
    .where(and(eq(articles.id, id), eq(articles.authorId, user.id)))
    .limit(1);

  return Boolean(row);
}

export async function canManageActivity(user: CurrentDbUser | null, id: string) {
  if (!user) return false;
  if (user.role !== KECAMATAN_ROLE) return true;

  const [row] = await db
    .select({ id: activities.id })
    .from(activities)
    .where(and(eq(activities.id, id), ownActivitiesFilter(user.id)))
    .limit(1);

  return Boolean(row);
}
