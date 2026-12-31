# Project Infinity · Erdős Problem 64

**Research drafts 0.2 · 2026-12-31 · Open for review**  
**研究草稿 0.2 版 · 2026 年 12 月 31 日 · 欢迎独立复核**

[中文阅读指南](#中文阅读指南) · [Research index / 研究索引](PROJECT-INFINITY.md) · [Verification / 复跑](REPRODUCIBILITY.md) · [Citation](CITATION.cff)

## Research question

Does every nonempty finite simple undirected graph of minimum degree at least three contain a simple cycle of length $2^k$ for some integer $k\ge 2$? This archive records partial work on the [Erdős–Gyárfás conjecture](https://www.erdosproblems.com/64). **The project has neither a complete proof nor a counterexample.**

## Reading guide

| Start here | What it covers |
|---|---|
| [English note](note.en.md) · [中文原稿](note.zh.md) | The original bilingual draft on cycles through prescribed vertices and exceptional pairs. Both texts are unchanged from [version 0.1](https://github.com/q1092342021-coder/project-infinity-erdos-64/tree/15e2e7e159e1c9e54d90c9ca3893652ef1a2a43e). |
| [R013](outputs/GPT-R013.md) – [R032](outputs/GPT-R032.md) | Twenty research reports, mostly in Chinese, with proofs, failed approaches, programs and supporting data. [R014 also has an English note](outputs/GPT-R014-shore.en.md). |
| [R031](outputs/GPT-R031-triple.md) | A parity relation between certain simple cycles and paths through prescribed vertices. |
| [R032](outputs/GPT-R032-short.md) | A computer-assisted bound on odd-span chords of a 32-cycle in a graph without cycles of lengths 4, 8 or 16. |
| [R033 interim report](outputs/GPT-R033.md) | A restricted case with a unique 32-cycle. Two programs check the five- and six-chord exclusions. The report separates these checks from provisional manuscripts. |

A computation covers only the hypotheses and finite cases specified in its report. Independent implementations can share an error in the underlying argument. Later reports may refine earlier bounds. Consult the individual assumptions before using a result.

## 中文阅读指南

本项目研究埃尔德什第 64 号问题。**目前既没有完整证明，也没有找到原猜想的反例。** 这一版保留首版中英文稿，新增 R013 至 R032 二十份报告，以及 R033 已整理的阶段成果。

- [按时间查阅研究记录](PROJECT-INFINITY.md)，了解各轮证明、实验及失败路线。
- [从三十二环的七弦上界开始](outputs/GPT-R032-short.md)，阅读一个可以单独检查的计算辅助结果。
- [查看 R033 的适用范围](outputs/GPT-R033.md)。其中“四条弦”的上界只涉及特定结构，不能当作一般图的结论。其他待审查手稿均另行标记。
- [复核程序与数据](REPRODUCIBILITY.md)按报告编号组织，另附[文件校验清单](SHA256SUMS.txt)。

## Authorship and review · 署名与复核

**Project Infinity** is the collective byline for this archive. OpenAI's ChatGPT and Codex assisted with mathematical exploration, drafting, translation, coding and checks. No independent human verification, peer review or formal certification of the project's new arguments is claimed. The project makes no claim of priority.

本项目统一署名 **Project Infinity**。ChatGPT 与 Codex 参与了数学探索、写作、翻译、程序开发与核验。项目未声称新结论经过独立人工验证、同行评议或形式化认证，也不主张首创。文中列出的已有结果归原作者。

## Citation and feedback · 引用与反馈

> Project Infinity (2026). *Project Infinity — Erdős Problem 64: research notes and verification programs*, version 0.2, 31 December 2026. GitHub. [Citation metadata](CITATION.cff).

Please include the report number, section and a permanent link to the commit consulted. [Open an issue](https://github.com/q1092342021-coder/project-infinity-erdos-64/issues) with a missing hypothesis, a counterexample or an earlier reference.  
引用时请注明报告编号、章节及对应提交的永久链接。欢迎在 Issues 中指出错误、提供反例或补充文献。
