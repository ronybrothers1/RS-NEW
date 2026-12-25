export const KECAMATAN_ROLE = "ADMIN_KECAMATAN";
export const KECAMATAN_LOGIN_DOMAIN = "kecamatan.invalid";

export const KECAMATAN_SAMPANG = [
  "Banyuates", "Camplong", "Jrengik", "Karang Penang", "Kedungdung",
  "Ketapang", "Omben", "Pangarengan", "Robatal", "Sampang",
  "Sokobanah", "Sreseh", "Tambelangan", "Torjun",
] as const;

export function kecamatanUsername(name: string) {
  return `kec.${name.toLowerCase().replace(/\s+/g, "")}`;
}

// Username tanpa "@" dipetakan ke alamat internal yang tidak bisa menerima email.
export function toLoginEmail(value: string) {
  return value.includes("@") ? value : `${value}@${KECAMATAN_LOGIN_DOMAIN}`;
}
