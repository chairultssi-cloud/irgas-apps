import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

// IRGAS FC Shield SVG components
const shieldPathData = `
  M 256 48
  C 272 75, 298 96, 336 90
  C 356 86, 386 92, 402 112
  C 416 128, 410 160, 410 185
  C 426 195, 436 210, 436 230
  C 436 250, 424 265, 410 275
  C 410 330, 375 405, 256 464
  C 137 405, 102 330, 102 275
  C 88 265, 76 250, 76 230
  C 76 210, 86 195, 102 185
  C 102 160, 96 128, 110 112
  C 126 92, 156 86, 176 90
  C 214 96, 240 75, 256 48
  Z
`;

const innerShieldPathData = `
  M 256 68
  C 270 92, 296 108, 330 104
  C 348 102, 372 108, 384 124
  C 394 138, 392 165, 392 188
  C 406 196, 414 208, 414 224
  C 414 240, 404 252, 392 260
  C 392 318, 360 388, 256 444
  C 152 388, 120 318, 120 260
  C 108 252, 98 240, 98 224
  C 98 208, 106 196, 120 188
  C 120 165, 118 138, 128 124
  C 140 108, 164 102, 182 104
  C 216 108, 242 92, 256 68
  Z
`;

// Common SVG definitions
const svgDefs = `
  <defs>
    <!-- App Icon Deep Blue Navy Background -->
    <linearGradient id="appBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0e2348"/>
      <stop offset="35%" stop-color="#081733"/>
      <stop offset="70%" stop-color="#050e20"/>
      <stop offset="100%" stop-color="#02060f"/>
    </linearGradient>

    <!-- Radial Glow behind Crest -->
    <radialGradient id="centerAura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1e3a70" stop-opacity="0.9"/>
      <stop offset="60%" stop-color="#0e2348" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#040b17" stop-opacity="0"/>
    </radialGradient>

    <!-- Premium Metallic Gold Gradients -->
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff4b8"/>
      <stop offset="20%" stop-color="#f3cb52"/>
      <stop offset="50%" stop-color="#cca028"/>
      <stop offset="75%" stop-color="#e8bf48"/>
      <stop offset="90%" stop-color="#b88316"/>
      <stop offset="100%" stop-color="#8a5a07"/>
    </linearGradient>

    <linearGradient id="goldLight" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="25%" stop-color="#fae789"/>
      <stop offset="60%" stop-color="#e2b740"/>
      <stop offset="100%" stop-color="#b68218"/>
    </linearGradient>

    <!-- Deep Navy Shield Fill -->
    <linearGradient id="shieldNavy" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0c2044"/>
      <stop offset="30%" stop-color="#081733"/>
      <stop offset="100%" stop-color="#030b1a"/>
    </linearGradient>

    <filter id="shadowFilter" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000000" flood-opacity="0.85"/>
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#f59e0b" flood-opacity="0.25"/>
    </filter>
  </defs>
`;

// IRGAS FC Crest graphics (elements)
const irgasCrestContent = `
  <g filter="url(#shadowFilter)">
    <!-- Outer Golden Accent Wings -->
    <path d="M 90 200 C 60 250, 80 370, 256 480 C 432 370, 452 250, 422 200 C 440 280, 410 390, 256 490 C 102 390, 72 280, 90 200 Z" fill="url(#goldGrad)" opacity="0.95"/>
    <path d="M 120 340 C 105 385, 180 445, 256 478 C 332 445, 407 385, 392 340 C 400 395, 335 460, 256 485 C 177 460, 112 395, 120 340 Z" fill="url(#goldLight)"/>

    <!-- Main Shield Frame (Gold) -->
    <path d="${shieldPathData.trim()}" fill="url(#goldGrad)" stroke="#684206" stroke-width="3"/>

    <!-- Inner Shield (Navy) -->
    <path d="${innerShieldPathData.trim()}" fill="url(#shieldNavy)"/>

    <!-- Sunburst Radiating Lines from Bottom -->
    <g stroke="#1b3a6c" stroke-width="2.5" opacity="0.8">
      <line x1="256" y1="440" x2="135" y2="280"/>
      <line x1="256" y1="440" x2="160" y2="275"/>
      <line x1="256" y1="440" x2="190" y2="270"/>
      <line x1="256" y1="440" x2="222" y2="265"/>
      <line x1="256" y1="440" x2="256" y2="265"/>
      <line x1="256" y1="440" x2="290" y2="265"/>
      <line x1="256" y1="440" x2="322" y2="270"/>
      <line x1="256" y1="440" x2="352" y2="275"/>
      <line x1="256" y1="440" x2="377" y2="280"/>
    </g>

    <!-- Top Spire Point -->
    <path d="M 256 49 L 268 85 L 244 85 Z" fill="url(#goldLight)"/>

    <!-- 3 Gold Stars -->
    <g transform="translate(256, 120)" fill="url(#goldGrad)" stroke="#684206" stroke-width="0.8">
      <polygon points="0,-16 4.8,-4.8 16,-4.8 7.2,2.4 10.4,14 0,7.2 -10.4,14 -7.2,2.4 -16,-4.8 -4.8,-4.8"/>
    </g>
    <g transform="translate(230, 142) scale(0.78)" fill="url(#goldGrad)" stroke="#684206" stroke-width="0.8">
      <polygon points="0,-16 4.8,-4.8 16,-4.8 7.2,2.4 10.4,14 0,7.2 -10.4,14 -7.2,2.4 -16,-4.8 -4.8,-4.8"/>
    </g>
    <g transform="translate(282, 142) scale(0.78)" fill="url(#goldGrad)" stroke="#684206" stroke-width="0.8">
      <polygon points="0,-16 4.8,-4.8 16,-4.8 7.2,2.4 10.4,14 0,7.2 -10.4,14 -7.2,2.4 -16,-4.8 -4.8,-4.8"/>
    </g>

    <!-- Letters "F" and "C" -->
    <text x="174" y="146" font-family="'Impact', 'Arial Black', sans-serif" font-size="34" font-weight="900" fill="url(#goldGrad)" text-anchor="middle" stroke="#5a3804" stroke-width="1">F</text>
    <text x="338" y="146" font-family="'Impact', 'Arial Black', sans-serif" font-size="34" font-weight="900" fill="url(#goldGrad)" text-anchor="middle" stroke="#5a3804" stroke-width="1">C</text>

    <!-- "20 11" Ribbon -->
    <path d="M 172 165 L 340 165 L 332 195 L 180 195 Z" fill="url(#goldGrad)" stroke="#684206" stroke-width="1.5"/>
    <text x="256" y="188" font-family="'Impact', 'Arial Black', sans-serif" font-size="22" font-weight="900" letter-spacing="4" fill="#07152f" text-anchor="middle">20 11</text>

    <!-- Main Front Banner (IRGAS) -->
    <path d="M 68 238 L 110 205 L 110 275 L 68 250 Z" fill="#8d5f10" stroke="#503102" stroke-width="1.5"/>
    <path d="M 444 238 L 402 205 L 402 275 L 444 250 Z" fill="#8d5f10" stroke="#503102" stroke-width="1.5"/>

    <path d="
      M 95 210
      L 417 210
      C 428 210, 436 218, 436 230
      L 426 270
      C 424 278, 416 284, 406 284
      L 106 284
      C 96 284, 88 278, 86 270
      L 76 230
      C 76 218, 84 210, 95 210
      Z
    " fill="url(#goldLight)" stroke="#684206" stroke-width="2.5"/>

    <path d="M 100 216 L 412 216 L 404 276 L 92 276 Z" fill="none" stroke="#fef3c7" stroke-width="1.2" opacity="0.8"/>

    <text x="256" y="270" font-family="'Impact', 'Arial Black', sans-serif" font-size="64" font-weight="900" letter-spacing="3" fill="#07152f" text-anchor="middle">
      IRGAS
    </text>

    <!-- Subtitle: DADAP GG ASSOY -->
    <text x="256" y="308" font-family="'Arial Black', 'Trebuchet MS', sans-serif" font-size="14" font-weight="900" letter-spacing="2.8" fill="url(#goldGrad)" stroke="#492c03" stroke-width="0.5" text-anchor="middle">
      DADAP ɢɢ ASSOY
    </text>

    <!-- Bottom Emblem: Star Soccer Ball -->
    <g transform="translate(256, 416)">
      <circle cx="0" cy="0" r="30" fill="none" stroke="url(#goldGrad)" stroke-width="3"/>
      <path d="M 0 -29 C 14 -12, 14 12, 0 29 C -14 12, -14 -12, 0 -29 Z" fill="none" stroke="url(#goldGrad)" stroke-width="2"/>
      <path d="M 28 -9 C 8 -16, -11 0, -28 9 C -8 16, 11 0, 28 -9 Z" fill="none" stroke="url(#goldGrad)" stroke-width="2"/>
      <path d="M 17 24 C 2 17, -10 -4, -17 -24 C -2 -17, 10 4, 17 24 Z" fill="none" stroke="url(#goldGrad)" stroke-width="2"/>
      <circle cx="0" cy="0" r="7" fill="url(#goldLight)" stroke="#684206" stroke-width="1"/>
    </g>
  </g>
`;

// 1. Standalone App Icon (Opaque Blue Navy Gradation Background, centered shield with 15% safe padding)
// PERFECT for iOS Apple Touch Icon and Android standard & maskable icons!
const appIconSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  ${svgDefs}
  
  <!-- Solid Blue Navy Gradation Background Canvas -->
  <rect width="512" height="512" fill="url(#appBgGrad)"/>

  <!-- Radial Glow Behind the Shield -->
  <circle cx="256" cy="256" r="220" fill="url(#centerAura)"/>

  <!-- Subtle Luxury Geometric Border around app icon -->
  <rect x="16" y="16" width="480" height="480" rx="48" fill="none" stroke="#f59e0b" stroke-width="2" stroke-opacity="0.3"/>
  <rect x="24" y="24" width="464" height="464" rx="40" fill="none" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.2"/>

  <!-- Centered Crest with Safe Area Padding (scale 0.84, centered at 256, 256) -->
  <g transform="translate(41, 41) scale(0.84)">
    ${irgasCrestContent}
  </g>
</svg>
`;

// 2. Android Maskable Icon (Opaque Blue Navy Gradation, scale 0.72 to ensure 100% fits within Android safe circle)
const maskableIconSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  ${svgDefs}
  
  <!-- Full-bleed Solid Background Canvas -->
  <rect width="512" height="512" fill="url(#appBgGrad)"/>
  <circle cx="256" cy="256" r="240" fill="url(#centerAura)"/>

  <!-- Safe Zone Scale (0.74 scale gives ~13% padding, 100% inside 80% circle) -->
  <g transform="translate(66.5, 66.5) scale(0.74)">
    ${irgasCrestContent}
  </g>
</svg>
`;

// 3. Transparent Crest (for in-app UI, Navbar, Screenboard, etc.)
const transparentLogoSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  ${svgDefs}
  <g transform="translate(0, 0)">
    ${irgasCrestContent}
  </g>
</svg>
`;

async function generateAllAssets() {
  const publicDir = path.resolve('public');
  const distDir = path.resolve('dist');
  const assetsDir = path.resolve('public/assets');

  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

  const appIconBuffer = Buffer.from(appIconSvg);
  const maskableBuffer = Buffer.from(maskableIconSvg);
  const transparentBuffer = Buffer.from(transparentLogoSvg);

  console.log('Generating high-fidelity IRGAS FC icons for Android & iOS...');

  // 1. Android standard icons (both new irgas-icon-* and standard icon-*)
  await sharp(appIconBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'icon-512.png'));
  await sharp(appIconBuffer).resize(192, 192).png().toFile(path.join(publicDir, 'icon-192.png'));
  await sharp(appIconBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'irgas-icon-512.png'));
  await sharp(appIconBuffer).resize(192, 192).png().toFile(path.join(publicDir, 'irgas-icon-192.png'));

  // 2. Android maskable icons (Safe area adaptive icons for Android 8+)
  await sharp(maskableBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'icon-maskable-512.png'));
  await sharp(maskableBuffer).resize(192, 192).png().toFile(path.join(publicDir, 'icon-maskable-192.png'));
  await sharp(maskableBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'irgas-maskable-512.png'));
  await sharp(maskableBuffer).resize(192, 192).png().toFile(path.join(publicDir, 'irgas-maskable-192.png'));

  // 3. iOS Apple Touch Icons (Opaque navy gradient with centered IRGAS shield - NO BLACK BACKGROUND ON IPHONE!)
  await sharp(appIconBuffer).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
  await sharp(appIconBuffer).resize(180, 180).png().toFile(path.join(publicDir, 'irgas-apple-touch-icon.png'));
  await sharp(appIconBuffer).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon-180x180.png'));
  await sharp(appIconBuffer).resize(167, 167).png().toFile(path.join(publicDir, 'apple-touch-icon-167x167.png'));
  await sharp(appIconBuffer).resize(152, 152).png().toFile(path.join(publicDir, 'apple-touch-icon-152x152.png'));
  await sharp(appIconBuffer).resize(120, 120).png().toFile(path.join(publicDir, 'apple-touch-icon-120x120.png'));

  // 4. In-App transparent logo
  await sharp(transparentBuffer).resize(500, 500).png().toFile(path.join(assetsDir, 'logo.png'));
  // Also provide standard logo.png at root public
  await sharp(transparentBuffer).resize(500, 500).png().toFile(path.join(publicDir, 'logo.png'));

  // 5. Favicon and desktop browser icons
  await sharp(appIconBuffer).resize(64, 64).png().toFile(path.join(publicDir, 'favicon.ico'));
  await sharp(appIconBuffer).resize(32, 32).png().toFile(path.join(publicDir, 'favicon-32x32.png'));
  await sharp(appIconBuffer).resize(16, 16).png().toFile(path.join(publicDir, 'favicon-16x16.png'));

  // 6. Copy to dist if exists
  if (fs.existsSync(distDir)) {
    const distAssets = path.join(distDir, 'assets');
    if (!fs.existsSync(distAssets)) fs.mkdirSync(distAssets, { recursive: true });

    await sharp(appIconBuffer).resize(512, 512).png().toFile(path.join(distDir, 'icon-512.png'));
    await sharp(appIconBuffer).resize(192, 192).png().toFile(path.join(distDir, 'icon-192.png'));
    await sharp(appIconBuffer).resize(512, 512).png().toFile(path.join(distDir, 'irgas-icon-512.png'));
    await sharp(appIconBuffer).resize(192, 192).png().toFile(path.join(distDir, 'irgas-icon-192.png'));
    await sharp(maskableBuffer).resize(512, 512).png().toFile(path.join(distDir, 'icon-maskable-512.png'));
    await sharp(maskableBuffer).resize(192, 192).png().toFile(path.join(distDir, 'icon-maskable-192.png'));
    await sharp(maskableBuffer).resize(512, 512).png().toFile(path.join(distDir, 'irgas-maskable-512.png'));
    await sharp(maskableBuffer).resize(192, 192).png().toFile(path.join(distDir, 'irgas-maskable-192.png'));
    await sharp(appIconBuffer).resize(180, 180).png().toFile(path.join(distDir, 'apple-touch-icon.png'));
    await sharp(appIconBuffer).resize(180, 180).png().toFile(path.join(distDir, 'irgas-apple-touch-icon.png'));
    await sharp(appIconBuffer).resize(180, 180).png().toFile(path.join(distDir, 'apple-touch-icon-180x180.png'));
    await sharp(appIconBuffer).resize(167, 167).png().toFile(path.join(distDir, 'apple-touch-icon-167x167.png'));
    await sharp(appIconBuffer).resize(152, 152).png().toFile(path.join(distDir, 'apple-touch-icon-152x152.png'));
    await sharp(appIconBuffer).resize(120, 120).png().toFile(path.join(distDir, 'apple-touch-icon-120x120.png'));
    await sharp(transparentBuffer).resize(500, 500).png().toFile(path.join(distAssets, 'logo.png'));
    await sharp(transparentBuffer).resize(500, 500).png().toFile(path.join(distDir, 'logo.png'));
    await sharp(appIconBuffer).resize(64, 64).png().toFile(path.join(distDir, 'favicon.ico'));
    await sharp(appIconBuffer).resize(32, 32).png().toFile(path.join(distDir, 'favicon-32x32.png'));
  }

  console.log('Successfully created all Android & iOS IRGAS FC icon assets!');
}

generateAllAssets().catch(console.error);
