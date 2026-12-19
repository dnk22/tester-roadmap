# N04 — Instructional Plan and shared knowledge

Draft planning handoff for N04-DEVELOPMENT, Blueprint v1.0 (`db383754ba2269c754377d0f69769310e50cbfaf`). Existing Lesson shell, LearningBlock, Markdown tables, code examples, and PDF pipeline only. N03 review remains separate. Draft; not publication or architecture approval.

| Lesson | Design and evidence | Misconception to avoid |
| --- | --- | --- |
| 1 | Annotated URL and two kinds of browser updates. Use a product list whose document loads before its images and later data. Tester records affected region, URL and action under the same assignment. | Query differs from fragment; opening a document is not proof that all resources loaded or interactions work. |
| 2 | One request/response and a family table anchored in RFC 9110. Compare status with the business field using a read request returning successful HTTP but an old quantity. | 304 is not navigation; HTTPS does not guarantee correct logic; 4xx/5xx is not root-cause evidence. |
| 3 | Follow a product read and display one JSON response. Contrast a remote HTTP endpoint with a local platform API. Read methods at intent depth, not a universal CRUD recipe. | POST is not always create; DELETE is not proof of physical deletion; not all APIs use HTTP or REST. |
| 4 | Teach the smallest useful Network observation, then work through a read-only extract of a synthetic cart update and a separate screen result. | Total request duration is not pure database time; a response/body alone does not show what rendered. Keep credentials, payloads and real user data out of evidence. |

References used: [MDN URL](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL), [MDN browser flow](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works), [HTTP Semantics RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), [MDN TLS](https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/TLS), [MDN API](https://developer.mozilla.org/en-US/docs/Glossary/API), [MDN JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON), [Chrome DevTools Network](https://developer.chrome.com/docs/devtools/network). Scope excludes test-client setup, crafting/replaying HTTP, performance profiling and authentication mechanisms.

## PP-01 direction

One guided inline task in Bài 4: compare a safe observation extract with the screen for one synthetic M07 update, write one evidence sentence and one non-mutating next check, then compare with the model answer. No form, network action, credentials, persistence, scoring or separate Practice definition. The aim is communicating a stopped-overclaim observation, not classifying codes from memory. QP assesses different situations based on the same concepts, not the model answer verbatim.
