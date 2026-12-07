#!/usr/bin/env python3
"""
Syncs new "recently read" books from the reading-log Google Sheet into
src/data/booksData.ts, and keeps a self-hosted copy of every cover in
public/covers/.

Run manually after updating the sheet:
    python3 customScripts/update_bookshelf.py

Safe to re-run: books already present in booksData.ts (matched by title,
ignoring case, punctuation and subtitles) are skipped, so nothing gets
duplicated.

Covers
------
Each cover is downloaded once, cropped to 2:3 and saved as a 400x600 WebP at
public/covers/<slug>.webp. booksData.ts stores the relative path
("covers/<slug>.webp"), or "" when no cover could be found, in which case the
page shows a typographic fallback tile. Sources are tried in this order:
  1. The sheet's optional "Cover URL" column (manual override)
  2. Open Library, by the sheet's ISBN (the edition actually read)
  3. The book's existing remote cover URL in booksData.ts, if it has one
  4. Open Library search, by title + author surname
  5. Google Books, by ISBN, then by title + author
  6. A backup image in customScripts/bookCovers/ named by the sheet's ISBN
     (e.g. 9780143137009.jpg; any image format Pillow reads, ISBN-10 or -13)

To add a cover the lookups can't find, drop it in customScripts/bookCovers/ named
by its ISBN and run --backfill-covers.

To fetch covers for books that don't have a local one yet (empty, still a
remote URL, or the file is missing), without syncing anything else:
    python3 customScripts/update_bookshelf.py --backfill-covers
Add --force to re-download every cover, e.g. after changing an ISBN or a
Cover URL in the sheet.

Requires Pillow:  python3 -m pip install Pillow
Google Books works without a key but shares a global anonymous quota that is
often used up. Set GOOGLE_BOOKS_API_KEY in the environment to use your own.
"""

import csv
import io
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("This script needs Pillow to resize covers: python3 -m pip install Pillow")

SHEET_CSV_URL = (
    "https://docs.google.com/spreadsheets/d/"
    "1zu73SqA-x1hagAFZPCcrYzUV00kYEHerp5cymyDSOaE/export?format=csv"
)

REPO_ROOT = Path(__file__).resolve().parent.parent
BOOKS_DATA_PATH = REPO_ROOT / "src" / "data" / "booksData.ts"
PUBLIC_DIR = REPO_ROOT / "public"
COVERS_DIR = PUBLIC_DIR / "covers"
BACKUP_COVERS_DIR = Path(__file__).resolve().parent / "bookCovers"  # hand-added fallbacks, named <ISBN>.<ext>
COVER_PATH_PREFIX = "covers/"

COVER_SIZE = (400, 600)  # 2:3, ~2x the rendered tile width
WEBP_QUALITY = 82
MIN_SOURCE_WIDTH = 100  # smaller than this is a blank/"no cover" image
LOW_RES_WIDTH = 300  # below this the cover will look soft; worth a better source
ASPECT_TOLERANCE = 0.12  # how far from 2:3 a source can be before we flag the crop

# The stock photo the old version of this script used when it found nothing.
LEGACY_PLACEHOLDER = "images.pexels.com/photos/159711/"
# Pexels resize params that were pasted onto hand-entered cover URLs.
LEGACY_URL_SUFFIX = re.compile(r"[?&](?:auto=compress&)?cs=tinysrgb&w=300&h=400$")

USER_AGENT = "designPortfolio-bookshelf/1.0 (+https://github.com/willry1098/designPortfolio)"
HTTP_TIMEOUT = 25
HTTP_RETRIES = 3
REQUEST_PAUSE = 0.4  # be polite to Open Library's cover API

ARRAY_START = "export const books: Book[] = [\n"
GOOGLE_BOOKS_API_KEY = os.environ.get("GOOGLE_BOOKS_API_KEY")

ENTRY_PATTERN = re.compile(
    r'id: (\d+),\s*\n\s*title: "((?:[^"\\]|\\.)*)",\s*\n\s*author: "((?:[^"\\]|\\.)*)",'
    r'\s*\n\s*cover: "([^"]*)",'
)


# ---------------------------------------------------------------------------
# Sheet + text helpers
# ---------------------------------------------------------------------------

def fetch_sheet_rows():
    with urllib.request.urlopen(SHEET_CSV_URL, timeout=HTTP_TIMEOUT) as resp:
        text = resp.read().decode("utf-8")
    reader = csv.DictReader(io.StringIO(text))
    if "Category" not in (reader.fieldnames or []):
        sys.exit(
            "Sheet has no 'Category' column yet. Add one (Fiction, Design, "
            "Business, Psychology, etc. per book) before running this script."
        )
    return list(reader)


def reformat_author(raw):
    parts = [p.strip() for p in raw.split(",")]
    if len(parts) == 2:
        return f"{parts[1]} {parts[0]}"
    return raw.strip()


def author_surname(author):
    """'Thaler, Richard; Sunstein, Cass' -> 'Thaler'; 'Brandon Sanderson' -> 'Sanderson'."""
    first = author.split(";")[0].strip()
    if "," in first:
        return first.split(",")[0].strip()
    return first.split()[-1] if first.split() else ""


def clean_summary(raw):
    collapsed = re.sub(r"\s*\n\s*", " ", raw.strip())
    return re.sub(r" {2,}", " ", collapsed)


def clean_isbn(raw):
    isbn = re.sub(r"[^0-9Xx]", "", raw or "").upper()
    return isbn if len(isbn) in (10, 13) else ""


def isbn_variants(isbn):
    """The ISBN plus its ISBN-10/ISBN-13 twin, so a backup file named either way matches."""
    variants = {isbn}
    if len(isbn) == 10:
        core = "978" + isbn[:9]
        total = sum(int(d) * (1 if i % 2 == 0 else 3) for i, d in enumerate(core))
        variants.add(core + str((10 - total % 10) % 10))
    elif len(isbn) == 13 and isbn.startswith("978"):
        core = isbn[3:12]
        check = (11 - sum(int(d) * (10 - i) for i, d in enumerate(core)) % 11) % 11
        variants.add(core + ("X" if check == 10 else str(check)))
    return variants


def date_sort_key(date_str):
    date_str = date_str.strip()
    try:
        return datetime.strptime(date_str, "%B %Y")
    except ValueError:
        return datetime.min


def normalize_title(title):
    """Lowercase ASCII words only, so curly quotes and punctuation don't matter."""
    no_apostrophes = re.sub(r"['\u2018\u2019`]", "", title)
    ascii_title = unicodedata.normalize("NFKD", no_apostrophes).encode("ascii", "ignore").decode()
    return " ".join(re.sub(r"[^a-z0-9]+", " ", ascii_title.lower()).split())


def short_title(title):
    """Drop a subtitle or parenthetical: 'Nudge (The Final Edition)' -> 'Nudge'."""
    return re.split(r"[:(]", title, maxsplit=1)[0].strip() or title.strip()


def title_variants(title):
    """Search candidates, most specific first. Handles 'Series: Title' and 'Title: Subtitle'."""
    no_parens = re.sub(r"\s*\(.*?\)", "", title).strip()
    variants = [no_parens]
    if ":" in no_parens:
        before, after = (p.strip() for p in no_parens.split(":", 1))
        variants += [after, before]
    seen, result = set(), []
    for v in variants:
        if v and normalize_title(v) not in seen:
            seen.add(normalize_title(v))
            result.append(v)
    return result


def cover_slug(title):
    return normalize_title(title).replace(" ", "-")[:60].rstrip("-") or "book"


def unescape_ts_string(raw):
    return json.loads(f'"{raw}"')


def build_sheet_index(rows):
    """Index sheet rows by normalized full title, plus short title where that is unambiguous."""
    full, short_counts, short = {}, {}, {}
    for row in rows:
        title = row.get("Title", "").strip()
        if not title:
            continue
        full[normalize_title(title)] = row
        key = normalize_title(short_title(title))
        short_counts[key] = short_counts.get(key, 0) + 1
        short[key] = row
    return full, {k: v for k, v in short.items() if short_counts[k] == 1}


def match_sheet_row(title, index):
    full, short = index
    return (
        full.get(normalize_title(title))
        or short.get(normalize_title(title))
        or short.get(normalize_title(short_title(title)))
    )


# ---------------------------------------------------------------------------
# HTTP
# ---------------------------------------------------------------------------

def http_get(url):
    """Return the response body, or None on a 404. Retries timeouts and 5xx errors."""
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(1, HTTP_RETRIES + 1):
        try:
            with urllib.request.urlopen(req, timeout=HTTP_TIMEOUT) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code < 500 or attempt == HTTP_RETRIES:
                raise
        except (urllib.error.URLError, TimeoutError):
            if attempt == HTTP_RETRIES:
                raise
        time.sleep(2 * attempt)
    return None


def http_get_json(url):
    body = http_get(url)
    return json.loads(body.decode("utf-8")) if body else None


# ---------------------------------------------------------------------------
# Cover sources
# ---------------------------------------------------------------------------

def open_library_search(title, author):
    surname = normalize_title(author_surname(author))
    for variant in title_variants(title):
        wanted = normalize_title(variant)
        params = {"q": f"{variant} {author_surname(author)}", "limit": 10, "fields": "title,author_name,cover_i"}
        try:
            data = http_get_json(f"https://openlibrary.org/search.json?{urllib.parse.urlencode(params)}") or {}
        except Exception as e:
            print(f"    Open Library search failed: {e}")
            return None
        for doc in data.get("docs") or []:
            doc_title = normalize_title(doc.get("title", ""))
            authors = normalize_title(" ".join(doc.get("author_name") or []))
            title_ok = doc_title == wanted or doc_title.startswith(wanted + " ")
            author_ok = not surname or surname in authors
            if doc.get("cover_i") and title_ok and author_ok:
                return f"https://covers.openlibrary.org/b/id/{doc['cover_i']}-L.jpg"
    return None


def google_books_urls(isbn, title, author):
    queries = [f"isbn:{isbn}"] if isbn else []
    queries.append(f"intitle:{short_title(title)} inauthor:{author_surname(author)}")
    for q in queries:
        params = {"q": q, "maxResults": 5}
        if GOOGLE_BOOKS_API_KEY:
            params["key"] = GOOGLE_BOOKS_API_KEY
        try:
            data = http_get_json(f"https://www.googleapis.com/books/v1/volumes?{urllib.parse.urlencode(params)}") or {}
        except urllib.error.HTTPError as e:
            hint = " (daily quota used up; set GOOGLE_BOOKS_API_KEY)" if e.code == 429 else ""
            print(f"    Google Books lookup failed: HTTP {e.code}{hint}")
            return
        except Exception as e:
            print(f"    Google Books lookup failed: {e}")
            return
        for item in data.get("items") or []:
            links = item.get("volumeInfo", {}).get("imageLinks", {})
            url = links.get("thumbnail") or links.get("smallThumbnail")
            if url:
                yield url.replace("http://", "https://").replace("&edge=curl", "")
                break


def backup_cover(isbn):
    """A hand-added cover in customScripts/bookCovers/ named by ISBN (e.g. 9780143137009.jpg), or None."""
    if not isbn or not BACKUP_COVERS_DIR.is_dir():
        return None
    wanted = isbn_variants(isbn)
    for path in sorted(BACKUP_COVERS_DIR.iterdir()):
        # Name up to the first dot, so "9780765391193.jpg.webp" still matches.
        stem = re.sub(r"[^0-9X]", "", path.name.split(".")[0].upper())
        if path.is_file() and not path.name.startswith(".") and stem in wanted:
            return path
    return None


def cover_candidates(title, author, isbn, override, existing):
    """Yield (source label, image URL or local Path) pairs, best first. Lookups run lazily."""
    if override:
        yield "sheet Cover URL", override
    if isbn:
        yield "Open Library (ISBN)", f"https://covers.openlibrary.org/b/isbn/{isbn}-L.jpg?default=false"
    if existing:
        yield "existing URL", LEGACY_URL_SUFFIX.sub("", existing)
    url = open_library_search(title, author)
    if url:
        yield "Open Library (search)", url
    for url in google_books_urls(isbn, title, author):
        yield "Google Books", url
    backup = backup_cover(isbn)
    if backup:
        yield f"backup ({backup.relative_to(REPO_ROOT)})", backup


def save_cover(image_bytes, dest):
    """Crop to 2:3, resize to COVER_SIZE and save as WebP. Returns the source size."""
    with Image.open(io.BytesIO(image_bytes)) as img:
        img = ImageOps.exif_transpose(img)
        if img.width < MIN_SOURCE_WIDTH:
            raise ValueError(f"too small ({img.width}x{img.height})")
        if img.mode in ("RGBA", "LA", "P"):
            img = img.convert("RGBA")
            background = Image.new("RGB", img.size, (255, 255, 255))
            background.paste(img, mask=img.getchannel("A"))
            img = background
        else:
            img = img.convert("RGB")
        fitted = ImageOps.fit(img, COVER_SIZE, method=Image.Resampling.LANCZOS)
        dest.parent.mkdir(parents=True, exist_ok=True)
        fitted.save(dest, "WEBP", quality=WEBP_QUALITY, method=6)
        return img.width, img.height


def localize_cover(title, author, isbn="", override="", existing="", force=False):
    """Return (cover path for booksData.ts or "", source label, warning or None)."""
    dest = COVERS_DIR / f"{cover_slug(title)}.webp"
    rel_path = COVER_PATH_PREFIX + dest.name
    if dest.exists() and not force:
        return rel_path, "already downloaded", None

    for label, source in cover_candidates(title, author, isbn, override, existing):
        if isinstance(source, Path):
            data = source.read_bytes()
        else:
            try:
                data = http_get(source)
            except Exception as e:
                print(f"    {label}: download failed ({e})")
                continue
            finally:
                time.sleep(REQUEST_PAUSE)
        if not data:
            continue
        try:
            width, height = save_cover(data, dest)
        except Exception as e:
            print(f"    {label}: unusable image ({e})")
            continue
        warnings = []
        if width < LOW_RES_WIDTH:
            warnings.append(f"low-res source ({width}x{height})")
        if abs((width / height) / (COVER_SIZE[0] / COVER_SIZE[1]) - 1) > ASPECT_TOLERANCE:
            warnings.append(f"source isn't 2:3 ({width}x{height}), so it was cropped")
        return rel_path, label, "; ".join(warnings) or None

    return "", None, None


# ---------------------------------------------------------------------------
# booksData.ts
# ---------------------------------------------------------------------------

def format_entry(entry):
    lines = ["  {"]
    for key in ("id", "title", "author", "cover", "summary", "completedDate", "category"):
        value = entry[key]
        rendered = value if key == "id" else json.dumps(value)
        lines.append(f"    {key}: {rendered},")
    lines[-1] = lines[-1].rstrip(",")
    lines.append("  },")
    return "\n".join(lines)


def needs_cover(cover):
    if not cover.startswith(COVER_PATH_PREFIX):
        return True
    return not (PUBLIC_DIR / cover).exists()


def report_orphans(contents):
    if not COVERS_DIR.exists():
        return
    referenced = set(re.findall(r'cover: "covers/([^"]+)"', contents))
    orphans = sorted(p.name for p in COVERS_DIR.glob("*.webp") if p.name not in referenced)
    if orphans:
        print(f"\n{len(orphans)} file(s) in public/covers/ aren't used by any book (safe to delete):")
        for name in orphans:
            print(f"  - {name}")


def print_cover_report(fixed, warned, missing):
    if fixed:
        print(f"\nSaved {len(fixed)} cover(s):")
        for title, source in fixed:
            print(f"  - {title}  [{source}]")
    if warned:
        print(f"\nWorth a look ({len(warned)}):")
        for title, warning in warned:
            print(f"  - {title}: {warning}")
    if missing:
        print(f"\nNo cover found for {len(missing)} book(s); they show the text fallback tile.")
        print("Add a 'Cover URL' (or fix the ISBN) in the sheet, or save an image as")
        print("customScripts/bookCovers/<ISBN>.jpg, then run --backfill-covers:")
        for title in missing:
            print(f"  - {title}")


def backfill_covers(force=False):
    contents = BOOKS_DATA_PATH.read_text(encoding="utf-8")
    index = build_sheet_index(fetch_sheet_rows())

    updates, fixed, warned, missing = [], [], [], []
    for m in ENTRY_PATTERN.finditer(contents):
        _id, title_raw, author_raw, cover = m.groups()
        if not force and not needs_cover(cover):
            continue
        title, author = unescape_ts_string(title_raw), unescape_ts_string(author_raw)
        row = match_sheet_row(title, index) or {}
        existing = cover if cover.startswith("http") and LEGACY_PLACEHOLDER not in cover else ""
        print(f"- {title}" + ("" if row else "  (not found in the sheet, so no ISBN)"))
        new_cover, source, warning = localize_cover(
            title,
            row.get("Author", "").strip() or author,
            isbn=clean_isbn(row.get("ISBN", "")),
            override=row.get("Cover URL", "").strip(),
            existing=existing,
            force=force,
        )
        if new_cover != cover:
            updates.append((*m.span(4), new_cover))
        if new_cover:
            fixed.append((title, source))
            if warning:
                warned.append((title, warning))
        else:
            missing.append(title)

    if updates:
        # Apply from the end backwards so earlier match offsets stay valid.
        for start, end, new_cover in sorted(updates, key=lambda u: u[0], reverse=True):
            contents = contents[:start] + new_cover + contents[end:]
        BOOKS_DATA_PATH.write_text(contents, encoding="utf-8")
    elif not (fixed or missing):
        print("Every book already has a local cover. Use --force to re-download them.")

    print_cover_report(fixed, warned, missing)
    report_orphans(contents)


def main():
    if "--backfill-covers" in sys.argv:
        backfill_covers(force="--force" in sys.argv)
        return

    rows = fetch_sheet_rows()
    reviewed = [r for r in rows if r.get("Post-Read Note", "").strip()]

    contents = BOOKS_DATA_PATH.read_text(encoding="utf-8")
    ids = [int(i) for i in re.findall(r"id:\s*(\d+)", contents)]
    max_id = max(ids) if ids else 0

    # A sheet row counts as present when an existing entry matches it, using
    # the same subtitle-tolerant matching as the cover backfill.
    index = build_sheet_index(reviewed)
    present = set()
    for m in ENTRY_PATTERN.finditer(contents):
        row = match_sheet_row(unescape_ts_string(m.group(2)), index)
        if row is not None:
            present.add(id(row))

    new_rows = [r for r in reviewed if id(r) not in present]
    new_rows.sort(key=lambda r: date_sort_key(r["Date Completed"]), reverse=True)

    if not new_rows:
        print(f"No new books to add. ({len(reviewed)} reviewed in sheet, all already present.)")
        return

    entries, fixed, warned, missing = [], [], [], []
    for i, row in enumerate(new_rows):
        title = row["Title"].strip()
        author_raw = row["Author"].strip()
        print(f"- {title}")
        cover, source, warning = localize_cover(
            title,
            author_raw,
            isbn=clean_isbn(row.get("ISBN", "")),
            override=row.get("Cover URL", "").strip(),
        )
        if cover:
            fixed.append((title, source))
            if warning:
                warned.append((title, warning))
        else:
            missing.append(title)
        entries.append({
            "id": max_id + i + 1,
            "title": title,
            "author": reformat_author(author_raw),
            "cover": cover,
            "summary": clean_summary(row["Post-Read Note"]),
            "completedDate": row["Date Completed"].strip(),
            "category": row["Category"].strip(),
        })

    block = "\n".join(format_entry(e) for e in entries) + "\n"
    updated = contents.replace(ARRAY_START, ARRAY_START + block, 1)
    BOOKS_DATA_PATH.write_text(updated, encoding="utf-8")

    print(f"\nAdded {len(entries)} new book(s):")
    for e in entries:
        print(f"  - {e['title']} ({e['completedDate'] or 'no date'})")
    print(f"Skipped {len(reviewed) - len(new_rows)} book(s) already present.")
    print_cover_report(fixed, warned, missing)


if __name__ == "__main__":
    main()
