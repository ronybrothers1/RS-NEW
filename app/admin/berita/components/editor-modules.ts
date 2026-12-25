import { uploadNewsImage } from "@/lib/upload-news-image";

type Quill = {
  getSelection: (focus?: boolean) => { index: number } | null;
  insertEmbed: (index: number, type: string, value: string, source: string) => void;
  setSelection: (index: number) => void;
};

// Gambar di isi berita diunggah ke Vercel Blob, bukan disimpan sebagai base64.
export function createEditorModules(onBusyChange: (busy: boolean) => void) {
  async function insertImages(quill: Quill, files: File[], start: number) {
    let index = start;
    onBusyChange(true);

    try {
      for (const file of files) {
        const url = await uploadNewsImage(file);
        quill.insertEmbed(index, "image", url, "user");
        index += 1;
        quill.setSelection(index);
      }
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Gagal mengunggah gambar.");
    } finally {
      onBusyChange(false);
    }
  }

  return {
    toolbar: {
      container: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ align: [] }],
        ["blockquote"],
        ["link", "image", "video"],
        ["clean"],
      ],
      handlers: {
        image(this: { quill: Quill }) {
          const { quill } = this;
          const index = quill.getSelection(true)?.index ?? 0;
          const input = document.createElement("input");
          input.type = "file";
          input.accept = "image/jpeg,image/png,image/webp";
          input.onchange = () => {
            void insertImages(quill, Array.from(input.files ?? []), index);
          };
          input.click();
        },
      },
    },
    // Seret-lepas dan tempel berkas gambar.
    uploader: {
      handler(this: { quill: Quill }, range: { index: number }, files: File[]) {
        void insertImages(this.quill, files, range.index);
      },
    },
  };
}
