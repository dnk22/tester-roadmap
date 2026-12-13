import assert from "node:assert/strict";

const id = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const when = "2026-12-13T00:00:00.000Z";
const note = {
  operationId: id(100),
  artifactId: id(101),
  practiceId: "practice-1",
  artifactType: "NOTE",
  title: "Cross-tab note",
  schemaVersion: 1,
  content: { text: "Private synthetic note" },
};
const report = {
  ...note,
  operationId: id(102),
  artifactId: id(103),
  artifactType: "BUG_REPORT",
  title: "Cross-tab report",
  content: {
    steps: ["Open synthetic form"],
    expected: "Accepted",
    actual: "Rejected",
  },
};
function detail({ artifactId: identity, operationId: _operationId, ...rest }) {
  return { ...rest, id: identity, createdAt: when, updatedAt: when };
}

export async function exerciseRegistryAcknowledgement(browser, open) {
  const context = await browser.newContext();
  const pages = [];
  try {
    const origin = await open(context);
    const peer = await open(context);
    pages.push(origin, peer);
    await origin.evaluate(() => window.testerlabV2.seedRegistryAck());
    await origin.evaluate(() => window.testerlabV2.startRegistryAck(false));
    await peer.evaluate(() => window.testerlabV2.startRegistryAck(true));

    const calls = () =>
      peer.evaluate(() => window.testerlabV2.registryAckCalls());
    const next = async (index, operationId, method) => {
      await peer.waitForFunction(
        (i) => window.testerlabV2.registryAckCalls().length > i,
        index,
      );
      const value = (await calls())[index];
      assert.equal(value.name, method);
      assert.equal(value.args.p_operation_id, operationId);
    };
    const respond = (index, data, error) =>
      peer.evaluate(
        ([i, value, reason]) =>
          window.testerlabV2.registryAckReply(i, value, reason),
        [index, data, error],
      );
    const commit = (request, resume = false) =>
      origin.evaluate(
        ([op, retry]) => window.testerlabV2.registryAckCommit(op, retry),
        [request, resume],
      );
    const save = (input, resume = false) =>
      origin.evaluate(
        ([op, retry]) => window.testerlabV2.registryAckSave(op, retry),
        [input, resume],
      );
    const signal = (event) =>
      origin.evaluate((ev) => window.testerlabV2.registryAckSignal(ev), event);

    // Authoritative data is deliberately already readable from the fixture.
    // The initiating consumer still must not claim another tab completed the
    // actual operation until a validated server acknowledgement is settled.
    await origin.evaluate(
      (value) => window.testerlabV2.registryAckSetDetail(value),
      detail(note),
    );
    let early = false;
    const first = save(note).then((result) => {
      early = true;
      return result;
    });
    await next(0, note.operationId, "save_artifact");
    await origin.waitForFunction(() =>
      window.testerlabV2.registryAckOriginParked(),
    );
    await signal({ operationId: note.operationId, kind: "confirmed" });
    await signal({ operationId: report.operationId, kind: "confirmed" });
    assert.equal(
      (await peer.evaluate(() => window.testerlabV2.registryAckState()))
        .pending,
      1,
    );
    assert.equal(
      early,
      false,
      "Neither entity state nor broadcast alone verifies this operation",
    );

    // Admit a different ID while the NOTE is still in flight, then keep FIFO.
    await origin.evaluate(
      (value) => window.testerlabV2.registryAckSetDetail(value),
      detail(report),
    );
    const second = save(report);
    await origin.waitForFunction(
      async () => (await window.testerlabV2.registryAckState()).pending === 2,
    );
    assert.equal((await calls()).length, 1);
    await respond(0, detail(note));
    await next(1, report.operationId, "save_artifact");
    await respond(1, detail(report));
    assert.deepEqual(await first, { ok: true, value: detail(note) });
    assert.deepEqual(await second, { ok: true, value: detail(report) });
    await signal({ operationId: note.operationId, kind: "confirmed" });
    assert.deepEqual(await save(note, true), { ok: true, value: detail(note) });
    assert.deepEqual(
      await save({ ...note, title: "Different payload" }, true),
      { ok: false, reason: "OPERATION_CONFLICT" },
    );

    const bookmark = {
      kind: "SET_BOOKMARK",
      input: {
        operationId: id(104),
        targetType: "LESSON",
        targetId: "lesson-1",
        bookmarked: true,
      },
    };
    const aborted = commit(bookmark);
    await next(2, bookmark.input.operationId, "set_bookmark");
    await origin.evaluate(
      (key) => window.testerlabV2.registryAckCancel(key),
      bookmark.input.operationId,
    );
    assert.deepEqual(await aborted, { ok: false, reason: "CANCELLED" });
    await respond(2, {
      targetType: "LESSON",
      targetId: "lesson-1",
      bookmarked: true,
      createdAt: when,
    });
    await peer.waitForFunction(
      async (operationId) =>
        (await window.testerlabV2.registryAckState()).dispositions.some(
          (event) =>
            event.operationId === operationId && event.kind === "confirmed",
        ),
      bookmark.input.operationId,
    );
    assert.deepEqual(await commit(bookmark, true), {
      ok: true,
      value: "confirmed",
    });

    const remove = {
      kind: "DELETE_ARTIFACT",
      input: { operationId: id(105), artifactId: note.artifactId },
    };
    const otherPractice = {
      ...detail(note),
      id: id(112),
      practiceId: "other-practice",
    };
    await origin.evaluate(
      (value) => window.testerlabV2.registryAckSetDetail(value),
      otherPractice,
    );
    assert.deepEqual(
      await origin.evaluate(
        ([artifactId, operationId]) =>
          window.testerlabV2.registryAckDelete(artifactId, operationId),
        [otherPractice.id, id(113)],
      ),
      { ok: false, reason: "NOT_FOUND" },
    );
    assert.equal(
      (await calls()).length,
      3,
      "A different Practice must not dispatch a deletion.",
    );
    const deleted = origin.evaluate(
      ({ artifactId, operationId }) =>
        window.testerlabV2.registryAckDelete(artifactId, operationId),
      remove.input,
    );
    await next(3, remove.input.operationId, "delete_artifact");
    await respond(3, { artifactId: note.artifactId, deleted: true });
    assert.deepEqual(await deleted, { ok: true, value: "confirmed" });
    await origin.evaluate(
      (artifactId) => window.testerlabV2.registryAckRemoveDetail(artifactId),
      note.artifactId,
    );
    assert.deepEqual(
      await origin.evaluate(
        ({ artifactId, operationId }) =>
          window.testerlabV2.registryAckDelete(artifactId, operationId, true),
        remove.input,
      ),
      { ok: true, value: "confirmed" },
    );

    const rejected = {
      ...remove,
      input: { ...remove.input, operationId: id(106) },
    };
    const failure = commit(rejected);
    await next(4, rejected.input.operationId, "delete_artifact");
    await respond(4, null, "NOT_FOUND");
    assert.deepEqual(await failure, { ok: false, reason: "NOT_FOUND" });
    assert.equal(
      await peer.evaluate(
        (key) => window.testerlabV2.registryAckDiscard(key),
        rejected.input.operationId,
      ),
      true,
    );
    assert.deepEqual(await commit(rejected, true), {
      ok: false,
      reason: "REGISTRY_DISCARDED",
    });
    const unknown = {
      ...bookmark,
      input: { ...bookmark.input, operationId: id(107) },
    };
    assert.deepEqual(await commit(unknown, true), {
      ok: false,
      reason: "REGISTRY_UNVERIFIED",
    });

    const pending = {
      ...bookmark,
      input: { ...bookmark.input, operationId: id(109) },
    };
    await origin.evaluate(() =>
      Object.defineProperty(navigator, "onLine", {
        configurable: true,
        value: false,
      }),
    );
    assert.deepEqual(await commit(pending), {
      ok: false,
      reason: "REGISTRY_PENDING",
    });
    await next(5, pending.input.operationId, "set_bookmark");
    await respond(5, {
      targetType: "LESSON",
      targetId: "lesson-1",
      bookmarked: true,
      createdAt: when,
    });
    await peer.waitForFunction(
      async () => (await window.testerlabV2.registryAckState()).pending === 0,
    );
    assert.deepEqual(await commit(pending, true), {
      ok: true,
      value: "confirmed",
    });

    const differentOwner = await open(context);
    pages.push(differentOwner);
    await differentOwner.evaluate(
      (other) => window.testerlabV2.startRegistryAck(false, undefined, other),
      "account:" + id(110),
    );
    assert.equal(
      (
        await differentOwner.evaluate(
          (req) => window.testerlabV2.registryAckCommit(req, true),
          bookmark,
        )
      ).ok,
      false,
    );

    const stale = await open(context);
    pages.push(stale);
    await stale.evaluate(
      (other) => window.testerlabV2.startRegistryAck(false, other),
      id(108),
    );
    const invalidGeneration = await stale.evaluate(
      (req) => window.testerlabV2.registryAckCommit(req, true),
      bookmark,
    );
    assert.equal(invalidGeneration.ok, false);
    await peer.evaluate(() => window.testerlabV2.registryAckClose());
    assert.deepEqual(
      await save(report, true),
      { ok: true, value: detail(report) },
      "Peer shutdown cannot erase already verified acknowledgement",
    );

    const state = await origin.evaluate(() =>
      window.testerlabV2.registryAckState(),
    );
    assert.equal(state.pending, 0);
    assert.equal(
      (await calls()).length,
      6,
      "Recovery must not re-send any completed or discarded operation",
    );
    assert.deepEqual(
      await origin.evaluate(() => window.testerlabV2.registryAckCalls()),
      [],
    );
    assert.ok(!JSON.stringify(state.cache).includes(note.content.text));
    console.log(
      "PASS F27 real two-tab IndexedDB/Web Locks: exact Note/Report, delete/bookmark, FIFO, lost or late signals, abort, conflict, discarded, unknown and stale generation; no duplicate send",
    );
  } finally {
    await Promise.all(
      pages.map((page) =>
        page
          .evaluate(() => window.testerlabV2.registryAckClose())
          .catch(() => {}),
      ),
    );
    await context.close();
  }
}
