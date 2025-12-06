import sharp from 'sharp'

const sizes = [16, 32, 48, 128]
const folder = 'src/icons';
const sourceIcon = `${folder}/icon.svg`

for (const size of sizes) {
  // Generate gray and green icons
  const icon = await sharp(sourceIcon).resize(size, size)
  await icon.png().toFile(`${folder}/icon-grey-${size}.png`)
  await icon.tint({ r: 70, g: 156, b: 30 }).png().toFile(`${folder}/icon-green-${size}.png`)
  console.log(`✓ Generated icon-${size}.png`)
}
