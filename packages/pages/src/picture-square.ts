// The square of a picture that shows in a round or square frame: how a drag, a pinch and the zoom move it. No framework.

/** A square of a picture, in the picture's own pixels from its top left corner: what `drawImage` takes. */
export type PictureSquare = { x: number; y: number; side: number };
export type PictureSize = { width: number; height: number };

/** How close a picture can be drawn in. */
export const MOST_ZOOM = 5;

const shortOf = (size: PictureSize) => Math.min(size.width, size.height);
const between = (least: number, v: number, most: number) => Math.min(most, Math.max(least, v));

/** All of a picture's short side, in its middle. */
export const wholeSquare = (size: PictureSize): PictureSquare => {
  const side = shortOf(size);
  return { x: (size.width - side) / 2, y: (size.height - side) / 2, side };
};

/** How far in a square is: 1 is all of the short side. */
export const zoomOf = (size: PictureSize, square: PictureSquare) => shortOf(size) / square.side;

/** The square with the picture moved under it, by shares of the frame: 1 is its full width. It never leaves the picture. */
export const moveSquare = (size: PictureSize, square: PictureSquare, right: number, down: number): PictureSquare => ({
  side: square.side,
  x: between(0, square.x - right * square.side, size.width - square.side),
  y: between(0, square.y - down * square.side, size.height - square.side),
});

/** The square at another zoom. What is at `atX`, `atY` of the frame, its middle when left out, stays where it is. */
export const zoomSquare = (size: PictureSize, square: PictureSquare, zoom: number, atX = 0.5, atY = 0.5): PictureSquare => {
  const side = shortOf(size) / between(1, zoom, MOST_ZOOM);
  return moveSquare(size, { side, x: square.x + (square.side - side) * atX, y: square.y + (square.side - side) * atY }, 0, 0);
};

/** Where the fingers on the frame are, in shares of it: their middle, and how far apart they are. */
export const gripOf = (points: Iterable<{ x: number; y: number }>) => {
  const all = [...points];
  const x = all.reduce((sum, p) => sum + p.x, 0) / all.length;
  const y = all.reduce((sum, p) => sum + p.y, 0) / all.length;
  return { x, y, spread: all.reduce((sum, p) => sum + Math.hypot(p.x - x, p.y - y), 0) / all.length };
};

/** The square after the fingers went from one grip to the next: one drags, two also zoom. */
export const gripSquare = (size: PictureSize, square: PictureSquare, from: ReturnType<typeof gripOf>, to: ReturnType<typeof gripOf>): PictureSquare => {
  const zoomed = from.spread > 0 && to.spread > 0 ? zoomSquare(size, square, (zoomOf(size, square) * to.spread) / from.spread, from.x, from.y) : square;
  return moveSquare(size, zoomed, to.x - from.x, to.y - from.y);
};

/** The way an arrow key moves the picture, in shares of the frame: a little, or with Shift a lot. */
export const keyMove = (key: string, isFar: boolean): [right: number, down: number] | undefined => {
  const by = isFar ? 0.2 : 0.02;
  return ({ ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] } as Record<string, [number, number]>)[key];
};

/** Lays the picture so that its square fills the frame. */
export const placeOf = (size: PictureSize, square: PictureSquare) => ({
  width: `${(size.width / square.side) * 100}%`,
  height: `${(size.height / square.side) * 100}%`,
  left: `${(-square.x / square.side) * 100}%`,
  top: `${(-square.y / square.side) * 100}%`,
});
