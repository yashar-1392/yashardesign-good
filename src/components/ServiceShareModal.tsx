import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  X, Copy, Check, Share2, Download, FileText, Image as ImageIcon, Loader2, GraduationCap,
} from 'lucide-react';
import { useApp } from '@/context';
import { services, t as i18nDict, type Service, type Lang } from '@/i18n';
import { parsePriceRange, formatToman, toFaDigits } from '@/lib/order';

export type ShareMode = 'text' | 'image';
export type TextTemplate = 'messenger' | 'compact' | 'catalog';
export type ImageTheme = 'dark' | 'light' | 'gold';
export type AspectRatio = '1:1' | '9:16' | '16:9';

interface Props {
  open: boolean;
  initialServiceId?: string;
  onClose: () => void;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines?: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (maxLines && lines.length >= maxLines) break;
    }
  }
  if (current && (!maxLines || lines.length < maxLines)) {
    lines.push(current);
  }
  if (maxLines && lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (words.join(' ').length > lines.join(' ').length) {
      lines[maxLines - 1] = last.slice(0, Math.max(1, last.length - 3)) + '...';
    }
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function computeBundleTotals(selected: Service[]) {
  let stdMin = 0;
  let stdMax = 0;
  let stuMin = 0;
  let stuMax = 0;
  let hasPriced = false;
  let hasCustom = false;

  for (const s of selected) {
    if (s.custom) {
      hasCustom = true;
      continue;
    }
    const std = parsePriceRange(s.price.fa);
    const stu = parsePriceRange(s.studentPrice.fa || s.price.fa);
    if (std) {
      hasPriced = true;
      stdMin += std.min;
      stdMax += std.max;
    }
    if (stu) {
      stuMin += stu.min;
      stuMax += stu.max;
    }
  }

  return { stdMin, stdMax, stuMin, stuMax, hasPriced, hasCustom };
}

function formatRangeLabel(min: number, max: number, lang: Lang, currency: string): string {
  const minStr = formatToman(min, lang);
  const maxStr = formatToman(max, lang);
  const range = min === max ? minStr : `${minStr} — ${maxStr}`;
  return `${range} ${currency}`;
}

function buildShareText(
  modeAll: boolean,
  selectedServices: Service[],
  template: TextTemplate,
  lang: Lang,
  showStudent: boolean
): string {
  const dict = i18nDict[lang];
  const isFa = lang === 'fa';
  const currency = ` ${dict.services.currency}`;

  const formatSingle = (s: Service) => {
    const title = isFa ? s.title.fa : s.title.en;
    const desc = template === 'catalog'
      ? (isFa ? s.details.fa : s.details.en)
      : (isFa ? s.desc.fa : s.desc.en);
    const stdPrice = s.custom
      ? (isFa ? s.price.fa : s.price.en)
      : `${isFa ? s.price.fa : s.price.en}${currency}`;
    const hasStudent = showStudent && !s.custom && s.studentPrice.fa !== '';
    const stuPrice = hasStudent
      ? `${isFa ? s.studentPrice.fa : s.studentPrice.en}${currency}`
      : '';

    if (template === 'compact') {
      const priceLine = hasStudent
        ? `${dict.services.standardLabel}: ${stdPrice} | ${dict.services.studentLabel}: ${stuPrice}`
        : `${dict.services.standardLabel}: ${stdPrice}`;
      return `${title}\n${desc}\n${priceLine}`;
    }

    if (template === 'catalog') {
      const lines = [
        `▪ ${title}`,
        `${desc}`,
        `• ${dict.services.standardLabel}: ${stdPrice}`,
      ];
      if (hasStudent) {
        lines.push(`• ${dict.services.studentLabel}: ${stuPrice}`);
      }
      return lines.join('\n');
    }

    const lines = [
      `✦ ${title}`,
      `${desc}`,
      ``,
      `💳 ${dict.services.standardLabel}: ${stdPrice}`,
    ];
    if (hasStudent) {
      lines.push(`🎓 ${dict.services.studentLabel}: ${stuPrice}`);
    }
    return lines.join('\n');
  };

  const brandHeader = isFa
    ? 'یاشار دیزاین | استودیو طراحی و مهندسی دیجیتال'
    : 'Yashar Design | Digital Design & Engineering Studio';
  const footerLine = isFa
    ? 'ثبت سفارش و نمونه‌کارها: ble.ir/yashardesign'
    : 'Order & Portfolio: ble.ir/yashardesign';

  if (modeAll) {
    const itemsText = selectedServices
      .map((s, idx) => {
        const num = isFa ? toFaDigits(idx + 1) : String(idx + 1);
        if (template === 'compact') {
          const title = isFa ? s.title.fa : s.title.en;
          const std = s.custom ? (isFa ? s.price.fa : s.price.en) : `${isFa ? s.price.fa : s.price.en}${currency}`;
          return `${num}. ${title} — ${std}`;
        }
        return `${num}) ${formatSingle(s)}`;
      })
      .join(template === 'compact' ? '\n' : '\n\n────────────────────\n\n');

    return `${brandHeader}\n\n${itemsText}\n\n${footerLine}`;
  }

  if (selectedServices.length === 1) {
    const target = selectedServices[0];
    if (template === 'compact') {
      return `${formatSingle(target)}\n— ${isFa ? 'یاشار دیزاین' : 'Yashar Design'} (ble.ir/yashardesign)`;
    }
    return `${brandHeader}\n\n${formatSingle(target)}\n\n${footerLine}`;
  }

  // Custom Bundle (2+ services)
  const bundleHeading = isFa
    ? `${dict.services.share.customBundleTitle} (${toFaDigits(selectedServices.length)} خدمت)`
    : `${dict.services.share.customBundleTitle} (${selectedServices.length} services)`;

  const itemsText = selectedServices
    .map((s, idx) => {
      const num = isFa ? toFaDigits(idx + 1) : String(idx + 1);
      return `${num}) ${formatSingle(s)}`;
    })
    .join(template === 'compact' ? '\n\n' : '\n\n────────────────────\n\n');

  const totals = computeBundleTotals(selectedServices);
  const summaryLines: string[] = [];
  if (totals.hasPriced) {
    summaryLines.push(`📊 ${dict.services.share.estimatedRangeLabel}:`);
    summaryLines.push(
      `• ${dict.services.standardLabel}: ${formatRangeLabel(totals.stdMin, totals.stdMax, lang, dict.services.currency)}`
    );
    if (showStudent) {
      summaryLines.push(
        `• ${dict.services.studentLabel}: ${formatRangeLabel(totals.stuMin, totals.stuMax, lang, dict.services.currency)}`
      );
    }
    if (totals.hasCustom) {
      summaryLines.push(`(+ ${dict.services.customQuote})`);
    }
  }

  return `${brandHeader}\n${bundleHeading}\n\n${itemsText}${
    summaryLines.length ? `\n\n${summaryLines.join('\n')}` : ''
  }\n\n${footerLine}`;
}

const BRAND_LOGO_URL = '/assets/aistudio/__________________dfae9b53.jpg';

function loadBrandLogo(): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = BRAND_LOGO_URL;
  });
}

async function renderShareCanvas(
  modeAll: boolean,
  selectedServices: Service[],
  theme: ImageTheme,
  ratio: AspectRatio,
  lang: Lang,
  showStudent: boolean
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const logoImg = await loadBrandLogo();

  const isFa = lang === 'fa';
  const dict = i18nDict[lang];
  const fontBody = isFa ? 'Vazirmatn, system-ui, sans-serif' : 'Outfit, system-ui, sans-serif';
  const scale = 2;

  const palette =
    theme === 'light'
      ? {
          bg: '#fafaf9',
          surface: '#ffffff',
          surfaceAlt: '#f4f4f5',
          border: '#e4e4e7',
          text: '#09090b',
          muted: '#52525b',
          accent: '#ca8a04',
          accentSoft: 'rgba(234, 179, 8, 0.12)',
          accentText: '#a16207',
          badgeBg: '#18181b',
          badgeText: '#facc15',
        }
      : theme === 'gold'
      ? {
          bg: '#12100c',
          surface: '#1c1810',
          surfaceAlt: '#262015',
          border: 'rgba(234, 179, 8, 0.30)',
          text: '#fefce8',
          muted: '#d4c9a8',
          accent: '#facc15',
          accentSoft: 'rgba(250, 204, 21, 0.14)',
          accentText: '#fde047',
          badgeBg: '#eab308',
          badgeText: '#09090b',
        }
      : {
          bg: '#09090b',
          surface: '#111114',
          surfaceAlt: '#18181b',
          border: '#27272a',
          text: '#fafafa',
          muted: '#a1a1aa',
          accent: '#eab308',
          accentSoft: 'rgba(234, 179, 8, 0.12)',
          accentText: '#facc15',
          badgeBg: '#eab308',
          badgeText: '#09090b',
        };

  const dims: Record<AspectRatio, { w: number; h: number }> = {
    '1:1': { w: 1080, h: 1080 },
    '9:16': { w: 1080, h: 1920 },
    '16:9': { w: 1440, h: 810 },
  };
  const { w: width, h: height } = dims[ratio];

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.direction = isFa ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  // Architectural background grid
  ctx.strokeStyle = theme === 'light' ? 'rgba(0,0,0,0.03)' : 'rgba(234,179,8,0.035)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  for (let gy = 0; gy < height; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  const pad = ratio === '16:9' ? 52 : 56;
  const headerH = ratio === '9:16' ? 148 : 120;
  const footerH = ratio === '9:16' ? 96 : 74;

  // Header Brand Lockup
  const logoSize = 48;
  const logoX = isFa ? width - pad - logoSize : pad;
  const logoY = ratio === '9:16' ? 52 : 36;
  if (logoImg && logoImg.naturalWidth > 0) {
    ctx.save();
    drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 10);
    ctx.clip();
    ctx.fillStyle = '#000000';
    ctx.fillRect(logoX, logoY, logoSize, logoSize);
    ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
    ctx.restore();
    ctx.save();
    drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 10);
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();
  } else {
    drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 10);
    ctx.fillStyle = palette.badgeBg;
    ctx.fill();
    ctx.fillStyle = palette.badgeText;
    ctx.font = `800 22px ${fontBody}`;
    ctx.textAlign = 'center';
    ctx.fillText('Y', logoX + logoSize / 2, logoY + 11);
  }

  const titleX = isFa ? logoX - 16 : logoX + logoSize + 16;
  ctx.textAlign = isFa ? 'right' : 'left';
  ctx.fillStyle = palette.text;
  ctx.font = `800 24px ${fontBody}`;
  ctx.fillText(isFa ? 'یاشار دیزاین' : 'Yashar Design', titleX, logoY);
  ctx.fillStyle = palette.muted;
  ctx.font = `500 14px ${fontBody}`;
  ctx.fillText(
    modeAll
      ? isFa ? 'فهرست کامل خدمات و تعرفه‌ها' : 'Complete Services & Pricing'
      : selectedServices.length > 1
      ? dict.services.share.customBundleTitle
      : isFa ? 'معرفی و تعرفه خدمات' : 'Service Overview & Pricing',
    titleX,
    logoY + 28
  );

  // Header divider
  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(pad, headerH);
  ctx.lineTo(width - pad, headerH);
  ctx.stroke();

  // Footer
  const footerLineY = height - footerH;
  ctx.strokeStyle = palette.border;
  ctx.beginPath();
  ctx.moveTo(pad, footerLineY);
  ctx.lineTo(width - pad, footerLineY);
  ctx.stroke();

  const footerTextY = footerLineY + (footerH - 20) / 2;
  ctx.textAlign = isFa ? 'right' : 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `500 15px ${fontBody}`;
  ctx.fillText(
    isFa ? 'سفارش آنلاین و پیگیری سریع در یاشار دیزاین' : 'Order online & track at Yashar Design',
    isFa ? width - pad : pad,
    footerTextY
  );
  ctx.textAlign = isFa ? 'left' : 'right';
  ctx.fillStyle = palette.accentText;
  ctx.font = `700 16px "JetBrains Mono", ${fontBody}`;
  ctx.fillText('ble.ir/yashardesign', isFa ? pad : width - pad, footerTextY);

  const bodyTop = headerH + 28;
  const bodyBottom = footerLineY - 28;
  const bodyH = bodyBottom - bodyTop;
  const bodyW = width - pad * 2;

  // MODE 1: Single Service Spotlight
  if (!modeAll && selectedServices.length === 1) {
    const target = selectedServices[0];
    const hasStudent = showStudent && !target.custom && target.studentPrice.fa !== '';
    const cardPad = ratio === '16:9' ? 36 : 44;

    drawRoundedRect(ctx, pad, bodyTop, bodyW, bodyH, 22);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const textAnchor = isFa ? pad + bodyW - cardPad : pad + cardPad;
    ctx.textAlign = isFa ? 'right' : 'left';

    const titleSize = ratio === '9:16' ? 44 : ratio === '1:1' ? 38 : 34;
    const descSize = ratio === '9:16' ? 25 : ratio === '1:1' ? 22 : 19;
    const descLineH = Math.round(descSize * 1.65);

    ctx.font = `800 ${titleSize}px ${fontBody}`;
    const titleLines = wrapCanvasText(ctx, isFa ? target.title.fa : target.title.en, bodyW - cardPad * 2, 2);

    ctx.font = `400 ${descSize}px ${fontBody}`;
    const descLines = wrapCanvasText(
      ctx,
      isFa ? target.details.fa : target.details.en,
      bodyW - cardPad * 2,
      ratio === '9:16' ? 10 : ratio === '1:1' ? 6 : 4
    );

    const priceBoxH = ratio === '9:16' ? 136 : 116;
    let cursorY = bodyTop + cardPad;

    // Title
    ctx.fillStyle = palette.text;
    ctx.font = `800 ${titleSize}px ${fontBody}`;
    titleLines.forEach((line) => {
      ctx.fillText(line, textAnchor, cursorY);
      cursorY += Math.round(titleSize * 1.35);
    });

    cursorY += ratio === '16:9' ? 12 : 20;

    // Description
    ctx.fillStyle = palette.muted;
    ctx.font = `400 ${descSize}px ${fontBody}`;
    descLines.forEach((line) => {
      ctx.fillText(line, textAnchor, cursorY);
      cursorY += descLineH;
    });

    // Price section anchored at bottom of card
    const priceTop = bodyBottom - cardPad - (ratio === '9:16' && hasStudent ? priceBoxH * 2 + 16 : priceBoxH);

    if (target.custom) {
      drawRoundedRect(ctx, pad + cardPad, priceTop, bodyW - cardPad * 2, priceBoxH, 16);
      ctx.fillStyle = palette.accentSoft;
      ctx.fill();
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1;
      ctx.stroke();

      const anchor = isFa ? pad + bodyW - cardPad - 24 : pad + cardPad + 24;
      ctx.fillStyle = palette.muted;
      ctx.font = `500 15px ${fontBody}`;
      ctx.fillText(dict.services.standardLabel, anchor, priceTop + 24);
      ctx.fillStyle = palette.accentText;
      ctx.font = `800 24px ${fontBody}`;
      ctx.fillText(isFa ? target.price.fa : target.price.en, anchor, priceTop + 56);
    } else if (hasStudent && ratio === '9:16') {
      // Stacked spacious boxes for 9:16 story
      const boxW = bodyW - cardPad * 2;
      const boxX = pad + cardPad;
      const anchor = isFa ? boxX + boxW - 26 : boxX + 26;

      drawRoundedRect(ctx, boxX, priceTop, boxW, priceBoxH, 16);
      ctx.fillStyle = palette.surfaceAlt;
      ctx.fill();
      ctx.strokeStyle = palette.border;
      ctx.stroke();
      ctx.fillStyle = palette.muted;
      ctx.font = `500 17px ${fontBody}`;
      ctx.fillText(dict.services.standardLabel, anchor, priceTop + 26);
      ctx.fillStyle = palette.text;
      ctx.font = `800 28px ${fontBody}`;
      ctx.fillText(`${isFa ? target.price.fa : target.price.en} ${dict.services.currency}`, anchor, priceTop + 64);

      const secondY = priceTop + priceBoxH + 16;
      drawRoundedRect(ctx, boxX, secondY, boxW, priceBoxH, 16);
      ctx.fillStyle = palette.accentSoft;
      ctx.fill();
      ctx.strokeStyle = palette.accent;
      ctx.stroke();
      ctx.fillStyle = palette.accentText;
      ctx.font = `600 17px ${fontBody}`;
      ctx.fillText(dict.services.studentLabel, anchor, secondY + 26);
      ctx.fillStyle = palette.accentText;
      ctx.font = `800 28px ${fontBody}`;
      ctx.fillText(`${isFa ? target.studentPrice.fa : target.studentPrice.en} ${dict.services.currency}`, anchor, secondY + 64);
    } else if (hasStudent) {
      const boxGap = 18;
      const boxW = (bodyW - cardPad * 2 - boxGap) / 2;
      const rightBoxX = isFa ? pad + cardPad + boxW + boxGap : pad + cardPad;
      const leftBoxX = isFa ? pad + cardPad : pad + cardPad + boxW + boxGap;

      drawRoundedRect(ctx, rightBoxX, priceTop, boxW, priceBoxH, 16);
      ctx.fillStyle = palette.surfaceAlt;
      ctx.fill();
      ctx.strokeStyle = palette.border;
      ctx.stroke();
      const stdAnchor = isFa ? rightBoxX + boxW - 24 : rightBoxX + 24;
      ctx.fillStyle = palette.muted;
      ctx.font = `500 15px ${fontBody}`;
      ctx.fillText(dict.services.standardLabel, stdAnchor, priceTop + 22);
      ctx.fillStyle = palette.text;
      ctx.font = `800 24px ${fontBody}`;
      ctx.fillText(`${isFa ? target.price.fa : target.price.en} ${dict.services.currency}`, stdAnchor, priceTop + 56);

      drawRoundedRect(ctx, leftBoxX, priceTop, boxW, priceBoxH, 16);
      ctx.fillStyle = palette.accentSoft;
      ctx.fill();
      ctx.strokeStyle = palette.accent;
      ctx.stroke();
      const stuAnchor = isFa ? leftBoxX + boxW - 24 : leftBoxX + 24;
      ctx.fillStyle = palette.accentText;
      ctx.font = `600 15px ${fontBody}`;
      ctx.fillText(dict.services.studentLabel, stuAnchor, priceTop + 22);
      ctx.fillStyle = palette.accentText;
      ctx.font = `800 24px ${fontBody}`;
      ctx.fillText(`${isFa ? target.studentPrice.fa : target.studentPrice.en} ${dict.services.currency}`, stuAnchor, priceTop + 56);
    } else {
      // Single Standard Price box (when showStudent is false)
      drawRoundedRect(ctx, pad + cardPad, priceTop, bodyW - cardPad * 2, priceBoxH, 16);
      ctx.fillStyle = palette.accentSoft;
      ctx.fill();
      ctx.strokeStyle = palette.accent;
      ctx.stroke();
      const anchor = isFa ? pad + bodyW - cardPad - 24 : pad + cardPad + 24;
      ctx.fillStyle = palette.accentText;
      ctx.font = `600 15px ${fontBody}`;
      ctx.fillText(dict.services.standardLabel, anchor, priceTop + 22);
      ctx.fillStyle = palette.text;
      ctx.font = `800 26px ${fontBody}`;
      ctx.fillText(`${isFa ? target.price.fa : target.price.en} ${dict.services.currency}`, anchor, priceTop + 56);
    }

    return canvas;
  }

  // MODE 2: All Services OR Custom Bundle (2+ services)
  const isBundle = !modeAll && selectedServices.length > 1;
  const totals = isBundle ? computeBundleTotals(selectedServices) : null;
  const summaryBarH = isBundle && totals?.hasPriced ? (ratio === '9:16' ? 140 : 102) : 0;
  const gridH = bodyH - (summaryBarH > 0 ? summaryBarH + 18 : 0);

  const count = selectedServices.length;
  let cols = 2;
  if (ratio === '16:9') {
    cols = count > 12 ? 4 : count > 4 ? 3 : 2;
  } else if (ratio === '1:1') {
    cols = count > 12 ? 3 : count > 5 ? 2 : 1;
  } else {
    // 9:16
    cols = count > 10 ? 2 : 1;
  }

  const rows = Math.ceil(count / cols);
  const gap = count > 15 ? 10 : 14;
  const cellW = (bodyW - gap * (cols - 1)) / cols;
  const cellH = (gridH - gap * (rows - 1)) / rows;
  const compactCell = cellH < 102;

  selectedServices.forEach((s, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = isFa
      ? width - pad - (col + 1) * cellW - col * gap
      : pad + col * (cellW + gap);
    const y = bodyTop + row * (cellH + gap);

    drawRoundedRect(ctx, x, y, cellW, cellH, compactCell ? 10 : 14);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    const innerPad = compactCell ? 12 : 16;
    const textX = isFa ? x + cellW - innerPad : x + innerPad;
    ctx.textAlign = isFa ? 'right' : 'left';

    const titleFont = compactCell ? 13 : cellH > 140 ? 18 : 15;
    ctx.fillStyle = palette.text;
    ctx.font = `700 ${titleFont}px ${fontBody}`;
    const titleLines = wrapCanvasText(ctx, isFa ? s.title.fa : s.title.en, cellW - innerPad * 2, 1);
    ctx.fillText(titleLines[0] || '', textX, y + innerPad - 2);

    // Optional short description if cell is tall enough
    if (cellH >= 118) {
      ctx.fillStyle = palette.muted;
      ctx.font = `400 ${cellH > 155 ? 13 : 11.5}px ${fontBody}`;
      const descLines = wrapCanvasText(
        ctx,
        isFa ? s.desc.fa : s.desc.en,
        cellW - innerPad * 2,
        cellH > 155 ? 2 : 1
      );
      descLines.forEach((line, li) => {
        ctx.fillText(line, textX, y + innerPad + titleFont + 8 + li * 17);
      });
    }

    // Price at bottom of tile
    const priceY = y + cellH - (compactCell ? 26 : 30);
    const hasStu = showStudent && !s.custom && s.studentPrice.fa !== '';
    if (s.custom) {
      ctx.fillStyle = palette.accentText;
      ctx.font = `700 ${compactCell ? 11.5 : 13}px ${fontBody}`;
      ctx.fillText(dict.services.customQuote, textX, priceY);
    } else {
      const stdText = isFa ? s.price.fa : s.price.en;
      ctx.fillStyle = palette.text;
      ctx.font = `700 ${compactCell ? 11.5 : 13}px ${fontBody}`;
      ctx.fillText(
        `${stdText}${!compactCell && isFa ? ' ' + dict.services.currency : ''}`,
        textX,
        priceY
      );

      if (hasStu) {
        const stuX = isFa ? x + innerPad : x + cellW - innerPad;
        ctx.textAlign = isFa ? 'left' : 'right';
        ctx.fillStyle = palette.accentText;
        ctx.font = `700 ${compactCell ? 11 : 12}px ${fontBody}`;
        ctx.fillText(
          `${isFa ? 'دانشجویی: ' : 'Student: '}${isFa ? s.studentPrice.fa : s.studentPrice.en}`,
          stuX,
          priceY
        );
      }
    }
  });

  // Bundle Total Summary Strip
  if (isBundle && totals?.hasPriced && summaryBarH > 0) {
    const sumY = bodyBottom - summaryBarH;
    drawRoundedRect(ctx, pad, sumY, bodyW, summaryBarH, 16);
    ctx.fillStyle = palette.accentSoft;
    ctx.fill();
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const anchor = isFa ? width - pad - 24 : pad + 24;
    ctx.textAlign = isFa ? 'right' : 'left';
    ctx.fillStyle = palette.accentText;
    ctx.font = `700 15px ${fontBody}`;
    ctx.fillText(
      `${dict.services.share.estimatedRangeLabel}${totals.hasCustom ? ` (+ ${dict.services.customQuote})` : ''}`,
      anchor,
      sumY + 20
    );

    ctx.fillStyle = palette.text;
    ctx.font = `800 ${ratio === '9:16' ? 22 : 20}px ${fontBody}`;
    ctx.fillText(
      `${dict.services.standardLabel}: ${formatRangeLabel(totals.stdMin, totals.stdMax, lang, dict.services.currency)}`,
      anchor,
      sumY + 52
    );

    if (showStudent) {
      if (ratio === '9:16') {
        ctx.fillStyle = palette.accentText;
        ctx.font = `800 20px ${fontBody}`;
        ctx.fillText(
          `${dict.services.studentLabel}: ${formatRangeLabel(totals.stuMin, totals.stuMax, lang, dict.services.currency)}`,
          anchor,
          sumY + 90
        );
      } else {
        const oppAnchor = isFa ? pad + 24 : width - pad - 24;
        ctx.textAlign = isFa ? 'left' : 'right';
        ctx.fillStyle = palette.accentText;
        ctx.font = `800 18px ${fontBody}`;
        ctx.fillText(
          `${dict.services.studentLabel}: ${formatRangeLabel(totals.stuMin, totals.stuMax, lang, dict.services.currency)}`,
          oppAnchor,
          sumY + 52
        );
      }
    }
  }

  return canvas;
}

export function ServiceShareModal({ open, initialServiceId, onClose }: Props) {
  const { t, isFa, lang } = useApp();
  const sh = t.services.share;

  const activeServices = useMemo(() => services.filter((s) => !s.soon), []);

  const [modeAll, setModeAll] = useState<boolean>(!initialServiceId || initialServiceId === 'all');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialServiceId && initialServiceId !== 'all' ? [initialServiceId] : []
  );
  const [mode, setMode] = useState<ShareMode>('text');
  const [textTemplate, setTextTemplate] = useState<TextTemplate>('messenger');
  const [imageTheme, setImageTheme] = useState<ImageTheme>('dark');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [showStudentPrice, setShowStudentPrice] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [renderingImg, setRenderingImg] = useState(false);

  useEffect(() => {
    if (open) {
      const isAll = !initialServiceId || initialServiceId === 'all';
      setModeAll(isAll);
      setSelectedIds(isAll ? [] : [initialServiceId]);
      setCopied(false);
    }
  }, [open, initialServiceId]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    }
  }, [open, onClose]);

  const selectedServices = useMemo(() => {
    if (modeAll) return activeServices;
    const picked = activeServices.filter((s) => selectedIds.includes(s.id));
    return picked.length > 0 ? picked : activeServices;
  }, [modeAll, selectedIds, activeServices]);

  const effectiveAll = modeAll || selectedIds.length === 0;

  const toggleServiceId = (id: string) => {
    if (modeAll) {
      setModeAll(false);
      setSelectedIds([id]);
      return;
    }
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((x) => x !== id);
        if (next.length === 0) setModeAll(true);
        return next;
      }
      return [...prev, id];
    });
  };

  const generatedText = useMemo(
    () => buildShareText(effectiveAll, selectedServices, textTemplate, lang, showStudentPrice),
    [effectiveAll, selectedServices, textTemplate, lang, showStudentPrice]
  );

  const generatePreview = useCallback(async () => {
    if (!open || mode !== 'image') return;
    setRenderingImg(true);
    try {
      const canvas = await renderShareCanvas(
        effectiveAll,
        selectedServices,
        imageTheme,
        aspectRatio,
        lang,
        showStudentPrice
      );
      setPreviewUrl(canvas.toDataURL('image/png'));
      canvas.toBlob((blob) => {
        setImageBlob(blob);
      }, 'image/png');
    } finally {
      setRenderingImg(false);
    }
  }, [open, mode, effectiveAll, selectedServices, imageTheme, aspectRatio, lang, showStudentPrice]);

  useEffect(() => {
    generatePreview();
  }, [generatePreview]);

  if (!open) return null;

  const handleCopyText = () => {
    navigator.clipboard.writeText(generatedText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleNativeShareText = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: isFa ? 'یاشار دیزاین' : 'Yashar Design',
          text: generatedText,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopyText();
  };

  const fileName = effectiveAll
    ? `yashar-design-all-services-${lang}.png`
    : selectedServices.length > 1
    ? `yashar-design-bundle-${selectedServices.length}-${lang}.png`
    : `yashar-design-${selectedServices[0].id}-${lang}.png`;

  const handleDownloadImage = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareImage = async () => {
    if (imageBlob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      const file = new File([imageBlob], fileName, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: isFa ? 'یاشار دیزاین' : 'Yashar Design',
            files: [file],
          });
          return;
        } catch {
          // Fallback to download
        }
      }
    }
    handleDownloadImage();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-zinc-950/75 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-500/15 border border-primary-500/25 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 id="share-modal-title" className="text-lg font-extrabold text-zinc-950 dark:text-zinc-50">
                {sh.modalTitle}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {sh.modalSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-5">
            {/* 1. Service Multi-Selector (All Services first + Checkboxes for custom bundle) */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {sh.selectServiceLabel}
                </span>
                {!effectiveAll && (
                  <button
                    type="button"
                    onClick={() => { setModeAll(true); setSelectedIds([]); }}
                    className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 hover:underline tabular-nums"
                  >
                    {isFa ? toFaDigits(selectedIds.length) : selectedIds.length} {sh.selectedCountLabel} · {sh.clearSelection}
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-950/50 max-h-52 overflow-y-auto divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
                {/* First Option: All Services */}
                <button
                  type="button"
                  onClick={() => { setModeAll(true); setSelectedIds([]); }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-start text-xs font-bold transition-colors ${
                    effectiveAll
                      ? 'bg-primary-50/80 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300'
                      : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <span>{sh.allServicesOption}</span>
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                      effectiveAll
                        ? 'bg-primary-500 border-primary-500 text-zinc-950'
                        : 'border-zinc-300 dark:border-zinc-600'
                    }`}
                  >
                    {effectiveAll && <Check className="w-3 h-3" />}
                  </span>
                </button>

                {/* Individual Services (single or multi-select bundle) */}
                {activeServices.map((s) => {
                  const checked = !effectiveAll && selectedIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleServiceId(s.id)}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-start text-xs font-medium transition-colors ${
                        checked
                          ? 'bg-primary-50/60 dark:bg-primary-950/20 text-zinc-950 dark:text-zinc-50 font-semibold'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <span className="truncate">{isFa ? s.title.fa : s.title.en}</span>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          checked
                            ? 'bg-primary-500 border-primary-500 text-zinc-950'
                            : 'border-zinc-300 dark:border-zinc-600'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Student Pricing Visibility Toggle */}
            <button
              type="button"
              onClick={() => setShowStudentPrice((v) => !v)}
              aria-pressed={showStudentPrice}
              className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-900 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                <span>{sh.showStudentLabel}</span>
              </span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  showStudentPrice ? 'bg-primary-500 justify-end' : 'bg-zinc-300 dark:bg-zinc-700 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </span>
            </button>

            {/* 2. Output Mode */}
            <div>
              <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-2">
                {sh.selectFormatLabel}
              </div>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-stone-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setMode('text')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    mode === 'text'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>{sh.modeText}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('image')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    mode === 'image'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{sh.modeImage}</span>
                </button>
              </div>
            </div>

            {/* 3. Template Options */}
            {mode === 'text' ? (
              <div>
                <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-2">
                  {sh.textTemplateLabel}
                </div>
                <div className="space-y-2">
                  {(
                    [
                      { id: 'messenger', label: sh.textTemplateMessenger },
                      { id: 'compact', label: sh.textTemplateCompact },
                      { id: 'catalog', label: sh.textTemplateCatalog },
                    ] as const
                  ).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTextTemplate(tpl.id)}
                      className={`w-full text-start px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                        textTemplate === tpl.id
                          ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/25 text-primary-700 dark:text-primary-300'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-2">
                    {sh.aspectRatioLabel}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: '1:1', label: sh.ratioSquare },
                        { id: '9:16', label: sh.ratioStory },
                        { id: '16:9', label: sh.ratioLandscape },
                      ] as const
                    ).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setAspectRatio(r.id)}
                        className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold transition-colors text-center whitespace-nowrap ${
                          aspectRatio === r.id
                            ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/25 text-primary-700 dark:text-primary-300'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-2">
                    {sh.imageTemplateLabel}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'dark', label: sh.imageThemeDark, swatch: 'bg-zinc-950 border-amber-500' },
                        { id: 'light', label: sh.imageThemeLight, swatch: 'bg-stone-100 border-zinc-400' },
                        { id: 'gold', label: sh.imageThemeGold, swatch: 'bg-amber-950 border-amber-400' },
                      ] as const
                    ).map((thm) => (
                      <button
                        key={thm.id}
                        type="button"
                        onClick={() => setImageTheme(thm.id)}
                        className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          imageTheme === thm.id
                            ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/25 text-primary-700 dark:text-primary-300'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        <span className={`w-3 h-3 rounded-full border shrink-0 ${thm.swatch}`} />
                        <span className="truncate">{thm.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Preview & Actions Column */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-2">
                {sh.previewLabel}
              </div>

              {mode === 'text' ? (
                <textarea
                  readOnly
                  value={generatedText}
                  rows={15}
                  dir={isFa ? 'rtl' : 'ltr'}
                  className="w-full rounded-xl bg-stone-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-4 text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed focus:outline-none resize-none"
                />
              ) : (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-stone-100 dark:bg-zinc-950 p-3 min-h-[320px] max-h-[460px] overflow-y-auto flex items-center justify-center">
                  {renderingImg ? (
                    <div className="flex flex-col items-center gap-2 text-zinc-500">
                      <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
                      <span className="text-xs">{sh.renderingImage}</span>
                    </div>
                  ) : previewUrl ? (
                    <img
                      src={previewUrl}
                      alt={sh.previewLabel}
                      className="max-h-[420px] w-auto h-auto rounded-lg shadow-sm mx-auto"
                    />
                  ) : null}
                </div>
              )}
            </div>

            {/* Action buttons */}
            {mode === 'text' ? (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors whitespace-nowrap"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? sh.copiedText : sh.copyText}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNativeShareText}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{sh.shareAction}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleDownloadImage}
                  disabled={renderingImg || !previewUrl}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>{sh.downloadImage}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareImage}
                  disabled={renderingImg || !previewUrl}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{sh.shareImage}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
