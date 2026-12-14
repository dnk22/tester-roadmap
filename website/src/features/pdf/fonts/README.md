# PDF fonts

Only the generated PDF uses these unmodified static upstream TTF files. The
regular website fonts and their loading strategy are unchanged.

- [Be Vietnam Pro](https://github.com/googlefonts/BeVietnamPro/tree/804e62d81abbbcdcce5686069c69b41b8c245192)
  v1.002, Regular, Bold, Italic, BoldItalic and SemiBold; see
  [SIL Open Font License](BeVietnamPro-OFL.txt).
- [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono/tree/cd5227bd1f61dff3bbd6c814ceaf7ffd95e947d9)
  v2.304, Regular; see [SIL Open Font License](JetBrainsMono-OFL.txt).

The browser retrieves these files from the same origin only after a learner
requests a PDF; Node loads the same files locally. Neither adapter downloads
font resources from upstream during PDF generation.
