"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArrowUpRight, Check, ChevronDown, Download, FileCode2, RefreshCw, Upload } from "lucide-react";
import { defaultPuzzleRequest, generatePuzzle, directionsByDifficulty, directionSelectionError } from "@/lib/puzzle/generate";
import { isEditablePuzzleError, nonblankSeedError, puzzleInputLimits, puzzleRequestError } from "@/lib/puzzle/request-validation";
import type { AlphabetPackId, Difficulty, DirectionKey, FillerMode, PuzzleRequest, PuzzleResult, WordBankOrder } from "@/lib/puzzle/types";
import { nextSeed } from "@/lib/puzzle/prng";
import { decodeShareState, stateId } from "@/lib/share-state/state";
import { PuzzleUtilities } from "@/components/puzzle/PuzzleUtilities";
import { LocalPuzzleLibrary } from "@/components/builder/LocalPuzzleLibrary";
import { DocumentLink } from "@/components/layout/DocumentLink";
import { generatorDirectoryPath } from "@/content/specialty";
import { getAlphabetPack } from "@/lib/alphabet-packs";
import type { PrintedLetterCase } from "@/lib/puzzle/display-case";
import { downloadGridBlob, gridExportFilename, pngGridBlob, puzzleGridText, standaloneGridSvg } from "@/lib/print/grid-export";

export interface BuilderProps {
  initialRequest: Partial<PuzzleRequest>;
  compact?: boolean;
  prioritizePreview?: boolean;
  persistState?: boolean;
  lockPuzzleFormat?: boolean;
}

const directionLabels: Array<[DirectionKey, string, string]> = [
  ["E", "→", "Left to right"],
  ["W", "←", "Right to left"],
  ["S", "↓", "Top to bottom"],
  ["N", "↑", "Bottom to top"],
  ["SE", "↘", "Diagonally down and right"],
  ["SW", "↙", "Diagonally down and left"],
  ["NE", "↗", "Diagonally up and right"],
  ["NW", "↖", "Diagonally up and left"]
];
const difficultyLabels: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

const establishedFormats = ["morse", "hex"] as const;
const experimentalFormats = ["braille", "binary", "greek", "kana", "emoji", "spanish", "french"] as const;
const freshFormats = new Set<AlphabetPackId>(["latin", ...establishedFormats, ...experimentalFormats]);

function initialBuilderRequest(initial: Partial<PuzzleRequest>): Partial<PuzzleRequest> {
  return {
    ...initial,
    seed: initial.seed ?? "ilws-builder",
    title: initial.title ?? "My Word Search",
    difficulty: initial.difficulty ?? "medium",
    wordsText: initial.wordsText ?? ""
  };
}

function hasUnmappedCharacters(words: string, clues: boolean, format: AlphabetPackId) {
  let text = clues ? words.split(/\r?\n/).map((line) => line.split("|", 1)[0]).join("\n") : words;
  if (format === "morse") text = text.replace(/[–—−·•]/g, "");
  return /(?!\p{ASCII})[\p{L}\p{N}\p{S}]/u.test(text.normalize("NFD").replace(/\p{Diacritic}/gu, ""));
}

function safeLocalStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function validDimension(value: number | undefined, fallback: number) {
  return typeof value === "number" && Number.isInteger(value)
    && value >= puzzleInputLimits.minDimension && value <= puzzleInputLimits.maxDimension ? value : fallback;
}

export function WordSearchBuilder({ initialRequest, compact = false, persistState = false, prioritizePreview = false, lockPuzzleFormat = false }: BuilderProps) {
  const [request, setRequest] = useState(() => initialBuilderRequest(initialRequest));
  const [debouncedRequest, setDebouncedRequest] = useState(request);
  const [stateLoaded, setStateLoaded] = useState(!persistState);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hasUserEdits, setHasUserEdits] = useState(false);
  const [gridExportMessage, setGridExportMessage] = useState("");
  const [pngWorking, setPngWorking] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const fileReadSequence = useRef(0);
  const editRevision = useRef(0);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const currentExportRequest = useRef(request);
  currentExportRequest.current = request;
  const exportMounted = useRef(true);
  useEffect(() => { exportMounted.current = true; return () => { exportMounted.current = false; }; }, []);
  useEffect(() => { setGridExportMessage(""); }, [request]);
  const lastValidRequest = useRef(request);
  const lastValidPuzzle = useRef<PuzzleResult | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [previewHeight, setPreviewHeight] = useState<number>();
  const [isPending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement | null>(null);
  const urlStateActive = useRef(false);
  const directionHelpId = useId();
  const wordHelpId = useId();
  const clueHelpId = useId();
  const seedHelpId = useId();
  const fillerHelpId = useId();
  const alphabet = getAlphabetPack(request.alphabetPack ?? "latin");
  const customFillerSupported = alphabet.supportsCustomFiller;

  useLayoutEffect(() => {
    if (!persistState) return;
    // Restore before exposing any default puzzle/output controls for a shared URL.
    setStateLoaded(true);
    const encoded = new URLSearchParams(window.location.search).get("state");
    if (encoded !== null) {
      urlStateActive.current = true;
      const sharedState = decodeShareState(encoded);
      if (!sharedState) setLoadError("The shared puzzle configuration is malformed or too large. No fallback puzzle was generated.");
      else {
        const restored = { ...lastValidRequest.current, ...sharedState };
        setRequest(restored);
        setDebouncedRequest(restored);
      }
      return;
    }
    const storage = safeLocalStorage();
    if (!storage) return;
    try {
      const saved = storage.getItem("ilws:last-builder-state");
      if (!saved) return;
      if (saved.length > puzzleInputLimits.maxShareCharacters) {
        setLoadError("The saved puzzle configuration is too large.");
        return;
      }
      const parsed: unknown = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        setLoadError("The saved puzzle configuration must be an object.");
        return;
      }
      const restored = { ...lastValidRequest.current, ...parsed };
      setRequest(restored);
      setDebouncedRequest(restored);
    } catch {
      setLoadError("The saved puzzle settings could not be read. Restore the last valid settings to continue.");
    }
  }, [persistState]);

  useEffect(() => {
    if (!persistState) {
      startTransition(() => setDebouncedRequest(request));
      return;
    }
    const handle = window.setTimeout(() => {
      startTransition(() => setDebouncedRequest(request));
    }, 220);
    return () => window.clearTimeout(handle);
  }, [persistState, request, loadError]);

  const directionError = directionSelectionError(request.directions);
  const configurationError = loadError ?? puzzleRequestError(request) ?? (typeof request.seed !== "string" || !request.seed.trim() ? nonblankSeedError : null);
  const generated = useMemo(() => {
    if (!stateLoaded || request !== debouncedRequest || configurationError || puzzleRequestError(debouncedRequest)) return { puzzle: null, error: null };
    try { return { puzzle: generatePuzzle(debouncedRequest), error: null }; }
    catch (error) { return { puzzle: null, error: error instanceof Error ? error.message : "This puzzle could not be generated. Edit the settings and try again." }; }
  }, [debouncedRequest, request, configurationError, stateLoaded]);
  const puzzle = generated.puzzle;
  const requestError = configurationError ?? generated.error;
  const previewPending = !requestError && (isPending || !puzzle);
  useEffect(() => {
    if (puzzle) lastValidRequest.current = request;
  }, [request, puzzle]);
  useEffect(() => {
    if (!persistState || !puzzle || urlStateActive.current || loadError) return;
    const storage = safeLocalStorage();
    try { storage?.setItem("ilws:last-builder-state", JSON.stringify(request)); } catch { /* Editing also works without storage. */ }
  }, [persistState, puzzle, request, loadError]);
  const encoded = useMemo(() => puzzle ? stateId(puzzle.request) : "", [puzzle]);
  useEffect(() => { if (puzzle) lastValidPuzzle.current = puzzle; }, [puzzle]);
  useEffect(() => {
    if (puzzle && previewRef.current) setPreviewHeight(previewRef.current.getBoundingClientRect().height);
  }, [puzzle]);

  function patch(next: Partial<PuzzleRequest>) {
    editRevision.current++;
    setHasUserEdits(true);
    setLoadError(null);
    setRequest((current) => ({ ...current, ...next }));
  }

  function startStandardPuzzle() {
    const next = { ...initialBuilderRequest(initialRequest), alphabetPack: "latin" as const };
    const url = new URL(window.location.href);
    url.searchParams.delete("state");
    window.history.replaceState(window.history.state, "", url);
    urlStateActive.current = false;
    fileReadSequence.current++;
    editRevision.current++;
    setHasUserEdits(false);
    setUploadMessage("");
    setLoadError(null);
    setRequest(next);
    setDebouncedRequest(next);
  }

  function setDifficulty(difficulty: Difficulty) {
    if (request.difficulty === difficulty) return;
    editRevision.current++;
    setHasUserEdits(true);
    setLoadError(null);
    setRequest((current) => current.difficulty === difficulty
      ? current
      : { ...current, difficulty, directions: directionsByDifficulty[difficulty] });
  }

  function toggleDirection(direction: DirectionKey) {
    editRevision.current++;
    setHasUserEdits(true);
    setRequest((current) => {
      const directions = current.directions ?? directionsByDifficulty[current.difficulty ?? "medium"];
      const remaining = directions.filter((item) => item !== direction);
      if (directions.includes(direction) && !remaining.length) return current;
      return { ...current, directions: directions.includes(direction) ? remaining : [...directions, direction] };
    });
  }

  async function downloadGrid(format: "svg" | "png" | "txt", letterCase?: PrintedLetterCase) {
    if (!puzzle) return;
    const definition = request;
    setGridExportMessage("");
    if (format === "png") setPngWorking(true);
    const svg = previewRef.current?.querySelector<SVGSVGElement>(".puzzle-svg") ?? null;
    const displayedGrid = svg?.outerHTML;
    const isCurrent = () => exportMounted.current && currentExportRequest.current === definition && (previewRef.current?.querySelector(".puzzle-svg") ?? null) === svg && svg?.outerHTML === displayedGrid;
    try {
      if (!svg) throw new Error("The grid is not ready. Wait for a valid preview.");
      const hasAnswers = svg.querySelector("line") !== null;
      const blob = format === "png" ? await pngGridBlob(svg)
        : format === "txt" ? new Blob([puzzleGridText(puzzle, { alphabetPack: puzzle.request.alphabetPack, letterCase })], { type: "text/plain;charset=utf-8" })
          : new Blob([standaloneGridSvg(svg).markup], { type: "image/svg+xml" });
      if (!isCurrent()) return;
      downloadGridBlob(blob, gridExportFilename(puzzle.request.title, format));
      setGridExportMessage(`${format.toUpperCase()} grid downloaded.${format !== "txt" && hasAnswers ? " Includes the visible answer highlights." : ""}`);
    } catch (error) {
      if (isCurrent()) setGridExportMessage(error instanceof Error ? error.message : "The grid could not be downloaded.");
    } finally { if (exportMounted.current) setPngWorking(false); }
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const read = ++fileReadSequence.current;
    const revision = editRevision.current;
    const isLatest = () => exportMounted.current && fileReadSequence.current === read;
    if (file.size > 64_000) {
      setUploadMessage("");
      setLoadError("The word-list file is too large. Use at most 16000 characters and 200 words.");
      return;
    }
    setUploadMessage("Reading word list…");
    try {
      const text = await file.text();
      if (!isLatest()) return;
      if (editRevision.current !== revision) {
        setUploadMessage("Your edits were kept. Upload the file again to replace the word list.");
        return;
      }
      patch({ wordsText: text });
      setUploadMessage("Word list loaded.");
    } catch {
      if (isLatest()) setUploadMessage("The word-list file could not be read. Your words were kept. Try uploading it again.");
    }
  }

  if (!stateLoaded) {
    return <section className="builder-loading-shell" aria-busy="true"><p>Checking saved puzzle settings…</p></section>;
  }

  const editableSemanticError = isEditablePuzzleError(requestError);
  if ((requestError || !puzzle) && !hasUserEdits && !editableSemanticError) {
    return (
      <section className="builder-surface content-section" aria-label="Word search builder">
        <h2>Check puzzle settings</h2>
        <p role="alert">{requestError ?? "Updating puzzle settings…"} No puzzle can be played, shared, printed, or exported until the settings are valid.</p>
        {directionError && <button type="button" className="primary-button" onClick={() => patch({ difficulty: "medium", directions: directionsByDifficulty.medium })}>
          Use medium preset directions
        </button>}
        {!directionError && <button type="button" className="primary-button" onClick={() => {
          setLoadError(null);
          setRequest({ ...(puzzleRequestError(lastValidRequest.current) ? defaultPuzzleRequest : lastValidRequest.current) });
        }}>Restore last valid settings</button>}
      </section>
    );
  }

  const placedLabels = new Set(puzzle?.placed.map((placement) => placement.wordId) ?? []);
  const directions = request.directions ?? directionsByDifficulty[request.difficulty ?? "medium"];
  const previewRows = puzzle?.rows ?? lastValidPuzzle.current?.rows ?? 12;
  const previewCols = puzzle?.cols ?? lastValidPuzzle.current?.cols ?? 12;
  const outputPuzzle = puzzle ?? lastValidPuzzle.current;
  const hasHiddenMessage = Boolean(request.hiddenMessage?.trim());

  return (
    <section className={`builder-surface${compact ? " compact" : ""}${prioritizePreview ? " curated-preview" : ""}`} aria-label="Word search builder">
      <div className="builder-head">
        <div>
          <h2>{prioritizePreview ? "Puzzle preview" : "Build a word search"}</h2>
        </div>
        <div className="builder-status" aria-live="polite">
          {puzzle ? <>
          <span>{puzzle.placed.length} placed</span>
          <span>{puzzle.excluded.length} excluded</span>
          <span>{puzzle.rows}×{puzzle.cols}</span>
          </> : <span>Check puzzle settings</span>}
        </div>
      </div>
      {!lockPuzzleFormat && (alphabet.id !== "latin" || hasHiddenMessage) && <div className="builder-format-notice">
        {alphabet.id !== "latin" && <p><strong>Puzzle format:</strong> {alphabet.label}. <span>{alphabet.description}</span></p>}
        {hasHiddenMessage && <p><strong>Hidden-message puzzle.</strong> <span>Unused grid cells can reveal your message.</span></p>}
        {persistState && <button type="button" className="secondary-button" onClick={startStandardPuzzle}><RefreshCw size={16} aria-hidden="true" />Start a new A–Z puzzle</button>}
      </div>}
      {persistState && <LocalPuzzleLibrary request={puzzle?.request ?? null} onOpen={(saved) => {
        editRevision.current++;
        setHasUserEdits(true);
        setLoadError(null);
        setRequest({ ...saved });
      }} />}
      {persistState && <div className="builder-shortcuts" role="group" aria-label="Maker sections">
        <button type="button" className="secondary-button" onClick={() => { controlsRef.current?.focus({ preventScroll: true }); controlsRef.current?.scrollIntoView({ block: "start" }); }}>Edit words and settings</button>
      </div>}
      <div className="builder-grid">
        <div ref={controlsRef} className="builder-controls" tabIndex={-1} role="group" aria-label="Puzzle words and settings">
          <label>
            Puzzle title
            <input value={request.title ?? ""} onChange={(event) => patch({ title: event.target.value })} />
          </label>
          <div className="builder-field">
            <label>
              Words and clues
              <textarea
                className="builder-word-input"
                value={request.wordsText ?? ""}
                onChange={(event) => patch({ wordsText: event.target.value })}
                spellCheck={false}
                rows={compact ? 5 : 7}
                aria-describedby={wordHelpId}
              />
            </label>
            <p id={wordHelpId} className="control-help">{request.wordBankMode === "clues"
              ? <>Enter one <code>ANSWER | clue</code> per line.</>
              : "Enter words on separate lines or separate them with commas."}</p>
            {typeof request.wordsText === "string" && hasUnmappedCharacters(request.wordsText, request.wordBankMode === "clues", alphabet.id) &&
              <p className="builder-input-notice" role="status">Some characters in your words have no matching grid cell. Review the grid and excluded words before using the puzzle.</p>}
            <div className="control-row">
              <button type="button" className="secondary-button" onClick={() => fileInput.current?.click()}>
                <Upload size={16} aria-hidden="true" /> {request.wordBankMode === "clues" ? "Upload clue text" : "Upload TXT/CSV/TSV"}
              </button>
              <input ref={fileInput} hidden type="file" accept={request.wordBankMode === "clues" ? ".txt,text/plain" : ".txt,.csv,.tsv,text/plain,text/csv"} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; void handleFile(file); }} />
              <button type="button" className="secondary-button" onClick={() => patch({ wordsText: initialRequest.wordsText ?? request.wordsText })}>
                <RefreshCw size={16} aria-hidden="true" /> Sample
              </button>
            </div>
            <div className={uploadMessage ? undefined : "sr-only"} role="status" aria-live="polite" aria-atomic="true">{uploadMessage && <p className="control-help">{uploadMessage}</p>}</div>
          </div>
          {persistState && <button type="button" className="secondary-button builder-preview-shortcut" onClick={() => { previewRef.current?.focus({ preventScroll: true }); previewRef.current?.scrollIntoView({ block: "start" }); }}>Preview and print</button>}
          <fieldset>
            <legend>Difficulty</legend>
            <div className="segmented">
              {(["easy", "medium", "hard"] as Difficulty[]).map((difficulty) => (
                <button
                  type="button"
                  key={difficulty}
                  className={request.difficulty === difficulty ? "active" : ""}
                  aria-pressed={request.difficulty === difficulty}
                  onClick={() => setDifficulty(difficulty)}
                >
                  {difficultyLabels[difficulty]}
                </button>
              ))}
            </div>
            <p className="control-help">Changing difficulty resets the word directions to that preset.</p>
          </fieldset>
          <div className="size-grid">
            <label>
              <input type="checkbox" checked={request.autoSize ?? true} onChange={(event) => patch({ autoSize: event.target.checked, rows: validDimension(request.rows, previewRows), cols: validDimension(request.cols, previewCols) })} />
              Auto size
            </label>
            <label>
              Rows
              <input type="number" min={6} max={40} value={request.rows === undefined ? previewRows : Number.isFinite(request.rows) ? request.rows : ""} disabled={request.autoSize ?? true} onChange={(event) => patch({ rows: event.target.value === "" ? NaN : Number(event.target.value), cols: request.cols ?? previewCols, autoSize: false })} />
            </label>
            <label>
              Columns
              <input type="number" min={6} max={40} value={request.cols === undefined ? previewCols : Number.isFinite(request.cols) ? request.cols : ""} disabled={request.autoSize ?? true} onChange={(event) => patch({ cols: event.target.value === "" ? NaN : Number(event.target.value), rows: request.rows ?? previewRows, autoSize: false })} />
            </label>
          </div>
          <fieldset>
            <legend>Word directions</legend>
            <p className="control-help">Choose which ways words can appear in the puzzle.</p>
            <div className="direction-grid">
              {directionLabels.map(([direction, symbol, label]) => (
                <button
                  type="button"
                  key={direction}
                  className={directions.includes(direction) ? "active" : ""}
                  onClick={() => toggleDirection(direction)}
                  aria-label={label}
                  title={label}
                  aria-pressed={directions.includes(direction)}
                  aria-disabled={directions.includes(direction) && directions.every((item) => item === direction)}
                  aria-describedby={directionHelpId}
                >
                  <span aria-hidden="true">{symbol}</span>
                </button>
              ))}
            </div>
            <p id={directionHelpId} className="control-help">Select at least one direction.</p>
          </fieldset>
          <div className="checkbox-list">
            <label><input type="checkbox" checked={request.allowOverlap ?? true} onChange={(event) => patch({ allowOverlap: event.target.checked })} /> Allow overlap</label>
            <label><input type="checkbox" checked={request.showCoordinates ?? false} onChange={(event) => patch({ showCoordinates: event.target.checked })} /> Coordinates</label>
          </div>
          <details className="advanced-controls">
            <summary>Advanced settings <ChevronDown size={17} aria-hidden="true" /></summary>
            <div className="advanced-fields">
              {!lockPuzzleFormat && <div className="builder-field">
                <label>
                  Puzzle format
                  <select aria-label="Puzzle format" value={alphabet.id} onChange={(event) => patch({ alphabetPack: event.target.value as AlphabetPackId })}>
                    <option value="latin">Standard letters (A–Z)</option>
                    <optgroup label="Specialty formats">
                      {establishedFormats.map((id) => <option key={id} value={id}>{getAlphabetPack(id).label}</option>)}
                    </optgroup>
                    <optgroup label="Experimental formats">
                      {experimentalFormats.map((id) => <option key={id} value={id}>{getAlphabetPack(id).label}</option>)}
                    </optgroup>
                    {!freshFormats.has(alphabet.id) && <option value={alphabet.id}>{alphabet.label}</option>}
                  </select>
                </label>
                <DocumentLink className="icon-text-link builder-maker-link" href={generatorDirectoryPath}><ArrowUpRight size={16} aria-hidden="true" />Compare generator formats</DocumentLink>
                {persistState && alphabet.id === "latin" && <button type="button" className="secondary-button" onClick={startStandardPuzzle}><RefreshCw size={16} aria-hidden="true" />Start a new A–Z puzzle</button>}
              </div>}
              <div className="builder-field">
                <label>
                  Student word bank
                  <select aria-label="Student word bank" value={request.wordBankMode ?? "words"} aria-describedby={request.wordBankMode === "clues" ? clueHelpId : undefined} onChange={(event) => patch({ wordBankMode: event.target.value as "words" | "clues" })}>
                    <option value="words">Words to find</option>
                    <option value="clues">Numbered clues</option>
                  </select>
                </label>
                {request.wordBankMode === "clues" && <p id={clueHelpId} className="control-help">Add one <code>ANSWER | clue</code> per line, including in TXT uploads. Commas, tabs and extra bars stay in the clue. The answer key and shared puzzle still contain the answers.</p>}
              </div>
              <div className="builder-field">
                <label>
                  Puzzle seed
                  <input name="puzzle-seed" value={request.seed ?? ""} maxLength={256} aria-describedby={seedHelpId} onChange={(event) => patch({ seed: event.target.value })} />
                </label>
                <p id={seedHelpId} className="control-help">Keep the seed, words, title and settings to recreate the grid. Shuffle changes the seed.</p>
              </div>
              <label>
                Word bank order
                <select aria-label="Word bank order" value={request.wordBankOrder ?? "alphabetical"} onChange={(event) => patch({ wordBankOrder: event.target.value as WordBankOrder })}>
                  <option value="alphabetical">Alphabetical</option>
                  <option value="length">Shortest to longest</option>
                  <option value="input">Input order</option>
                  {request.wordBankOrder === "custom" && <option value="custom">Placement order (legacy)</option>}
                </select>
              </label>
              <div className="builder-field">
                <label>
                  Grid filler
                  <select aria-label="Grid filler" value={request.fillerMode ?? "alphabet"} onChange={(event) => patch(event.target.value === "alphabet" ? { fillerMode: "alphabet", customFiller: "" } : { fillerMode: event.target.value as FillerMode })}>
                    <option value="alphabet">Alphabet pack defaults</option>
                    <option value="used">Letters or tokens in placed words</option>
                    <option value="custom" disabled={!customFillerSupported}>Custom characters</option>
                    <option value="rare" disabled={(request.alphabetPack ?? "latin") !== "latin"}>Rare-letter mix (Latin only)</option>
                  </select>
                </label>
                {request.fillerMode === "rare" && (request.alphabetPack ?? "latin") !== "latin" && <p className="control-help">Rare-letter filler is Latin only. This puzzle uses the selected alphabet&apos;s filler.</p>}
                {customFillerSupported && (!request.fillerMode || request.fillerMode === "alphabet") && request.customFiller?.trim() && <div className="builder-field"><p className="control-help">This saved definition has a custom filler override.</p><button type="button" className="secondary-button" onClick={() => patch({ fillerMode: "alphabet", customFiller: "" })}>Use alphabet defaults</button></div>}
              </div>
              <div className="builder-field">
                <label>
                  Custom filler characters
                  <input value={request.customFiller ?? ""} disabled={!customFillerSupported} aria-describedby={!customFillerSupported || request.fillerMode === "custom" ? fillerHelpId : undefined} onChange={(event) => patch({ customFiller: event.target.value, fillerMode: "custom" })} />
                </label>
                {!customFillerSupported && <p id={fillerHelpId} className="control-help">Custom filler is unavailable for this alphabet.</p>}
                {customFillerSupported && request.fillerMode === "custom" && <p id={fillerHelpId} className="control-help">{request.customFiller?.trim() ? "These characters fill unused cells. Choosing alphabet defaults clears them." : "Custom filler is empty. The alphabet defaults are used until you enter characters."}</p>}
              </div>
              <label>
                Instructions
                <textarea className="builder-instructions" aria-label="Instructions" value={request.instructions ?? ""} rows={3} onChange={(event) => patch({ instructions: event.target.value })} />
              </label>
              <div className="builder-field">
                <label>
                  Hidden message
                  <input value={request.hiddenMessage ?? ""} onChange={(event) => patch({ hiddenMessage: event.target.value })} placeholder="Optional message in unused cells" />
                </label>
                <p className="control-help">Read unused cells left to right, starting at the top. Messages that exceed the available space are shortened.</p>
              </div>
              <fieldset className="builder-field">
                <legend>Shared puzzle defaults</legend>
                <div className="checkbox-list">
                  <label><input type="checkbox" checked={request.largePrint ?? false} onChange={(event) => patch({ largePrint: event.target.checked })} /> Larger grid by default</label>
                  <label><input type="checkbox" checked={request.nameDateLine ?? true} onChange={(event) => patch({ nameDateLine: event.target.checked })} /> Include name/date by default</label>
                </div>
                <p className="control-help">Larger grid changes automatic sizing. For measured print type, choose a large-print PDF.</p>
              </fieldset>
            </div>
          </details>
        </div>
        <div ref={previewRef} className="builder-preview" tabIndex={-1} role="group" aria-label="Puzzle preview and downloads" aria-busy={previewPending} style={previewPending ? { minHeight: previewHeight } : requestError ? { alignSelf: "start" } : undefined}>
          {outputPuzzle ? <PuzzleUtilities puzzle={outputPuzzle} outputsBlocked={!puzzle}
            playHref={`/play/${encoded}`} onShuffle={() => patch({ seed: nextSeed(String(request.seed ?? "seed")) })}>
          {({ previewToolbar, printablePreview, previewSettings, downloadHtmlWorksheet, htmlExportMessage, htmlExportWorking, options }) => puzzle ? <>
          {previewToolbar}
          {printablePreview}
          {previewSettings}
          <div className="validation-panel" aria-live="polite">
            {puzzle.warnings.length ? (
              <ul>
                {puzzle.warnings.map((warning) => <li key={warning}>{warning}</li>)}
              </ul>
            ) : (
              <p className="builder-success"><Check size={16} aria-hidden="true" /> All words fit.</p>
            )}
            {puzzle.excluded.length > 0 && (
              <div className="excluded-list">
                <strong>Excluded:</strong>
                {puzzle.excluded.map(({ word, reason }) => <span key={word.id}>{word.label}: {reason}</span>)}
              </div>
            )}
          </div>
          <section className="builder-exports" aria-label="Other downloads">
            <h3>Other downloads</h3>
            <div className="export-row">
              <button type="button" onClick={() => downloadGrid("svg")}><Download size={16} aria-hidden="true" /> SVG grid</button>
              <button type="button" disabled={pngWorking} onClick={() => downloadGrid("png")}><Download size={16} aria-hidden="true" /> {pngWorking ? "Creating PNG…" : "PNG grid"}</button>
              <button type="button" onClick={() => downloadGrid("txt", options.letterCase)}><FileCode2 size={16} aria-hidden="true" /> Grid text</button>
              <button type="button" disabled={htmlExportWorking} onClick={downloadHtmlWorksheet}><FileCode2 size={16} aria-hidden="true" /> {htmlExportWorking ? "Checking HTML…" : "HTML worksheet"}</button>
            </div>
            <p className="control-help">These files contain puzzle content. Keep private puzzles private.</p>
            <details className="export-help">
              <summary>About these formats <ChevronDown size={16} aria-hidden="true" /></summary>
              <p className="control-help">SVG and PNG include any answers visible in the preview. Grid text uses tabs between cells.</p>
              <p className="control-help">HTML saves an offline worksheet with your layout and included answer page. It omits the QR code and share link. Use PDF for a fixed page layout.</p>
            </details>
            <p className={`control-help${gridExportMessage ? "" : " sr-only"}`} role="status" aria-live="polite" aria-atomic="true">{gridExportMessage}</p>
            <p className={`control-help${htmlExportMessage ? "" : " sr-only"}`} role="status" aria-live="polite" aria-atomic="true">{htmlExportMessage}</p>
            {!persistState && <a className="icon-text-link builder-maker-link" href={puzzle.sharePath}><ArrowUpRight size={16} aria-hidden="true" />Open in maker to save</a>}
          </section>
          <div className="sr-only" aria-live="polite">
            {puzzle.placed.length} words placed. {puzzle.excluded.length} words excluded. {Array.from(placedLabels).length} unique placed answers.
          </div>
          </> : <p role={requestError ? "alert" : "status"}>{requestError ?? "Updating puzzle settings…"} Correct the settings above to preview, play, share, print, or export.</p>}
          </PuzzleUtilities> : <p role={requestError ? "alert" : "status"}>{requestError ?? "Updating puzzle settings…"} Correct the settings above to preview, play, share, print, or export.</p>}
        </div>
      </div>
    </section>
  );
}
