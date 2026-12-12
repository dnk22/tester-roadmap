import { useLocale } from "../../i18n/useLocale.ts";
import { t } from "../../i18n/messages.ts";
import { useState } from "react";

export default function DemoResponse() {
  const locale = useLocale();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="demo-controls">
      <button
        type="button"
        aria-expanded={isVisible}
        aria-controls="demo-response"
        onClick={() => setIsVisible(!isVisible)}
      >
        {isVisible ? t("hideResponse", locale) : t("showResponse", locale)}
      </button>
      <p id="demo-response" hidden={!isVisible} role="status">
        {t("sampleResponse", locale)}
      </p>
    </div>
  );
}
