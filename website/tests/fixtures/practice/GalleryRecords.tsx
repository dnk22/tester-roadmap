import { useState } from "react";
import type { Locale } from "../../../src/i18n/locales.ts";
import { t } from "../../../src/i18n/messages.ts";
import {
  PracticeRecordTabs,
  type RecordPane,
} from "../../../src/features/practice/integration/PracticeRecordTabs.tsx";

export default function GalleryRecords({ locale }: { locale: Locale }) {
  const [tab, select] = useState<RecordPane>();
  return (
    <PracticeRecordTabs tab={tab} select={select} locale={locale}>
      {tab === "attempts" ? (
        <p>{t("practiceNoHistory", locale)}</p>
      ) : (
        <details>
          <summary>
            {locale === "vi" ? "Phiếu mô phỏng" : "Sample note"}
          </summary>
          <p>
            {locale === "vi"
              ? "Ví dụ nội bộ, không có dữ liệu thật."
              : "Internal example without real data."}
          </p>
        </details>
      )}
    </PracticeRecordTabs>
  );
}
