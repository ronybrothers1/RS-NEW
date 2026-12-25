import {
  and,
  asc,
  eq,
  ilike,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import {
  NextResponse,
  type NextRequest,
} from "next/server";

import type { AssistanceApplicationStatus } from "@/lib/assistance";
import { getCurrentStaffUser } from "@/lib/current-authz";
import { db } from "@/src/db";
import {
  assistanceApplications,
  programs,
  users,
} from "@/src/db/schema";

export const dynamic = "force-dynamic";

const reviewStatuses: AssistanceApplicationStatus[] = [
  "SUBMITTED",
  "NEEDS_REVISION",
  "APPROVED",
  "REJECTED",
];

export async function GET(request: NextRequest) {
  const staff = await getCurrentStaffUser();

  if (!staff) {
    return NextResponse.json(
      { error: "Akses ditolak." },
      { status: 403 },
    );
  }

  const { searchParams } = new URL(request.url);

  const rawStatus = String(searchParams.get("status") || "").trim();
  const status = reviewStatuses.includes(rawStatus as AssistanceApplicationStatus)
    ? (rawStatus as AssistanceApplicationStatus)
    : "";
  const programId = String(searchParams.get("program") || "").trim();
  const q = String(searchParams.get("q") || "").trim();
  const month = String(searchParams.get("month") || "").trim();
  const year = String(searchParams.get("year") || "").trim();

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (
    (programId && !isUuid.test(programId)) ||
    (month && !/^(0?[1-9]|1[0-2])$/.test(month)) ||
    (year && !/^20\d{2}$/.test(year))
  ) {
    return NextResponse.json({ error: "Filter tidak valid." }, { status: 400 });
  }

  const filters: SQL[] = [
    ne(assistanceApplications.status, "DRAFT"),
  ];

  if (status) {
    filters.push(eq(assistanceApplications.status, status));
  }

  if (programId) {
    filters.push(eq(assistanceApplications.programId, programId));
  }

  // Filter Bulan dan Tahun dengan konversi zona waktu ke WIB
  if (month && year) {
    filters.push(
      sql`EXTRACT(MONTH FROM (${assistanceApplications.submittedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Jakarta')) = ${Number(month)}`
    );
    filters.push(
      sql`EXTRACT(YEAR FROM (${assistanceApplications.submittedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Jakarta')) = ${Number(year)}`
    );
  }

  if (q) {
    const search = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    const condition = or(
      ilike(assistanceApplications.title, search),
      ilike(assistanceApplications.beneficiaryName, search),
      ilike(assistanceApplications.village, search),
      ilike(assistanceApplications.subdistrict, search),
      ilike(users.name, search),
      ilike(programs.name, search)
    );
    if (condition) filters.push(condition);
  }

  const rows = await db
    .select({
      id: assistanceApplications.id,
      title: assistanceApplications.title,
      beneficiaryName: assistanceApplications.beneficiaryName,
      applicantName: users.name,
      programName: programs.name,
      village: assistanceApplications.village,
      subdistrict: assistanceApplications.subdistrict,
      regency: assistanceApplications.regency,
      targetAmount: assistanceApplications.targetAmount,
      status: assistanceApplications.status,
      submittedAt: assistanceApplications.submittedAt,
    })
    .from(assistanceApplications)
    .innerJoin(users, eq(assistanceApplications.applicantId, users.id))
    .innerJoin(programs, eq(assistanceApplications.programId, programs.id))
    .where(and(...filters))
    .orderBy(asc(assistanceApplications.submittedAt), asc(assistanceApplications.id))
    .limit(5001);

  if (rows.length > 5000) {
    return NextResponse.json({ error: "Data terlalu banyak. Persempit filter." }, { status: 413 });
  }

  return NextResponse.json(
    {
      generatedAt: new Date().toISOString(),
      filters: { status, programId, q, month, year },
      rows: rows.map((row) => ({
        ...row,
        submittedAt: row.submittedAt ? row.submittedAt.toISOString() : null,
      })),
    },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
