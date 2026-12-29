# Project Infinity · Erdős Problem 64

**Research draft 0.1 · 2026-12-29 · Open for review**

[Read the paper in English](note.en.md) · [阅读中文研究稿](note.zh.md)

## Cycles through prescribed vertices and exceptional pairs in minimum-order graphs

This note studies graphs with a lower bound on the minimum degree and a prescribed set of forbidden cycle lengths. It gives a local cycle condition and uses it to bound the number of vertex pairs that cannot be joined by a simple path of a prescribed length.

The finite-set result stands on its own. The application to the [Erdős–Gyárfás conjecture](https://www.erdosproblems.com/64) is conditional on the existence of a counterexample. **The conjecture remains open.**

The proofs build on [prior work on identifying pairs of vertices](https://github.com/isitsolved/lean-receipts/blob/ab6168a2df5e8660d98082c15a261f8101817656/receipts/2a23089558ae-erdos64-exceptional-pairs-lean-common-neighbors-unique/project/exceptional-pairs.md#L3-L11). The note explains what changes when all neighbors of a vertex are identified at once. Both language versions contain the full argument. No software or external dataset is needed to check it.

### Feedback

Please open an issue with the language, section, and passage concerned. A counterexample to an intermediate step, a missing hypothesis, or a reference to an earlier result would be particularly helpful.

### Status and disclosure

AI assisted in developing the arguments, checking them, and drafting both versions. The project has no independent human verification or peer review to report. This draft makes no claim of priority. The linked formal proofs concern earlier results only.

---

## 中文说明

这是一份邀请复核的研究草稿。中英文两版都包含完整论证，可以直接阅读，无需运行程序。文中列出了已有工作的来源，说明了本稿的推导及其适用范围。**本稿没有解决埃尔德什第 64 号问题。**

欢迎通过 Issues 提交意见。请注明语言版本、章节和具体段落。如果发现证明漏洞、遗漏的条件或更早的文献，请附上理由或出处。

AI 参与了研究、检查、写作和翻译。稿件尚未经人类独立核验或同行评议，不主张首创。文中引用的形式化证明只覆盖相应的先前工作。
