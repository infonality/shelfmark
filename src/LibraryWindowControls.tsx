import { useEffect, useMemo, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Icon } from "./ui";

const buttonClass = "grid h-7 w-7 place-items-center rounded-full text-slate-400 hover:bg-white/10 hover:text-slate-100";

function reportWindowError(error: unknown) {
  console.error("Shelfmark window control failed:", error);
}

export function LibraryWindowControls() {
  const window = useMemo(getCurrentWindow, []);
  const [maximized, setMaximized] = useState(false);
  const maximizeLabel = maximized ? "Restore window" : "Maximize window";

  useEffect(() => {
    let mounted = true;
    const update = () => window.isMaximized().then((value) => {
      if (mounted) setMaximized(value);
    }, reportWindowError);
    const listening = window.onResized(update).catch(reportWindowError);
    void update();
    return () => {
      mounted = false;
      void listening.then((unlisten) => unlisten?.());
    };
  }, [window]);

  return (
    <div className="flex h-8 shrink-0 items-center gap-1 px-3">
      <div className="h-full flex-1" data-tauri-drag-region="true" />
      <div className="flex shrink-0 gap-1" role="group" aria-label="Window controls">
        <button type="button" className={buttonClass} title="Minimize window" aria-label="Minimize window" onClick={() => window.minimize().catch(reportWindowError)}>
          <Icon name="minus" className="h-4 w-4" />
        </button>
        <button type="button" className={buttonClass} title={maximizeLabel} aria-label={maximizeLabel} onClick={() => window.toggleMaximize().catch(reportWindowError)}>
          <Icon name={maximized ? "restoreWindow" : "maximizeWindow"} className="h-4 w-4" />
        </button>
        <button type="button" className={buttonClass} title="Close window" aria-label="Close window" onClick={() => window.close().catch(reportWindowError)}>
          <Icon name="x" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
