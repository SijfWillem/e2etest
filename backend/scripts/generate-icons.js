const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const sizes = [16, 48, 128]
const iconDir = path.join(__dirname, '../../extension/icons')

// Simple SVG icon - a play button in a circle (representing "test")
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <circle cx="64" cy="64" r="60" fill="#007bff"/>
  <polygon points="50,40 90,64 50,88" fill="white"/>
</svg>
`

async function generateIcons() {
  if (!fs.existsSync(iconDir)) {
    fs.mkdirSync(iconDir, { recursive: true })
  }

  for (const size of sizes) {
    await sharp(Buffer.from(svg))
      .resize(size, size)
      .png()
      .toFile(path.join(iconDir, `icon${size}.png`))
    console.log(`Created icon${size}.png`)
  }
}

generateIcons()
