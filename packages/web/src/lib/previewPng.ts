function snapshot(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((png) => (png ? resolve(png) : reject(new Error('encode failed'))), 'image/png'),
  )
}

// Safari dithers gradients. Joining nearly identical pixels into short runs lets PNG
// compress the paper without downsizing the card or softening letter edges.
export async function encodePng(ctx: CanvasRenderingContext2D, limit = Infinity): Promise<Blob> {
  const { canvas } = ctx
  const png = await snapshot(canvas)
  if (png.size <= limit) return png

  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const pixels = image.data
  const source = pixels.slice()
  const stride = image.width * 4
  for (const tolerance of [2, 4, 8, 12]) {
    pixels.set(source)
    for (let row = 0; row < pixels.length; row += stride) {
      for (let i = row + 4; i < row + stride; i += 4) {
        if (
          pixels[i + 3] === pixels[i - 1] &&
          Math.abs(pixels[i]! - pixels[i - 4]!) <= tolerance &&
          Math.abs(pixels[i + 1]! - pixels[i - 3]!) <= tolerance &&
          Math.abs(pixels[i + 2]! - pixels[i - 2]!) <= tolerance
        ) {
          pixels[i] = pixels[i - 4]!
          pixels[i + 1] = pixels[i - 3]!
          pixels[i + 2] = pixels[i - 2]!
        }
      }
    }
    ctx.putImageData(image, 0, 0)
    const result = await snapshot(canvas)
    if (result.size <= limit) return result
  }
  throw new Error('preview exceeds the upload limit')
}
