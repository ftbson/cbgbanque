const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 1_200_000;
const MAX_DIMENSION = 1800;

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Image conversion failed."));
    }, "image/jpeg", quality);
  });
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Image read failed."));
    reader.onerror = () => reject(new Error("Image read failed."));
    reader.readAsDataURL(blob);
  });
}

export async function compressIdentityImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Le fichier choisi n’est pas une image.");
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error("L’image dépasse la limite de 15 Mo.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    let quality = 0.86;
    let output: Blob | null = null;

    for (let attempt = 0; attempt < 9; attempt += 1) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image conversion is unavailable.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      output = await canvasToJpeg(canvas, quality);
      if (output.size <= MAX_OUTPUT_BYTES) break;
      if (quality > 0.62) quality -= 0.08;
      else {
        scale *= 0.85;
        quality = 0.78;
      }
    }

    if (!output || output.size > MAX_OUTPUT_BYTES) {
      throw new Error("L’image ne peut pas être réduite suffisamment.");
    }
    return await blobToDataUrl(output);
  } finally {
    bitmap.close();
  }
}