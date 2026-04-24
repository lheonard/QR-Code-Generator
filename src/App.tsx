import { useEffect, useRef, useState } from "react";
import {
  buildDownloadFilename,
  downloadBlob,
  downloadDataUrl,
} from "./utils/download";
import { generateQrAssets, PATTERN_OPTIONS, type QrPattern } from "./utils/qr";
import {
  getDomainLabel,
  normalizeUrl,
  normalizeUrlForValidation,
} from "./utils/url";

type DownloadFormat = "png" | "svg" | null;

type ColorPreset = {
  id: string;
  css: string;
  value: string;
};

const COLOR_PRESETS: ColorPreset[] = [
  { id: "charcoal", css: "#27272a", value: "#27272a" },
  { id: "slate", css: "#475569", value: "#475569" },
  { id: "navy", css: "#1e293b", value: "#1e293b" },
  { id: "forest", css: "#14532d", value: "#14532d" },
  { id: "taupe", css: "#57534e", value: "#57534e" },
  { id: "rust", css: "#7c2d12", value: "#7c2d12" },
  { id: "plum", css: "#4a044e", value: "#4a044e" },
];

function MiniQrIcon({ pattern }: { pattern: string }) {
  const isRounded = pattern === "rounded";
  const rx = isRounded ? 2 : 0;
  
  const drawFinder = (x: number, y: number) => (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="0" width="14" height="14" rx={rx} stroke="currentColor" strokeWidth="2" fill="none" />
      <rect x="4" y="4" width="6" height="6" rx={rx} fill="currentColor" />
    </g>
  );

  const drawModule = (x: number, y: number) => {
    if (pattern === "dots") {
      return <circle cx={x + 2} cy={y + 2} r="2" fill="currentColor" />;
    }
    return <rect x={x} y={y} width="4" height="4" rx={rx} fill="currentColor" />;
  };

  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="none" className="pattern-icon">
      {drawFinder(2, 2)}
      {drawFinder(24, 2)}
      {drawFinder(2, 24)}
      {drawModule(18, 2)}
      {drawModule(18, 8)}
      {drawModule(24, 18)}
      {drawModule(30, 18)}
      {drawModule(18, 24)}
      {drawModule(24, 24)}
      {drawModule(30, 30)}
      {drawModule(34, 24)}
      {drawModule(18, 34)}
      {drawModule(24, 34)}
      {drawModule(12, 18)}
      {drawModule(8, 18)}
      {drawModule(2, 18)}
    </svg>
  );
}

export default function App() {
  const latestRequestRef = useRef(0);
  const [urlInput, setUrlInput] = useState("");
  const [normalizedUrl, setNormalizedUrl] = useState("");
  const [qrPngDataUrl, setQrPngDataUrl] = useState("");
  const [qrSvgMarkup, setQrSvgMarkup] = useState("");
  const [qrColor, setQrColor] = useState<ColorPreset>(COLOR_PRESETS[0]);
  const [customColorHex, setCustomColorHex] = useState("#6366f1");
  const [qrPattern, setQrPattern] = useState<QrPattern>("square");
  const [errorMessage, setErrorMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadFormatInProgress, setDownloadFormatInProgress] =
    useState<DownloadFormat>(null);

  const hasGenerated = Boolean(qrPngDataUrl && qrSvgMarkup && normalizedUrl);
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
        color: qrColor.value,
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

  async function handleGenerate() {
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

  async function handleShare() {
    if (!hasGenerated || !navigator.share) {
      return;
    }
    try {
      const blob = await (await fetch(qrPngDataUrl)).blob();
      const file = new File([blob], `${domainLabel}.png`, { type: 'image/png' });
      await navigator.share({
        title: 'QR Code',
        files: [file]
      });
    } catch (err) {
      console.log('Error sharing', err);
    }
  }

  return (
    <main className="app-container">
      <div className="left-panel">
        <div className="left-content">
          <header className="header">
          <h1 className="logo">
            <strong>Get</strong><span>QR</span>
          </h1>
          <p className="credits">
            Designed & Built by<br />
            <a href="https://leonardvictor.framer.website/" target="_blank" rel="noopener noreferrer" aria-label="Visit Leonard Victor's portfolio">
              <strong>Leonard Victor</strong>
            </a>
          </p>
        </header>

        <div className="form-container">
          <div className="form-section">
            <label>Enter your link</label>
            <div className="input-wrapper">
              <input
                type="text"
                className={`link-input ${errorMessage ? "error" : ""}`}
                placeholder="http.example.com"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (errorMessage && normalizeUrl(e.target.value)) {
                    setErrorMessage("");
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void handleGenerate();
                  }
                }}
              />
              {errorMessage && <div className="error-message">{errorMessage}</div>}
            </div>
          </div>

          <div className="form-section">
            <label>Select a color</label>
            <div className="color-grid">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color.id}
                  className={`color-swatch ${qrColor.id === color.id ? "active" : ""}`}
                  style={{ background: color.css }}
                  onClick={() => {
                    setQrColor(color);
                  }}
                  aria-label={`Select color ${color.id}`}
                />
              ))}

              <div className="custom-color-container">
                <label
                  className={`color-swatch ${qrColor.id === "custom" ? "active" : ""}`}
                  style={{ 
                    background: qrColor.id === "custom" ? qrColor.value : "linear-gradient(135deg, #a855f7, #3b82f6)",
                    display: "block",
                    cursor: "pointer"
                  }}
                  aria-label="Custom color picker"
                >
                  <input
                    type="color"
                    value={customColorHex}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomColorHex(val);
                      setQrColor({ id: "custom", css: val, value: val });
                    }}
                    style={{
                      opacity: 0,
                      width: "100%",
                      height: "100%",
                      cursor: "pointer",
                      padding: 0,
                      margin: 0,
                      border: "none"
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="form-section">
            <label>Pattern</label>
            <div className="pattern-grid">
              {PATTERN_OPTIONS.map((pattern) => (
                <button
                  key={pattern}
                  className={`pattern-option ${qrPattern === pattern ? "active" : ""}`}
                  onClick={() => setQrPattern(pattern)}
                >
                  <MiniQrIcon pattern={pattern} />
                  <span>{pattern.charAt(0).toUpperCase() + pattern.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button 
          className="generate-btn" 
          onClick={() => void handleGenerate()}
          disabled={isGenerating}
        >
          {isGenerating ? "Generating..." : "Generate QR"}
        </button>
        </div>
      </div>

      <div className="right-panel">
        <div className="preview-card">
          <div className="qr-container">
            {isGenerating ? (
              <div className="qr-placeholder generating">Generating...</div>
            ) : hasGenerated ? (
              <img src={qrPngDataUrl} alt="Generated QR Code" />
            ) : (
              <div className="qr-placeholder">Enter a link to generate<br/>your QR code</div>
            )}
          </div>
          
          <div className="actions-pill">
            <button 
              className="action-btn"
              onClick={() => void handleShare()}
              disabled={!hasGenerated}
            >
              Share
            </button>
            <button 
              className="action-btn primary"
              onClick={() => void handleDownload("png")}
              disabled={!hasGenerated || downloadFormatInProgress !== null}
            >
              {downloadFormatInProgress ? "..." : "Download"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
