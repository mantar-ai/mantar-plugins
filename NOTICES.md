# Notices

Mantar Code Guru is written by Mantar (mantar.ai, Los Angeles, CA) and built
with Prompeteer™. Its skills are our own rewrites. They were inspired by,
and keep the methods of, the open-source works below, each used under the
MIT License. Engines are downloaded at pinned versions by
`mantar-code-setup`; they are not bundled in this plugin.

| Work | Author | Used for | Pinned |
| --- | --- | --- | --- |
| superpowers: systematic-debugging, test-driven-development, verification-before-completion | Jesse Vincent (obra/superpowers) | `mantar-debug`, `bin/find-polluter`, `mantar-tdd`, `mantar-verify` | 7.0.2 |
| REA, reverse-engineer-anything skill | morluto (morluto/rea) | `mantar-code-decode`; the REA MCP server is installed separately | commit 69a8b3a9 |
| explain-skill (after Andrej Karpathy's output ladder) | undefined-ui | `mantar-code-explain`; engine at `~/.mantar-code/engines/explain-skill` | commit 8bbc1afa |
| video-explainer | Peter Yang (petergyang/video-explainer) | `mantar-code-video`; engine at `~/.mantar-code/engines/video-explainer` | commit be2f7291 |
| Archify | tt-a1i (Archify), Cocoon AI | diagrams, code analysis and story video; engine | 3.3.5, commit e49d268e |
| CodeGraph | Colby Mchenry | code index, callers, callees, impact; engine | 1.6.7 |

`mantar-code-reflect` draws on the published idea of verbal self-reflection
in Reflexion (Shinn et al., 2023); no code is used from it.

## License texts

Each work above is distributed under the MIT License with this copyright
line, followed by the permission text below:

- Copyright (c) 2025 Jesse Vincent
- Copyright (c) 2026 morluto
- Copyright (c) 2026 undefined-ui
- Copyright (c) 2026 Peter Yang
- Copyright (c) 2026 tt-a1i (Archify); Copyright (c) 2025 Cocoon AI (Archify is also offered under Apache-2.0)
- Copyright (c) 2026 Colby Mchenry

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
