<p align="center">
  <img src="assets/logo.svg" width="96" alt="HotKit logo">
</p>

<h1 align="center">HotKit</h1>

<p align="center">
  The flow kit: light, handy, your way. For macOS and Windows.
</p>

<p align="center">
  <b>English</b> · <a href="README.zh-CN.md">简体中文</a> ·
  <a href="https://hotkit.app">Website</a> ·
  <a href="https://github.com/obroom/hotkit/releases">Download</a>
</p>

---

![Annotating a screenshot in HotKit, Mac version](assets/shot-en.jpg)

## Highlights

- **Shortcuts** — put built-in actions on any key: snap, centre or pin windows, move them to another display,
  launch apps, send keys, control media and volume, copy the paths of selected files. Left and right modifiers
  and mouse side buttons are supported, and any shortcut can be limited to the apps you choose.
- **Screenshots and recording** — HotKit frames the button, panel or window under the pointer. Every mark you draw
  can be adjusted afterwards. Scroll to capture a long page, read the text, translate it in place, pin the picture
  to the desktop, or record the area as MP4 or GIF.
- **Clipboard history** — text, images and files, with search and favourites; items copied in a row can be pasted
  one after another. Paired computers can share the clipboard, Mac and Windows included, encrypted and only over
  your local network. Sharing is off until you turn it on.
- **Mouse and trackpad** — hold the right button and draw: 22 gestures, each with its own action. Hold a modifier
  to drag or resize windows. On a Mac you can also swipe a title bar with two fingers to arrange the window, and
  give three- and four-finger taps an action.
- **Key actions** — separate tap, double-tap and hold actions on a single key.
- **Text actions** — select text and a bar appears next to it: translate, search, polish, make a QR code, or hand it
  to your own script. Translation uses Google Translate or your own AI service.
- **Text expansion** — type a short trigger and get the full text, with variables such as the date or clipboard.
- **Quick launcher** — apps, files and websites in groups. Drag things in, or type to find any installed app.
- **Browser routing** — open links in a chosen browser or profile, by address or by the app the link came from.
- **Presenting** — highlight the pointer, show the keys you press, draw on the screen.
- **More** — a list of every shortcut that works right now, an input method per app, folder jumps in open and save
  dialogs, sticky notes, a colour picker, a list of ports in use. Mac only: a window picker. Windows only: a file
  preview window and a tool that releases locked files.
- **Scripts** — write your own actions in JavaScript, or AppleScript on a Mac. You can also copy a guide from the
  settings and let your AI write them.

Everything is set up in the settings window, can be turned on or off individually, and takes effect right away.

## Download

Get HotKit from **[hotkit.app](https://hotkit.app)** or **[Releases](https://github.com/obroom/hotkit/releases)**.

| | Mac | Windows |
|---|---|---|
| System | macOS 26 or later, Apple silicon | Windows 10 / 11, x64 |
| Install | Open `HotKit-<version>.dmg` and drag HotKit to Applications | A single `HotKit.exe`, no installer. Windows may say "Windows protected your PC" the first time: click More info, then Run anyway |
| Settings | `~/Library/Application Support/HotKit/` | `%APPDATA%\HotKit\` |

The first time you run it on a Mac, HotKit walks you through two system permissions, Accessibility and Input
Monitoring: it needs them to hear your shortcuts and move windows.
Both versions check for updates and tell you when a new one is out.

## Pricing

- **Free 30-day trial** — in the app, open Settings › About and click "Start 30-day free trial". Every feature is included;
  no card, no account.
- **One-time licence, US$49** (launch price **US$29** until February 28, 2027) — one licence covers **2 computers**, Windows or Mac, and includes future updates.
  Personal and commercial use cost the same. Licence holders get **email support**.
- After the trial ends, or without an active licence, shortcuts and the other features stop working; the settings
  window and activation stay available, and items already in your clipboard history can still be viewed and pasted.
- Activating or starting a trial contacts our licence server **once**; after that the licence is checked offline.
  (The update check is separate, sends no personal data and can be turned off.)

The [LICENSE](LICENSE) defines these terms precisely. Buy at [hotkit.app](https://hotkit.app).

## Documentation

- [How to use HotKit](https://hotkit.app/docs) — setup, default shortcuts and how-tos, for Mac and Windows

The two below are in Chinese and cover the Windows version. Script functions on a Mac differ slightly;
Settings › General › JS Scripts lists the ones available there.

- [User manual](docs/用户手册.md)
- [JavaScript scripting](docs/JS脚本.md) — API, examples, using third-party libraries

## Scripts

[`scripts/`](scripts) holds ready-to-use example scripts for Windows. Put a `.js` file in `%APPDATA%\HotKit\scripts\`,
then pick "Run JS script" in a hotkey or text action and enter the file name.

`scripts/hotkit.d.ts` declares the scripting API: copy it into your scripts folder and VS Code will autocomplete
and type-check your scripts.

Pull requests sharing your scripts are welcome.

## Feedback

Bug reports and feature requests: [Issues](https://github.com/obroom/hotkit/issues).
Licensing: [support@hotkit.app](mailto:support@hotkit.app).

This repository carries releases, documentation and example scripts only. The source code is not published.

## License

HotKit is proprietary software with a free 30-day trial; continued use requires a licence.
See [LICENSE](LICENSE).
