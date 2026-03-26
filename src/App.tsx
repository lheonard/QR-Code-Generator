import { type CSSProperties, FormEvent, useEffect, useId, useRef, useState } from "react";
import {
  buildDownloadFilename,
  downloadBlob,
  downloadDataUrl,
} from "./utils/download";
import { generateQrAssets, PATTERN_OPTIONS, type QrPattern } from "./utils/qr";
import {
  formatDisplayUrl,
  getDomainLabel,
  normalizeUrl,
  normalizeUrlForValidation,
} from "./utils/url";

type DownloadFormat = "png" | "svg" | null;

const COLOR_PRESETS = [
  "#111111",
  "#0D5752",
  "#1D4ED8",
  "#7C2D12",
  "#7C3AED",
] as const;

export default function App() {
  const inputId = useId();
  const errorId = useId();
  const colorId = useId();
  const latestRequestRef = useRef(0);
  const [urlInput, setUrlInput] = useState("");
  const [normalizedUrl, setNormalizedUrl] = useState("");
  const [qrPngDataUrl, setQrPngDataUrl] = useState("");
  const [qrSvgMarkup, setQrSvgMarkup] = useState("");
  const [qrColor, setQrColor] = useState<string>("#111111");
  const [qrPattern, setQrPattern] = useState<QrPattern>("square");
  const [errorMessage, setErrorMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadFormatInProgress, setDownloadFormatInProgress] =
    useState<DownloadFormat>(null);

  const hasGenerated = Boolean(qrPngDataUrl && qrSvgMarkup && normalizedUrl);
  const formattedUrl = normalizedUrl ? formatDisplayUrl(normalizedUrl) : "";
  const domainLabel = normalizedUrl ? getDomainLabel(normalizedUrl) : "qr-code";

  useEffect(() => {
    if (!normalizedUrl) {
      return;
    }

    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;
    setIsGenerating(true);
    setErrorMessage("");

    void refreshQrAssets(normalizedUrl, requestId);
  }, [normalizedUrl, qrColor, qrPattern]);

  async function refreshQrAssets(url: string, requestId: number) {
    try {
      const { pngDataUrl, svgMarkup } = await generateQrAssets(url, {
        color: qrColor,
        pattern: qrPattern,
      });

      if (latestRequestRef.current === requestId) {
        setQrPngDataUrl(pngDataUrl);
        setQrSvgMarkup(svgMarkup);
      }
    } catch {
      if (latestRequestRef.current === requestId) {
        setQrPngDataUrl("");
        setQrSvgMarkup("");
        setErrorMessage("We couldn't generate your QR code. Please try again.");
      }
    } finally {
      if (latestRequestRef.current === requestId) {
        setIsGenerating(false);
      }
    }
  }

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;
    setErrorMessage("");
    setIsGenerating(true);

    const validation = normalizeUrlForValidation(urlInput);

    if (!validation.isValid) {
      if (latestRequestRef.current === requestId) {
        setIsGenerating(false);
        setNormalizedUrl("");
        setQrPngDataUrl("");
        setQrSvgMarkup("");
        setErrorMessage(validation.errorMessage);
      }
      return;
    }

    try {
      if (latestRequestRef.current === requestId) {
        setNormalizedUrl(validation.normalizedUrl);
      }
    } catch {
      if (latestRequestRef.current === requestId) {
        setNormalizedUrl("");
        setQrPngDataUrl("");
        setQrSvgMarkup("");
        setErrorMessage("We couldn't generate your QR code. Please try again.");
      }
    } finally {
      if (latestRequestRef.current === requestId) {
        setIsGenerating(false);
      }
    }
  }

  function handleReset() {
    latestRequestRef.current += 1;
    setUrlInput("");
    setNormalizedUrl("");
    setQrPngDataUrl("");
    setQrSvgMarkup("");
    setErrorMessage("");
    setIsGenerating(false);
    setDownloadFormatInProgress(null);
  }

  async function handleDownload(format: Exclude<DownloadFormat, null>) {
    if (!hasGenerated) {
      return;
    }

    setDownloadFormatInProgress(format);

    try {
      const filename = buildDownloadFilename(domainLabel, format);

      if (format === "png") {
        downloadDataUrl(qrPngDataUrl, filename);
        return;
      }

      const svgBlob = new Blob([qrSvgMarkup], {
        type: "image/svg+xml;charset=utf-8",
      });
      downloadBlob(svgBlob, filename);
    } finally {
      window.setTimeout(() => {
        setDownloadFormatInProgress(null);
      }, 250);
    }
  }

  const describedBy = errorMessage ? errorId : undefined;

  return (
    <main className="shell">
      <section className="hero-card" aria-labelledby="app-title">
        <header className="topbar" aria-label="QuickQR overview">
          <div className="brand-lockup">
            <span className="brand-mark" aria-hidden="true">
              Q
            </span>
            <div>
              <p className="brand-name">QuickQR</p>
            </div>
          </div>
        </header>

        <div className="hero-copy">
          <span className="eyebrow">QR Code Generator</span>
          <h1 id="app-title">Generate a clean QR code.</h1>
        </div>

        <div className="generator-grid">
          <section className="panel panel-form">
            <div className="panel-intro">
              <h2>Paste your link</h2>
            </div>

            <form className="form-stack" onSubmit={handleGenerate} noValidate>
              <div className="label-row">
                <label htmlFor={inputId}>Enter your link</label>
              </div>

              <div className="input-wrap">
                <input
                  id={inputId}
                  name="url"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://example.com"
                  value={urlInput}
                  disabled={isGenerating}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={describedBy}
                  onChange={(event) => {
                    setUrlInput(event.target.value);

                    if (errorMessage) {
                      const maybeValid = normalizeUrl(event.target.value);
                      if (maybeValid) {
                        setErrorMessage("");
                      }
                    }
                  }}
                />
              </div>

              <div className="control-block">
                <div className="label-row">
                  <label>Color</label>
                </div>
                <div className="color-controls">
                  <div className="color-swatches" role="list" aria-label="QR color presets">
                    {COLOR_PRESETS.map((color) => (
                      <button
                        key={color}
                        className={`color-swatch${
                          qrColor.toLowerCase() === color.toLowerCase()
                            ? " is-active"
                            : ""
                        }`}
                        type="button"
                        style={{ "--swatch-color": color } as CSSProperties}
                        aria-label={`Select ${color} QR color`}
                        aria-pressed={qrColor.toLowerCase() === color.toLowerCase()}
                        onClick={() => setQrColor(color)}
                      />
                    ))}
                  </div>
                  <div className="custom-color-wrap">
                    <label htmlFor={colorId} className="sr-only">
                      Choose custom QR color
                    </label>
                    <input
                      id={colorId}
                      className="color-picker"
                      type="color"
                      value={qrColor}
                      onChange={(event) => setQrColor(event.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="control-block">
                <div className="label-row">
                  <label>Pattern</label>
                </div>
                <div className="pattern-grid" role="list" aria-label="QR pattern options">
                  {PATTERN_OPTIONS.map((pattern) => (
                    <button
                      key={pattern}
                      type="button"
                      className={`pattern-option${
                        qrPattern === pattern ? " is-active" : ""
                      }`}
                      aria-pressed={qrPattern === pattern}
                      onClick={() => setQrPattern(pattern)}
                    >
                      {pattern[0].toUpperCase() + pattern.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {errorMessage ? (
                <p id={errorId} className="message message-error" role="alert">
                  {errorMessage}
                </p>
              ) : (
                <p className="message message-neutral" aria-live="polite">
                  {isGenerating ? "Generating your QR code..." : ""}
                </p>
              )}

              <div className="action-row">
                <button
                  className="button button-primary"
                  type="submit"
                  disabled={isGenerating}
                >
                  {isGenerating ? "Generating..." : "Generate QR Code"}
                </button>
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={handleReset}
                >
                  Clear
                </button>
              </div>
            </form>
          </section>

          <section className="panel panel-preview" aria-live="polite">
            {isGenerating ? (
              <div className="preview-state preview-loading">
                <div className="preview-skeleton" aria-hidden="true" />
                <p className="state-title">Generating your QR code...</p>
                <p className="state-body">
                  We&apos;re preparing a high-contrast QR with download-ready
                  PNG and SVG assets.
                </p>
              </div>
            ) : hasGenerated ? (
              <div className="preview-state preview-success">
                <div className="status-pill">QR code ready</div>
                <div className="qr-frame">
                  <img
                    className="qr-image"
                    src={qrPngDataUrl}
                    alt={`QR code linking to ${formattedUrl}`}
                  />
                </div>

                <div className="destination-card">
                  <span className="destination-label">Linked to</span>
                  <p className="destination-url">{formattedUrl}</p>
                </div>

                <div className="download-grid">
                  <button
                    className="button button-primary"
                    type="button"
                    onClick={() => void handleDownload("png")}
                    disabled={downloadFormatInProgress !== null}
                  >
                    {downloadFormatInProgress === "png"
                      ? "Downloading PNG..."
                      : "Download PNG"}
                  </button>
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={() => void handleDownload("svg")}
                    disabled={downloadFormatInProgress !== null}
                  >
                    {downloadFormatInProgress === "svg"
                      ? "Downloading SVG..."
                      : "Download SVG"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="preview-state preview-empty">
                <div className="preview-watermark" aria-hidden="true">
                  <span>QR</span>
                </div>
                <div className="placeholder-grid" aria-hidden="true">
                  {Array.from({ length: 16 }).map((_, index) => (
                    <span key={index} />
                  ))}
                </div>
                <p className="state-title">Your QR code will appear here</p>
                <p className="state-body">
                  Paste a valid link and generate a scannable code.
                </p>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
