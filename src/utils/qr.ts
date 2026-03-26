import QRCode from "qrcode";

export const PATTERN_OPTIONS = ["square", "rounded", "dots"] as const;

export type QrPattern = (typeof PATTERN_OPTIONS)[number];

type GenerateQrAssetOptions = {
  color: string;
  pattern: QrPattern;
  size?: number;
  margin?: number;
};

type QrModuleData = {
  modules: {
    size: number;
    data: boolean[];
  };
};

const DEFAULT_SIZE = 320;
const DEFAULT_MARGIN = 2;
const BACKGROUND = "#FFFFFF";

export async function generateQrAssets(
  url: string,
  options: GenerateQrAssetOptions,
) {
  const size = options.size ?? DEFAULT_SIZE;
  const margin = options.margin ?? DEFAULT_MARGIN;
  const qr = QRCode.create(url, { errorCorrectionLevel: "M" }) as QrModuleData;
  const svgMarkup = buildSvgMarkup(qr, {
    color: options.color,
    pattern: options.pattern,
    size,
    margin,
  });
  const pngDataUrl = await svgToPngDataUrl(svgMarkup, size);

  return {
    svgMarkup,
    pngDataUrl,
  };
}

function buildSvgMarkup(
  qr: QrModuleData,
  options: Required<GenerateQrAssetOptions>,
) {
  const moduleCount = qr.modules.size;
  const cellSize = options.size / (moduleCount + options.margin * 2);
  const totalSize = (moduleCount + options.margin * 2) * cellSize;
  const shapes: string[] = [];

  for (let row = 0; row < moduleCount; row += 1) {
    for (let column = 0; column < moduleCount; column += 1) {
      if (!isDarkModule(qr, row, column)) {
        continue;
      }

      const x = (column + options.margin) * cellSize;
      const y = (row + options.margin) * cellSize;
      const inFinder = isFinderModule(moduleCount, row, column);

      if (inFinder || options.pattern === "square") {
        shapes.push(
          `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="${
            inFinder ? cellSize * 0.16 : 0
          }" fill="${options.color}" />`,
        );
        continue;
      }

      if (options.pattern === "rounded") {
        shapes.push(
          `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="${
            cellSize * 0.34
          }" fill="${options.color}" />`,
        );
        continue;
      }

      const radius = cellSize * 0.38;
      shapes.push(
        `<circle cx="${x + cellSize / 2}" cy="${y + cellSize / 2}" r="${radius}" fill="${options.color}" />`,
      );
    }
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSize} ${totalSize}" width="${options.size}" height="${options.size}" shape-rendering="geometricPrecision">`,
    `<rect width="${totalSize}" height="${totalSize}" fill="${BACKGROUND}" />`,
    ...shapes,
    "</svg>",
  ].join("");
}

function isDarkModule(qr: QrModuleData, row: number, column: number) {
  return qr.modules.data[row * qr.modules.size + column];
}

function isFinderModule(moduleCount: number, row: number, column: number) {
  const topLeft = row <= 6 && column <= 6;
  const topRight = row <= 6 && column >= moduleCount - 7;
  const bottomLeft = row >= moduleCount - 7 && column <= 6;
  return topLeft || topRight || bottomLeft;
}

function svgToPngDataUrl(svgMarkup: string, size: number) {
  return new Promise<string>((resolve, reject) => {
    const image = new Image();
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      reject(new Error("Canvas rendering is unavailable."));
      return;
    }

    canvas.width = size;
    canvas.height = size;

    image.onload = () => {
      context.clearRect(0, 0, size, size);
      context.fillStyle = BACKGROUND;
      context.fillRect(0, 0, size, size);
      context.drawImage(image, 0, 0, size, size);
      resolve(canvas.toDataURL("image/png"));
    };

    image.onerror = () => {
      reject(new Error("PNG export failed."));
    };

    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  });
}
