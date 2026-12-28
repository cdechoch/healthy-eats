/** Comparable form of any UPC-A, UPC-E, EAN-13 or GTIN-14 code. */
export function gtinKey(raw: string): string {
  let d = raw.replace(/\D/g, '');
  if (d.length === 8 && (d[0] === '0' || d[0] === '1') && checkDigitOk(expandUpcE(d))) d = expandUpcE(d);
  return d.replace(/^0+/, '');
}

export function expandUpcE(e: string): string {
  const [s, a, b, c, d, f, t, k] = e;
  const mid = '012'.includes(t) ? `${a}${b}${t}0000${c}${d}${f}` : t === '3' ? `${a}${b}${c}00000${d}${f}` : t === '4' ? `${a}${b}${c}${d}00000${f}` : `${a}${b}${c}${d}${f}0000${t}`;
  return `${s}${mid}${k}`;
}

export function checkDigitOk(raw: string): boolean {
  const d = raw.replace(/\D/g, '').padStart(14, '0');
  const sum = [...d.slice(0, 13)].reduce((s, c, i) => s + Number(c) * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === Number(d[13]);
}

/** Bar pattern (1 = dark) for a UPC-A code, used to draw the sample package barcode. */
export function upcaBars(raw: string): string {
  const d = raw.replace(/\D/g, '').replace(/^0+/, '').padStart(12, '0').slice(-12);
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const R = L.map((p) => [...p].map((b) => (b === '1' ? '0' : '1')).join(''));
  return '101' + [...d.slice(0, 6)].map((c) => L[+c]).join('') + '01010' + [...d.slice(6)].map((c) => R[+c]).join('') + '101';
}

interface NativeDetector { detect(src: CanvasImageSource): Promise<{ rawValue: string }[]> }
type NativeCtor = new (o: { formats: string[] }) => NativeDetector;

async function nativeDetector(): Promise<NativeDetector | null> {
  const C = (globalThis as { BarcodeDetector?: NativeCtor }).BarcodeDetector;
  if (!C) return null;
  try { return new C({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); } catch { return null; }
}

async function zxingReader() {
  const [{ BrowserMultiFormatOneDReader }, { DecodeHintType, BarcodeFormat }] = await Promise.all([import('@zxing/browser'), import('@zxing/library')]);
  const hints = new Map<number, unknown>([
    [DecodeHintType.TRY_HARDER, true],
    [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.UPC_A, BarcodeFormat.UPC_E, BarcodeFormat.EAN_13, BarcodeFormat.EAN_8]],
  ]);
  return new BrowserMultiFormatOneDReader(hints as never, { delayBetweenScanAttempts: 180 });
}

/** Watches a playing camera feed. Resolves the stop function; calls onCode once per sighting. */
export async function watchVideo(video: HTMLVideoElement, onCode: (code: string) => void): Promise<() => void> {
  const native = await nativeDetector();
  if (native) {
    let on = true;
    const tick = async () => {
      if (!on) return;
      try { const [hit] = await native.detect(video); if (hit && on) onCode(hit.rawValue); } catch { /* frame not ready */ }
      if (on) setTimeout(tick, 180);
    };
    tick();
    return () => { on = false; };
  }
  const reader = await zxingReader();
  const controls = await reader.decodeFromVideoElement(video, (r) => { if (r) onCode(r.getText()); });
  return () => controls.stop();
}

export async function loadImage(file: Blob): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = URL.createObjectURL(file);
  await img.decode();
  return img;
}

export function drawScaled(img: HTMLImageElement, max: number, quarterTurns = 0): HTMLCanvasElement {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const c = document.createElement('canvas');
  const side = quarterTurns % 2 === 1;
  c.width = side ? h : w; c.height = side ? w : h;
  const g = c.getContext('2d')!;
  g.translate(c.width / 2, c.height / 2); g.rotate((quarterTurns * Math.PI) / 2);
  g.drawImage(img, -w / 2, -h / 2, w, h);
  return c;
}

/** Reads a barcode from a photo, trying a few sizes and a quarter turn. */
export async function decodePhoto(file: Blob): Promise<string | null> {
  const img = await loadImage(file);
  try {
    const native = await nativeDetector();
    if (native) { try { const [hit] = await native.detect(img); if (hit) return hit.rawValue; } catch { /* fall through */ } }
    const reader = await zxingReader();
    for (const turn of [0, 1]) for (const size of [1400, 900, 2200]) {
      try { return reader.decodeFromCanvas(drawScaled(img, size, turn)).getText(); } catch { /* try the next size */ }
    }
    return null;
  } finally { URL.revokeObjectURL(img.src); }
}
