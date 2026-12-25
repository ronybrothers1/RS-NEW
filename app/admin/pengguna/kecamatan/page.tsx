"use client";

import { useActionState } from "react";

import { generateKecamatanAccounts } from "@/app/actions/kecamatan";
import { KECAMATAN_SAMPANG, kecamatanUsername } from "@/lib/kecamatan";

export default function AkunKecamatanPage() {
  const [state, action, pending] = useActionState(generateKecamatanAccounts, {
    error: null,
    accounts: [],
  });

  const text = state.accounts
    .map((a) => `Kecamatan ${a.name} | ${a.username} | ${a.password}`)
    .join("\n");

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Akun Admin Kecamatan</h1>
      <p className="text-sm text-slate-600">
        Password dibuat acak dan hanya tampil sekali. Membuat ulang akan mengganti
        password lama dan mengeluarkan akun tersebut.
      </p>
      <form
        action={action}
        onSubmit={(event) => {
          if (!window.confirm("Password lama akun yang dipilih akan diganti. Lanjutkan?")) {
            event.preventDefault();
          }
        }}
        className="flex flex-wrap gap-3"
      >
        <select name="target" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
          <option value="all">Semua 14 kecamatan</option>
          {KECAMATAN_SAMPANG.map((name) => (
            <option key={name} value={kecamatanUsername(name)}>{name}</option>
          ))}
        </select>
        <button type="submit" disabled={pending} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Membuat..." : "Buat / ganti password"}
        </button>
      </form>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {text && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-amber-800">
            Salin sekarang. Setelah halaman ditutup, password tidak bisa dilihat lagi.
          </p>
          <textarea readOnly rows={16} value={text} onFocus={(e) => e.target.select()} className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm" />
        </div>
      )}
    </div>
  );
}
