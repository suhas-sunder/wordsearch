"use client";

import { createPortal } from "react-dom";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ClipboardCopy, FileDown, KeyRound, Mail, MessageCircle, Play, Printer, Share2, Shuffle, X, ZoomIn } from "lucide-react";
import type { PuzzleResult } from "@/lib/puzzle/types";
import {
  normalizePuzzleOutputOptions,
  outputOptionsForRequest,
  syncRequestOutputOptions,
  type PageOrientation,
  type PaperSize,
  type PuzzleOutputOptions
} from "@/lib/puzzle/output-options";
import { downloadBrowserPuzzlePdf, type BrowserPdfLayout } from "@/lib/pdf/browser-download";
import { puzzlePlayUrl } from "@/lib/share-state/state";
import { puzzleShareDestinations } from "@/lib/share-state/destinations";
import { PrintablePuzzle } from "@/components/print/PrintablePuzzle";
import { downloadOfflineWorksheet } from "@/lib/print/offline-html";
import { pdfFormatNote } from "@/lib/alphabet-packs";

const outputStorageKey = "ilws:puzzle-output-options";

type UtilityDialog = "print" | "pdf" | "share" | "answers";
export type PreviewMode = "puzzle" | "answer";

export interface PuzzleUtilitiesContext {
  answersVisible: boolean;
  previewMode: PreviewMode;
  options: PuzzleOutputOptions;
  compactToolbar: ReactNode;
  previewToolbar: ReactNode;
  previewSettings: ReactNode;
  printablePreview: ReactNode;
  downloadHtmlWorksheet: () => void;
  htmlExportMessage: string;
  htmlExportWorking: boolean;
}

interface PuzzleUtilitiesProps {
  puzzle: PuzzleResult;
  outputsBlocked?: boolean;
  unfinished?: boolean;
  playHref?: string;
  onShuffle?: () => void;
  onAnnouncement?: (message: string) => void;
  children: (context: PuzzleUtilitiesContext) => ReactNode;
}

function optionCheckbox(
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void
) {
  return (
    <label className="output-checkbox">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function PuzzleUtilities({ puzzle, outputsBlocked = false, unfinished = false, playHref, onShuffle, onAnnouncement, children }: PuzzleUtilitiesProps) {
  const [options, setOptions] = useState(() => outputOptionsForRequest(puzzle.request));
  const [answersVisible, setAnswersVisible] = useState(false);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("puzzle");
  const [{ kind: dialogContent, open: dialogOpen }, setDialog] = useState<{ kind: UtilityDialog; open: boolean }>({ kind: "print", open: false });
  const dialog = dialogOpen ? dialogContent : null;
  const [mounted, setMounted] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [shareCopied, setShareCopied] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [qrStatus, setQrStatus] = useState<"idle" | "generating" | "ready" | "error">("idle");
  const [pdfStatus, setPdfStatus] = useState<"idle" | "working" | "error">("idle");
  const [pdfError, setPdfError] = useState("");
  const [pdfAttempt, setPdfAttempt] = useState<BrowserPdfLayout>("legacy");
  const [htmlExportMessage, setHtmlExportMessage] = useState("");
  const [htmlExportWorking, setHtmlExportWorking] = useState(false);
  const [utilityAnnouncement, setUtilityAnnouncement] = useState("");
  const formatPdfNote = pdfFormatNote(puzzle.request.alphabetPack);
  const pdfNoteId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const initialFocusRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const qrTargetRef = useRef("");
  const printPortalRef = useRef<HTMLDivElement>(null);
  const previousPrintRequest = useRef(puzzle.request);
  const pdfJob = useRef(0);
  const htmlJob = useRef(0);
  const htmlController = useRef<AbortController | null>(null);
  const currentOutput = useRef({ definition: puzzle.request, options, blocked: outputsBlocked });
  currentOutput.current = { definition: puzzle.request, options, blocked: outputsBlocked };
  const playUrl = useMemo(() => puzzlePlayUrl(puzzle.request), [puzzle.request]);
  const shareDestinations = useMemo(() => puzzleShareDestinations(playUrl), [playUrl]);

  useEffect(() => {
    htmlJob.current++;
    htmlController.current?.abort();
    htmlController.current = null;
    setHtmlExportWorking(false);
    setHtmlExportMessage("");
  }, [puzzle.request, options, outputsBlocked]);

  useEffect(() => () => {
    htmlController.current?.abort();
    htmlController.current = null;
  }, []);

  useEffect(() => {
    setMounted(true);
    document.body.classList.add("utility-print-enabled");
    try {
      const stored = window.localStorage.getItem(outputStorageKey);
      if (stored) setOptions((current) => normalizePuzzleOutputOptions(JSON.parse(stored), current));
    } catch {
      try {
        window.localStorage.removeItem(outputStorageKey);
      } catch {
        // Output controls also work when browser storage is unavailable.
      }
    }
    return () => document.body.classList.remove("utility-print-enabled");
  }, []);

  useEffect(() => {
    const previous = previousPrintRequest.current;
    previousPrintRequest.current = puzzle.request;
    setOptions((current) => syncRequestOutputOptions(current, previous, puzzle.request));
  }, [puzzle.request]);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(outputStorageKey, JSON.stringify(options));
    } catch {
      // Output controls remain available when browser storage is unavailable.
    }
  }, [mounted, options]);

  useEffect(() => {
    if (outputsBlocked) {
      document.body.classList.remove("utility-print-enabled");
      setDialog((current) => current.open ? { ...current, open: false } : current);
    } else if (mounted) document.body.classList.add("utility-print-enabled");
  }, [outputsBlocked, mounted]);

  useEffect(() => {
    if (outputsBlocked || (!options.qrCode && dialog !== "share")) {
      setQrDataUrl("");
      setQrStatus("idle");
      return;
    }
    if (qrDataUrl && qrTargetRef.current === playUrl) return;
    let active = true;
    setQrStatus("generating");
    import("qrcode")
      .then((QRCode) => QRCode.toDataURL(playUrl, { margin: 4, width: 224, errorCorrectionLevel: "M" }))
      .then((url) => { if (active) { qrTargetRef.current = playUrl; setQrDataUrl(url); setQrStatus("ready"); } })
      .catch(() => { if (active) { setQrDataUrl(""); setQrStatus("error"); } });
    return () => { active = false; };
  }, [dialog, options.qrCode, playUrl, qrDataUrl, outputsBlocked]);

  useEffect(() => {
    const element = dialogRef.current;
    if (!element) return;
    if (dialog && !element.open) {
      element.showModal();
      window.requestAnimationFrame(() => initialFocusRef.current?.focus());
    }
    if (!dialog && element.open) element.close();
  }, [dialog]);

  function announce(message: string) {
    setUtilityAnnouncement(message);
    onAnnouncement?.(message);
  }

  async function downloadHtmlWorksheet() {
    if (htmlController.current) return;
    const portal = printPortalRef.current;
    if (outputsBlocked || !portal) {
      setHtmlExportMessage("The worksheet is not ready. Wait for valid preview settings before downloading.");
      return;
    }
    const job = ++htmlJob.current;
    const controller = new AbortController();
    htmlController.current = controller;
    const definition = puzzle.request;
    const selectedOptions = options;
    const isCurrent = () => htmlJob.current === job && htmlController.current === controller && !controller.signal.aborted && !currentOutput.current.blocked && currentOutput.current.definition === definition && currentOutput.current.options === selectedOptions && printPortalRef.current === portal;
    setHtmlExportWorking(true);
    setHtmlExportMessage("Checking worksheet print fit before creating the HTML file…");
    try {
      const downloaded = await downloadOfflineWorksheet(portal, puzzle.request.title, options, isCurrent, controller.signal);
      if (downloaded && isCurrent()) setHtmlExportMessage("HTML worksheet downloaded. This private file contains the word list and any included answers.");
    } catch (error) {
      if (isCurrent()) setHtmlExportMessage(error instanceof Error ? error.message : "The HTML worksheet could not be downloaded.");
    } finally {
      if (htmlController.current === controller) {
        htmlController.current = null;
        if (printPortalRef.current) setHtmlExportWorking(false);
      }
    }
  }

  function updateOptions(patch: Partial<PuzzleOutputOptions>) {
    setOptions((current) => normalizePuzzleOutputOptions({ ...current, ...patch }, current));
  }

  function openDialog(next: UtilityDialog, event: React.MouseEvent<HTMLElement>) {
    pdfJob.current++;
    returnFocusRef.current = event.currentTarget;
    setPdfStatus("idle");
    setPdfError("");
    setShareMessage("");
    setDialog({ kind: next, open: true });
  }

  function closeDialog() {
    pdfJob.current++;
    setDialog((current) => ({ ...current, open: false }));
    window.requestAnimationFrame(() => returnFocusRef.current?.focus());
  }

  function toggleAnswers() {
    if (!answersVisible && unfinished) return;
    const next = !answersVisible;
    setAnswersVisible(next);
    announce(next ? "All answers are visible. Found-word progress is unchanged." : "Answers hidden. Found-word progress is unchanged.");
  }

  function requestAnswerToggle(event: React.MouseEvent<HTMLButtonElement>) {
    if (answersVisible) {
      toggleAnswers();
      return;
    }
    if (unfinished) {
      openDialog("answers", event);
      return;
    }
    toggleAnswers();
  }

  function confirmAnswers() {
    setAnswersVisible(true);
    closeDialog();
    announce("All answers are visible. Found-word progress is unchanged.");
  }

  function togglePreviewMode() {
    const next = previewMode === "puzzle" ? "answer" : "puzzle";
    setPreviewMode(next);
    announce(next === "answer" ? "Answer key preview is visible." : "Puzzle preview is visible.");
  }

  function startPrint() {
    if (printPortalRef.current?.querySelector('.print-fit-status:not([data-fit-state="ready"])')) {
      announce("The worksheet is still being checked or does not fit. Review the preview message and adjust print settings before printing.");
      return;
    }
    closeDialog();
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => window.print()));
  }

  async function downloadPdf(layout: BrowserPdfLayout = "legacy") {
    const job = ++pdfJob.current;
    const definition = puzzle.request;
    const selectedOptions = options;
    const isCurrent = () => pdfJob.current === job && !currentOutput.current.blocked && currentOutput.current.definition === definition && currentOutput.current.options === selectedOptions && dialogRef.current?.open === true;
    setPdfStatus("working");
    setPdfAttempt(layout);
    setPdfError("");
    try {
      const downloaded = await downloadBrowserPuzzlePdf(puzzle, options, playUrl, layout, isCurrent);
      if (!downloaded) return;
      setPdfStatus("idle");
      closeDialog();
      announce(layout === "large-print" ? "Measured large-print PDF download started." : layout === "readable" ? "Readable PDF download started." : "PDF download started.");
    } catch (error) {
      if (!isCurrent()) return;
      setPdfStatus("error");
      setPdfError(error instanceof Error ? error.message : "The PDF could not be generated.");
    } finally { if (pdfJob.current === job && dialogRef.current) setPdfStatus((current) => current === "working" ? "idle" : current); }
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(playUrl);
      setShareCopied(true);
      setShareMessage("Link copied.");
      announce("Puzzle play link copied. It opens the same unsolved seeded puzzle.");
      window.setTimeout(() => setShareCopied(false), 1_800);
    } catch {
      setShareCopied(false);
      setShareMessage("Copy was not available. Select the URL above and copy it manually.");
      announce("Select the share URL and copy it manually.");
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: puzzle.request.title, text: "Solve this word search", url: playUrl });
      setShareMessage("Share sheet opened.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareMessage("Sharing was not completed. Copy the link instead.");
      announce("Sharing was not completed. You can copy the link instead.");
    }
  }

  const solverAnswerButton = (
    <button type="button" className={`secondary-button ${answersVisible ? "active" : ""}`} aria-pressed={answersVisible} onClick={requestAnswerToggle}>
      <KeyRound size={17} aria-hidden="true" /> {answersVisible ? "Hide Answers" : "Show Answers"}
    </button>
  );

  const previewAnswerButton = (
    <button
      type="button"
      className={`secondary-button ${previewMode === "answer" ? "active" : ""}`}
      aria-pressed={previewMode === "answer"}
      onClick={togglePreviewMode}
    >
      <KeyRound size={17} aria-hidden="true" /> {playHref
        ? (previewMode === "answer" ? "Hide Answers" : "Show Answers")
        : (previewMode === "answer" ? "Hide preview answer key" : "Show preview answer key")}
    </button>
  );

  const utilityButtons = (
    <>
      <button type="button" className="secondary-button" onClick={(event) => openDialog("print", event)}><Printer size={17} aria-hidden="true" /> Print</button>
      <button type="button" className="secondary-button" aria-describedby={formatPdfNote ? pdfNoteId : undefined} onClick={(event) => openDialog("pdf", event)}><FileDown size={17} aria-hidden="true" /> Download PDF</button>
      {solverAnswerButton}
      <button type="button" className="secondary-button" onClick={(event) => openDialog("share", event)}><Share2 size={17} aria-hidden="true" /> Share</button>
    </>
  );

  const compactToolbar = <>{utilityButtons}{formatPdfNote && <p className="control-help" id={pdfNoteId}>{formatPdfNote}</p>}</>;
  const paperOptions = (
    <>
      <label>Paper<select value={options.paperSize} onChange={(event) => updateOptions({ paperSize: event.target.value as PaperSize })}><option value="letter">Letter</option><option value="a4">A4</option></select></label>
      <label>Layout<select value={options.orientation} onChange={(event) => updateOptions({ orientation: event.target.value as PageOrientation })}><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label>
    </>
  );
  const previewToolbar = (
    <div className="preview-toolbar output-preview-toolbar" aria-label="Preview and output controls">
      <div className="preview-toolbar-actions" role="group" aria-label="Preview actions">
        {playHref && <a className="primary-button" href={playHref}><Play size={17} aria-hidden="true" /> Play</a>}
        <button type="button" className="secondary-button" onClick={(event) => openDialog("print", event)}><Printer size={17} aria-hidden="true" /> Print this puzzle</button>
        <button type="button" className="secondary-button" aria-describedby={formatPdfNote ? pdfNoteId : undefined} onClick={(event) => openDialog("pdf", event)}><FileDown size={17} aria-hidden="true" /> Download PDF</button>
        {previewAnswerButton}
      </div>
      {formatPdfNote && <p className="control-help" id={pdfNoteId}>{formatPdfNote}</p>}
      {playHref && <div className="preview-toolbar-context-actions" role="group" aria-label="Additional puzzle actions">
        {onShuffle && <button type="button" className="secondary-button" onClick={onShuffle}><Shuffle size={17} aria-hidden="true" /> Shuffle</button>}
        <button type="button" className="secondary-button" onClick={(event) => openDialog("share", event)}><Share2 size={17} aria-hidden="true" /> Share</button>
      </div>}
    </div>
  );

  const printablePreview = (
    <div className="preview-paper preview-paper-single" data-preview-mode={previewMode}>
      <PrintablePuzzle
        puzzle={puzzle}
        answerKey={previewMode === "answer"}
        qrDataUrl={qrDataUrl}
        headingLevel={2}
        options={options}
        shareTarget={playUrl}
      />
    </div>
  );

  const previewSettings = <div className="preview-output-settings" role="group" aria-label="Paper and layout settings">{paperOptions}</div>;

  const printPortal = mounted && !outputsBlocked ? createPortal(
    <div ref={printPortalRef} className="utility-print-portal" aria-hidden="true">
      <PrintablePuzzle puzzle={puzzle} qrDataUrl={qrDataUrl} options={options} shareTarget={playUrl} headingLevel={2} />
      {options.includeAnswerKey && <PrintablePuzzle puzzle={puzzle} answerKey qrDataUrl={qrDataUrl} options={options} shareTarget={playUrl} headingLevel={2} />}
    </div>,
    document.body
  ) : null;

  return (
    <>
      {children({ answersVisible, previewMode, options, compactToolbar, previewToolbar, printablePreview, previewSettings, downloadHtmlWorksheet, htmlExportMessage, htmlExportWorking })}
      {printPortal}
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{utilityAnnouncement}</p>
      {!outputsBlocked && <dialog
        ref={dialogRef}
        className="solver-settings-dialog output-dialog"
        aria-labelledby="output-dialog-title"
        aria-describedby="output-dialog-description"
        onCancel={(event) => { event.preventDefault(); closeDialog(); }}
        onClick={(event) => { if (event.target === event.currentTarget) closeDialog(); }}
      >
        <div className="solver-dialog-panel">
          <header>
            <div>
              <p className="eyebrow">Puzzle utilities</p>
              <h2 id="output-dialog-title">{dialogContent === "answers" ? "Show puzzle answers?" : dialogContent === "share" ? "Share this puzzle" : dialogContent === "pdf" ? "Download PDF" : "Print puzzle"}</h2>
            </div>
            <button type="button" className="icon-button" onClick={closeDialog} aria-label="Close dialog"><X aria-hidden="true" /></button>
          </header>

          {dialogContent === "answers" ? (
            <div className="answer-confirm-body">
              <p id="output-dialog-description">Every placed word path will appear on the current grid. Revealed answers will not count as found, change your progress, or trigger completion.</p>
              <footer>
                <button ref={initialFocusRef} type="button" className="secondary-button" onClick={closeDialog}><Play size={17} aria-hidden="true" />Keep solving</button>
                <button type="button" className="primary-button" onClick={confirmAnswers}><KeyRound size={17} aria-hidden="true" /> Show answers</button>
              </footer>
            </div>
          ) : dialogContent === "share" ? (
            <div className="share-dialog-body">
              <h3>{puzzle.request.title}</h3>
              <p id="output-dialog-description">Anyone with the link or QR code can open the same unsolved puzzle.</p>
              <div className="share-qr">
                {qrDataUrl ? <img src={qrDataUrl} alt="QR code for the puzzle play link" /> : <div className="share-qr-loading" role="status">{qrStatus === "error" ? "QR code could not be generated. Use the share link." : "Preparing QR code…"}</div>}
              </div>
              <label>Share URL<input readOnly value={playUrl} onFocus={(event) => event.currentTarget.select()} /></label>
              <div className="utility-actions">
                <button ref={initialFocusRef} type="button" className="primary-button" onClick={copyShareLink}>{shareCopied ? <Check size={17} aria-hidden="true" /> : <ClipboardCopy size={17} aria-hidden="true" />}{shareCopied ? "Copied" : "Copy link"}</button>
                {mounted && typeof navigator.share === "function" && <button type="button" className="secondary-button" onClick={nativeShare}><Share2 size={17} aria-hidden="true" />Share with an app</button>}
              </div>
              <p id="share-destination-notice" className="control-help">WhatsApp and email open a draft and receive a link with the words and settings. Solving progress stays on your device. For long links, use Copy link.</p>
              <div className="utility-actions" role="group" aria-label="Share destinations" aria-describedby="share-destination-notice">
                <a className="secondary-button" href={shareDestinations.whatsapp} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"><MessageCircle size={17} aria-hidden="true" />WhatsApp (new tab)</a>
                <a className="secondary-button" href={shareDestinations.email}><Mail size={17} aria-hidden="true" />Email</a>
              </div>
              <p className="share-status" role="status" aria-live="polite">{shareMessage}</p>
            </div>
          ) : (
            <div className="output-dialog-body">
              <p id="output-dialog-description">{dialogContent === "pdf" && formatPdfNote ? formatPdfNote : "These settings apply to the on-page print layout and the downloaded PDF."}</p>
              <p className="output-summary"><strong>Preview:</strong> {options.paperSize === "a4" ? "A4" : "US Letter"}, {options.orientation}, {options.printScale === "large" ? "larger grid type" : "standard type"}, {options.includeAnswerKey ? "two pages with answer key" : "one puzzle page"}.</p>
              <div className="output-settings-grid">
                <label>Paper size<select value={options.paperSize} onChange={(event) => updateOptions({ paperSize: event.target.value as PaperSize })}><option value="letter">US Letter</option><option value="a4">A4</option></select></label>
                <label>Orientation<select value={options.orientation} onChange={(event) => updateOptions({ orientation: event.target.value as PageOrientation })}><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label>
                <label>Word bank<select value={options.wordBankPlacement} onChange={(event) => updateOptions({ wordBankPlacement: event.target.value as PuzzleOutputOptions["wordBankPlacement"] })}><option value="below">Below the grid</option><option value="beside">Beside the grid</option></select></label>
                <label>Printed letter case<select aria-label="Printed letter case" disabled={puzzle.request.alphabetPack !== "latin"} value={options.letterCase ?? "uppercase"} onChange={(event) => updateOptions({ letterCase: event.target.value as PuzzleOutputOptions["letterCase"] })}><option value="uppercase">Original (uppercase grid)</option><option value="lowercase">Lowercase A–Z</option></select></label>
              </div>
              <p className="control-help">{puzzle.request.alphabetPack === "latin" ? "Printed case changes A–Z in the grid and answer labels. Clues keep their original text." : "Printed case is available for the Latin alphabet."}</p>
              <div className="output-toggle-grid">
                {optionCheckbox("Larger grid type", options.printScale === "large", (checked) => updateOptions({ printScale: checked ? "large" : "standard" }))}
                {optionCheckbox("Answer key page", options.includeAnswerKey, (checked) => updateOptions({ includeAnswerKey: checked }))}
                {optionCheckbox("Name/date line", options.nameDateLine, (checked) => updateOptions({ nameDateLine: checked }))}
                {optionCheckbox("Instructions", options.instructions, (checked) => updateOptions({ instructions: checked }))}
                {optionCheckbox("QR code", options.qrCode, (checked) => updateOptions({ qrCode: checked }))}
                {optionCheckbox("Coordinates", options.coordinates, (checked) => updateOptions({ coordinates: checked }))}
                {optionCheckbox("Ink-saving key", options.inkSaving, (checked) => updateOptions({ inkSaving: checked }))}
              </div>
              <p className="control-help">Larger grid type keeps the ordinary layout; it does not guarantee a minimum word-bank size. {dialogContent === "pdf" ? "Choose Download measured large-print PDF below for the separate measured layout." : "Open Download PDF for the separate measured large-print choice."}</p>
              {dialogContent === "pdf" && <div className="measured-pdf-choice">
                <p id="alternate-pdf-description">Both layouts keep your exact puzzle, paper size, answer pages, name/date and instructions. They use portrait pages with words below the grid, without QR codes or coordinates. If the puzzle cannot fit, you get an error rather than smaller type. Sizes below are at 100% print scale.</p>
                <p id="readable-pdf-description">Readable: at least 9-point grid letters and a 9.5-point word bank.</p>
                <button type="button" className="secondary-button" disabled={pdfStatus === "working"} aria-describedby="alternate-pdf-description readable-pdf-description" onClick={() => downloadPdf("readable")}><FileDown size={17} aria-hidden="true" />Download readable PDF</button>
                <p id="measured-pdf-description">Large print: at least 16-point grid letters and an 18-point word bank. Headers and footers stay smaller.</p>
                <button type="button" className="secondary-button" disabled={pdfStatus === "working"} aria-describedby="alternate-pdf-description measured-pdf-description" onClick={() => downloadPdf("large-print")}><ZoomIn size={17} aria-hidden="true" />Download measured large-print PDF</button>
              </div>}
              {pdfStatus === "error" && <div className="output-error" role="alert"><strong>{pdfAttempt === "large-print" ? "Measured large-print PDF failed." : pdfAttempt === "readable" ? "Readable PDF failed." : "PDF failed."}</strong> {pdfError}</div>}
              <footer>
                <button ref={initialFocusRef} type="button" className="secondary-button" onClick={closeDialog}><X size={17} aria-hidden="true" />Cancel</button>
                {dialogContent === "pdf" ? (
                  <button type="button" className="primary-button" disabled={pdfStatus === "working"} onClick={() => downloadPdf()}><FileDown size={17} aria-hidden="true" />{pdfStatus === "working" ? "Generating…" : pdfStatus === "error" && pdfAttempt === "legacy" ? "Retry PDF" : "Download PDF"}</button>
                ) : (
                  <button type="button" className="primary-button" onClick={startPrint}><Printer size={17} aria-hidden="true" />Open print dialog</button>
                )}
              </footer>
            </div>
          )}
        </div>
      </dialog>}
    </>
  );
}
