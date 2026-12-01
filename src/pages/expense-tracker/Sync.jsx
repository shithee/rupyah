import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import jsQR from "jsqr";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  QrCode,
  ScanLine,
  Unlink,
} from "lucide-react";
import { useExpenses } from "./context/ExpenseContext";
import { useSync } from "./context/SyncContext";

function StepHeader({ n, children }) {
  return (
    <div className="mb-2.5 flex items-center gap-2">
      <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white dark:bg-white dark:text-ink">
        {n}
      </span>
      <span className="text-sm font-semibold text-ink dark:text-white">{children}</span>
    </div>
  );
}

// A device's pairing code, truncated and tap-to-copy — the raw text is long
// WebRTC session data, not something worth showing in full.
function CodeChip({ value }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="flex w-full items-center gap-3 rounded-xl bg-surface-muted dark:bg-key-dark px-3.5 py-3 text-left"
    >
      <span className="flex-1 truncate font-mono text-[11px] text-ink-soft">{value}</span>
      <span className="flex flex-shrink-0 items-center gap-1 text-xs font-semibold text-ink dark:text-white">
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}

function PasteField({ value, onChange, placeholder, disabled }) {
  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onChange(text);
    } catch {
      // clipboard read denied — user can still paste manually
    }
  }
  return (
    <div className="relative">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="h-20 w-full resize-none rounded-xl bg-surface-muted dark:bg-key-dark px-3 py-2.5 pr-16 font-mono text-[11px] leading-snug text-ink dark:text-white outline-none placeholder:font-sans placeholder:text-ink-soft disabled:opacity-50"
      />
      {!disabled && (
        <button
          onClick={pasteFromClipboard}
          className="absolute right-2 top-2 flex items-center gap-1 rounded-lg bg-white/80 dark:bg-black/40 px-2 py-1 text-[10px] font-semibold text-ink-soft"
        >
          <ClipboardPaste className="h-3 w-3" /> Paste
        </button>
      )}
    </div>
  );
}

function ChoiceButton({ icon: Icon, title, subtitle, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3.5 rounded-2xl border border-line dark:border-line-dark px-4 py-3.5 text-left hover:bg-surface-muted dark:hover:bg-key-dark"
    >
      <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-surface-muted dark:bg-key-dark">
        <Icon className="h-[18px] w-[18px] text-ink dark:text-white" strokeWidth={2} />
      </span>
      <span>
        <span className="block text-sm font-semibold text-ink dark:text-white">{title}</span>
        <span className="block text-xs text-ink-soft">{subtitle}</span>
      </span>
    </button>
  );
}

function ErrorNote({ children }) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
      <span>{children}</span>
    </div>
  );
}

function QrCanvas({ text }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && text) {
      QRCode.toCanvas(ref.current, text, { errorCorrectionLevel: "L", margin: 1, width: 220 }, () => {});
    }
  }, [text]);
  return (
    <div className="mb-3 flex justify-center rounded-xl bg-white p-3">
      <canvas ref={ref} />
    </div>
  );
}

// Live camera scan of a QR code into a target text field. Rendered inline in
// place of the paste box while active.
function Scanner({ onResult, onCancel }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [hint, setHint] = useState("Point the camera at the QR code");

  useEffect(() => {
    let raf;
    let stream;
    let cancelled = false;

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        const video = videoRef.current;
        video.srcObject = s;
        video.play();
        const tick = () => {
          const canvas = canvasRef.current;
          if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(img.data, img.width, img.height);
            if (code) {
              onResult(code.data);
              return;
            }
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      })
      .catch(() => setHint("Camera unavailable — cancel and paste the code instead."));

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onResult]);

  return (
    <div className="space-y-2">
      <video ref={videoRef} playsInline muted className="w-full rounded-xl bg-black" />
      <canvas ref={canvasRef} className="hidden" />
      <p className="text-center text-xs text-ink-soft">{hint}</p>
      <button
        onClick={onCancel}
        className="w-full rounded-xl bg-surface-muted dark:bg-key-dark py-2.5 text-xs font-semibold text-ink dark:text-white"
      >
        Cancel
      </button>
    </div>
  );
}

export default function Sync() {
  const navigate = useNavigate();
  const { expenses, categories } = useExpenses();
  const {
    mode,
    offerCode,
    answerCode,
    error,
    receivedAt,
    startOffer,
    beginAnswering,
    generateAnswer,
    connectWithAnswer,
    reset,
  } = useSync();

  const [offerInput, setOfferInput] = useState("");
  const [answerInput, setAnswerInput] = useState("");
  const [scanTarget, setScanTarget] = useState(null); // null | "offer" | "answer"

  return (
    <div className="fixed inset-0 z-20 flex flex-col overflow-y-auto bg-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] dark:bg-black lg:static lg:z-auto lg:flex-none lg:bg-transparent lg:p-0 lg:dark:bg-transparent">
      <div className="flex items-center gap-2 px-4 pt-4 lg:px-0 lg:pt-0">
        <button
          onClick={() => navigate(-1)}
          className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-black/5 dark:hover:bg-white/5"
        >
          <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={2} />
        </button>
        <h1 className="text-lg font-bold text-ink dark:text-white">Sync devices</h1>
      </div>

      <div className="space-y-6 px-5 py-5 lg:px-0">
        <p className="text-sm text-ink-soft">
          Keep your expenses the same on every device — no account, nothing in the cloud. Your
          data travels straight from one device to the other.
        </p>

        {mode === "connected" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 rounded-xl bg-emerald-500/10 px-4 py-3">
              <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-500" />
              <div>
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">Connected</p>
                <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80">
                  {expenses.length} expense{expenses.length === 1 ? "" : "s"} · {categories.length} categor
                  {categories.length === 1 ? "y" : "ies"}
                  {receivedAt && " · just updated"}
                </p>
              </div>
            </div>
            <p className="text-xs text-ink-soft">
              Changes sync instantly in the background. Keep this tab open to stay connected.
            </p>
            <button
              onClick={reset}
              className="flex w-full items-center justify-center gap-1.5 py-2 text-sm font-semibold text-red-500"
            >
              <Unlink className="h-3.5 w-3.5" /> Disconnect
            </button>
          </div>
        )}

        {mode === "choice" && (
          <div className="space-y-3">
            <ChoiceButton
              icon={QrCode}
              title="Show a pairing code"
              subtitle="Let your other device scan or copy it"
              onClick={startOffer}
            />
            <ChoiceButton
              icon={ScanLine}
              title="Scan a pairing code"
              subtitle="From a device that's already showing one"
              onClick={beginAnswering}
            />
          </div>
        )}

        {mode === "offering" && (
          <div className="space-y-5">
            <div>
              <StepHeader n={1}>Show this to your other device</StepHeader>
              <QrCanvas text={offerCode} />
              <CodeChip value={offerCode} />
            </div>

            <div>
              <StepHeader n={2}>Enter the code it gives you back</StepHeader>
              {scanTarget === "answer" ? (
                <Scanner
                  onResult={(text) => {
                    setAnswerInput(text);
                    setScanTarget(null);
                  }}
                  onCancel={() => setScanTarget(null)}
                />
              ) : (
                <>
                  <PasteField
                    value={answerInput}
                    onChange={setAnswerInput}
                    placeholder="Paste the code from the other device"
                  />
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => setScanTarget("answer")}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-surface-muted dark:bg-key-dark py-2.5 text-xs font-semibold text-ink dark:text-white"
                    >
                      <ScanLine className="h-3.5 w-3.5" /> Scan instead
                    </button>
                    <button
                      onClick={() => connectWithAnswer(answerInput)}
                      disabled={!answerInput.trim()}
                      className="flex-1 rounded-xl bg-ink py-2.5 text-xs font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-ink"
                    >
                      Connect
                    </button>
                  </div>
                </>
              )}
            </div>
            {error && <ErrorNote>{error}</ErrorNote>}
            <button onClick={reset} className="w-full py-2 text-sm font-semibold text-ink-soft">
              Cancel
            </button>
          </div>
        )}

        {mode === "answering" && (
          <div className="space-y-5">
            <div>
              <StepHeader n={1}>Scan or paste their code</StepHeader>
              {scanTarget === "offer" ? (
                <Scanner
                  onResult={(text) => {
                    setOfferInput(text);
                    setScanTarget(null);
                    generateAnswer(text);
                  }}
                  onCancel={() => setScanTarget(null)}
                />
              ) : (
                <>
                  <PasteField
                    value={offerInput}
                    onChange={setOfferInput}
                    placeholder="Paste the code from the other device"
                    disabled={Boolean(answerCode)}
                  />
                  {!answerCode && (
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => setScanTarget("offer")}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-surface-muted dark:bg-key-dark py-2.5 text-xs font-semibold text-ink dark:text-white"
                      >
                        <ScanLine className="h-3.5 w-3.5" /> Scan instead
                      </button>
                      <button
                        onClick={() => generateAnswer(offerInput)}
                        disabled={!offerInput.trim()}
                        className="flex-1 rounded-xl bg-ink py-2.5 text-xs font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-ink"
                      >
                        Continue
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {answerCode && (
              <div>
                <StepHeader n={2}>Show this back to finish pairing</StepHeader>
                <QrCanvas text={answerCode} />
                <CodeChip value={answerCode} />
              </div>
            )}
            {error && <ErrorNote>{error}</ErrorNote>}
            <button onClick={reset} className="w-full py-2 text-sm font-semibold text-ink-soft">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
