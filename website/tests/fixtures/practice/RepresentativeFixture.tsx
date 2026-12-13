import { lazy, Suspense, useState } from "react";
import { useLocale } from "../../../src/i18n/useLocale.ts";
import { representativePracticeEngines } from "../../../src/features/practice/registry/representativePracticeEngines.ts";
import type { PracticeArtifactDraft } from "../../../src/features/practice/shared/practiceExercise.ts";
import PersistentGuestPracticeFixture from "./PersistentGuestPracticeFixture.tsx";
import type { RepresentativeFixtureData } from "./representativeFixtureData.ts";

const features = new Map(
  representativePracticeEngines.map(({ componentKey, load }) => [
    componentKey,
    lazy(load),
  ]),
);

export default function RepresentativeFixture({
  fixture,
}: {
  fixture: RepresentativeFixtureData;
}) {
  const { id, version, engineVersion } = fixture.views.vi.definition;
  const identity = [id, version, engineVersion].join("/");
  return (
    <>
      <FixtureInstance key={identity + "/first"} fixture={fixture} />
      {fixture.scenario === "twins" && (
        <FixtureInstance key={identity + "/second"} fixture={fixture} />
      )}
    </>
  );
}

function FixtureInstance({ fixture }: { fixture: RepresentativeFixtureData }) {
  const locale = useLocale();
  const view = fixture.views[locale];
  const [received, setReceived] = useState<PracticeArtifactDraft>();
  const Feature = features.get(fixture.componentKey);
  const vi = locale === "vi";
  if (!Feature)
    return (
      <p>{vi ? "Hoạt động chưa sẵn sàng." : "This activity is unavailable."}</p>
    );

  if (fixture.scenario.startsWith("persist-"))
    return (
      <PersistentGuestPracticeFixture
        Feature={Feature}
        view={view}
        locale={locale}
      />
    );
  return (
    <section>
      <Suspense
        fallback={
          <p role="status">
            {vi ? "Đang mở bài thực hành…" : "Opening practice…"}
          </p>
        }
      >
        <Feature
          locale={locale}
          content={view}
          metadata={view.definition}
          config={view.definition.config}
          onArtifactRequest={setReceived}
        />
      </Suspense>
      {received && (
        <p role="status" data-artifact-draft={received.artifactType}>
          {vi
            ? "Đã nhận bản nháp kiểm thử. Không lưu dữ liệu."
            : "Test draft received. Nothing is stored."}{" "}
          {received.title}
        </p>
      )}
    </section>
  );
}
