// hotkit script API type definitions.
//
// 把本文件放到你写 .js 脚本的目录, VS Code 会自动智能提示 + 类型检查。
// hotkit 嵌入的是 boa_engine (纯 Rust JS, ES2020 大部分), 支持
// const / let / arrow fn / destructuring / Promise / async-await /
// 标准 String / Array / Math / Date / JSON / RegExp。
//
// **没有**:
//   - Node.js 的 fs / process / require
//   - 浏览器的 window / document / fetch
//   - setTimeout / setInterval (本 MVP 暂未提供)
//
// 脚本能做的就是下面列出的 19 个 host API + 标准 ES。

declare global {
  // ────────────────────────── 文本动作上下文 ──────────────────────────
  // 仅当脚本从"文本动作"菜单触发时这两个全局有值; 走 hotkey 直接
  // run_script(file.js) 时两个都是空字符串 ""。

  /**
   * 当前选中文本。从"文本动作"菜单触发时, hotkit 会先捕获选区再调用
   * 脚本, `selected_text` 就是这块文本。从普通快捷键直接调脚本时为 ""。
   * @example let url = selected_text.trim();
   */
  const selected_text: string;

  /**
   * 当前 entry 在 GUI 里配置的 param 字段。让同一个脚本被不同 entry
   * 复用 (典型场景: 多 GitHub 账号每个 entry 传不同 alias)。未配置 / hotkey
   * 触发时为 ""。
   * @example let alias = script_param || "default";
   */
  const script_param: string;

  // ────────────────────────── 模块加载 ──────────────────────────

  /**
   * 从 scripts 目录读一个 .js 文件, 在当前 Context eval。等价于把那个
   * 文件的代码直接拼到调用处, 任何全局变量都可见。
   *
   * 典型用法: 把 single-file 库 (lodash.min.js / dayjs.min.js) 放到
   * scripts/lib/, 然后 `load("lib/lodash.min.js")` 引入, 之后用 `_`。
   *
   * 限制:
   * - 路径必须在 scripts/ 之下 (拒绝绝对路径 / `..`)
   * - 库**不能依赖** window / document (我们有自己的 fetch, 但没 DOM)
   * - 库**不能依赖** require / process / fs (没 Node)
   * - UMD 写得好的会自动 fallback 到全局, 能用
   *
   * @example load("lib/lodash.min.js"); let g = _.groupBy(items, "k");
   */
  function load(file: string): void;

  // ────────────────────────── 网络 (fetch) ──────────────────────────

  /** fetch 返回结构 */
  interface FetchResponse {
    /** HTTP 状态码, 如 200 / 404 / 500 */
    status: number;
    /** 响应体 (字符串)。JSON 自己 JSON.parse */
    body: string;
    /** 响应头 (键全小写)。如 `headers["content-type"]` */
    headers: { [name: string]: string };
  }

  /** fetch 的可选项 */
  interface FetchOptions {
    /** "GET" (默认) / "POST" / "PUT" / "DELETE" / "PATCH" / "HEAD" */
    method?: string;
    /** 自定义头, 如 { "Authorization": "Bearer xxx" } */
    headers?: { [name: string]: string };
    /** 请求体字符串 (POST/PUT/PATCH 用)。要发 JSON 自己 JSON.stringify */
    body?: string;
    /** 超时毫秒, 默认 30000 (30s) */
    timeout?: number;
  }

  /**
   * 同步 HTTP 请求。跑在 worker 线程, 不阻塞主线程 hotkey / 鼠标响应,
   * 但**阻塞当前脚本**直到响应回来 (或超时 throw)。失败时 throw,
   * 用 try/catch 拿错误。
   *
   * @example let r = fetch("https://api.github.com/repos/kookob/hotkit");
   *          toast("stars=" + JSON.parse(r.body).stargazers_count);
   *
   * @example fetch("https://api.example.com/x", {
   *            method: "POST",
   *            headers: { "Content-Type": "application/json" },
   *            body: JSON.stringify({ key: "value" }),
   *            timeout: 5000,
   *          });
   */
  function fetch(url: string, opts?: FetchOptions): FetchResponse;

  // ────────────────────────── 窗口 / 进程枚举 ──────────────────────────

  /** windows() / wait_window() 返回的窗口 */
  interface WindowInfo {
    /** Win32 HWND (数字, 可传给 activate) */
    hwnd: number;
    /** 窗口标题 */
    title: string;
    /** 拥有该窗口的 exe (小写), 如 "chrome.exe" */
    app: string;
    /** 窗口位置 + 大小 (虚拟屏坐标) */
    x: number; y: number; width: number; height: number;
  }

  /**
   * 列出当前桌面所有可见的顶层窗口 (有标题的)。一次性快照, 不持续监听。
   * @example let chromes = windows().filter(w => w.app === "chrome.exe");
   */
  function windows(): WindowInfo[];

  /** processes() 返回的每一项 */
  interface ProcessInfo {
    pid: number;
    /** 进程名 (含 .exe 后缀, 大小写跟系统返回一致) */
    name: string;
    parent_pid: number;
  }

  /**
   * 列出当前系统所有进程。一次性快照, ~10-50ms。
   * @example if (processes().some(p => p.name.toLowerCase() === "obs64.exe")) toast("OBS running");
   */
  function processes(): ProcessInfo[];

  // ────────────────────────── 截图 ──────────────────────────

  /** screenshot 接受的矩形 */
  interface ScreenshotRect {
    x: number; y: number; width: number; height: number;
  }

  /**
   * 截图到**剪贴板** (CF_BITMAP) — 之后可在任何接受位图粘贴的地方 ^v
   * (聊天软件 / Word / 画图 / 图像编辑器)。
   *
   * `rect` 不传 = 整个虚拟屏 (含所有显示器)。坐标用虚拟屏坐标。
   * 返回 true 写剪贴板成功。
   *
   * @example screenshot();                              // 全屏 → 剪贴板
   * @example screenshot({ x: 100, y: 100, width: 400, height: 300 });
   */
  function screenshot(rect?: ScreenshotRect): boolean;

  /**
   * 截图 + 直接返回 base64 编码的 PNG 字符串 — 用于 fetch() 上传图片 (Imgur,
   * 图床, 自家 API)。不走剪贴板, 不写磁盘。失败返回空字符串。
   *
   * @example let png = screenshot_base64();
   *          fetch("https://api.imgur.com/3/image", {
   *              method: "POST",
   *              headers: { "Authorization": "Client-ID xxx",
   *                         "Content-Type": "application/x-www-form-urlencoded" },
   *              body: "image=" + encodeURIComponent(png) + "&type=base64",
   *          });
   */
  function screenshot_base64(rect?: ScreenshotRect): string;

  // ────────────────────────── 二进制文件读 ──────────────────────────

  /**
   * 读 scripts 目录下任意文件的字节, 返回 base64 字符串。给文件上传场景:
   * 本地 PNG / ZIP / PDF / 任何二进制 → base64 → fetch POST。
   *
   * 路径校验跟 read_file 一致 (限 scripts/ 下, 拒绝绝对路径 / `..`)。
   * 失败返回空字符串。
   *
   * @example let b64 = read_file_binary("avatar.png");
   *          if (b64) fetch(...);
   */
  function read_file_binary(name: string): string;

  // ────────────────────────── 通知 ──────────────────────────

  /**
   * 屏幕中央弹一个单行 toast 通知 (~2.5s 自动消失)。
   * @example toast("已复制 " + clipboard_get().length + " 字符");
   */
  function toast(message: string): void;

  /**
   * 两行 toast: 顶行 title (主消息), 第二行 body (dimmer 副文本)。
   * body 为空字符串时跟 toast 一样。
   * @example notify("Done", "处理了 " + n + " 条记录");
   */
  function notify(title: string, body: string): void;

  /**
   * 弹原生 Yes/No 对话框。返回 true (用户点是) / false。
   * **注意**: 这是模态对话框, 会阻塞 hotkit 直到用户响应。
   * @example if (confirm("继续吗?")) { send_keys("^v"); }
   */
  function confirm(message: string): boolean;

  /**
   * 写一行 INFO 到 hotkit.log (适合调试, 不打扰用户)。
   * @example log("foreground = " + foreground_app());
   */
  function log(message: string): void;

  // ────────────────────────── 时间控制 ──────────────────────────

  /**
   * 阻塞 `ms` 毫秒。最大 10000ms (10秒, 防脚本卡死 hotkit)。
   * @example sleep(200);    // 等 200ms
   */
  function sleep(ms: number): void;

  /**
   * 等到有匹配的窗口出现 (可见、有标题的顶层窗口), 返回最上面那个; 超时返回 null。
   * `query` 是 exe 名 (如 "notepad.exe") 或标题里的一段文字, 不分大小写。
   * `timeout_ms` 默认 5000。脚本在跑时按 Esc 会让它立刻停下。
   * @example run("notepad.exe", ""); let w = wait_window("notepad.exe");
   */
  function wait_window(query: string, timeout_ms?: number): WindowInfo | null;

  // ────────────────────────── 按键 / 剪贴板 ──────────────────────────

  /**
   * 注入按键序列, 走 hotkit 内部 keys_sender (跟快捷键 `send_keys` action
   * 同款 AHK 风格解析)。
   *
   * 修饰前缀作用于下一个 token: `^`=Ctrl `!`=Alt `+`=Shift `#`=Win。
   * 大括号内为按键名 (大小写不敏感)。
   *
   * @example send_keys("^c");                  // Ctrl+C
   * @example send_keys("{End}{Shift Down}{Home}{Shift Up}{Delete}");
   */
  function send_keys(sequence: string): void;

  /** 读当前剪贴板里的文本。剪贴板非文本 (图片 / 文件等) 时返回 ""。 */
  function clipboard_get(): string;

  /** 把字符串写进剪贴板。返回 true 写成功, false 剪贴板被占。 */
  function clipboard_set(text: string): boolean;

  // ────────────────────────── 鼠标 ──────────────────────────

  /** 当前光标位置 (虚拟屏坐标, 含多显示器)。 */
  function mouse_pos(): { x: number; y: number };

  /** 把光标移到指定坐标 (虚拟屏坐标)。 */
  function move_cursor(x: number, y: number): void;

  /** 注入鼠标点击。`button` 默认 "left"; 可选 "right" / "middle"。 */
  function mouse_click(button?: "left" | "right" | "middle"): void;

  // ────────────────────────── 窗口查询 ──────────────────────────

  /**
   * 当前前台窗口的 exe 文件名 (小写), 如 `"chrome.exe"`。无前台窗口时返回 ""。
   * @example if (foreground_app() === "chrome.exe") { send_keys("^l"); }
   */
  function foreground_app(): string;

  /** 当前前台窗口标题。 */
  function foreground_title(): string;

  /** 主显示器分辨率 (像素)。多显示器只返回主屏。 */
  function screen_size(): { width: number; height: number };

  // ────────────────────────── 窗口操作 ──────────────────────────

  /**
   * 把窗口切到前台 (最小化的先还原)。`target` 是 hwnd 数字, 或 wait_window 那样的查询串。
   * 返回它是否真的成了前台窗口; 往里发按键 / 点击之前先看这个返回值。
   * @example if (activate("notepad.exe")) { send_keys("^n"); }
   */
  function activate(target: number | string): boolean;

  // ────────────────────────── 进程 ──────────────────────────

  /**
   * 启动外部程序 (fire-and-forget, 不等返回)。`exe` 是可执行文件路径,
   * `args` 是命令行参数 (单字符串原样传入, 包含空格按需自己引用)。
   * 返回 true 表示已请求启动 (不代表程序退出码或最终成功)。
   * @example run("notepad.exe", "");
   * @example run("cmd", "/c echo hi > %TEMP%\\h.txt");
   */
  function run(exe: string, args: string): boolean;

  // ────────────────────────── 文件 (限脚本目录) ──────────────────────────

  /**
   * 读 scripts 目录下的文本文件。仅接受相对路径,
   * 不允许 `..` 或绝对路径越界。失败 (文件不存在 / 编码错) 时返回 ""。
   * @example let cfg = read_file("config.txt");
   */
  function read_file(name: string): string;

  /**
   * 写 scripts 目录下的文本文件。仅接受相对路径; 父目录会自动创建。
   * @example write_file("counters/done.txt", "" + (count + 1));
   */
  function write_file(name: string, content: string): boolean;

  // ────────────────────────── 持久 KV ──────────────────────────

  /**
   * 取 KV 字符串值; 不存在返回 ""。
   * **值只能是 string** — 要存对象/数组自己 JSON.stringify。
   * @example let s = kv_get("last_run"); if (!s) s = "0";
   */
  function kv_get(key: string): string;

  /**
   * 写 KV 字符串值, 持久到 `scripts/.kv.json`。
   * @example kv_set("count", "" + (Number(kv_get("count")) + 1));
   * @example kv_set("user", JSON.stringify({ name: "Alice", n: 42 }));
   */
  function kv_set(key: string, value: string): boolean;
}

export {};
