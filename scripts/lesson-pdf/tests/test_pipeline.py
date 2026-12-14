import io
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

from pypdf import PdfWriter
from pypdf.generic import (
    DecodedStreamObject, DictionaryObject, NameObject,
)

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pipeline import (
    Pipeline, ROOT, TOOL, SOURCE, PUBLIC, STAGED, MANIFEST,
    metadata, json_bytes,
)


ENTRY = {
    "lessonId": "sample-m01-lesson", "domainId": "sample",
    "moduleId": "sample-m01", "slug": "lesson", "title": "Fixture lesson",
    "locale": "vi", "version": 1, "published": False, "current": True,
}
STEM = Path("sample/m01/lesson.vi")
PDF = STEM.with_suffix(".vi.pdf")
RECORD = STEM.with_suffix(".vi.json")
SUMMARY = STEM.with_suffix(".vi.md")


def args(lesson=None, module=None, force=False, dist=False):
    return SimpleNamespace(lesson=lesson, module=module, force=force, dist=dist)


def mock_pdf(item):
    """Small structurally valid PDF with extractable text; no renderer required."""
    writer = PdfWriter()
    page = writer.add_blank_page(width=595, height=842)
    page[NameObject("/Resources")] = DictionaryObject({
        NameObject("/Font"): DictionaryObject({
            NameObject("/F1"): DictionaryObject({
                NameObject("/Type"): NameObject("/Font"),
                NameObject("/Subtype"): NameObject("/Type1"),
                NameObject("/BaseFont"): NameObject("/Helvetica"),
            }),
        }),
    })
    content = DecodedStreamObject()
    content.set_data(b"BT /F1 12 Tf 20 800 Td (Fixture) Tj ET")
    page[NameObject("/Contents")] = content
    writer.add_metadata({"/Title": item[1]["title"]})
    stream = io.BytesIO()
    writer.write(stream)
    return stream.getvalue()


class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        shutil.copytree(ROOT / TOOL, self.root / TOOL,
                        ignore=shutil.ignore_patterns("__pycache__", "tests"))
        self.entry = dict(ENTRY)
        self.source = self.root / SOURCE / SUMMARY
        self.source.parent.mkdir(parents=True)
        self.write_summary()
        self.renders = 0

    def write_summary(self, addition=""):
        values = {key: value for key, value in self.entry.items()
                  if key not in ("published", "current")}
        body = "---\n" + "\n".join(
            f"{key}: {json.dumps(value)}" for key, value in values.items()
        ) + "\n---\n\n## Nội dung\n\nVí dụ tiếng Việt.\n" + addition
        self.source.write_text(body, encoding="utf-8")

    def pipeline(self, entries=None):
        return Pipeline(self.root, [self.entry] if entries is None else entries,
                        fonts=lambda _: [])

    def render(self, item):
        self.renders += 1
        return mock_pdf(item)

    def enable(self):
        (self.root / TOOL / "policy.json").write_bytes(
            json_bytes({"enabled": True, "exemptLessonIds": []}))

    def test_source_only_and_grandfathered(self):
        self.pipeline([]).validate(args())
        self.pipeline([]).generate(args(), self.render)
        self.assertEqual(self.renders, 0)
        self.entry["published"] = True
        self.pipeline().validate(args())
        self.enable()
        with self.assertRaisesRegex(ValueError, "Missing PDF"):
            self.pipeline().validate(args())

    def test_incremental_force_and_source_changes(self):
        self.pipeline().generate(args(), self.render)
        self.pipeline().generate(args(), self.render)
        self.assertEqual(self.renders, 1)
        self.pipeline().generate(args(force=True), self.render)
        self.assertEqual(self.renders, 2)
        self.write_summary("Updated\n")
        with self.assertRaisesRegex(ValueError, "Stale"):
            self.pipeline().validate(args())
        self.pipeline().generate(args(), self.render)
        self.assertEqual(self.renders, 3)

    def test_template_change_and_corrupt_output(self):
        self.pipeline().generate(args(), self.render)
        with (self.root / TOOL / "templates/lesson.css").open("a") as stream:
            stream.write("\n/* changed template */\n")
        with self.assertRaisesRegex(ValueError, "Stale"):
            self.pipeline().validate(args())
        self.pipeline().generate(args(), self.render)
        (self.root / STAGED / PDF).write_bytes(b"broken")
        with self.assertRaises(Exception):
            self.pipeline().validate(args())
        self.pipeline().generate(args(), self.render)
        self.assertEqual(self.renders, 3)

    def test_draft_publication_preserves_bytes(self):
        self.pipeline().generate(args(), self.render)
        original = (self.root / STAGED / PDF).read_bytes()
        self.assertFalse((self.root / PUBLIC / PDF).exists())
        self.entry["published"] = True
        with self.assertRaisesRegex(ValueError, "Missing PDF"):
            self.pipeline().validate(args())
        self.pipeline().generate(args(), self.render)
        self.assertEqual(self.renders, 1)
        self.assertEqual((self.root / PUBLIC / PDF).read_bytes(), original)
        self.assertFalse((self.root / STAGED / PDF).exists())
        self.entry["published"] = False
        self.pipeline().generate(args(), self.render)
        self.assertFalse((self.root / PUBLIC / PDF).exists())
        self.assertEqual(self.renders, 1)

    def test_reject_public_draft_and_orphan(self):
        self.pipeline().generate(args(), self.render)
        public = self.root / PUBLIC / PDF
        public.parent.mkdir(parents=True)
        shutil.copyfile(self.root / STAGED / PDF, public)
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            self.pipeline().validate(args())
        public.unlink()
        self.source.unlink()
        with self.assertRaisesRegex(ValueError, "Orphan"):
            self.pipeline().validate(args())

    def test_dist_inventory(self):
        self.entry["published"] = True
        self.pipeline().generate(args(), self.render)
        shutil.copytree(self.root / "website/public", self.root / "website/dist")
        self.pipeline().validate(args(dist=True))
        leaked = self.root / "website/dist/draft.pdf"
        shutil.copyfile(self.root / PUBLIC / PDF, leaked)
        with self.assertRaisesRegex(ValueError, "Built PDF inventory"):
            self.pipeline().validate(args(dist=True))

    def test_version_locale_identity(self):
        self.pipeline().generate(args(), self.render)
        self.entry["version"] = 2
        with self.assertRaisesRegex(ValueError, "mismatch version"):
            self.pipeline().validate(args())
        self.entry["version"] = 1
        self.entry["current"] = False
        with self.assertRaisesRegex(ValueError, "Stale locale"):
            self.pipeline().validate(args())
        with self.assertRaisesRegex(ValueError, "No approved"):
            self.pipeline().generate(args(lesson="unknown"), self.render)

    def test_metadata_and_path_errors(self):
        original = self.source.read_bytes()
        with self.assertRaisesRegex(ValueError, "duplicate YAML"):
            metadata(original.replace(b"version: 1", b"version: 1\nversion: 2"),
                     self.source)
        with self.assertRaisesRegex(ValueError, "Invalid version"):
            metadata(original.replace(b"version: 1", b"version: true"), self.source)
        self.source.rename(self.source.with_name("wrong.vi.md"))
        with self.assertRaisesRegex(ValueError, "path does not match"):
            self.pipeline()

    def test_failed_render_preserves_existing_output(self):
        self.pipeline().generate(args(), self.render)
        old = (self.root / STAGED / PDF).read_bytes()
        self.write_summary("Changed\n")
        def fail(_):
            raise RuntimeError("renderer error")
        with self.assertRaisesRegex(RuntimeError, "renderer error"):
            self.pipeline().generate(args(), fail)
        self.assertEqual((self.root / STAGED / PDF).read_bytes(), old)

    def test_missing_required_summary(self):
        self.enable()
        self.entry["published"] = True
        self.source.unlink()
        with self.assertRaisesRegex(ValueError, "Missing approved Summary"):
            self.pipeline().validate(args())


if __name__ == "__main__":
    unittest.main()
