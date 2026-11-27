#!/usr/bin/env python3
"""Parse course input documents (PDF, PPTX, DOCX, MD, IPYNB) into 00_course_digest.json.

Always run with .\\.venv\\Scripts\\python.exe on Windows PowerShell.
Uses `import pymupdf` (never `fitz`) and writes UTF-8 JSON with Vietnamese diacritics intact.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import unicodedata
from pathlib import Path
from typing import Any

import nbformat
import pymupdf
from docx import Document
from docx.oxml.table import CT_Tbl
from docx.oxml.text.paragraph import CT_P
from docx.table import Table
from docx.text.paragraph import Paragraph
from pptx import Presentation

SUPPORTED_EXTENSIONS = {".pdf", ".pptx", ".docx", ".md", ".ipynb"}

SUBJECT_KEYWORDS: dict[str, tuple[str, ...]] = {
    "toan-thong-ke": (
        "xác suất", "thống kê", "hàm số", "đạo hàm", "tích phân", "ma trận",
        "tương quan", "hồi quy", "phân phối", "kỳ vọng", "phương sai", "probability",
        "statistics", "regression", "correlation", "variance",
    ),
    "khoa-hoc-du-lieu-ai": (
        "machine learning", "deep learning", "neural", "dataset", "heatmap",
        "scatter", "python", "pandas", "numpy", "trí tuệ nhân tạo", "mô hình",
        "dữ liệu", "huấn luyện", "classification", "clustering",
    ),
    "cong-nghe-thong-tin": (
        "thuật toán", "cấu trúc dữ liệu", "api", "database", "sql", "http",
        "kiến trúc", "mạng máy tính", "hệ điều hành", "docker", "algorithm",
    ),
    "vat-ly-ky-thuat": (
        "động lực học", "nhiệt động", "điện từ", "quang học", "vận tốc",
        "gia tốc", "năng lượng", "công suất", "mạch điện", "newton",
    ),
    "hoa-hoc-sinh-hoc": (
        "phân tử", "phản ứng", "axit", "bazơ", "enzyme", "tế bào", "adn",
        "gen", "quang hợp", "trao đổi chất", "protein",
    ),
    "kinh-te-tai-chinh": (
        "kinh tế", "lạm phát", "gdp", "cung cầu", "lãi suất", "đầu tư",
        "tài chính", "dòng tiền", "chi phí", "lợi nhuận", "thị trường",
    ),
    "lich-su-xa-hoi": (
        "lịch sử", "thế kỷ", "triều đại", "cách mạng", "chiến dịch",
        "giai đoạn", "văn hóa", "xã hội", "triết học", "pháp luật",
    ),
}

STOPWORDS_VI = {
    "của", "và", "là", "trong", "cho", "các", "một", "những", "được", "với",
    "khi", "từ", "theo", "trên", "như", "này", "đó", "tại", "về", "hay",
    "hoặc", "đến", "bằng", "nếu", "thì", "mà", "để", "có", "không", "sẽ",
    "the", "and", "for", "with", "that", "this", "from", "are", "was",
}


def configure_utf8_stdio() -> None:
    """Ensure stdout/stderr never fail on Vietnamese characters on Windows."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")


def slugify(text: str) -> str:
    """Convert Vietnamese/Unicode string into a lowercase ASCII hyphenated slug."""
    replaced = text.replace("đ", "d").replace("Đ", "D")
    normalized = unicodedata.normalize("NFKD", replaced)
    ascii_only = "".join(ch for ch in normalized if not unicodedata.combining(ch))
    lowered = ascii_only.lower()
    slug = re.sub(r"[^a-z0-9]+", "-", lowered).strip("-")
    slug = re.sub(r"-{2,}", "-", slug)
    return slug or "course-run"


def clean_text(text: str) -> str:
    """Normalize whitespace while preserving line breaks when needed."""
    text = text.replace("\u00a0", " ").replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def extract_formulas(text: str) -> list[str]:
    """Extract LaTeX or symbolic equations from a block of text."""
    formulas: list[str] = []
    seen: set[str] = set()

    for match in re.findall(r"\$\$(.+?)\$\$", text, flags=re.DOTALL):
        candidate = clean_text(match)
        if candidate and candidate not in seen:
            seen.add(candidate)
            formulas.append(candidate)

    stripped_display = re.sub(r"\$\$.+?\$\$", " ", text, flags=re.DOTALL)
    for match in re.findall(r"\$([^$\n]{2,140})\$", stripped_display):
        candidate = clean_text(match)
        if candidate and any(op in candidate for op in ("=", "+", "-", "*", "/", "^", "_", "\\")) and candidate not in seen:
            seen.add(candidate)
            formulas.append(candidate)

    for line in text.splitlines():
        s = line.strip()
        if 4 <= len(s) <= 120 and "=" in s and not s.startswith(("http", "#", "-", "*")):
            if re.search(r"[A-Za-z0-9\)\]]\s*=\s*[A-Za-z0-9\\\(\[\+\-\d]", s):
                if s not in seen:
                    seen.add(s)
                    formulas.append(s)

    return formulas[:12]


def extract_key_terms(text: str, limit: int = 8) -> list[str]:
    """Extract prominent technical phrases or bolded terms."""
    terms: list[str] = []
    seen: set[str] = set()

    for bold in re.findall(r"\*\*([^*\n]{2,50})\*\*|`([^`\n]{2,40})`", text):
        candidate = clean_text(bold[0] or bold[1])
        key = candidate.lower()
        if candidate and key not in seen and key not in STOPWORDS_VI:
            seen.add(key)
            terms.append(candidate)

    for phrase in re.findall(r"\b[A-ZÀ-Ỹ][A-Za-zÀ-ỹ0-9_-]{2,}(?:\s+[A-Za-zÀ-ỹ0-9_-]{2,}){0,2}", text):
        candidate = clean_text(phrase)
        key = candidate.lower()
        if len(candidate) >= 3 and key not in seen and key not in STOPWORDS_VI:
            seen.add(key)
            terms.append(candidate)
        if len(terms) >= limit:
            break

    return terms[:limit]


def detect_subject_hints(full_text: str) -> list[str]:
    """Detect likely academic subject categories from document vocabulary."""
    lowered = full_text.lower()
    scored: list[tuple[int, str]] = []
    for subject, keywords in SUBJECT_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in lowered)
        if score > 0:
            scored.append((score, subject))
    scored.sort(reverse=True)
    return [subject for _, subject in scored[:3]] or ["da-mon-hoc"]


def make_summary_excerpt(paragraphs: list[str], bullets: list[str], max_chars: int = 320) -> str:
    """Create a concise readable excerpt for a section."""
    joined = " ".join(paragraphs) if paragraphs else " ".join(bullets)
    joined = clean_text(joined)
    if len(joined) <= max_chars:
        return joined
    cut = joined[: max_chars - 3].rsplit(" ", 1)[0]
    return (cut or joined[: max_chars - 3]) + "..."


def finalize_section(
    index: int,
    title: str,
    source_ref: str,
    paragraphs: list[str],
    bullets: list[str],
    code_blocks: list[dict[str, str]],
    tables: list[dict[str, Any]],
    max_section_chars: int,
) -> dict[str, Any]:
    """Normalize and assemble one section dictionary matching schema-contract.md."""
    clean_paras: list[str] = []
    char_budget = max_section_chars
    for p in paragraphs:
        cp = clean_text(p)
        if not cp:
            continue
        if char_budget <= 0:
            break
        if len(cp) > char_budget:
            cp = cp[: char_budget - 3] + "..."
        clean_paras.append(cp)
        char_budget -= len(cp)

    clean_bullets = [clean_text(b) for b in bullets if clean_text(b)]
    combined_text = "\n".join(clean_paras + clean_bullets)
    formulas = extract_formulas(combined_text)
    key_terms = extract_key_terms(f"{title}\n{combined_text}")

    return {
        "id": f"sec-{index + 1:02d}",
        "index": index,
        "title": clean_text(title) or f"Phần {index + 1}",
        "source_ref": source_ref,
        "summary_excerpt": make_summary_excerpt(clean_paras, clean_bullets),
        "paragraphs": clean_paras,
        "bullets": clean_bullets,
        "formulas": formulas,
        "code_blocks": [dict(cb) for cb in code_blocks],
        "tables": [dict(tb) for tb in tables],
        "key_terms": key_terms,
    }


def is_bullet_line(line: str) -> tuple[bool, str]:
    """Check whether a line starts with a bullet or numbered marker."""
    match = re.match(r"^\s*(?:[-*•▪◦‣]|\d+[.)])\s+(.+)$", line)
    if match:
        return True, match.group(1).strip()
    return False, line.strip()


def parse_markdown_table(lines: list[str]) -> dict[str, Any] | None:
    """Parse a pipe-delimited Markdown table block."""
    if len(lines) < 2:
        return None
    if not re.match(r"^\s*\|?[\s:\-]+\|[\s:\-|]*$", lines[1]):
        return None

    def split_row(row_line: str) -> list[str]:
        stripped = row_line.strip().strip("|")
        return [clean_text(cell) for cell in stripped.split("|")]

    headers = split_row(lines[0])
    rows = [split_row(line) for line in lines[2:] if line.strip()]
    if not headers:
        return None
    return {"caption": "", "headers": headers, "rows": rows}


def parse_md(path: Path, max_section_chars: int) -> tuple[str, int, list[dict[str, Any]]]:
    """Parse a Markdown file into sections."""
    raw = path.read_text(encoding="utf-8")
    lines = raw.splitlines()
    doc_title = path.stem.replace("-", " ").replace("_", " ").strip()

    sections: list[dict[str, Any]] = []
    cur_title = ""
    cur_start_line = 1
    paragraphs: list[str] = []
    bullets: list[str] = []
    code_blocks: list[dict[str, str]] = []
    tables: list[dict[str, Any]] = []
    para_buf: list[str] = []

    def flush_para() -> None:
        if para_buf:
            paragraphs.append(" ".join(para_buf))
            para_buf.clear()

    def flush_section(end_line: int) -> None:
        flush_para()
        if cur_title or paragraphs or bullets or code_blocks or tables:
            sections.append(
                finalize_section(
                    len(sections),
                    cur_title or doc_title,
                    f"line {cur_start_line}-{end_line}",
                    paragraphs,
                    bullets,
                    code_blocks,
                    tables,
                    max_section_chars,
                )
            )
        paragraphs.clear()
        bullets.clear()
        code_blocks.clear()
        tables.clear()

    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        # Fenced code block
        if stripped.startswith("```"):
            flush_para()
            lang = stripped[3:].strip() or "text"
            code_lines: list[str] = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            code_blocks.append({"language": lang, "code": "\n".join(code_lines).rstrip()})
            i += 1
            continue

        # Markdown headings
        heading_match = re.match(r"^(#{1,3})\s+(.+)$", stripped)
        if heading_match:
            level = len(heading_match.group(1))
            heading_text = clean_text(heading_match.group(2))
            if level == 1 and not sections and not paragraphs and not bullets and not cur_title:
                doc_title = heading_text
                cur_title = heading_text
                cur_start_line = i + 1
            else:
                if cur_title or paragraphs or bullets or code_blocks or tables:
                    flush_section(i)
                cur_title = heading_text
                cur_start_line = i + 1
            i += 1
            continue

        # Markdown table
        if "|" in stripped and i + 1 < len(lines) and re.match(r"^\s*\|?[\s:\-]+\|[\s:\-|]*$", lines[i + 1]):
            flush_para()
            table_lines = [lines[i], lines[i + 1]]
            i += 2
            while i < len(lines) and "|" in lines[i] and lines[i].strip():
                table_lines.append(lines[i])
                i += 1
            parsed_table = parse_markdown_table(table_lines)
            if parsed_table:
                tables.append(parsed_table)
            continue

        if not stripped:
            flush_para()
            i += 1
            continue

        is_bullet, item = is_bullet_line(line)
        if is_bullet:
            flush_para()
            bullets.append(item)
        else:
            para_buf.append(stripped)
        i += 1

    flush_section(max(1, len(lines)))
    if not sections:
        sections.append(
            finalize_section(0, doc_title, "line 1", [raw], [], [], [], max_section_chars)
        )
    return doc_title, len(lines), sections


def parse_pdf(
    path: Path,
    max_section_chars: int,
    slides_dir: Path | None = None,
    public_slides_prefix: str = "",
    slide_dpi: int = 150,
    workspace_root: Path | None = None,
) -> tuple[str, int, list[dict[str, Any]], list[dict[str, Any]]]:
    """Parse a PDF document using `pymupdf` (never `fitz`) and export page PNGs."""
    doc_title = path.stem.replace("-", " ").replace("_", " ").strip()
    sections: list[dict[str, Any]] = []
    slides_meta: list[dict[str, Any]] = []

    try:
        import onnxruntime  # noqa: F401
        can_find_tables = True
    except Exception:
        can_find_tables = False

    if slides_dir is not None:
        slides_dir.mkdir(parents=True, exist_ok=True)

    with pymupdf.open(str(path)) as doc:
        page_count = len(doc)
        if doc.metadata and doc.metadata.get("title"):
            meta_title = clean_text(str(doc.metadata["title"]))
            if meta_title:
                doc_title = meta_title

        font_sizes: list[float] = []
        page_blocks: list[tuple[int, list[dict[str, Any]]]] = []

        for page_idx in range(page_count):
            page = doc[page_idx]
            page_num = page_idx + 1
            text_dict = page.get_text("dict")
            blocks = text_dict.get("blocks", [])
            page_blocks.append((page_num, blocks))
            for block in blocks:
                if block.get("type") != 0:
                    continue
                for line in block.get("lines", []):
                    for span in line.get("spans", []):
                        if span.get("text", "").strip():
                            font_sizes.append(float(span.get("size", 11.0)))

            if slides_dir is not None:
                filename = f"page-{page_num:02d}.png"
                img_file = slides_dir / filename
                pix = page.get_pixmap(dpi=slide_dpi)
                pix.save(str(img_file))
                if workspace_root is not None:
                    try:
                        rel_img = img_file.resolve().relative_to(workspace_root.resolve()).as_posix()
                    except ValueError:
                        rel_img = img_file.as_posix()
                else:
                    rel_img = img_file.as_posix()
                pub_img = f"{public_slides_prefix.rstrip('/')}/{filename}" if public_slides_prefix else filename
                raw_excerpt = clean_text(page.get_text("text"))
                if len(raw_excerpt) > 280:
                    raw_excerpt = raw_excerpt[:277].rsplit(" ", 1)[0] + "..."
                slides_meta.append(
                    {
                        "page_number": page_num,
                        "total_pages": page_count,
                        "image_path": rel_img,
                        "public_image_path": pub_img,
                        "width": int(pix.width),
                        "height": int(pix.height),
                        "text_excerpt": raw_excerpt,
                    }
                )

        sorted_sizes = sorted(font_sizes)
        body_size = sorted_sizes[len(sorted_sizes) // 2] if sorted_sizes else 11.0
        heading_threshold = body_size * 1.18

        cur_title = ""
        start_page = 1
        end_page = 1
        paragraphs: list[str] = []
        bullets: list[str] = []
        tables: list[dict[str, Any]] = []

        def flush_section() -> None:
            if cur_title or paragraphs or bullets or tables:
                ref = f"page {start_page}" if start_page == end_page else f"page {start_page}-{end_page}"
                sec = finalize_section(
                    len(sections),
                    cur_title or f"{doc_title} (Trang {start_page})",
                    ref,
                    paragraphs,
                    bullets,
                    [],
                    tables,
                    max_section_chars,
                )
                sec["page_number"] = start_page
                if slides_dir is not None:
                    sec["slide_image"] = (
                        f"{public_slides_prefix.rstrip('/')}/page-{start_page:02d}.png"
                        if public_slides_prefix
                        else f"page-{start_page:02d}.png"
                    )
                sections.append(sec)
            paragraphs.clear()
            bullets.clear()
            tables.clear()

        for page_num, blocks in page_blocks:
            end_page = page_num
            # Extract tables safely (skip if onnxruntime DLL for pymupdf_layout is unavailable)
            if can_find_tables:
                try:
                    finder = doc[page_num - 1].find_tables()
                    for tbl in getattr(finder, "tables", []):
                        extracted = tbl.extract() or []
                        cleaned_rows = [
                            [clean_text(str(cell or "")) for cell in row]
                            for row in extracted
                            if any(str(cell or "").strip() for cell in row)
                        ]
                        if len(cleaned_rows) >= 2:
                            tables.append(
                                {
                                    "caption": f"Bảng trang {page_num}",
                                    "headers": cleaned_rows[0],
                                    "rows": cleaned_rows[1:],
                                }
                            )
                except Exception:
                    pass

            for block in blocks:
                if block.get("type") != 0:
                    continue
                line_texts: list[str] = []
                max_span_size = 0.0
                is_bold = False
                for line in block.get("lines", []):
                    span_parts: list[str] = []
                    for span in line.get("spans", []):
                        txt = span.get("text", "")
                        if txt.strip():
                            max_span_size = max(max_span_size, float(span.get("size", 0.0)))
                            if span.get("flags", 0) & 16:
                                is_bold = True
                        span_parts.append(txt)
                    joined_line = clean_text("".join(span_parts))
                    if joined_line:
                        line_texts.append(joined_line)

                if not line_texts:
                    continue

                block_text = " ".join(line_texts)
                looks_like_heading = (
                    len(block_text) <= 100
                    and len(line_texts) <= 2
                    and (
                        max_span_size >= heading_threshold
                        or (is_bold and max_span_size >= body_size and not block_text.endswith("."))
                    )
                )

                if looks_like_heading:
                    if not sections and not paragraphs and not bullets and not cur_title:
                        doc_title = block_text
                        cur_title = block_text
                        start_page = page_num
                    else:
                        flush_section()
                        cur_title = block_text
                        start_page = page_num
                    continue

                for ln in line_texts:
                    is_b, item = is_bullet_line(ln)
                    if is_b:
                        bullets.append(item)
                    else:
                        paragraphs.append(ln)

        flush_section()

        if not sections:
            all_text = "\n".join(doc[i].get_text("text") for i in range(page_count))
            sec = finalize_section(
                0,
                doc_title,
                f"page 1-{max(1, page_count)}",
                [p for p in all_text.splitlines() if p.strip()],
                [],
                [],
                [],
                max_section_chars,
            )
            sec["page_number"] = 1
            if slides_dir is not None and page_count >= 1:
                sec["slide_image"] = (
                    f"{public_slides_prefix.rstrip('/')}/page-01.png"
                    if public_slides_prefix
                    else "page-01.png"
                )
            sections.append(sec)

    return doc_title, page_count, sections, slides_meta


def parse_pptx(path: Path, max_section_chars: int) -> tuple[str, int, list[dict[str, Any]]]:
    """Parse a PowerPoint (.pptx) presentation slide-by-slide."""
    prs = Presentation(str(path))
    slide_count = len(prs.slides)
    doc_title = path.stem.replace("-", " ").replace("_", " ").strip()
    sections: list[dict[str, Any]] = []

    for idx, slide in enumerate(prs.slides):
        slide_title = ""
        if slide.shapes.title and slide.shapes.title.text:
            slide_title = clean_text(slide.shapes.title.text)
            if idx == 0 and slide_title:
                doc_title = slide_title

        paragraphs: list[str] = []
        bullets: list[str] = []
        tables: list[dict[str, Any]] = []

        for shape in slide.shapes:
            if shape == slide.shapes.title:
                continue
            if shape.has_text_frame:
                for p in shape.text_frame.paragraphs:
                    txt = clean_text(p.text)
                    if not txt:
                        continue
                    is_b, item = is_bullet_line(txt)
                    if is_b or p.level > 0:
                        bullets.append(item if is_b else txt)
                    else:
                        paragraphs.append(txt)
            if shape.has_table:
                tbl = shape.table
                rows = [
                    [clean_text(cell.text) for cell in row.cells]
                    for row in tbl.rows
                ]
                if len(rows) >= 2:
                    tables.append({"caption": f"Bảng slide {idx + 1}", "headers": rows[0], "rows": rows[1:]})

        if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
            notes = clean_text(slide.notes_slide.notes_text_frame.text)
            if notes:
                paragraphs.append(f"[Ghi chú diễn giả] {notes}")

        sections.append(
            finalize_section(
                idx,
                slide_title or f"Slide {idx + 1}",
                f"slide {idx + 1}",
                paragraphs,
                bullets,
                [],
                tables,
                max_section_chars,
            )
        )

    if not sections:
        sections.append(finalize_section(0, doc_title, "slide 1", [], [], [], [], max_section_chars))
    return doc_title, slide_count, sections


def parse_docx(path: Path, max_section_chars: int) -> tuple[str, int, list[dict[str, Any]]]:
    """Parse a Word (.docx) document preserving headings, bullets, and tables in order."""
    doc = Document(str(path))
    doc_title = path.stem.replace("-", " ").replace("_", " ").strip()
    sections: list[dict[str, Any]] = []

    cur_title = ""
    paragraphs: list[str] = []
    bullets: list[str] = []
    tables: list[dict[str, Any]] = []
    unit_count = 0

    def flush_section(idx_end: int) -> None:
        if cur_title or paragraphs or bullets or tables:
            sections.append(
                finalize_section(
                    len(sections),
                    cur_title or doc_title,
                    f"block {idx_end}",
                    paragraphs,
                    bullets,
                    [],
                    tables,
                    max_section_chars,
                )
            )
        paragraphs.clear()
        bullets.clear()
        tables.clear()

    for child in doc.element.body.iterchildren():
        unit_count += 1
        if isinstance(child, CT_P):
            p = Paragraph(child, doc)
            txt = clean_text(p.text)
            if not txt:
                continue
            style_name = (p.style.name or "").lower() if p.style else ""
            if style_name.startswith("heading") or style_name == "title":
                if (style_name == "title" or "1" in style_name) and not sections and not paragraphs and not bullets and not cur_title:
                    doc_title = txt
                    cur_title = txt
                else:
                    flush_section(unit_count)
                    cur_title = txt
                continue

            is_list = "list" in style_name or "bullet" in style_name
            is_b, item = is_bullet_line(txt)
            if is_list or is_b:
                bullets.append(item if is_b else txt)
            else:
                paragraphs.append(txt)
        elif isinstance(child, CT_Tbl):
            tbl = Table(child, doc)
            rows = [[clean_text(cell.text) for cell in row.cells] for row in tbl.rows]
            if len(rows) >= 2:
                tables.append({"caption": "", "headers": rows[0], "rows": rows[1:]})

    flush_section(max(1, unit_count))
    if not sections:
        sections.append(finalize_section(0, doc_title, "block 1", [], [], [], [], max_section_chars))
    return doc_title, max(1, unit_count), sections


def parse_ipynb(path: Path, max_section_chars: int) -> tuple[str, int, list[dict[str, Any]]]:
    """Parse a Jupyter Notebook (.ipynb) combining markdown sections and code cells."""
    nb = nbformat.read(str(path), as_version=4)
    lang = (
        nb.get("metadata", {}).get("kernelspec", {}).get("language")
        or nb.get("metadata", {}).get("language_info", {}).get("name")
        or "python"
    )
    doc_title = path.stem.replace("-", " ").replace("_", " ").strip()
    sections: list[dict[str, Any]] = []

    cur_title = ""
    start_cell = 1
    paragraphs: list[str] = []
    bullets: list[str] = []
    code_blocks: list[dict[str, str]] = []
    tables: list[dict[str, Any]] = []

    def flush_section(end_cell: int) -> None:
        if cur_title or paragraphs or bullets or code_blocks or tables:
            ref = f"cell {start_cell}" if start_cell == end_cell else f"cell {start_cell}-{end_cell}"
            sections.append(
                finalize_section(
                    len(sections),
                    cur_title or doc_title,
                    ref,
                    paragraphs,
                    bullets,
                    code_blocks,
                    tables,
                    max_section_chars,
                )
            )
        paragraphs.clear()
        bullets.clear()
        code_blocks.clear()
        tables.clear()

    for idx, cell in enumerate(nb.cells, start=1):
        source = cell.get("source", "")
        if not source.strip():
            continue
        if cell.cell_type == "code":
            code_blocks.append({"language": lang, "code": source.rstrip()})
            continue

        if cell.cell_type == "markdown":
            for line in source.splitlines():
                s = line.strip()
                heading_match = re.match(r"^(#{1,3})\s+(.+)$", s)
                if heading_match:
                    heading_text = clean_text(heading_match.group(2))
                    if heading_match.group(1) == "#" and not sections and not paragraphs and not bullets and not code_blocks and not cur_title:
                        doc_title = heading_text
                        cur_title = heading_text
                        start_cell = idx
                    else:
                        flush_section(max(start_cell, idx - 1))
                        cur_title = heading_text
                        start_cell = idx
                    continue
                if not s:
                    continue
                is_b, item = is_bullet_line(line)
                if is_b:
                    bullets.append(item)
                else:
                    paragraphs.append(s)

    flush_section(max(1, len(nb.cells)))
    if not sections:
        sections.append(finalize_section(0, doc_title, "cell 1", [], [], [], [], max_section_chars))
    return doc_title, len(nb.cells), sections


def build_digest(
    input_path: Path,
    slug: str,
    max_section_chars: int,
    workspace_root: Path,
    export_slide_images: bool = True,
    slide_dpi: int = 150,
) -> dict[str, Any]:
    """Parse an input file and build the 00_course_digest.json payload."""
    ext = input_path.suffix.lower()
    if ext not in SUPPORTED_EXTENSIONS:
        raise ValueError(f"Unsupported extension '{ext}'. Supported: {sorted(SUPPORTED_EXTENSIONS)}")

    slides_meta: list[dict[str, Any]] = []
    if ext == ".md":
        doc_title, unit_count, sections = parse_md(input_path, max_section_chars)
    elif ext == ".pdf":
        slides_dir = (workspace_root / "public" / "runs" / slug / "slides") if export_slide_images else None
        public_prefix = f"runs/{slug}/slides"
        doc_title, unit_count, sections, slides_meta = parse_pdf(
            input_path,
            max_section_chars,
            slides_dir=slides_dir,
            public_slides_prefix=public_prefix,
            slide_dpi=slide_dpi,
            workspace_root=workspace_root,
        )
    elif ext == ".pptx":
        doc_title, unit_count, sections = parse_pptx(input_path, max_section_chars)
    elif ext == ".docx":
        doc_title, unit_count, sections = parse_docx(input_path, max_section_chars)
    else:
        doc_title, unit_count, sections = parse_ipynb(input_path, max_section_chars)

    try:
        rel_path = input_path.resolve().relative_to(workspace_root.resolve()).as_posix()
    except ValueError:
        rel_path = input_path.as_posix()

    all_text_parts: list[str] = [doc_title]
    bullet_count = 0
    formula_count = 0
    table_count = 0
    code_block_count = 0

    for sec in sections:
        all_text_parts.append(sec["title"])
        all_text_parts.extend(sec["paragraphs"])
        all_text_parts.extend(sec["bullets"])
        bullet_count += len(sec["bullets"])
        formula_count += len(sec["formulas"])
        table_count += len(sec["tables"])
        code_block_count += len(sec["code_blocks"])

    full_text = "\n".join(all_text_parts)

    return {
        "schema_version": "1.0",
        "slug": slug,
        "generated_at": dt.datetime.now().astimezone().isoformat(timespec="seconds"),
        "source": {
            "filename": input_path.name,
            "relative_path": rel_path,
            "format": ext.lstrip("."),
            "page_or_unit_count": unit_count,
            "char_count": len(full_text),
        },
        "metadata": {
            "title": doc_title,
            "language": "vi",
            "detected_subject_hints": detect_subject_hints(full_text),
        },
        "slides": slides_meta,
        "sections": sections,
        "stats": {
            "section_count": len(sections),
            "bullet_count": bullet_count,
            "formula_count": formula_count,
            "table_count": table_count,
            "code_block_count": code_block_count,
            "slide_image_count": len(slides_meta),
        },
    }


def main() -> int:
    configure_utf8_stdio()
    parser = argparse.ArgumentParser(
        description="Parse PDF/PPTX/DOCX/MD/IPYNB into runs/<slug>/00_course_digest.json"
    )
    parser.add_argument("-i", "--input", required=True, help="Path to input document")
    parser.add_argument("-s", "--slug", default="", help="Optional run slug (auto-generated if omitted)")
    parser.add_argument(
        "-o",
        "--output",
        default="",
        help="Optional output JSON path (default: runs/<slug>/00_course_digest.json)",
    )
    parser.add_argument(
        "--max-section-chars",
        type=int,
        default=6000,
        help="Maximum paragraph characters per section (default: 6000)",
    )
    parser.add_argument(
        "--slide-dpi",
        type=int,
        default=150,
        help="DPI for exporting PDF page PNGs to public/runs/<slug>/slides/ (default: 150)",
    )
    parser.add_argument(
        "--no-slide-images",
        action="store_true",
        help="Disable exporting PDF pages as PNGs",
    )
    args = parser.parse_args()

    workspace_root = Path.cwd()
    input_path = Path(args.input)
    if not input_path.is_file():
        print(f"ERROR: Input file not found: {input_path}", file=sys.stderr)
        return 1

    slug = slugify(args.slug) if args.slug else slugify(input_path.stem)
    output_path = Path(args.output) if args.output else workspace_root / "runs" / slug / "00_course_digest.json"
    output_path.parent.mkdir(parents=True, exist_ok=True)

    digest = build_digest(
        input_path,
        slug,
        args.max_section_chars,
        workspace_root,
        export_slide_images=not args.no_slide_images,
        slide_dpi=args.slide_dpi,
    )
    output_path.write_text(json.dumps(digest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    summary = {
        "status": "ok",
        "slug": slug,
        "output": output_path.as_posix(),
        "title": digest["metadata"]["title"],
        "stats": digest["stats"],
    }
    print(json.dumps(summary, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
