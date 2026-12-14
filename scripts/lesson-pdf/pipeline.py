"""Developer-side lesson PDF generation; read-only validation in Website CI."""
import argparse
import hashlib
import html
import io
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from html.parser import HTMLParser
from string import Template
from urllib.parse import unquote, urlsplit

import yaml
from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[2]
TOOL = Path("scripts/lesson-pdf")
SOURCE = Path("sources/learning")
PUBLIC = Path("website/public/resources/pdf/learning")
STAGED = Path("resources/lesson-pdf/staged")
MANIFEST = Path("resources/lesson-pdf/manifest")
ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*\Z")
FIELDS = {"lessonId", "domainId", "moduleId", "slug", "title", "locale", "version"}
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif"}
PANDOC_VERSION = "3.1.11.1"


def require(condition, message):
    if not condition:
        raise ValueError(message)


class UniqueYamlLoader(yaml.SafeLoader):
    pass


def unique_mapping(loader, node):
    result = {}
    for key_node, value_node in node.value:
        key = loader.construct_object(key_node)
        require(isinstance(key, str) and key not in result,
                f"Invalid or duplicate YAML key: {key!r}")
        result[key] = loader.construct_object(value_node)
    return result


UniqueYamlLoader.add_constructor(
    yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG, unique_mapping)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def json_bytes(data):
    return (json.dumps(data, ensure_ascii=False, sort_keys=True,
                       indent=2) + "\n").encode()


def safe(root, relative):
    relative = Path(relative)
    require(not relative.is_absolute() and ".." not in relative.parts,
            f"Unsafe path: {relative}")
    path = root / relative
    require(path.resolve().is_relative_to(root.resolve()), f"Path escapes root: {path}")
    for part in [path, *path.parents]:
        if part == root:
            break
        require(not part.is_symlink(), f"Unexpected symlink: {part}")
    return path


def walk(root, relative):
    base = safe(root, relative)
    if not base.exists():
        return []
    require(base.is_dir(), f"Expected directory: {base}")
    result = []
    for path in sorted(base.rglob("*")):
        safe(root, path.relative_to(root))
        if path.is_file():
            result.append(path)
    return result


def atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        temporary = Path(stream.name)
        stream.write(data)
    try:
        os.chmod(temporary, 0o644)
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


def metadata(raw, path):
    match = re.match(r"\A---\r?\n(.*?)\r?\n---(?:\r?\n|\Z)(.*)\Z",
                     raw.decode("utf-8"), re.S)
    require(match is not None, f"Missing frontmatter: {path}")
    data = yaml.load(match[1], Loader=UniqueYamlLoader)
    require(isinstance(data, dict) and set(data) == FIELDS,
            f"Expected fields {sorted(FIELDS)}: {path}")
    for field in ("lessonId", "domainId", "moduleId", "slug"):
        require(isinstance(data[field], str) and len(data[field]) <= 128
                and ID.fullmatch(data[field]), f"Invalid {field}: {path}")
    require(isinstance(data["title"], str) and data["title"].strip(),
            f"Missing title: {path}")
    require(data["locale"] in ("vi", "en"), f"Invalid locale: {path}")
    require(type(data["version"]) is int and 0 < data["version"] <= 2147483647,
            f"Invalid version: {path}")
    require(match[2].strip(), f"Empty summary: {path}")
    return data, match[2]


def relative_stem(data):
    domain = data["domainId"]
    module = data["moduleId"].removeprefix(domain + "-")
    return Path(domain, module, data["slug"] + "." + data["locale"])


def extension(stem, suffix):
    return stem.parent / (stem.name + suffix)


def load_registry(root):
    output = subprocess.check_output(
        ["node", "scripts/content/lesson-pdf-registry.mjs"],
        cwd=root / "website", text=True)
    return json.loads(output)


def pdf_integrity(raw, title):
    reader = PdfReader(io.BytesIO(raw), strict=True)
    require(not reader.is_encrypted and len(reader.pages) > 0, "Empty/encrypted PDF")
    require(reader.metadata and reader.metadata.title == title,
            "PDF title does not match the summary")
    require(any((page.extract_text() or "").strip() for page in reader.pages),
            "PDF has no extractable text")


def font_inputs(root):
    """Use the already pinned, redistributable Fontsource packages."""
    base = root / "website/node_modules"
    inputs = []
    for name, css_names in (
        ("@fontsource/be-vietnam-pro",
         ("400.css", "600.css", "700.css", "400-italic.css", "700-italic.css")),
        ("@fontsource-variable/jetbrains-mono", ("index.css",)),
    ):
        package = (base / name).resolve()
        require(package.is_relative_to(base.resolve()), f"Unsafe font package: {name}")
        for css_name in css_names:
            path = package / css_name
            css = path.read_text("utf-8")
            # Fontsource provides WOFF2 first and local unicode-range subsets.
            fonts = set(re.findall(r"url\(['\"]?([^)'\"\s]+)", css))
            require(fonts, f"No font faces: {path}")
            for relative in fonts:
                font = (package / relative).resolve()
                require(font.is_relative_to(package) and font.is_file(),
                        f"Invalid local font: {relative}")
                inputs.append((name + "/" + relative, font.read_bytes(), None))
            inputs.append((name + "/" + css_name, path.read_bytes(), package))
    return inputs


class Pipeline:
    def __init__(self, root, registry, fonts=font_inputs):
        self.root = root.resolve()
        self.registry = {}
        for entry in registry:
            key = (entry["lessonId"], entry["locale"])
            require(key not in self.registry, f"Duplicate registry identity: {key}")
            self.registry[key] = entry
        self.fonts = fonts
        self.sources = {}
        self.stems = set()
        for source in walk(self.root, SOURCE):
            if source.suffix != ".md":
                continue
            data, body = metadata(source.read_bytes(), source)
            key = (data["lessonId"], data["locale"])
            stem = relative_stem(data)
            require(source.relative_to(self.root) == SOURCE / extension(stem, ".md"),
                    f"Summary path does not match metadata: {source}")
            require(key not in self.sources and stem not in self.stems,
                    f"Duplicate lesson identity or output: {key}")
            self.sources[key] = (source, data, body, stem)
            self.stems.add(stem)
        self.policy = json.loads((self.root / TOOL / "policy.json").read_text())
        require(type(self.policy["enabled"]) is bool
                and isinstance(self.policy["exemptLessonIds"], list),
                "Invalid PDF activation policy")
        self._fingerprint = None

    def fingerprint(self):
        if self._fingerprint is None:
            inputs = []
            for name in ("pipeline.py", "requirements.txt", "requirements-validation.txt",
                         "templates/lesson.html", "templates/lesson.css"):
                inputs.append((name, digest((self.root / TOOL / name).read_bytes())))
            for name, data, _ in self.fonts(self.root):
                inputs.append((name, digest(data)))
            # Conservative: changes to shared local media invalidate existing PDFs.
            for directory in (SOURCE, Path("website/src/assets/learning")):
                for asset in walk(self.root, directory):
                    if asset.suffix.lower() in IMAGE_EXT:
                        inputs.append((asset.relative_to(self.root).as_posix(),
                                       digest(asset.read_bytes())))
            self._fingerprint = digest(json_bytes(sorted(set(inputs))))
        return self._fingerprint

    def selected(self, args):
        items = sorted(self.sources.items())
        if args.lesson:
            items = [(key, item) for key, item in items if key[0] == args.lesson]
        if args.module:
            items = [(key, item) for key, item in items
                     if item[1]["moduleId"] == args.module]
        if args.lesson or args.module:
            require(items, "No approved Markdown Summary for requested scope")
        return items

    def location(self, key, data, stem):
        entry = self.registry.get(key)
        require(entry is not None, f"No corresponding MDX for {key}; create MDX before PDF")
        require(entry["current"], f"Stale locale translation: {key}")
        for field in FIELDS:
            require(data[field] == entry[field], f"Summary/MDX mismatch {field}: {key}")
        public = entry["published"]
        relative = extension(stem, ".pdf")
        output = (PUBLIC if public else STAGED) / relative
        manifest = MANIFEST / extension(stem, ".json")
        return output, manifest, public

    def expected(self, item, public, pdf):
        source, data, _, stem = item
        return {
            "lessonId": data["lessonId"], "locale": data["locale"],
            "version": data["version"],
            "status": "published" if public else "staged",
            "path": "/resources/pdf/learning/" + extension(stem, ".pdf").as_posix()
                    if public else None,
            "sourceHash": digest(source.read_bytes()), "pdfHash": digest(pdf),
            "renderInputHash": self.fingerprint(),
        }

    def validate_pair(self, key, item):
        _, data, _, stem = item
        output, manifest, public = self.location(key, data, stem)
        pdf_path, meta_path = safe(self.root, output), safe(self.root, manifest)
        require(pdf_path.is_file() and meta_path.is_file(),
                f"Missing PDF or manifest: {key}")
        raw = pdf_path.read_bytes()
        pdf_integrity(raw, data["title"])
        require(json.loads(meta_path.read_text()) == self.expected(item, public, raw),
                f"Stale or invalid manifest/PDF: {key}; regenerate")
        return output, manifest

    def validate(self, args):
        expected = set()
        for key, item in self.selected(args):
            stem = item[3]
            rel = extension(stem, ".pdf")
            paths = (PUBLIC / rel, STAGED / rel, MANIFEST / extension(stem, ".json"))
            existing = any(safe(self.root, path).exists() for path in paths)
            entry = self.registry.get(key)
            mandatory = (self.policy["enabled"] and entry and entry["published"]
                         and entry["current"] and key[0] not in self.policy["exemptLessonIds"]
                         and (key[1] == "vi" or key in self.sources))
            if existing or mandatory or args.lesson or args.module:
                expected.update(self.validate_pair(key, item))
                other = STAGED / rel if paths[0] in expected else PUBLIC / rel
                require(not safe(self.root, other).exists(), f"Duplicate public/staged PDF: {key}")
        if not args.lesson and not args.module:
            if self.policy["enabled"]:
                for key, entry in self.registry.items():
                    if (key[1] == "vi" and entry["published"]
                            and key[0] not in self.policy["exemptLessonIds"]):
                        require(key in self.sources, f"Missing approved Summary: {key}")
            for directory in (PUBLIC, STAGED, MANIFEST):
                for path in walk(self.root, directory):
                    require(path.relative_to(self.root) in expected,
                            f"Orphan output: {path}; remove or regenerate explicitly")
            # No other public PDFs are permitted, including case variants.
            public_files = {p.relative_to(self.root) for p in
                            walk(self.root, Path("website/public"))
                            if p.suffix.lower() == ".pdf"}
            require(public_files == {p for p in expected if p.is_relative_to(PUBLIC)},
                    "Unexpected PDF outside the published lesson tree")
            if args.dist:
                require((self.root / "website/dist").is_dir(), "Build website first")
                built = {p.relative_to(self.root / "website/dist"): digest(p.read_bytes())
                         for p in walk(self.root, Path("website/dist"))
                         if p.suffix.lower() == ".pdf"}
                released = {p.relative_to("website/public"): digest((self.root / p).read_bytes())
                            for p in public_files}
                require(built == released, "Built PDF inventory differs from public resources")
        print(f"PDF validation PASS ({len(expected) // 2} generated resources)")

    def generate(self, args, renderer=None):
        renderer = renderer or self.render
        for key, item in self.selected(args):
            if key not in self.registry and not args.lesson and not args.module:
                print(f"Awaiting MDX: {key}")
                continue
            _, data, _, stem = item
            output, manifest, public = self.location(key, data, stem)
            pdf_path, meta_path = safe(self.root, output), safe(self.root, manifest)
            rel = extension(stem, ".pdf")
            alternate = safe(self.root, (STAGED if public else PUBLIC) / rel)
            if not args.force:
                try:
                    self.validate_pair(key, item)
                    require(not alternate.exists(), f"Duplicate PDF: {key}")
                    print(f"Current: {key}")
                    continue
                except Exception:
                    pass
            # Preserve an exact reviewed staged PDF when publishing, or when
            # removing a public resource from publication, if inputs still match.
            raw = None
            if not args.force and alternate.is_file() and meta_path.is_file():
                candidate = alternate.read_bytes()
                try:
                    pdf_integrity(candidate, data["title"])
                    if json.loads(meta_path.read_text()) == self.expected(item, not public, candidate):
                        raw = candidate
                except Exception:
                    pass
            if raw is None:
                raw = renderer(item)
            pdf_integrity(raw, data["title"])
            record = self.expected(item, public, raw)
            atomic_write(pdf_path, raw)
            atomic_write(meta_path, json_bytes(record))
            alternate.unlink(missing_ok=True)
            print(f"Generated: {output}")
        self.validate(args)

    def render(self, item):
        from importlib.metadata import version
        from weasyprint import CSS, HTML
        from weasyprint.urls import default_url_fetcher
        from weasyprint.text.fonts import FontConfiguration

        require(version("weasyprint") == "68.0", "Install pinned renderer requirements")
        pandoc = subprocess.check_output(["pandoc", "--version"], text=True)
        require(pandoc.splitlines()[0] == "pandoc " + PANDOC_VERSION,
                "Install Pandoc " + PANDOC_VERSION)
        source, data, body, _ = item
        fragment = subprocess.check_output(
            ["pandoc", "--sandbox", "--from=markdown-raw_html-raw_attribute-raw_tex",
             "--to=html5", "--no-highlight"], input=body, text=True)
        class LinkValidator(HTMLParser):
            def handle_starttag(self, tag, attrs):
                if tag == "a":
                    href = dict(attrs).get("href", "")
                    scheme = urlsplit(href).scheme.lower()
                    require(href.startswith("#") or scheme in ("http", "https", "mailto"),
                            f"Unsupported PDF link: {href}")

        LinkValidator().feed(fragment)
        denied = []
        font_files = set()
        fonts = self.fonts(self.root)
        for name, _, package in fonts:
            if package:
                css = (package / name.rsplit("/", 1)[-1]).read_text("utf-8")
                for relative in re.findall(r"url\(['\"]?([^)'\"\s]+)", css):
                    font_files.add((package / relative).resolve())
        asset_roots = [(self.root / SOURCE).resolve(),
                       (self.root / "website/src/assets/learning").resolve()]

        def fetch(url):
            try:
                parsed = urlsplit(url)
                require(parsed.scheme == "file" and not parsed.netloc
                        and not parsed.query, f"Remote/non-file resource: {url}")
                path = Path(unquote(parsed.path)).resolve()
                allowed = path in font_files or (
                    path.suffix.lower() in IMAGE_EXT and
                    any(path.is_relative_to(root) for root in asset_roots))
                require(allowed and path.is_file(), f"Unapproved resource: {url}")
                return default_url_fetcher(url)
            except Exception as exc:
                denied.append(str(exc))
                raise

        config = FontConfiguration()
        styles = [CSS(filename=str(self.root / TOOL / "templates/lesson.css"),
                      font_config=config, url_fetcher=fetch)]
        for _, css, package in fonts:
            if package:
                styles.append(CSS(string=css.decode(), base_url=package.as_uri() + "/",
                                  font_config=config, url_fetcher=fetch))
        vi = data["locale"] == "vi"
        values = {
            "locale": data["locale"], "title": data["title"],
            "lesson_id": data["lessonId"], "domain": data["domainId"],
            "module": data["moduleId"], "version": str(data["version"]),
            "version_label": "Phiên bản" if vi else "Version",
            "language": "Tiếng Việt" if vi else "English",
            "document_label": "TÓM TẮT BÀI HỌC" if vi else "LESSON SUMMARY",
        }
        document = Template((self.root / TOOL / "templates/lesson.html").read_text()).substitute(
            **{key: html.escape(value, quote=True) for key, value in values.items()},
            body=fragment)
        pdf = HTML(string=document, base_url=source.parent.as_uri() + "/",
                   url_fetcher=fetch).write_pdf(stylesheets=styles, font_config=config)
        require(not denied, "PDF resource failure: " + "; ".join(denied))
        return pdf


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("generate", "validate"))
    scope = parser.add_mutually_exclusive_group()
    scope.add_argument("--lesson")
    scope.add_argument("--module")
    scope.add_argument("--all", action="store_true")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--dist", action="store_true")
    args = parser.parse_args()
    require(not args.force or args.command == "generate", "--force requires generate")
    require(not args.dist or (args.command == "validate" and not args.lesson
                              and not args.module), "--dist requires unscoped validate")
    pipeline = Pipeline(ROOT, load_registry(ROOT))
    if args.command == "generate":
        pipeline.generate(args)
    else:
        pipeline.validate(args)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Lesson PDF failed: {exc}", file=sys.stderr)
        sys.exit(1)
