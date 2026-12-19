// WCAG 2 AA Contrast Calculator
function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const pairs = [
  { name: "Collegiate Coach badge text on cream", fg: "#8A5805", bg: "#FDF3E3" },
  { name: "Brand primary text on white", fg: "#B84318", bg: "#FFFFFF" },
  { name: "Brand primary text on subtle bg", fg: "#B84318", bg: "#F5F0E8" },
  { name: "Muted text on subtle bg", fg: "#4A5568", bg: "#F5F0E8" },
  { name: "Muted text on white", fg: "#4A5568", bg: "#FFFFFF" },
  { name: "Subtle text on white", fg: "#525866", bg: "#FFFFFF" },
  { name: "Subtle text on app bg", fg: "#525866", bg: "#FAF7F2" },
  { name: "Mode badge collaborative (terracotta on peach)", fg: "#9C3815", bg: "#FBECE6" },
  { name: "Mode badge student-led (teal on light teal)", fg: "#235454", bg: "#E6F0F0" },
  { name: "Notification title text on amber banner", fg: "#8A5805", bg: "#FDF3E3" },
  { name: "Notification message text on amber banner", fg: "#5C3E2E", bg: "#FDF3E3" },
];

let failed = false;
for (const p of pairs) {
  const ratio = contrastRatio(p.fg, p.bg);
  if (ratio < 4.5) {
    console.error(`FAIL: ${p.name} has contrast ratio ${ratio.toFixed(2)}:1 (< 4.5:1)`);
    failed = true;
  } else {
    console.log(`PASS: ${p.name} has contrast ratio ${ratio.toFixed(2)}:1 (>= 4.5:1)`);
  }
}

if (failed) {
  process.exit(1);
} else {
  console.log("ALL COLOR CONTRAST CHECKS PASSED WCAG 2 AA (4.5:1)!");
  process.exit(0);
}
