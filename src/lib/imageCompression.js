// Resizes + re-compresses an image in the browser before it's uploaded to
// Supabase Storage. This matters a lot for a site where admins will keep
// adding product/banner photos over time: phone camera photos are often
// 3000px+ and several MB each — uploading those as-is bloats storage,
// slows down every page that renders them, and burns Supabase bandwidth
// quota. Shrinking to a sane max dimension and re-encoding as JPEG/WebP
// at a reasonable quality keeps typical product photos well under ~300KB
// with no visible quality loss at the sizes they're actually displayed.
export function compressImage(file, { maxDimension = 1600, quality = 0.82 } = {}) {
  return new Promise((resolve) => {
    // Skip anything that isn't a raster image we can safely re-encode
    // (e.g. SVG logos) — just pass it through untouched.
    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
      resolve(file);
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height / width) * maxDimension);
          width = maxDimension;
        } else {
          width = Math.round((width / height) * maxDimension);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            // Compression didn't actually help (small/simple image) —
            // keep the original rather than risk any quality loss.
            resolve(file);
            return;
          }
          const ext = outputType === "image/png" ? "png" : "jpg";
          const name = file.name.replace(/\.[^.]+$/, "") + "." + ext;
          resolve(new File([blob], name, { type: outputType }));
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      // If we can't even decode it, let the original upload attempt
      // proceed and surface whatever error Storage returns.
      resolve(file);
    };

    img.src = objectUrl;
  });
}
