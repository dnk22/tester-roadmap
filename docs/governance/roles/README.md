# Role profiles

<!-- docs-graph -->
```json
{
  "id": "AR-FRAMEWORK",
  "kind": "standard"
}
```
<!-- /docs-graph -->

Eight reusable profiles; no fixed worker count, no intermediate logical-role mapping. Instances use unique assignment IDs and relevant specialization. The [permission matrix](../project-governance.md) controls action scope; competency is verified from actual capability, not the label.

| Profile | Default scope |
| --- | --- |
| [AR-01 Research](research-specialist.md) | Read-only research and evidence |
| [AR-02 Instructional Designer](instructional-designer.md) | Read-only learner/knowledge design and internal plans |
| [AR-03 Content Author](content-author.md) | Explicitly assigned content files |
| [AR-04 UI/UX](ui-ux-designer.md) | Read-only product design/evidence |
| [AR-05 Developer](software-engineer.md) | Explicit scoped source/test writes |
| [AR-06 Educational QA](educational-qa.md) | Read-only knowledge review; evidence |
| [AR-07 Technical QA](technical-qa.md) | Test-only, explicitly authorized fixture/test write |
| [AR-08 Independent Reviewer](independent-reviewer.md) | Read-only exact candidate review |


Use the relevant profile, [assignment contract](../assignment-contract.md), [knowledge-gap rules](../knowledge-gap-resolution.md), actual scope and applicable workflow route. Roles may be combined only for compatible production scopes without compromising independence; final AR-08 is independent of all production and relevant upstream knowledge/design. Independent baseline/QA as required by [verification loop](../harness/verification-loop.md); model and resources follow [orchestration](../agent-orchestration.md#ma-03--model-selection-and-resource-budget) only. CP/QP/PP, QA and CD define specialization-specific stage responsibilities. No new profiles, standing workers or role-switch review solely for a technology or module.
