# QuickQR PRD

## 1. Product Overview

### Product Name
QuickQR

### Product Type
Single-screen web utility

### Product Summary
A fast, no-friction web app that allows users to paste a URL and instantly generate a scannable QR code they can preview and download.

The product intentionally avoids a marketing landing page. The experience starts directly on the generator interface so users can complete the job in seconds.

### Core Value Proposition
Turn any valid link into a clean, downloadable, scannable QR code in one screen.

### Primary Goal
Enable users to generate a QR code from a URL with minimal effort and high scan reliability.

### Secondary Goals
- Provide instant feedback and preview
- Support clean downloads for digital and print use
- Keep the interface simple and distraction-free
- Ensure generated QR codes are reliably scannable

---

## 2. Problem Statement

Many QR code tools are cluttered with ads, unnecessary onboarding, aggressive upsells, and too many options before the user can complete a simple task.

Users who just want to convert a link into a QR code need a cleaner experience:
- paste link
- generate code
- preview result
- download it

This product solves that by removing marketing friction and focusing on a single, fast utility workflow.

---

## 3. Target Users

### Primary Users
- Freelancers sharing portfolios or payment links
- Small business owners linking to WhatsApp, menus, stores, forms, or websites
- Designers and marketers creating QR assets for campaigns
- Event organizers linking to tickets, RSVPs, maps, or schedules
- Everyday users who need a quick QR code with no sign-up

### User Needs
- A tool that works instantly
- Confidence that the QR code will scan properly
- Downloadable output for sharing or print
- Clear error messaging when the link is invalid

---

## 4. Product Scope

### In Scope for V1
- Single-screen app
- URL input
- URL validation
- Generate QR code from valid URL
- QR preview
- Download as PNG
- Download as SVG
- Reset / clear action
- Loading, success, empty, and error states
- Mobile and desktop responsive layout

### Out of Scope for V1
- User accounts
- Saved history across sessions
- Analytics and scan tracking
- Dynamic/editable QR codes after generation
- Bulk QR generation
- Password-protected links
- Team collaboration
- Custom domains / URL shortening
- Advanced branding system
- PDF export

### Nice-to-Have for V1.1 or V2
- Color customization
- Size selection
- Margin/quiet zone controls
- Add center logo
- Download preset sizes for social, print, sticker, poster
- Recent session history in local storage
- Copy image to clipboard
- Share QR directly

---

## 5. Product Principles

1. **Speed first**  
The app should feel instant.

2. **One job, one screen**  
No unnecessary pages or flows.

3. **Reliable scanning over decoration**  
Scannability takes priority over visual customization.

4. **Clear feedback**  
Users should always know what is happening and what to do next.

5. **No friction**  
No forced sign-up, onboarding, or promotional barriers.

---

## 6. User Stories

### Core User Stories
- As a user, I want to paste a link and generate a QR code immediately.
- As a user, I want to know if my link is invalid before downloading anything.
- As a user, I want to preview the QR code before downloading it.
- As a user, I want to download the QR code as PNG for digital use.
- As a user, I want to download the QR code as SVG for scalable or print use.
- As a user, I want to clear the current input and start over easily.

### Extended User Stories
- As a user, I want the app to work well on mobile and desktop.
- As a user, I want the link shown back to me so I can confirm the QR points to the correct destination.
- As a user, I want the app to prevent generation if the URL is malformed.

---

## 7. Success Metrics

### Primary Metrics
- QR generation success rate
- Download completion rate
- Time from page load to QR generation
- Error rate on invalid URL submission

### UX Metrics
- Average time to complete task
- Percentage of users who generate and download on first attempt
- Drop-off rate after invalid URL error

### Performance Targets
- Generate QR within 1 second after valid submission under normal conditions
- Initial screen loads quickly on mobile and desktop
- Downloads complete without corruption

---

## 8. Main Flow

### Primary Flow
1. User opens app
2. User sees URL input field and empty preview state
3. User pastes or types a link
4. User clicks **Generate QR Code**
5. System validates URL
6. If valid, system generates and displays QR code
7. User sees preview and linked URL summary
8. User downloads as PNG or SVG
9. User may reset and generate another QR code

### Invalid URL Flow
1. User enters malformed or unsupported URL
2. User clicks **Generate QR Code**
3. System blocks generation
4. Error message appears below input
5. Previous QR preview remains hidden or unchanged depending on state design
6. User corrects link and retries

### Reset Flow
1. User clicks **Clear** or **Reset**
2. Input is emptied
3. QR preview is removed
4. UI returns to empty state

---

## 9. Functional Requirements

### 9.1 Input and Validation
- System must provide a single input field for URL entry.
- System must trim leading and trailing whitespace from the input.
- System must validate that the input is a valid URL before generating a QR code.
- Supported protocols for V1 should be `http://` and `https://`.
- If the user enters a URL without protocol, product decision:
  - Option A: reject and ask user to include `https://`
  - Option B: auto-prepend `https://` and re-validate

**Recommended for V1:** auto-prepend `https://` when no protocol is present, then validate.

- System must reject empty input.
- System must show a clear inline validation message for invalid URLs.

### 9.2 QR Code Generation
- System must generate a scannable QR code from a validated URL.
- System must display the generated QR code in the preview area.
- System must regenerate the QR code whenever the user submits a new valid URL.
- System must ensure sufficient quiet zone/margin around the QR code in output.
- System should use an error correction level that balances resilience and output size.

### 9.3 QR Preview
- Preview must appear only after successful generation.
- Preview should show:
  - QR image
  - normalized destination URL
  - success state indicator
- Preview area should remain visually stable and not shift excessively.

### 9.4 Downloads
- System must allow users to download generated QR as PNG.
- System must allow users to download generated QR as SVG.
- Downloaded files must be named predictably.

**Suggested filename format:**
- `qr-code.png`
- `qr-code.svg`

Optional improved filename:
- `qr-{domain-name}.png`
- `qr-{domain-name}.svg`

### 9.5 Reset/Clear
- System must provide a clear/reset action.
- Reset must remove:
  - current input
  - validation messages
  - generated QR preview

### 9.6 Responsiveness
- Layout must adapt to mobile, tablet, and desktop.
- Buttons must be easily tappable on mobile.
- QR preview must remain clearly visible without horizontal scrolling.

### 9.7 Accessibility
- Input must have a visible label.
- Buttons must have accessible names.
- Error messages must be readable and associated with the input.
- Sufficient contrast must be maintained in the interface.
- Keyboard users must be able to complete the full flow.
- Focus states must be visible.

---

## 10. Non-Functional Requirements

### Performance
- QR generation should feel near-instant.
- Large delays should trigger a loading state.

### Reliability
- Generated codes must scan on common smartphone camera apps.
- Downloaded assets must not be corrupted.

### Security
- The app should not execute user input.
- Input must be treated purely as URL data.
- Prevent injection risks in rendered previews and file naming.

### Privacy
- V1 should not require user accounts.
- V1 should not store submitted URLs on a server unless explicitly designed for analytics/logging.
- If analytics are added later, this must be disclosed.

### Browser Compatibility
- Support current versions of major modern browsers.
- Gracefully degrade where SVG download support varies.

---

## 11. Information Architecture

Since there is no landing page, the full product exists on one main screen.

### Single Screen Sections
1. App header / title
2. URL input area
3. Primary action button
4. Validation/error area
5. QR preview area
6. Download actions
7. Reset action
8. Optional small footer or utility note

---

## 12. Screen-Level Breakdown

## Screen 1: Generator Screen (Default Empty State)

### Purpose
Main and only screen where the entire task happens.

### Components
- App title
- Short helper text
- URL label
- URL input
- Generate button
- Empty preview placeholder
- Optional note about supported links

### Example Microcopy
**Title:** QuickQR  
**Helper text:** Paste a link and instantly generate a downloadable QR code.  
**Input label:** Enter your link  
**Placeholder:** https://example.com  
**Primary button:** Generate QR Code  
**Empty state title:** Your QR code will appear here  
**Empty state body:** Paste a valid link and generate a scannable code.

---

## Screen 2: Success State

### Trigger
Valid URL submitted and QR successfully generated.

### Components
- Generated QR preview
- Destination link preview
- Download PNG button
- Download SVG button
- Reset button
- Success feedback text

### Example Microcopy
**Success label:** QR code ready  
**Destination label:** Linked to  
**Download buttons:** Download PNG / Download SVG  
**Secondary action:** Generate Another

---

## Screen 3: Error State

### Trigger
Invalid URL, unsupported input, or generation failure.

### Components
- Inline error under input
- Disabled or hidden download area
- Optional retry state

### Example Microcopy
**Error:** Enter a valid URL to generate a QR code.  
**Error helper:** Make sure your link starts with https:// or is a properly formatted web address.

For generation failures:
**Error:** We couldn’t generate your QR code. Please try again.  
**Retry action:** Try Again

---

## Screen 4: Loading State

### Trigger
Temporary delay while generating QR or preparing download.

### Components
- Button loading state
- Preview skeleton or spinner
- Temporarily disabled repeat actions

### Example Microcopy
**Loading:** Generating your QR code...

---

## 13. UI/UX Requirements

### Layout Direction
Use a centered utility-style layout.

### Desktop Layout
- Max-width container centered on page
- Left section: input and actions
- Right section or lower section: preview card

### Mobile Layout
- Stacked layout
- Input first
- Generate button next
- Preview below
- Download actions full width or two-up stack depending on width

### UX Recommendations
- Allow pressing Enter to generate
- Keep the main CTA visually prominent
- Disable download buttons until QR exists
- Show the normalized URL after generation
- Keep the preview card visually clean and uncluttered

---

## 14. Technical Requirements

### Recommended Stack
- **Frontend:** Next.js or React
- **Styling:** Tailwind CSS
- **QR generation library:** JavaScript QR code library that supports canvas and SVG output

### Suggested Technical Architecture
Because this is a simple V1 utility, generation should happen client-side.

### Frontend Responsibilities
- Render input and UI states
- Validate URL
- Generate QR code
- Render preview
- Trigger PNG/SVG download
- Manage local component state

### Backend Requirements
None required for V1 if there is:
- no user authentication
- no QR history storage
- no analytics tracking
- no dynamic redirect editing

### State Model
Suggested local state:
- `urlInput`
- `normalizedUrl`
- `qrData`
- `isGenerating`
- `errorMessage`
- `hasGenerated`
- `downloadFormatInProgress`

### Validation Logic
Suggested validation sequence:
1. trim input
2. if empty → return error
3. if protocol missing, prepend `https://`
4. parse using URL validation
5. if invalid → show error
6. if valid and protocol is http/https → continue
7. store normalized URL

### QR Output Requirements
- Support PNG export
- Support SVG export
- Preserve margin/quiet zone
- Use default black-on-white output for maximum scan reliability in V1

---

## 15. Edge Cases

The product must account for the following:

### Input Edge Cases
- Empty input
- Input with only spaces
- URL missing protocol
- Invalid URL format
- Unsupported protocol like `ftp:` or malformed custom schemes
- Extremely long URLs
- Pasted URLs with tracking parameters
- URLs containing unicode characters

### UI Edge Cases
- Generate clicked multiple times quickly
- Download clicked before QR is ready
- Reset clicked during loading
- Browser blocks download behavior
- SVG export not supported by library/browser combination

### Scan Reliability Edge Cases
- Poor contrast due to customization (for later versions)
- Logo overlay making code unreadable (future feature)
- Quiet zone too small (must avoid)

### Error Recovery Expectations
- User should be able to retry immediately
- Errors should clear when input becomes valid or on reset

---

## 16. Acceptance Criteria

### URL Input
- Given the user enters a valid URL, when they click Generate, then a QR code is displayed.
- Given the user enters an invalid URL, when they click Generate, then no QR code is generated and an inline error appears.
- Given the user enters a URL without protocol, when they click Generate, then the app attempts to normalize it with `https://` and proceeds only if valid.

### Preview
- Given QR generation succeeds, when the result is shown, then the preview includes the QR code and the destination URL.

### Download
- Given a QR code exists, when the user clicks Download PNG, then a PNG file downloads successfully.
- Given a QR code exists, when the user clicks Download SVG, then an SVG file downloads successfully.
- Given no QR code exists, when the user views the screen, then download buttons are disabled or hidden.

### Reset
- Given a QR code has been generated, when the user clicks Reset, then input, errors, and preview are cleared.

### Accessibility
- Given a keyboard-only user, when they tab through the interface, then they can access input, generate, download, and reset actions.

---

## 17. Suggested Microcopy

### Header
- QuickQR
- Generate a scannable QR code from any link

### Input Area
- Label: Enter your link
- Placeholder: https://example.com
- Helper: Paste a website, payment link, menu, form, or profile URL.

### Buttons
- Generate QR Code
- Download PNG
- Download SVG
- Clear
- Generate Another

### Empty State
- Your QR code will appear here
- Paste a valid link to get started

### Success State
- QR code ready
- Your link has been converted into a downloadable QR code

### Error State
- Enter a valid URL to continue
- We couldn’t generate your QR code. Please try again.

---

## 18. Analytics Events (Optional for Later)

If analytics are later added, track:
- `qr_generate_clicked`
- `qr_generate_success`
- `qr_generate_failed`
- `qr_download_png`
- `qr_download_svg`
- `qr_reset_clicked`

Do not include personally sensitive URL logging without clear privacy handling.

---

## 19. Future Roadmap

### V1.1
- Color customization
- Preset sizes
- Local history in browser
- Copy to clipboard

### V2
- Branded QR codes
- Logo upload
- Editable/dynamic QR destinations
- Scan analytics dashboard
- Authentication and saved library
- Bulk generation

---

## 20. Recommended Build Order for Codex

### Phase 1 — Core Interface
- Build single-screen layout
- Add input, button, preview placeholder
- Add base empty state

### Phase 2 — Validation and Generation
- Add URL normalization and validation
- Generate QR code from valid URL
- Render preview state
- Add error handling

### Phase 3 — Downloads
- Add PNG export
- Add SVG export
- Add download file naming

### Phase 4 — UX Polish
- Add loading state
- Add reset flow
- Improve responsiveness
- Add keyboard support
- Add accessibility labels and focus states

### Phase 5 — QA
- Test on mobile and desktop
- Test scan success with multiple phone cameras
- Test long URLs and malformed input
- Test download behavior across browsers

---

## 21. Engineering Notes for Codex

### Product Decisions to Keep Simple
- No backend for V1
- Client-side generation only
- Black on white QR codes only for V1
- No customization until the base generation flow is stable

### Developer Notes
- Keep component structure modular even though the app is one screen
- Separate validation utility from UI logic
- Separate QR generation/export utility from page component
- Use predictable state transitions: empty → loading → success/error
- Ensure no hydration or download issues if using Next.js

### Suggested Component Breakdown
- `QRCodeGeneratorPage`
- `UrlInputForm`
- `QrPreviewCard`
- `DownloadActions`
- `InlineErrorMessage`
- `EmptyState`

### Suggested Utility Functions
- `normalizeUrl(input)`
- `validateUrl(input)`
- `generateQRCode(url, format)`
- `downloadFile(blobOrDataUrl, filename)`

---

## 22. QA Checklist

- Can user generate QR from a normal HTTPS URL?
- Can user generate QR from URL without protocol?
- Does invalid input show a clear error?
- Do PNG downloads open correctly?
- Do SVG downloads scale cleanly?
- Does reset fully clear state?
- Is mobile layout usable?
- Does keyboard flow work?
- Can at least two smartphone devices scan generated codes successfully?
- Does the preview maintain adequate margin and contrast?

---

## 23. Final Product Summary

This product is a focused one-screen QR code utility designed for speed, simplicity, and reliability. The V1 should avoid feature bloat and prioritize a seamless paste → generate → preview → download workflow. The strongest version of this product is not the one with the most options, but the one that feels the fastest, cleanest, and most dependable.

