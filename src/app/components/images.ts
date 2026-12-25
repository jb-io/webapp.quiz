/** Shrinks a picture to a data URL: it lives in localStorage, which is small. */
export async function readImage(file: File, { max = 900, square = false } = {}): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const cropWidth = square ? side : image.naturalWidth;
    const cropHeight = square ? side : image.naturalHeight;
    const scale = Math.min(1, max / Math.max(cropWidth, cropHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(cropWidth * scale);
    canvas.height = Math.round(cropHeight * scale);
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(
      image,
      (image.naturalWidth - cropWidth) / 2, (image.naturalHeight - cropHeight) / 2, cropWidth, cropHeight,
      0, 0, canvas.width, canvas.height,
    );
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch {
    throw new Error('Das Bild konnte nicht gelesen werden.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
