# ChatGPT Quick Overlay (Electron)

A small frameless overlay app for Linux (X11) that shows `https://chatgpt.com` in an always-on-top window. It starts hidden, can be toggled via a global shortcut (default: `Ctrl+Space`), and shows once on first launch so you can log in.

## Features
- Quick overlay window for ChatGPT (optimized for Linux Mint / X11).
- Frameless, always-on-top, toggled with a global shortcut (`Ctrl+Space`).
- Small semi-transparent drag bar at the top to move the window.
- Autostart via `.desktop` file or a systemd user service.

## Requirements
- Node.js and npm installed.
- Tested on Linux Mint / X11 (under Wayland, global shortcuts may be limited or behave differently).

## Installation
```bash
npm install
```

## Run
```bash
npm start
```
On first launch, the window will show once so you can log in. After that, you control it via the global shortcut.

## Usage
- Global shortcut: `Ctrl+Space` toggles the window (show/hide) and focuses it.
- The window is frameless, always on top, and hidden from the taskbar.
- A small bar at the top of the window is draggable, so you can move the overlay.

## Customization
- **Shortcut**: Change the value of `SHORTCUT` in `main.js` (e.g. `CommandOrControl+Shift+X`).
- **Window size**: Change `width`/`height` in the `BrowserWindow` options in `main.js`.
- **Start URL**: Change the value of `START_URL` in `main.js`.

## Autostart with `.desktop` (simple way)
1. Edit `chatgpt-quick.desktop` and set the correct path in the `Exec=` line, for example:  
   `Exec=/usr/bin/env bash -lc "cd /home/<USER>/Projekte/Eigenentwicklungen/Chatgpt_app && npm start"`
2. Copy the file to your autostart folder:
   ```bash
   mkdir -p ~/.config/autostart
   cp chatgpt-quick.desktop ~/.config/autostart/
   ```

This will start the app automatically after login without needing a visible terminal.

## Autostart via systemd user service (more robust, no terminal)
1. Edit `chatgpt-quick.service` and replace `<FULL_PATH_TO_PROJECT>` with your project path, e.g.  
   `/home/<USER>/Projekte/Eigenentwicklungen/Chatgpt_app`.
2. Copy the service file to your user systemd directory:
   ```bash
   mkdir -p ~/.config/systemd/user
   cp chatgpt-quick.service ~/.config/systemd/user/
   ```
3. Reload and enable the service:
   ```bash
   systemctl --user daemon-reload
   systemctl --user enable --now chatgpt-quick.service
   ```
4. Check the status:
   ```bash
   systemctl --user status chatgpt-quick.service
   ```

Notes:
- If `DISPLAY` is not set automatically, uncomment and adjust the `Environment=` lines in `chatgpt-quick.service` (e.g. `DISPLAY=:0`, `XAUTHORITY=/home/<USER>/.Xauthority`).
- If you use the systemd service, remove or disable the `.desktop` autostart entry to avoid starting the app twice.

## GitHub / Publishing the project
1. Initialize git:
   ```bash
   git init
   git add .
   git commit -m "Initial ChatGPT quick overlay"
   ```
2. Create a new repository on GitHub (e.g. `chatgpt-quick-overlay`) and add it as a remote:
   ```bash
   git remote add origin git@github.com:<USER>/chatgpt-quick-overlay.git
   git push -u origin main
   ```

## License
This project uses the MIT license (see `LICENSE`). You can use, modify and redistribute this tool as long as the license text is preserved.

## Notes about login and environment
- Login on `chatgpt.com` inside the app behaves like in a regular browser. Electron stores cookies/session data in `~/.config/chatgpt-quick-overlay/` (or similar, based on the app name).
- As long as you don’t clear this profile directory (or run cleaning tools that wipe it), your login should persist across restarts.
- Technically, this app is just a slim browser pointing to `https://chatgpt.com`.
- Under other desktop environments or Wayland, global shortcuts may differ or be restricted; this setup is primarily tuned for Linux Mint with X11.
