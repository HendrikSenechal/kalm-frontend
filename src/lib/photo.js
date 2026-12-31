const SIDE = 512;

/** Where a photo of the API is, for an <img>. */
export const photoUrl = (path) => `${import.meta.env.VITE_API_URL}/${path}`;

/**
 * A photo as a small square: quick to load, and without what a phone hides in
 * it, like where it was taken. Of a standing photo the upper part, where the
 * face mostly is.
 */
export async function toSquare(file) {
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('This photo can\'t be opened. Try a JPG or PNG.');
  }
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = SIDE;
  canvas.height = SIDE;
  const context = canvas.getContext('2d');
  // Behind a see-through one
  context.fillStyle = '#fff';
  context.fillRect(0, 0, SIDE, SIDE);
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, (image.width - side) / 2, (image.height - side) / 4, side, side, 0, 0, SIDE, SIDE);
  image.close();
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.85));
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}
