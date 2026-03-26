const SUPPORTED_PROTOCOLS = new Set(["http:", "https:"]);

type ValidationResult =
  | {
      isValid: true;
      normalizedUrl: string;
    }
  | {
      isValid: false;
      errorMessage: string;
    };

export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();

  if (!trimmed) {
    return null;
  }

  const withProtocol = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);

    if (!SUPPORTED_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeUrlForValidation(input: string): ValidationResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      isValid: false,
      errorMessage: "Enter a valid URL to generate a QR code.",
    };
  }

  const normalized = normalizeUrl(trimmed);

  if (!normalized) {
    return {
      isValid: false,
      errorMessage:
        "Make sure your link starts with https:// or is a properly formatted web address.",
    };
  }

  return {
    isValid: true,
    normalizedUrl: normalized,
  };
}

export function formatDisplayUrl(url: string): string {
  return url.replace(/\/$/, "");
}

export function getDomainLabel(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "").replace(/[^a-z0-9-]+/gi, "-");
  } catch {
    return "qr-code";
  }
}
