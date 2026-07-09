"use client";

import { UploadDropzone } from "./upload-dropzone";
import type { useFileUpload } from "../hooks/use-file-upload";

type UploadCardProps = ReturnType<typeof useFileUpload>;

export function UploadCard(props: UploadCardProps) {
  return (
    <section aria-labelledby="upload-heading">
      <h2 id="upload-heading" className="sr-only">
        File upload
      </h2>
      <UploadDropzone {...props} />
    </section>
  );
}
