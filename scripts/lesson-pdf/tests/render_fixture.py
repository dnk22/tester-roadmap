"""Manual renderer smoke; outputs only to a caller-provided local directory."""
import argparse
import shutil
import sys
import tempfile
from pathlib import Path
from types import SimpleNamespace

from pypdf import PdfReader

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pipeline import Pipeline, ROOT, TOOL, SOURCE, STAGED, metadata

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output", type=Path, required=True)
args = parser.parse_args()
output = args.output.resolve()
if output.is_relative_to(ROOT / "website/public") or output.is_relative_to(ROOT / "website/dist"):
    parser.error("Fixture PDF must remain outside deployable assets")
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    shutil.copytree(ROOT / TOOL, root / TOOL,
                    ignore=shutil.ignore_patterns("__pycache__"))
    source = root / SOURCE / "fixture/pdf/sample.vi.md"
    source.parent.mkdir(parents=True)
    fixtures = ROOT / TOOL / "tests/fixtures"
    shutil.copyfile(fixtures / "summary.vi.md", source)
    shutil.copyfile(fixtures / "diagram.svg", source.parent / "diagram.svg")
    from pipeline import font_inputs
    entry, _ = metadata(source.read_bytes(), source)
    entry.update(published=False, current=True)
    pipeline = Pipeline(root, [entry], fonts=lambda _: font_inputs(ROOT))
    options = SimpleNamespace(lesson=None, module=None, force=False, dist=False)
    pipeline.generate(options)
    result = root / STAGED / "fixture/pdf/sample.vi.pdf"
    reader = PdfReader(result)
    text = "\n".join(page.extract_text() for page in reader.pages)
    assert "Tiếng Việt" in text, "Vietnamese text extraction failed"
    assert len(reader.pages) >= 2, "Expected multipage fixture"
    output.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(result, output)
    print(f"Fixture PDF: {output}; pages={len(reader.pages)}")
