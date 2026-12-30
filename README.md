# ReedAi

ReedAi is a private, local text-to-speech desktop app. Select text in any application, press a global shortcut, and hear it read aloud in a natural Kokoro voice — without sending text to the cloud.

The desktop app lives in `apps/exeApp` (Electron + React + TypeScript). It includes:

- Global shortcut capture with keycap-style recording UI (`speak`, `skip back -5s`, `skip forward +5s`). Supports modifier combinations, `Alt` shortcuts, and `F1`–`F24` keys; conflicts are checked with Electron's `globalShortcut`, and `Ctrl+C` is reserved for normal copying.
- System-wide selected-text capture through clipboard copy and restore (`Ctrl+C` simulated by a native keyboard helper on Windows). Held modifiers are released before copying so browser inspect shortcuts (such as `Ctrl+Shift+C`) are not triggered, and the previous clipboard is restored afterward.
- A floating, always-on-top playback badge with a right-to-left scrolling waveform scrubber, play/pause, skip ±5s, close, and keyboard controls (`Space`, `←`, `→`, `Esc`). The transparent area around the badge is click-through so content underneath remains clickable.
- Local speech generation through a self-managed **Kokoro-FastAPI v0.11.0** runtime (no Docker, no manual terminal, no system Python).
- Language selection (English/Hindi), custom voice-category dropdown (Female/Male), voice preview, timer display, badge position, history limit, and launch-at-login settings.
- Speech history in a scrollable panel with on-demand audio playback in the same floating badge.
- System tray residency with close-to-tray, single-instance focus, and clean engine shutdown on quit.

## Requirements

- Windows 10/11 x64 (the native keyboard capture helper and bundled Python runtime are Windows-only; other platforms build but automatic selection capture is unavailable).
- Node.js 20+ and npm (packaging scripts run Forge under Node 22 automatically).
- Internet access on first setup to download the pinned runtime and model (~330 MB model plus Python, packages, and CPU PyTorch).
- No Docker, no separately installed Python, and no external TTS service are required.

## Development

From the repository root:

```sh
npm install
npm run start -w exeapp
```

Other useful commands:

```sh
npm run check-types -w exeapp
npm run lint -w exeapp
npm run package -w exeapp   # package to apps/exeApp/out/ReedAi-win32-x64
npm run make -w exeapp      # package + build NSIS installer in apps/exeApp/out/make
```

`package` and `make` intentionally run the Electron Forge CLI through `npx -y node@22 ...`; newer local Node versions can hit an `extract-zip` bug in Forge packaging.

## First run

1. Open ReedAi. The setup window shows the settings panel and history panel.
2. Under **Kokoro engine**, click **Download Kokoro**. ReedAi downloads and verifies the pinned runtime, installs the CPU dependencies, fetches the model files with SHA-256 verification, and starts the local engine at `http://127.0.0.1:8880`. The Download button shows progress and can be cancelled; TTS stays disabled until the engine reports **Ready**.
3. Record a **Shortcut** (for example `Ctrl+Alt+S`) and, optionally, **Skip back** and **Skip forward** shortcuts. Recording requires at least one modifier, locks the pressed combination while saving, supports `Esc`/blur to cancel, and rejects conflicts with other ReedAi actions or other applications.
4. Optionally choose English or Hindi and pick a Female/Male voice category from the custom selector (preview plays in the floating badge), adjust timer display, badge position, history limit, and startup behavior.
5. In any app, select text and press the speak shortcut. ReedAi captures the selection, synthesizes WAV audio locally, saves it to history (when enabled), and plays it in the floating badge.

Closing the setup window hides it to the system tray; use the tray menu to reopen ReedAi or quit. Quitting stops the Kokoro server cleanly.

## Runtime layout

The runtime lives outside the source tree by default in `%LOCALAPPDATA%\ReedAi\kokoro`, or wherever you point the folder picker (**Change** next to the Kokoro install path). Resolution order is: `REEDAI_KOKORO_DIR` environment override → saved `kokoroPath` setting (if writable) → legacy `kokoro/` beside the app/executable (if present and writable) → `%LOCALAPPDATA%\ReedAi\kokoro`.

```text
<kokoro root>/
├─ python/                  # standalone CPython 3.12.16 (pinned + SHA-256)
├─ .venv/                   # virtual environment with torch CPU + Kokoro-FastAPI deps
│  └─ .reedai-deps.json     # dependency marker
├─ Kokoro-FastAPI/          # upstream v0.11.0 source (voice packs under api/src/voices/v1_0)
├─ models/
│  ├─ v1_0/kokoro-v1_0.pth  # pinned model weights (~327 MB, SHA-256 verified)
│  ├─ v1_0/config.json
│  └─ .ready                # written after model + import verification
├─ logs/
│  ├─ install.log           # install/verification/process lifecycle trail
│  ├─ server.log            # uvicorn stdout/stderr (rotated at 5 MB)
│  └─ runtime.json          # PID/port of the ReedAi-owned engine
└─ downloads/               # cached archives used during installation
```

The engine is started with the virtual environment's Python:
`<root>/.venv/Scripts/python.exe -m uvicorn api.src.main:app --host 127.0.0.1 --port 8880`.
ReedAi verifies server identity through `/health` and `/v1/audio/voices` before adopting an already-running server, waits up to 180 seconds for startup, restarts crashes with exponential backoff (up to 5 times), and refuses to reuse an unrelated process already bound to port 8880.

Settings live in `%APPDATA%\ReedAi\settings.json`. History (when enabled) is stored in `%APPDATA%\ReedAi\history\` (`history.json` plus `audio/*.wav`). Setting history to **Off** removes stored entries/audio and prevents any new history writes; lowering the limit trims the oldest entries immediately.

## Troubleshooting

- **Download is slow or fails** — the model comes from Hugging Face with a GitHub release fallback; setup verifies exact file sizes and SHA-256 hashes before marking it ready. Re-run **Download Kokoro** to retry; incomplete files are not accepted. Check `logs/install.log` for the failing stage.
- **Port 8880 already in use** — close the other application using `127.0.0.1:8880` and retry. ReedAi only replaces a stale process recorded in its own `logs/runtime.json`.
- **Engine does not become ready** — inspect `logs/server.log` and `logs/install.log`. The first start loads the model and can take 15–30 seconds on CPU. If the engine exits repeatedly, the setup panel shows an error; retry after checking the log tail.
- **Install dependency failure on Windows** — ReedAi patches the upstream `pyproject.toml` in its private copy to request `misaki[en,ko,zh]` instead of `misaki[en,ja,ko,zh]` so `pyopenjtalk` is not built from source. Japanese voices are therefore intentionally not offered. Re-downloading from a clean runtime restores this patched copy.
- **Shortcut does nothing** — confirm the shortcut was saved without an inline conflict error, check that another app has not claimed it, and make sure ReedAi is still running in the tray. Hardware `Fn` keys cannot be bound by Electron; use a combination or `F1`–`F24` instead. Skip-back/skip-forward shortcuts only act while the floating badge is showing active playback.
- **Selection capture fails** — automatic capture is Windows-only and simulates `Ctrl+C` in the focused app. Some elevated windows or apps that block copy cannot be captured; copy the text and use the tray's **Speak selected text** action as a fallback. The previous clipboard is restored after capture; if another app locks the clipboard, ReedAi may briefly log a restore warning.
- **No sound / module errors** — check that the badge is not muted, the selected language/voice category exists in `/v1/audio/voices`, and `server.log` shows no synthesis error. A model that fails verification must be re-downloaded.

## Known limitations

- Windows-first: automatic selected-text capture and the bundled Python runtime are implemented for Windows x64; the native keyboard helper is not packaged for macOS/Linux.
- Hardware `Fn` keys are not exposed to Electron's global shortcut API; use `Alt`/`Ctrl`/`Shift`/`Win` combinations or `F1`–`F24`. Reserved system shortcuts and shortcuts already claimed by other apps are rejected inline.
- CPU-only PyTorch runtime (`USE_GPU=false`); first synthesis after engine start is slower while the model warms up.
- English and Hindi voice categories only (Female/Male per language); Japanese and other language packs are omitted to avoid building extra native dependencies.
- Single fixed model (Kokoro-82M v1.0) and fixed speed (`1.0`); no custom server port or GPU selection in the UI.
- No auto-updater, cloud sync, or telemetry; history is local and bounded by the selected limit (Off / 25 / 50 / 100, normalized up to 500 in settings).
- One active playback badge at a time; starting a new speech request or history preview replaces the current one.
