# Verification guide · 复跑说明

Project Infinity · 0.2 · 2026-12-31

Download the repository at the commit being cited. Keep the directory structure intact. The programs use Node.js 24 and, for Java checks, JDK 21. Run the commands below in the repository root. No external graph data or package installation is required for the examples below.

本版本把历次累积压缩包合并为一套可读的目录。旧报告中“复跑包”的链接统一指向本文。请下载对应提交的完整仓库，保留各轮相邻目录。报告里的“解压目录”随当时的包结构而异，以下命令均从仓库根目录执行。历史报告所说的校验清单对应当时的本地包，本版本另附 [SHA256SUMS.txt](SHA256SUMS.txt)。

## Quick checks · 快速核对

~~~sh
node outputs/GPT-R013-verify.mjs
node outputs/GPT-R032-code/verify.mjs
~~~

R013 checks stored examples by default. R032 runs small instances, checks two search logs and compares saved tables. A passing default run does not repeat every large enumeration. Use the options in [R032 §7](outputs/GPT-R032.md) to regenerate tables or rerun the longer Java searches.

R013 默认检查保存的实例。R032 默认重跑小图核验，检查大搜索日志和汇总数字。重新计算长环表可使用 `--tables`，公共边和两步外路的大搜索分别使用 `--common` 与 `--six`。这些选项可能需要较多时间和 CPU。

## R033 · Five and six chords / 五弦与六弦

~~~sh
node outputs/GPT-R033-code/r33tree.mjs 6
node outputs/GPT-R033-code/r33earcheck.mjs 6
node outputs/GPT-R033-code/r33tree.mjs 5
node outputs/GPT-R033-code/r33earcheck.mjs 5
~~~

| Chords / 弦数 | Initial classes / 初始类 | After first check / 初筛后 | First implementation / 状态数 | Second implementation / 状态数 |
|---:|---:|---:|---:|---:|
| 6 | 1,156 | 45 | 1,646 | 1,649 |
| 5 | 5,130 | 961 | 15,794 | 15,866 |

Check that both commands for each row exit successfully. The first prints `remain: 0` in its JSON summary. In the second, `left` counts cases requiring further checks after the initial test. A failed assertion or a search interrupted by a limit cannot establish exclusion. The underlying assumptions and the reasons for different search sizes are in the [proof](outputs/GPT-R033-tree.md) and [second implementation notes](outputs/GPT-R033-earcheck.md).

第一程序须正常结束且剩余数为零。第二程序的 left 表示首轮之后还要继续查的类别数。程序在某个分支无法排除时会报错。两程序共用数学论证，不能代替对覆盖性的审查。R033 另附的待复核稿见[状态表](outputs/GPT-R033.md)。

## Earlier reports · 早期材料

| Report | Entry point |
|---|---|
| [R014](outputs/GPT-R014.md) | `node outputs/GPT-R014-verify.mjs`. The auxiliary Java source is [InfinityShore.java](outputs/InfinityShore.java). |
| [R015](outputs/GPT-R015-search.md) | `node outputs/GPT-R015-code/replay.mjs quick` |
| [R016](outputs/GPT-R016.md) – [R032](outputs/GPT-R032.md) | Each `outputs/GPT-Rnnn-code/` directory in this range has a `verify.mjs`. For example, `node outputs/GPT-R021-code/verify.mjs`. Read each report for its own options. |

Source files, selected run logs, certificates and test inputs are included in place. Historical references in logs are retained for reproducibility. The R012 [working note](outputs/GPT-R012-note.md) supports a cross-reference from R017. See the original published versions in [English](note.en.md) and [Chinese](note.zh.md).

## Integrity · 完整性

[SHA256SUMS.txt](SHA256SUMS.txt) records SHA-256 digests of the published files other than the manifest itself. Use a checkout with LF endings or the GitHub source archive. Run `node check-files.mjs` in the repository root to verify the listed files. This checks file integrity only.

请使用 LF 换行的检出版本或 GitHub 源码压缩包。在根目录执行 `node check-files.mjs` 可以核对清单中各文件的字节。该步骤只检查文件是否一致，不能验证数学结论。
