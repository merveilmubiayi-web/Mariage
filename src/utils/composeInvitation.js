import { formatDate } from "./formatDate.js";

const SERIF = '"Bodoni Moda", Georgia, serif';
const SANS = '"Figtree", system-ui, sans-serif';

export const DEFAULT_LAYOUT = { nameY: 0.56, qrY: 0.66, qrSize: 0.3, textColor: "#24161b" };

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

function line(ctx, str, y, { size, maxWidth, style = "italic 500", family = SERIF }) {
  let s = size;
  ctx.font = `${style} ${s}px ${family}`;
  while (ctx.measureText(str).width > maxWidth && s > 16) {
    s -= 2;
    ctx.font = `${style} ${s}px ${family}`;
  }
  ctx.fillText(str, ctx.canvas.width / 2, y);
}

function drawDefault(ctx, W, H, event) {
  const m = W * 0.05;
  const maxW = W * 0.78;
  ctx.fillStyle = "#fff8eb";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#c58a28";
  ctx.lineWidth = 8;
  ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
  ctx.fillStyle = "#9b5a08";
  line(ctx, "SAVE THE DATE", H * 0.12, { size: W * 0.075, maxWidth: maxW, style: "600" });
  line(ctx, "Ensemble pour la vie, dans l'amour et la bénédiction de Dieu", H * 0.2, { size: W * 0.027, maxWidth: maxW, style: "italic 400" });
  line(ctx, `${event.groom_name} & ${event.bride_name}`, H * 0.34, { size: W * 0.07, maxWidth: maxW });
  line(ctx, formatDate(event.event_date), H * 0.48, { size: W * 0.05, maxWidth: maxW, style: "600" });
  line(ctx, event.location || "", H * 0.57, { size: W * 0.035, maxWidth: maxW, style: "400", family: SANS });
  line(ctx, "Votre présence sera pour nous un honneur.", H * 0.78, { size: W * 0.035, maxWidth: maxW });
}

// L'image fournie par les mariés est conservée intégralement.
// Le nom de l'invité et son QR code sont ajoutés dans un volet séparé sous l'image,
// afin de ne masquer aucun texte, photo ou ornement de l'invitation originale.
function drawGuestPanel(ctx, W, top, guestName, qrCanvas) {
  const panelH = Math.round(W * 0.52);
  const bottom = top + panelH;
  const pad = W * 0.055;

  ctx.fillStyle = "#fff8ec";
  ctx.fillRect(0, top, W, panelH);
  ctx.strokeStyle = "#c58a28";
  ctx.lineWidth = Math.max(2, W * 0.003);
  ctx.strokeRect(pad, top + pad, W - pad * 2, panelH - pad * 2);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#9b5a08";
  line(ctx, "INVITATION PERSONNELLE", top + W * 0.09, {
    size: W * 0.032, maxWidth: W * 0.82, style: "600", family: SANS,
  });
  ctx.fillStyle = "#4b2a13";
  line(ctx, guestName, top + W * 0.17, {
    size: W * 0.055, maxWidth: W * 0.86, style: "italic 600",
  });

  const qrSide = Math.round(W * 0.27);
  const qrX = Math.round((W - qrSide) / 2);
  const qrY = Math.round(top + W * 0.215);
  ctx.fillStyle = "#fff";
  ctx.fillRect(qrX - 10, qrY - 10, qrSide + 20, qrSide + 20);
  ctx.drawImage(qrCanvas, qrX, qrY, qrSide, qrSide);

  ctx.fillStyle = "#7b4a12";
  line(ctx, "Présentez ce QR code à l'entrée.", bottom - W * 0.055, {
    size: W * 0.026, maxWidth: W * 0.84, style: "500", family: SANS,
  });
}

// Renvoie l'image complète : invitation originale intacte + volet invité/QR code.
export async function composeInvitation({ event, guestName, qrCanvas }) {
  await Promise.all([
    document.fonts?.load(`italic 500 40px ${SERIF}`),
    document.fonts?.load(`500 20px ${SANS}`),
  ]).catch(() => {});

  const template = event.invitation_image
    ? await loadImage(event.invitation_image).catch(() => null)
    : null;
  const scale = template ? Math.min(1, 1600 / template.naturalWidth) : 1;
  const W = template ? Math.round(template.naturalWidth * scale) : 1080;
  const H = template ? Math.round(template.naturalHeight * scale) : 1620;
  const panelH = Math.round(W * 0.52);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H + panelH;
  const ctx = canvas.getContext("2d");

  if (template) {
    // Aucun texte ni QR n'est dessiné sur l'invitation fournie.
    ctx.drawImage(template, 0, 0, W, H);
  } else {
    drawDefault(ctx, W, H, event);
  }

  drawGuestPanel(ctx, W, H, guestName, qrCanvas);
  return canvas.toDataURL("image/png");
}
