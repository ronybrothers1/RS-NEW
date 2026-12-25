import { upload } from "@vercel/blob/client";
import { compressNewsImage } from "@/lib/client-image-compression";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function uploadNewsImage(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type) || file.size > 5 * 1024 * 1024) {
    throw new Error("Gambar harus JPG, PNG, atau WebP, maksimal 5 MB.");
  }

  const { file: optimized } = await compressNewsImage(file);
  const safeName = optimized.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const blob = await upload(`media/berita/${Date.now()}-${safeName}`, optimized, {
    access: "public",
    handleUploadUrl: "/api/admin/media/upload",
    contentType: optimized.type,
    abortSignal: AbortSignal.timeout(120_000),
  });

  return blob.url;
}
