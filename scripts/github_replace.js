// github_replace.js — 选中 git URL, 把 host 换成 script_param 指定的 alias
let url = (selected_text || clipboard_get()).trim();
let alias = script_param || "github.com";
let swapped = url.replace(/^git@[^:]+:/, `git@${alias}:`);
clipboard_set(swapped);
send_keys("^v");
notify(`→ ${alias}`, swapped);
