# N02 — Learning Experience Refinement v1.1

**PO-approved design — 2026-12-28 ICT; NOT ADMITTED.** PO: “Ok. Update chi tiết vào git đi. Chưa giao việc cho Mít nhé. Cần sửa lại 1 số rules của CP trước đã”. This design is not execution permission, a queue entry, a worker dispatch or an implementation claim. Wait for explicit PO admission after CP rule revisions and the N01 pilot review. Reconcile this brief with those approved rules before admission; do not self-admit. v1.1 is the 2026-12-28 PO-approved design alignment with [CP language clarification PR #123](https://github.com/dnk22/tester-roadmap/pull/123), exact proposed revision [`370fc78e`](https://github.com/dnk22/tester-roadmap/commit/370fc78e423deb6da51116878c65fd646cf40e6c). It changes editorial guidance/acceptance routing only, not N02-REF-01–14, outcomes, interactive authority or research. PO explicitly directs: wait for N01 completion/acceptance, then merge CP clarification only after PO approval, then separately admit N02. Intended future task ID: `N02-LEARNING-EXPERIENCE-REFINEMENT` (not registered). [Original Module Blueprint v1.1](n02-internet-networking.md) remains the source of truth for scope/outcomes.

## 1. Exact reviewed inputs and immutable boundaries

Architect reviewed [dev 41c8c337](https://github.com/dnk22/tester-roadmap/commit/41c8c337d4e988252975d2e48efa15c47bfb880d), actual 5 MDX pages, 4 Vietnamese summaries, interactive registry and [N02 development acceptance](https://github.com/dnk22/tester-roadmap/blob/489c7278de3fde61f5ef9ce7120f2058b774bfdb/docs/workflows/development/tasks/active/N02-DEVELOPMENT.md). N02 development and DEV publication are INTEGRATED per [task index](../../execution/task-index.md). This is source audit only; not browser, actual learner, PDF or runtime QA. Reconcile actual dev, accepted research/handoff and exact source identities at intake; preserve valid checkpoints, report material drift or factual gap to PO; do not silently correct outside scope or restart research.

MDX directory: `website/src/content/docs/learn/newbie/internet-networking/`; summaries: `website/src/content/summaries/newbie/n02/`.

| Reviewed file | Exact blob | Status/version |
| --- | --- | --- |
| `_index.mdx` | `32bd7653a859982e7e15f3e47902ed06849b006c` | Published overview |
| `_networks-internet.mdx` | `bb001cce8a7c155bd450cb77438cda7ab98cab1f` | v2 |
| `_addresses-connection.mdx` | `c217207b6d6c406d5e6e50c884cc10f71dc02948` | v2 |
| `_client-server.mdx` | `87b759f3d40f59a6d2b2d2108833b6943be06b8c` | v2 |
| `_connection-quality.mdx` | `69fde02453ec3c604985d0c9bb1bcc9f7f237d43` | v1 |
| `networks-internet.vi.md` | `53cb468f3ea082eec0774958365ddda8749dddce` | v2 |
| `addresses-connection.vi.md` | `02b9a7181427e3d4d4059fbb9669f852ddc770c7` | v2 |
| `client-server.vi.md` | `8f1b36f08344186c94984e15bd462bc382e90790` | v2 |
| `connection-quality.vi.md` | `6c89625d34494f24bf0cf1fb2ab4a1a85796d31a` | v1 |

Module ID newbie-n02, slug internet-networking, order 2. Four lesson IDs retain prefix newbie-n02- and respective slugs. Preserve status Published, order, references, locale/fallback, accepted research, learning outcomes and versions v2/v2/v2/v1 for equivalent editorial change per [version rules](../../docs/engineering/modules/content/versioning-i18n.md). Semantic change requires PO decision. Baseline estimatedMinutes 8/9/8/10 = 35 minutes; measure actual word count and revised duration with the same method; no artificial reduction quota.

In scope: overview, four lessons, four summaries/PDF editorial alignment; scoped shared vocabulary additions where useful; approved visuals and bounded inline learning interactions, preserve existing booking step-flow. Out: new research, redoing full CP/QP/PP, changing assessment configs/bank/questions, Practice definitions/standalone activities, learner progress, grading, database/schema/importer/publication/hosted operations, unapproved shared UI architecture/dependencies or main/PROD. Preserve QP/PP source and runtime contract byte-identical; read-only alignment/regression. No actual probes, terminal, arbitrary endpoint access, DNS lookups, real ports, performance testing or network throttling. No NAT, DHCP, subnet/CIDR, routing/firewall, OSI, TCP handshake, DNS records; N03 owns application components, N04 URL/Web/HTTP/API, N09 environment/deployment depth. Reuse existing research and references.

## 2. Shared design, language and learner experience

Use [shared LANG standards](../../docs/content-production/shared-authoring-standards.md#learner-facing-voice-and-meaning), [Learning Vocabulary](../../docs/content-production/vocabulary/README.md), [CP presentation](../../docs/content-production/lesson/presentation.md), applicable CP-QG/QL/OPT-01–06 and MP/ER, as reconciled with the approved, integrated version of [CP PR #123](https://github.com/dnk22/tester-roadmap/pull/123). Until actual merge and later PO admission, this is a design alignment only; verify the actual merged policy and exact accepted scope, not simply a branch name or proposed commit. These are task-specific design instructions, not new standing rules.

- Natural Vietnamese, addressing “bạn”; professional English terms with meaningful Vietnamese gloss at first relevant use; no compulsory Vietnamese-first ordering, no compulsory English for everyday words. Avoid repeated dictionary definitions, translationese, abstract defensive wording, repeated caution in opening/body/takeaways. Retain precise caveats where the evidence requires them. N02-specific editorial emphasis: join related setup, observation and consequence into natural prose (e.g. the two phones in Overview and the booking Timeout); avoid rapid-fire short questions or repeated command-heavy Takeaways. Use the canonical LANG-01/03/04/06 and PED-03/04 criteria, not a separate sentence-count or mandatory phrasing rule. Gloss DNS as one coherent adjacent explanation (e.g. DNS (Domain Name System, hệ thống tra cứu thông tin theo tên miền)); keep professional terms consistent, do not repeatedly gloss a known term or add English to everyday Vietnamese. Put the general distinction between observation and cause at the natural introduction, but retain the local conditions for stale schedule vs fresh timestamp (N02.01), DNS result vs reachability (N02.02), same class/date/timezone (N02.03), and Timeout vs confirmed booking (N02.04). Takeaways prioritize what the learner should remember, e.g. “Có Wi-Fi không đồng nghĩa với có Internet” and “Timeout chưa khẳng định thao tác đã thất bại”, with action guidance where useful.
- Teach via a static example/diagram first, then explanation and active observation. Replace overlapping prose, not add a visual under every existing paragraph. Keep navigation/read order, technical precision, distinct labels for inputs/outputs/assumptions. Diagrams must encode actual relations and arrow direction, not decorative art. No screenshot imitation as substitute for a readable explanation.
- Mobile: design at 320/390 px first; stack cards or use vertical lanes where required, no clipping or unreadable SVG labels, ensure caption appears with relevant figure, no horizontal page overflow, legible contrast light/dark. Tables must have meaningful headers; chart axes explicitly labeled with units; distinguish failure by text/icon not only color. Keyboard, focus, controls and feedback accessible; no-JS/static print equivalent includes full facts and worked example.
- Use existing learning components/registry first. Do not force a quota of new engines. New engine candidates below are conditional on a demonstrated reuse gap and independent design/feasibility review under applicable CP and approval rules. Keep typed finite synthetic config, deterministic output, reset, isolated state, no external side effects/score/save; tests for all critical transitions, invalid config and accessibility. No independent Practice creation or change.

## 3. Detailed per-page design

### N02.00 — Overview

Keep the two phones with Wi-Fi showing room A vs B (stale vs new). Problem: the four lesson links are explained mainly in prose. **N02-REF-01 — Module Learning Map (static).** Place after the opening scenario and before module detail. Show “Bấm Làm mới lịch” then four linked learning cards: N02.01 Kết nối mạng — Có thể liên lạc qua đâu?; N02.02 Địa chỉ và điểm kết nối — Cần tìm đến đâu?; N02.03 Client–Server — Trao đổi dữ liệu thế nào?; N02.04 Chất lượng kết nối — Điều gì xảy ra khi gặp lỗi? Use sequential reading order and actual lesson links; explicitly a learning map, not universal technical execution order. Preserve outcomes and remove duplicate intro copy. No interactive.

### N02.01 — Mạng máy tính và Internet (networks-internet, v2, 8 min)

Retain LAN/local printer and external file/lịch scenario, Wi-Fi vs mobile path, approved VPN/access conditions in SIT/UAT, cached A at 8:00, service changes B at 9:00, Wi-Fi refresh at 9:05 still A with old timestamp, mobile 9:06 B and updated timestamp. Same permitted SIT, phone, account, class and action; both time and path changed, so observations do not prove Wi-Fi cause. Once B is cached, later check fresh timestamp or verified new value rather than assuming B proves a successful refresh. Keep permissions caveat local resource.

**N02-REF-02 — Network Topology Diagram (static).** Show LAN boundary with laptop and printer connected through local network/router/Wi-Fi; Internet uplink outside boundary; remote schedule service outside LAN. Explicit local connection vs external path. Demonstrate that losing uplink need not break allowed local connection; reachable Internet does not guarantee service availability. Small comparative paths: phone → Wi-Fi → Internet → service vs phone → Mobile Data → Internet → service; no mobile network internals. Keep static no-JS narrative and replace redundant explanation.

**N02-REF-03 — Network Connection Explorer (conditional interactive).** Place after diagram and before investigation example. Finite controls LAN/Wi-Fi active/disconnected, uplink active/disconnected, remote service available/unavailable. In a simplified Wi-Fi-only model with permitted local printer, show separate outcomes and highlighted paths for printer, Internet and fresh schedule:
| LAN | Uplink | Service | Printer | Internet via Wi-Fi | Fresh schedule |
| --- | --- | --- | --- | --- | --- |
| on | on | available | yes | yes | yes |
| on | off | available | yes | no | no |
| on | on | unavailable | yes | yes | no |
| off | on | available | no | no | no |
Formula: printer = LAN, Internet = LAN AND uplink, schedule = LAN AND uplink AND service, all other combinations derived from same rule. Both color and text feedback; reset all on; explain the earliest broken path and what still works. This assumes no alternative connection, permissions and valid service/config; not diagnosis of a real network. Use `scenario-choice` if pedagogically equivalent; new engine only on evidenced gap for combined state. Keep the static four cases as fallback. No invented causal conclusions from actual 4G example.

Voice edits: “chưa quy nguyên nhân” → “chưa đủ thông tin để kết luận nguyên nhân”; “đường truyền thực sự dùng” → “kết nối đang được sử dụng”; state old data vs verified fresh data directly.

### N02.02 — Địa chỉ và điểm kết nối (addresses-connection, v2, 9 min)

Retain supplied SIT vs UAT and Local/DEV/SIT/UAT/PROD table with project-dependent names/access, correct environment/build/sample-data checking; DNS may return multiple IPs, matching IP not proof of correct service. Keep analogies only if one helps; remove competing building/room/phone-book narrative as diagram replaces it. Preserve sample domain/port/IP; no full URL structure.

**N02-REF-04 — Endpoint Anatomy (static).** Place at start of address reading. Annotate `sit.shop.example:8443`: name left, colon, Port right; Domain Name (tên miền dùng để tìm địa chỉ), Port (điểm nhận được đánh số). Clearly distinguish logical port from physical socket; do not claim 8443 universally means SIT.

**N02-REF-05 — DNS Resolution Diagram (static).** Two distinct phases: Client → DNS lookup for sit.shop.example → returns 192.0.2.24 (hypothetical); Client then attempts connection to 192.0.2.24:8443. No DNS intermediary for subsequent application payload. Server box shows 8443 order service for today's test and 8444 tutorial order service; name same, Port changes receiver. DNS result ≠ service availability; multiple IPs possible. Clearly distinguish unknown DNS from no listening service in scenario.

**N02-REF-06 — Localhost Diagram (static).** Side-by-side desktop/phone (stack on mobile), both directly running browser input localhost:3000; each arrow loops only to its own running environment. Laptop has sample app at 3000, phone does not in this model. Same Wi-Fi not same host. No bypass, network configuration or public exposure instructions. Ask team for approved device endpoint.

**N02-REF-07 — Endpoint Explorer (priority conditional interactive).** Teach the static anatomy/DNS/localhost first. Fixed selections: Laptop/Phone; sit.shop.example, uat.shop.example, localhost, unknown.example; Port 8443/8444/3000. Show DNS result (or current environment when localhost), selected receiver, and relation to assigned SIT endpoint. Deterministic mock data only:
| Host | IP/target | Port | Simulated result |
| --- | --- | --- | --- |
| sit.shop.example | 192.0.2.24 | 8443 | Assigned SIT order service |
| sit.shop.example | 192.0.2.24 | 8444 | Tutorial service, not assigned |
| uat.shop.example | 192.0.2.25 (new illustrative mapping, not factual endpoint) | 8443 | UAT order service, not assigned |
| localhost on laptop | laptop environment | 3000 | Local sample app |
| localhost on phone | phone environment | 3000 | No sample app |
| unknown.example | no mock record | any | Name lookup fails |
All remaining known-host/port combinations: no mock service. These are model assumptions and not general network facts; no permission inference; no real requests, free-text address input, scanning, or automatic connection. Default laptop/SIT/8443 and reset. Show distinct status and feedback for wrong environment, wrong service, DNS miss, localhost difference. Test full finite combination space, reset, fallback including cases table; adopt existing engine if sufficient else independent bounded custom feasibility review. Distinguish domain/port vs expected build/data (matching endpoint still not proof). Voice use Domain Name, IP Address, DNS, Port, localhost consistently with natural gloss.

### N02.03 — Giao tiếp Client–Server (client-server, v2, 8 min)

Preserve roles in a given exchange, Protocol vs agreement on meaning/date formats (2026-04-03), Request/Response, empty list/denial still response, spinner alone uncertain. Keep same class M Tuesday 07/04/2026, same timezone/24h, expected/response 14:00 room B vs displayed 04:00, distinguish actual evidence and underlying cause. Retain DevTools steps F12 or menu, Network before action, Request fields (Headers/Payload as available), Response, no sensitive data copied.

**N02-REF-08 — Client–Server Sequence Diagram (static).** Two labeled lifelines Client and Server: choose Tuesday → Request class M date → server processes matching schedule → Response 14:00 B → client renders. Indicate correct expected display vs actual 04:00 B mismatch. Separate known example processing from what browser can observe; no claim actual internal cause. Use directional arrows, explicit stage labels, vertical mobile layout if necessary. Replace redundant text diagram and repetitive table explanation.

**N02-REF-09 — Network Evidence Inspector (priority interactive, reuse artifact-inspector).** Lightweight synthetic miniature Network record list with logo.svg and lich-lop. Learner selects a row and compares its Request and Response fields against screen showing 04:00, B for class M Tuesday 07/04/2026. Request: M/date; Response: 14:00/B; logo response is irrelevant image data. Default no selection or logo; guide learner to relevant record, verify same request/date/class, then compare response. Feedback on logo: not evidence of schedule; on correct request: check Response of same exchange; on response: discrepancy under supplied same timezone/24h; not root cause. A correct selection must not reveal answer before required learner action. Static table covers both records and UI and worked conclusion without JS/print; label simulated, not real DevTools. Existing artifact-inspector schema first, no new generic devtools implementation/HTTP/API/status code detail. No network or sensitive data.

**N02-REF-10 — One action, multiple requests (static).** Two contrasting mini flows: filter already-loaded photos locally (can be zero new Requests if all needed data present); open new album (may fetch list + thumbnails; some UI appears earlier). No universal request count. Keep partial-result reporting example. No new interaction.

Voice: consistent Client (phía gửi yêu cầu), Server (phía tiếp nhận/xử lý/trả lời), Request (yêu cầu được gửi đi), Response (phản hồi nhận được), Protocol (quy tắc trao đổi dữ liệu). Avoid replacing terms with numerous synonyms.

### N02.04 — Chất lượng kết nối và lỗi mạng (connection-quality, v1, 10 min)

Keep fast transfer vs slow short-communication contrast, latency one-way/round trip, 200 ms = 0.2 s, perceived 8 s includes client/server/other work. Preserve 3-run values and recovery/logging, timeout uncertainty and exact current booking flow.

**N02-REF-11 — Latency & Transfer Explorer (priority conditional interactive).** Static teaching table first: 10 MB / 2 MB/s = 5 s; 10 MB / 1 MB/s = 10 s; 20 MB / 2 MB/s = 10 s (ideal constant transfer). Controls 10/20 MB, 1/2 MB/s, independent hypothetical round-trip delay 50–500 ms in 50 ms increments (default 200 ms). Output formula size/rate in seconds (all four combinations: 5/10/10/20); separate RTT in ms and seconds (200ms→0.2s); graph ideal transfer only on 0–20s axis with unit. Explain throughput can be high while latency high; do not add RTT mechanically to transfer time or treat ideal as measured total UI response. Include reset defaults (10/2/200) and static equivalent plus distinct units; unit test all combinations and delay conversion/validation. Existing engine first, custom only if verified gap; no actual speed measurement or throttling.

**N02-REF-12 — Connection Quality Comparison (static chart + data table).** Three groups x three attempts, same action: normal 1/1/1 seconds success; slow 6/7/6 seconds success; unstable 1s success / failure after 8s / 2s success. Common seconds scale 0–8, failure explicitly “Lỗi sau 8s” not success or latency; retain static accessible data. Don't discard failure to make averages look good. Place in existing comparison section, remove repeated description.

**N02-REF-13 — Network Recovery Timeline (static).** Show both connectivity and displayed data for four events: online A; disconnect, server changes B, refresh fails leaves A; reconnect but stays A (manual-refresh requirement); successful refresh displays B. Contrast automatic refresh if specified; test observable state and fresh timestamp, not simply network icon. Keep no fixed expectation independent of product requirement.

**N02-REF-14 — Timeout & Booking Recovery (diagram + existing Step Flow).** Diagram before existing `n02-booking-handoff` (`step-flow` v1 config unchanged): one booking request, Timeout after 8s, at least two possibilities (request not received vs saved but confirmation late; not exhaustive), verify actual state before considering retry under authorized rules. Keep actual Practice/inline StepFlow and feedback, no new Practice; 9:00 empty cached list, 9:02 press once, 8s timeout, 9:04 connectivity restored but list still old timestamp 9:00, 9:05 refreshed and exactly one confirmed booking. Retain exact observation and “do not resubmit blindly”, static worked example/fallback. No conclusions solely from timeout or stale list. Preserve StepFlow definition, state isolation and no-score/no-save. 
Voice: “Timeout không có nghĩa là thao tác đã thất bại”; “Ghi kết quả của từng lần thử”; “Phân biệt điều bạn nhìn thấy với nguyên nhân bạn đang nghi ngờ”; “Kết nối được khôi phục”. Keep evidence reporting practical, not repetitive caveats.

## 4. Vocabulary and summary/PDF alignment

Proposed glosses, reconcile central Vocabulary rather than create duplicate canonical glossary; use as context-specific definitions, do not mandate capitalization variants conflicting with current canonical term. Ordinary Vietnamese remains natural; English-first not mandatory, never force Vietnamese-first; no repetitive gloss. 
| Term | Gloss |
| --- | --- |
| LAN | Mạng cục bộ, kết nối các thiết bị trong một phạm vi nhất định |
| Wi-Fi | Kết nối không dây vào mạng |
| Mobile Data | Kết nối dữ liệu qua mạng di động |
| Domain Name | Tên miền dùng để tìm địa chỉ cần kết nối |
| IP Address | Địa chỉ để chuyển dữ liệu qua mạng |
| DNS | Hệ thống tra cứu thông tin theo tên miền, chẳng hạn địa chỉ IP |
| Port | Điểm nhận dữ liệu được đánh số |
| localhost | Chính môi trường đang thực hiện kết nối |
| Client | Phía gửi yêu cầu trong một lần trao đổi |
| Server | Phía tiếp nhận, xử lý và trả lời yêu cầu |
| Protocol | Quy tắc trao đổi dữ liệu |
| Request | Yêu cầu được gửi đi |
| Response | Phản hồi nhận được |
| DevTools | Bộ công cụ dành cho nhà phát triển trong trình duyệt |
| Latency | Độ trễ khi dữ liệu di chuyển qua mạng |
| Timeout | Đã vượt quá thời gian chờ được quy định |
| VPN | Mạng riêng ảo, có thể dùng để truy cập mạng nội bộ khi được cấp quyền |

Four recall summaries must cover accepted original facts and equivalent static examples, keep references. Independently readable (no “see tool above”), coherent section hierarchy, no duplicate lesson prose, no quota for words/pages. Verify actual PDF Vietnamese glyphs, readable tables/diagrams, page breaks and selectable text. No unrelated glossary audit, Question Bank rewrite or changes to assessment semantics.

## 5. Scoped refinement delivery and acceptance (future admission only)

14 numbered design items: 10 static visuals (01/02/04/05/06/08/10/12/13/14), 4 proposed new inline interactions (03/07/09/11), plus existing step-flow retained under 14. Count is design inventory, not forced quota; visual 02/05 can include tightly related subfigures, not reasons for arbitrary extra elements. Priorities 07/09/11; 03 reuse or static if no distinct learning value. New engine only scoped explicitly approved after gap; no silent new tech, common component refactor, or new general-purpose engine.

Apply the actual CP rules newly approved before work; stage labels below are delivery outputs, not a second process/extra gates:
- RF-01: reconcile exact source, prior research/outcomes, accepted data/examples, N01 lessons learned and existing component capabilities. No restart CP-02 research.
- RF-02: scoped storyboard, placement, prose cut/rewrite, static examples/visual implementation, meaningful Vietnamese, term grouping.
- RF-03: reuse existing visual/interactive contracts first, independent high-risk scoped design/feasibility before new work; unit/state/invalid config/reset and regression evidence; explicit deviation and PO decision when scope changes.
- RF-04: four Summary/PDF alignment and approved central Vocabulary updates only as needed.
- RF-05: independent educational review (scoped CP-08 expert and applicable answer-hidden learner checks), truthful isolation and actual limitations, no invented score/PASS.
- RF-06: independent technical review (scoped CP-09), all applicable static and interactive states, exact candidate tests and CI, actual downloaded PDF and print/no-JS; affected QP/PP read-only compatibility.
- RF-07: exact PR/evidence, Preview Pack, Execution Report + independent AR-08/audit per applicable current rules and PO acceptance. No automatic merge, deployment or publication.

Acceptance evidence per page: before/after measured Vietnamese word count using identical counting boundaries excluding code/metadata; disclose method and revised estimatedMinutes (not empirical reading duration); mark removed duplication, preserved original outcomes/references/scenarios and glossary consistency; show before/after complete page, mobile 320/390, tablet and desktop e.g. 768/1440, light/dark, actual visual and caption uncropped, interaction representative states and critical error/reset/keyboard, no JS/print static equivalent. PDFs 4 actual downloads/inspection, no hard one-page target. Render all relevant routes incl EN/fallback contract, no overflow, readable labels, not merely screenshot assertions. Exact independent reviews, evidence scope/reuse applicability, actual CI and unresolved findings. Block on material semantic/technical/accessibility failures per canonical rules; preserve accepted evidence; report honestly NOT_RUN/NOT_VERIFIED, do not relabel as PASS. Apply updated LANG/EDU-02/06/10 in the existing independent review: sample and inspect actual connected prose, canonical acronym/gloss and case, local caveats, natural captions/feedback, and recall-oriented Takeaways; locate material meaning defects or targeted readability repairs with learner impact and retest, allow equally clear stylistic alternatives. No new language gate, score, hard sentence/word quota or additional review round. No QP/PP pipeline rerun unless separate PO authorization.

## 6. Admission hold and next action

Design only. No active record, index row, owner assignment, branch for implementation, worker claim or schedule change. N01 PR #121 was IN_REVIEW at preparation; review its final accepted evidence and reuse lessons/components after integration, verify current dev. Wait for N01 final PO acceptance/integration. Then await PO-authorized integration of CP PR #123 and this design PR #122 into dev with applicable CI; verify exact approved policy/brief identity and reconcile any material changes. No claim or dispatch until separate explicit PO admission. Future PO admission must pin exact approved brief and applicable revised policy, reconcile dependencies/eligibility/exclusive worker; no implied admission by merging this docs PR. No N03–N09/F05 authorization. 
