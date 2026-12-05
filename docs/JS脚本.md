# JS 脚本

HotKit 内置 JavaScript 引擎 (支持 ES2020 大部分语法), 让你写 JS 脚本扩展 HotKit。
脚本**不用重启**: 改完存盘, 下次按键就生效。

## 快速上手

1. 找到脚本目录: `%APPDATA%\HotKit\scripts\` (Win+R 粘贴回车就能打开)。第一次运行任意 `run_script` 动作时 hotkit 会自动建出来
2. 新建 `hello.js`，写一行:
   ```js
   toast("Hello from JS");
   ```
3. 打开 hotkit 设置 → 热键 tab → 新建
   - 快捷键: 任选, 如 `Ctrl+Alt+H`
   - 动作: 「运行 JS 脚本」(在「其他」分类底下)
   - 参数: `hello.js`
4. 保存, 按下你的快捷键 → toast 弹出

智能提示: 把仓库里的 [`scripts/hotkit.d.ts`](../scripts/hotkit.d.ts) 复制到脚本目录 (或用 `jsconfig.json` 引用),
VS Code 会自动补全 26 个 API + 类型检查。

## 运行模型 (重要)

理解这一节能省掉很多 "为什么内存会涨 / 为什么 hotkit 不卡" 之类的疑问:

- **每次触发都在后台单独运行**, 快捷键、鼠标手势、文本扩展照常响应, 脚本跑得再久也不会卡住 HotKit
- **栈空间足够大**, 加载 lodash 这类大库没问题
- **脚本跑完后还会停留约 3.5 秒**, 让脚本弹出的 toast / 通知窗口能正常显示完再消失
- **跑完即全部释放**, 内存回到原来水平, 脚本不长期占用资源
- **可以并发**: 快速连按几个脚本快捷键, 它们各自独立运行, 互不干扰; toast 同一时间只显示一个, 所以只看到最后那个
- **脚本出错不影响 HotKit**: 只会弹 toast 报错
- **按 Esc 停止**: 脚本在跑时按一下 Esc, 它在下一次等待 / 发按键 / 动鼠标 / 切窗口时停下, 提示「脚本已停止」。Esc 本身照常发给当前程序; 纯计算的死循环停不了

性能影响 (实测):
- 不跑脚本: 跟没有脚本功能时一样, 启动后 ~2.5MB 私有内存, 闲时 CPU 0%
- 跑短脚本 (`toast("hi")`): 触发瞬间 内存 +3-5MB, 5 秒后回基线
- 跑 lodash 大库: 触发瞬间 内存 +10-15MB, 5 秒后回基线

## API 速查 (28 个 + 2 个上下文全局)

### 通知

| API | 用途 | 示例 |
|---|---|---|
| `toast(msg)` | 单行 toast (~2.5s 消失) | `toast("done");` |
| `notify(title, body)` | 双行 toast (顶行大字, 副行 dimmer) | `notify("OK", "处理 " + n);` |
| `confirm(msg)` | 原生 Yes/No 对话框 (模态阻塞) | `if (confirm("继续?")) {...}` |
| `log(msg)` | 写一行到 HotKit.log (不打扰用户) | `log("fg = " + foreground_app());` |

⚠️ **toast 单实例**: 任一时刻只有一条 toast 在屏幕上。**新调用直接替掉旧的** (设计如此, 防多 toast 堆叠)。要连续两条需中间 `sleep(2600)` 等第一条自销, 或合并到一条 `notify`。

### 时间控制

| API | 用途 |
|---|---|
| `sleep(ms)` | 阻塞等待, 最大 10000ms |
| `wait_window(query, timeout_ms?)` | 等到有匹配的窗口出现并返回它 (同 `windows()` 的一项), 超时返回 `null`; 默认等 5000ms。`query` 是 exe 名 (如 `"notepad.exe"`) 或标题里的一段文字, 不分大小写 |

### 按键 / 剪贴板

| API | 用途 |
|---|---|
| `send_keys(seq)` | 注入按键 (AHK 风格) |
| `clipboard_get()` | 读剪贴板文本 |
| `clipboard_set(s)` | 写剪贴板 |

### 鼠标

| API | 用途 |
|---|---|
| `mouse_pos()` | 当前光标位置 → `{x, y}` |
| `move_cursor(x, y)` | 移光标到 (x, y) |
| `mouse_click(button?)` | 点击 ("left"/"right"/"middle"，默认 left) |

### 窗口查询

| API | 用途 |
|---|---|
| `foreground_app()` | 前台 exe 名 (小写) |
| `foreground_title()` | 前台窗口标题 |
| `screen_size()` | 主屏分辨率 → `{width, height}` |

### 窗口操作

| API | 用途 |
|---|---|
| `activate(target)` | 把窗口切到前台 (最小化的先还原), 返回是否成功。`target` 是 `hwnd` 数字, 或 `wait_window` 那样的查询串 |

### 进程

| API | 用途 |
|---|---|
| `run(exe, args)` | 启动外部程序 (fire-and-forget) |

### 文件 (限 scripts 目录)

| API | 用途 |
|---|---|
| `read_file(name)` | 读文本文件 |
| `write_file(name, content)` | 写文本文件 |

### 持久 KV

| API | 用途 |
|---|---|
| `kv_get(key)` | 取 string, 缺省 "" |
| `kv_set(key, val)` | 存 string |

### 模块加载

| API | 用途 |
|---|---|
| `load(file)` | 加载并 eval scripts/ 下的 .js 文件 (引第三方库) |

### 网络

| API | 用途 |
|---|---|
| `fetch(url, opts?)` | HTTP 请求, 同步等待结果, 不影响 HotKit 其他功能 |

### 窗口 / 进程枚举

| API | 用途 |
|---|---|
| `windows()` | 列所有可见顶层窗口 |
| `processes()` | 列所有进程 |

### 截图

| API | 用途 |
|---|---|
| `screenshot(rect?)` | 截图到剪贴板, rect 不传 = 整虚拟屏 |
| `screenshot_base64(rect?)` | 截图 → 返回 base64 PNG 字符串 (给 fetch 上传用) |

### 二进制文件读

| API | 用途 |
|---|---|
| `read_file_binary(name)` | 读 scripts/ 下任意文件 → base64 字符串 |

### 上下文全局 (只在 text_actions 路径有值)

| 全局 | 类型 | 含义 |
|---|---|---|
| `selected_text` | `string` | 当前选中文本。**从"文本动作"菜单触发时**才有值; 走快捷键 `run_script(file.js)` 直接调脚本时为 `""` |
| `script_param` | `string` | 该 text_action entry 配置的参数字段 (GUI 里"参数"那一栏)。让同一脚本被多条 entry 复用 (典型: 多 GitHub 账号每个 entry 传不同 alias)。未配置 / 快捷键触发时为 `""` |

例: 一个脚本绑多条 text_action entry, 各传不同 param:

```js
// gh_swap.js — 同一脚本被多条 entry 复用
let url = selected_text;
let alias = script_param || "github.com";
clipboard_set(url.replace(/^git@[^:]+:/, `git@${alias}:`));
send_keys("^v");
```

GUI 配置:
- entry "切到工作号" → file=`gh_swap.js` param=`work`
- entry "切到个人号" → file=`gh_swap.js` param=`personal`

## 新功能示例

### fetch — 拿 API 数据

```js
// 拿 hotkit GitHub stars
let r = fetch("https://api.github.com/repos/kookob/hotkit");
let data = JSON.parse(r.body);
notify("Stars", `${data.stargazers_count} stars · ${data.forks_count} forks`);
```

```js
// POST + 自定义 header (调内部 API)
let r = fetch("https://api.example.com/x", {
    method: "POST",
    headers: { "Authorization": "Bearer xxx", "Content-Type": "application/json" },
    body: JSON.stringify({ text: selected_text }),
    timeout: 5000,
});
if (r.status === 200) {
    clipboard_set(JSON.parse(r.body).result);
    send_keys("^v");
} else {
    notify("API error", `${r.status} ${r.body.slice(0, 100)}`);
}
```

### windows / processes — 条件触发

```js
// OBS 在跑 → 切到 OBS, 否则启动它
let obs = windows().find(w => w.title.includes("OBS"));
if (obs) {
    activate(obs.hwnd);
} else {
    run("C:\\Program Files\\obs-studio\\bin\\64bit\\obs64.exe", "");
}
```

```js
// 检测 nodejs 是否在跑
let has_node = processes().some(p => p.name.toLowerCase() === "node.exe");
toast(has_node ? "Node 在跑" : "Node 没跑");
```

### 上传截图到 Imgur

```js
// upload_screenshot.js
// 1. 拿 Client-ID: 去 https://api.imgur.com/oauth2/addclient 注册个 app
//    选 "Anonymous usage without user authorization"
// 2. 把下面 CLIENT_ID 换成你的, 绑快捷键
const CLIENT_ID = "YOUR_CLIENT_ID";

let png_b64 = screenshot_base64();
if (!png_b64) { toast("截图失败"); return; }

let r = fetch("https://api.imgur.com/3/image", {
    method: "POST",
    headers: {
        "Authorization": "Client-ID " + CLIENT_ID,
        "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "image=" + encodeURIComponent(png_b64) + "&type=base64",
    timeout: 30000,
});
if (r.status !== 200) {
    notify("上传失败", `HTTP ${r.status}: ${r.body.slice(0, 100)}`);
    return;
}
let url = JSON.parse(r.body).data.link;
clipboard_set(url);
notify("已上传 + 链接已复制", url);
```

### 上传本地文件 (PNG / PDF / ZIP)

```js
// 选中文件名 → 上传到自家 API
let b64 = read_file_binary(selected_text);   // 文件需在 scripts/ 目录下
if (!b64) { toast("文件读取失败"); return; }

let r = fetch("https://api.your-server.com/upload", {
    method: "POST",
    headers: { "Authorization": "Bearer xxx",
               "Content-Type": "application/json" },
    body: JSON.stringify({ name: selected_text, data: b64 }),
});
toast("上传 " + r.status);
```

### screenshot — 一键截屏

```js
// 全屏截图 → 剪贴板
if (screenshot()) {
    toast("截图已复制, 可以 Ctrl+V 粘出去");
}
```

```js
// 截屏幕左上角 800×600 区域
screenshot({ x: 0, y: 0, width: 800, height: 600 });
toast("局部截图已粘板");
```

## 文本动作 (text_actions) 触发: 选中 → 弹菜单 → 选脚本

热键 `run_script` 是"一键一动作", 但很多场景更适合"选中文本 → 弹菜单 →
挑一个变体执行"。这条路径走 **文本动作 (text_actions)**, 同一脚本可以
被多个菜单项复用, 各传不同 `script_param`。

入口在: 设置 → 文本动作 → 新建 → 类型选「运行 JS 脚本」。

两个隐式全局:
- `selected_text` — 当前选区文本 (string)
- `script_param` — 该菜单项的参数 (string, 没配置就是 "")

走快捷键直接 `run_script(...)` 时两个都是 "", 脚本要兼容这种情况。

### 例: GitHub 多账号 git clone URL 切换

`%APPDATA%\HotKit\scripts\gh_swap.js`:

```js
// 把选中的 SSH URL 中的 host 替换成指定 alias
// git@github.com:foo/bar.git → git@${alias}:foo/bar.git
let url = (selected_text || clipboard_get()).trim();
let alias = script_param || "github.com";

let swapped = url.replace(/^git@[^:]+:/, `git@${alias}:`);
clipboard_set(swapped);
send_keys("^v");        // 直接替换选区 (选中文本动作触发时光标会回到原位置)
notify(`→ ${alias}`, swapped);
```

文本动作 GUI 里建两条 entry, 同一脚本不同 param:

| 名称 | 类型 | 脚本文件 | 参数 |
|---|---|---|---|
| 切到 helloworld 账号 | 运行 JS 脚本 | gh_swap.js | helloworld |
| 切到 work 账号 | 运行 JS 脚本 | gh_swap.js | work |

工作流:
1. 选中 `git@github.com:kookob/eoseyes.git`
2. 按文本动作热键 → 弹菜单
3. 选「切到 helloworld」→ URL 立刻变成 `git@helloworld:kookob/eoseyes.git`

加新账号 = GUI 加一条 entry 改字符串, 不动脚本不绑新热键。

## 完整示例

### 1. 选中文本转大写

```js
// upper.js
send_keys("^c");
sleep(50);                           // 等剪贴板稳定
let text = clipboard_get();
clipboard_set(text.toUpperCase());
send_keys("^v");
```

### 2. 按前台应用切换行为

```js
// smart_paste.js
let app = foreground_app();
if (app === "code.exe" || app === "devenv.exe") {
    send_keys("^+v");
} else {
    send_keys("^v");
}
```

### 3. 计数 / 持久状态

```js
// count.js — 每次按快捷键计数 +1, 累计显示
let n = Number(kv_get("press_count") || "0") + 1;
kv_set("press_count", "" + n);
toast("第 " + n + " 次按下");
```

### 4. 启动应用 + 注入文本

```js
// notepad_log.js — 打开记事本写一行
run("notepad.exe", "");
let w = wait_window("notepad.exe");          // 等窗口真的出来, 不用猜 sleep 多久
if (w && activate(w.hwnd)) {                 // 确认它在前台才往里打字
    send_keys("时间戳: " + new Date().toISOString());
}
```

多步流程 (等窗口 → 切过去 → 按键 → 点击) 都照这个写: 每一步动手前先确认目标窗口在前台, 不在就不往下做, 免得按键和点击落到别的程序里。

### 5. 鼠标移动 + 点击

```js
// click_corner.js — 移到屏幕右下角点一下
let s = screen_size();
move_cursor(s.width - 100, s.height - 100);
sleep(100);
mouse_click("left");
```

点某个窗口里的固定位置: 用窗口左上角加偏移, 窗口挪了位置也点得准。

```js
// click_in_window.js — 点记事本窗口左上角往右 120、往下 80 的位置
let w = wait_window("notepad.exe", 3000);
if (w && activate(w.hwnd)) {
    move_cursor(w.x + 120, w.y + 80);
    mouse_click("left");
}
```

### 6. 复杂数据持久化 (用 JSON.stringify)

```js
// session.js
let raw = kv_get("session") || '{"runs": 0}';
let session = JSON.parse(raw);
session.runs += 1;
session.last = new Date().toISOString();
kv_set("session", JSON.stringify(session));
notify("Session", "已记录 " + session.runs + " 次");
```

### 7. 读配置文件 + 条件执行

```js
// guarded.js — 读配置, 满足条件才执行
let cfg = JSON.parse(read_file("rules.json") || '{"enabled": false}');
if (cfg.enabled && foreground_app() === cfg.target_app) {
    send_keys(cfg.action);
}
```

## 引入第三方 JS 库

用 `load(file)` 加载 scripts 目录下的 .js 文件, **在当前 Context eval** —
任何全局变量都共享。

### 步骤

1. **下载 single-file 构建版** (UMD / IIFE), 例如:
   - lodash: `https://cdn.jsdelivr.net/npm/lodash@4/lodash.min.js`
   - dayjs: `https://cdn.jsdelivr.net/npm/dayjs/dayjs.min.js`
   - crypto-js: `https://cdn.jsdelivr.net/npm/crypto-js/crypto-js.js`
   - ramda: `https://cdn.jsdelivr.net/npm/ramda/dist/ramda.min.js`
2. **放到** `%APPDATA%\HotKit\scripts\lib\<file>.js`
3. **load**:
   ```js
   load("lib/lodash.min.js");          // 之后 _ 全局可用
   let groups = _.groupBy([1,2,3,4,5], n => n % 2);
   toast(JSON.stringify(groups));
   ```

### 能用什么 / 不能用什么

| 库类型 | 能用吗 | 说明 |
|---|---|---|
| 纯函数式 single-file | ✅ | lodash / ramda / date-fns / dayjs 等 |
| UMD 自动降级到 global | ✅ | 写得好的库会检测环境, 降级为全局 |
| 浏览器库 (依赖 `window`) | ❌ | jQuery / axios browser 版 — 没有 DOM |
| Node 库 (依赖 `require`) | ❌ | 几乎所有 npm 包未打包成 UMD/IIFE 都不行 |
| 加密 / 哈希 single-file | ✅ | crypto-js / sha.js (浏览器版) |
| 异步库 (Promise + 事件循环) | ⚠️ | 同步 API 能用; 真异步 IO 没有 (没 fetch / setTimeout) |

### 排错

- `load("foo.js")` 抛 ReferenceError → 看路径是不是相对 `scripts/` 目录
- 加载 jQuery 之类的 → 抛 "window is not defined" / "document is not defined" — 没救, 换库
- 加载完 `_` 还是 undefined → 那个文件不是 UMD 单文件构建, 找带 `.min.js` 后缀的版本

### 不缓存的设计

每次 `load(file)` 都重新读盘 + eval。50KB 的 lodash 大约 10-30ms, 跟热键触发频率比可忽略。改完库文件下次按键直接生效, 不必重启。

如果同一脚本里多次 `load` 同一文件会浪费一点性能, 你也可以自己做个 guard:
```js
if (typeof _ === "undefined") load("lib/lodash.min.js");
```

## 标准 ES 能用什么

| 能用 | 不能用 |
|---|---|
| `const` / `let` / `var` | 不限定 |
| 箭头函数, 解构, spread | — |
| 模板字符串 `` `${x}` `` | — |
| `String.prototype.*` | `String.prototype.replaceAll` 等 ES2021 的部分功能不一定支持 |
| `Array.prototype.*` (map/filter/reduce) | — |
| `Math` / `Date` / `RegExp` / `JSON` | — |
| `try / catch / finally` | — |
| Promise / async-await | 没有 task queue, 实际不能 await 异步 IO (但同步代码包 async 能跑) |

## 限制 (设计如此)

- **没有** Node.js 的 `require` / 模块系统 — 所有代码塞一个 .js 文件
- **没有** `fetch` / HTTP 请求 — 要用走 `run("curl", ...)`
- **没有定时器** — `setTimeout` / `setInterval` 暂未提供
- **没有跨脚本全局变量** — 每次执行新建 Context (跨调用用 `kv_*`)
- **栈大小** — 256 KB, 太深的递归会被限制
- **`sleep` 上限 10 秒** — 防卡死

上面"不能做"的事**多数将来会按需求加**, 但 MVP 故意保持小, 安全和稳定优先。

## 异常处理

脚本抛错 (调了不存在的函数 / 类型不匹配) → hotkit 日志写一行 warn,
屏幕弹一个 toast 显示错误。**hotkit 主进程不会因此崩溃**。

```js
try {
    let n = JSON.parse(kv_get("count"));
    n.foo();  // 故意调不存在的方法
} catch (e) {
    log("caught: " + e);
    notify("Script", "出错了, 详见 hotkit.log");
}
```

## 调试技巧

- `log(JSON.stringify(value, null, 2))` 看变量结构 (写到 hotkit.log)
- `toast()` / `notify()` 看运行时状态 (视觉反馈)
- 改完脚本不需要重启 hotkit — 下次按键就用新版本
- 出错时看 `%APPDATA%\HotKit\HotKit.log` (`grep -i script`)

## 路径解析

- `read_file("foo.txt")` → `%APPDATA%\HotKit\scripts\foo.txt`
- `read_file("sub/bar.txt")` → `%APPDATA%\HotKit\scripts\sub\bar.txt` ✅
- `read_file("../etc/passwd")` → 拒绝 (越界), 返回 ""
- `read_file("C:\\Windows\\...")` → 拒绝 (绝对路径), 返回 ""

`run(exe, args)` 不限路径 — 它是真正的 fire-and-forget shell 入口, 谨慎使用。
