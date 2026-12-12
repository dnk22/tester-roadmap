import { useId, useState } from "react";
import type { Locale } from "../../../../i18n/locales.ts";
import { t } from "../../../../i18n/messages.ts";
import type { RangeSimulatorConfig } from "../interactiveRegistry.ts";
import { useHydrated } from "../useHydrated.ts";
import { isSupportedDemand, memoryBalance } from "./rangeSimulator.ts";

type Props = Omit<RangeSimulatorConfig, "title"> & { locale: Locale };

export default function RangeSimulator({
  capacityGiB,
  maxDemandGiB,
  initialDemandGiB,
  locale,
}: Props) {
  const hydrated = useHydrated();
  const [demandGiB, setDemandGiB] = useState(initialDemandGiB);
  const sliderId = useId();
  const balance = memoryBalance(capacityGiB, demandGiB);
  const demandLabel = t("learningMemoryDemand", locale);
  const balanceLabel = t(
    balance.kind === "remaining"
      ? "learningMemoryRemaining"
      : "learningMemoryShortage",
    locale,
  );

  return (
    <div>
      <p>{t("learningMemoryAssumption", locale)}</p>
      <p>
        {t("learningMemoryCapacity", locale)}:{" "}
        <strong>{capacityGiB} GiB</strong>
      </p>
      {hydrated ? (
        <div className="interactive-range">
          <label htmlFor={sliderId}>{demandLabel}</label>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={maxDemandGiB}
            step={1}
            value={demandGiB}
            aria-valuetext={demandGiB + " GiB"}
            onChange={(event) => {
              const value = event.currentTarget.valueAsNumber;
              if (isSupportedDemand(value, maxDemandGiB)) setDemandGiB(value);
            }}
          />
        </div>
      ) : null}
      <p>
        {demandLabel}: <strong>{demandGiB} GiB</strong>
      </p>
      <p role={hydrated ? "status" : undefined}>
        {balanceLabel}: <strong>{balance.giB} GiB</strong>
      </p>
      {hydrated ? (
        <div className="interactive-actions">
          <button
            type="button"
            className="tl-button outline tl-size-md"
            onClick={() => setDemandGiB(initialDemandGiB)}
          >
            {t("reset", locale)}
          </button>
        </div>
      ) : null}
    </div>
  );
}
