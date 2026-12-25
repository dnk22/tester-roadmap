import assert from "node:assert/strict";

const tolerance = 1; // CSS px; allow fractional placement from flex/grid gaps.

function near(actual, expected, message) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message}: ${actual}px, expected ${expected}px (±${tolerance}px)`,
  );
}

export async function assertInteractiveActionSpacing(row, context) {
  await row.waitFor();
  const layout = await row.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      left: box.left,
      right: box.right,
      width: box.width,
      overflow: element.scrollWidth - element.clientWidth,
      flexWrap: style.flexWrap,
      columnGap: parseFloat(style.columnGap),
      rowGap: parseFloat(style.rowGap),
      buttons: [...element.querySelectorAll(":scope > .tl-button")].map(
        (button) => {
          const { left, right, top, bottom, height } =
            button.getBoundingClientRect();
          const { marginBlockStart, minBlockSize } = getComputedStyle(button);
          const range = document.createRange();
          const text = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
          const lines = new Set();
          for (let node = text.nextNode(); node; node = text.nextNode()) {
            if (!node.textContent.trim()) continue;
            range.selectNodeContents(node);
            for (const rect of range.getClientRects())
              if (rect.width > 0) lines.add(rect.top);
          }
          return {
            left,
            right,
            top,
            bottom,
            height,
            margin: parseFloat(marginBlockStart),
            minHeight: parseFloat(minBlockSize),
            lines: lines.size,
            label: button.textContent.trim(),
          };
        },
      ),
    };
  });
  assert.equal(layout.flexWrap, "wrap", context);
  assert.ok(
    layout.columnGap > 0 && layout.rowGap > 0,
    `${context}: action gaps must be positive`,
  );
  assert.ok(layout.overflow <= tolerance, `${context}: action row overflow`);
  assert.ok(layout.buttons.length > 0, `${context}: no rendered actions`);

  const rows = [];
  for (const [index, button] of layout.buttons.entries()) {
    const label = `${context}: ${button.label}`;
    near(button.margin, 0, `${label}: no extra Markdown margin`);
    assert.ok(button.lines > 0, `${label}: label text is rendered`);
    assert.ok(button.height >= button.minHeight - tolerance, label);
    assert.ok(
      button.left >= layout.left - tolerance &&
        button.right <= layout.right + tolerance,
      `${label}: control fits in the action row`,
    );

    const previous = layout.buttons[index - 1];
    if (!previous || button.left <= previous.left + tolerance) {
      if (previous) {
        const previousBottom = Math.max(
          ...rows.at(-1).map(({ bottom }) => bottom),
        );
        near(
          button.top - previousBottom,
          layout.rowGap,
          `${label}: wrapped row gap`,
        );
      }
      rows.push([button]);
    } else {
      near(button.top, previous.top, `${label}: same-row top`);
      near(
        button.left - previous.right,
        layout.columnGap,
        `${label}: action column gap`,
      );
      const peer = rows
        .at(-1)
        .find(
          (item) => item.lines === 1 && item.minHeight === button.minHeight,
        );
      if (button.lines === 1 && peer)
        near(button.height, peer.height, `${label}: equal single-line height`);
      rows.at(-1).push(button);
    }
  }
  return { ...layout, rows: rows.length };
}

export async function assertDecisionOptionSpacing(fieldset, context) {
  await fieldset.waitFor();
  const layout = await fieldset.evaluate((element) => ({
    gap: parseFloat(getComputedStyle(element).rowGap),
    overflow: element.scrollWidth - element.clientWidth,
    options: [...element.querySelectorAll(":scope > .decision-option")].map(
      (option) => {
        const { top, bottom, height } = option.getBoundingClientRect();
        return {
          top,
          bottom,
          height,
          margin: parseFloat(getComputedStyle(option).marginBlockStart),
        };
      },
    ),
  }));
  assert.ok(layout.gap > 0, `${context}: option gap must be positive`);
  assert.ok(layout.overflow <= tolerance, `${context}: options overflow`);
  assert.ok(layout.options.length > 1, `${context}: missing decision options`);
  for (const [index, option] of layout.options.entries()) {
    near(option.margin, 0, `${context}: option ${index + 1} Markdown margin`);
    if (index)
      near(
        option.top - layout.options[index - 1].bottom,
        layout.gap,
        `${context}: gap before option ${index + 1}`,
      );
  }
  return layout;
}

export async function assertInspectorRegionSpacing(active, context) {
  const regions = await active
    .locator(".decision-clause > .decision-region")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const previous = element.previousElementSibling;
        return {
          margin: parseFloat(getComputedStyle(element).marginBlockStart),
          actualGap:
            element.getBoundingClientRect().top -
            previous.getBoundingClientRect().bottom,
          gridGap: parseFloat(getComputedStyle(element.parentElement).rowGap),
          previousMargin: parseFloat(getComputedStyle(previous).marginBlockEnd),
          neighboringRegion: previous.matches(".decision-region"),
        };
      }),
    );
  assert.ok(regions.length > 0, `${context}: missing evidence regions`);
  for (const [index, region] of regions.entries()) {
    const label = `${context}: evidence region ${index + 1}`;
    near(region.margin, 0, `${label}: no extra Markdown margin`);
    near(
      region.actualGap,
      region.gridGap + region.previousMargin,
      `${label}: clause spacing`,
    );
  }
  return regions;
}
