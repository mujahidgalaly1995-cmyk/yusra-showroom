import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { UPLOAD_DIR, ensureUploadDir } from "@/lib/store";
import { uploadImageToSupabase } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MAX_SIZE = 25 * 1024 * 1024;
const MAX_FILES = 30;

export async function POST(request: Request) {
  const denied = await requireApiAdmin();
  if (denied) return denied;

  try {
    const form = await request.formData();
    const files = form
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "هیچ وێنەیەک نەدۆزرایەوە." },
        { status: 400 },
      );
    }
    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `زۆرترین ${MAX_FILES} وێنە بە یەک جار.` },
        { status: 400 },
      );
    }

    await ensureUploadDir();
    const urls: string[] = [];

    for (const file of files) {
      const extension = TYPES[file.type];
      if (!extension) {
        return NextResponse.json(
          {
            error: `جۆری «${file.name}» پەسەند نییە. تەنها JPG، PNG، WEBP یان AVIF.`,
          },
          { status: 400 },
        );
      }
      if (file.size > MAX_SIZE) {
        return NextResponse.json(
          { error: `قەبارەی «${file.name}» زۆر گەورەیە (زۆرترین ٢٥ MB).` },
          { status: 400 },
        );
      }

      const filename = `${crypto.randomUUID()}.${extension}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);
      const publicUrl = await uploadImageToSupabase(
        filename,
        buffer,
        file.type,
      );
      urls.push(publicUrl ?? `/uploads/${filename}`);
    }

    return NextResponse.json({ urls });
  } catch (error) {
    console.error("upload failed", error);
    return NextResponse.json(
      { error: "بارکردنی وێنە سەرکەوتوو نەبوو." },
      { status: 500 },
    );
  }
}
