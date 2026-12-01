import { useEffect, useState } from "react";
import { Share2, X } from "lucide-react";
import { readJSON, writeJSON } from "../../../lib/storage";

const DISMISS_KEY = "rupah:install-hint-dismissed";

// iOS has no beforeinstallprompt API — Safari (and only Safari; Chrome/Firefox
// on iOS have their own, different "add to home screen" flows) never offers an
// automatic install button, so this is the one way to point users at it.
function isIOSSafari() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  const isOtherIOSBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|mercury/i.test(ua);
  return isIOS && !isOtherIOSBrowser;
}

function isStandalone() {
  return (
    ("standalone" in window.navigator && window.navigator.standalone) ||
    window.matchMedia("(display-mode: standalone)").matches
  );
}

export default function IOSInstallHint() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (readJSON(DISMISS_KEY, false)) return;
    if (isIOSSafari() && !isStandalone()) setVisible(true);
  }, []);

  if (!visible) return null;

  function dismiss() {
    writeJSON(DISMISS_KEY, true);
    setVisible(false);
  }

  return (
    <div className="mx-5 mb-3 flex items-center gap-2.5 rounded-xl bg-surface-muted px-3.5 py-2.5 text-xs text-ink dark:bg-key-dark dark:text-white lg:hidden">
      <Share2 className="h-4 w-4 flex-shrink-0 text-ink-soft" strokeWidth={2} />
      <p className="flex-1">
        Install Rupah: tap <span className="font-semibold">Share</span>, then{" "}
        <span className="font-semibold">Add to Home Screen</span>.
      </p>
      <button
        onClick={dismiss}
        aria-label="Dismiss"
        className="grid h-6 w-6 flex-shrink-0 place-items-center rounded-full text-ink-soft hover:bg-black/5 dark:hover:bg-white/10"
      >
        <X className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </div>
  );
}
