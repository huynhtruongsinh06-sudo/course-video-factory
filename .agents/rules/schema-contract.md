# Schema Contract — Course Video Factory (`v1.0`)

Hợp đồng dữ liệu JSON bắt buộc giữa các script Python, custom subagents và hệ thống Remotion.

## 1. Global Invariants
- **Phiên bản**: `schema_version: "1.0"` ở cấp root của mọi tệp JSON.
- **Mã hóa**: UTF-8 không BOM (`encoding="utf-8"`, `ensure_ascii=False`), giữ nguyên toàn bộ dấu tiếng Việt.
- **Quy ước `<slug>`**: Khớp regex `^[a-z0-9]+(?:-[a-z0-9]+)*$` (chữ thường ASCII, bỏ dấu tiếng Việt, `đ`/`Đ` -> `d`, thay khoảng trắng/ký tự đặc biệt bằng `-`).
- **Thư mục chuẩn mỗi lần chạy**:
  - `runs/<slug>/00_course_digest.json`
  - `runs/<slug>/01_storyboard.json`
  - `runs/<slug>/02_timings.json`
  - `runs/<slug>/audio/<scene_id>.mp3`
  - `public/runs/<slug>/audio/<scene_id>.mp3` (bản sao phục vụ Remotion `staticFile()`)
  - `runs/<slug>/qa/` (ảnh PNG kiểm tra layout)
  - `runs/<slug>/final.mp4`
- **Chuẩn video**: `fps = 30`, `width = 1920`, `height = 1080`, chính xác `4` chặng (`stage_index` thuộc `0..3`).

---

## 2. `runs/<slug>/00_course_digest.json` (Output của `scripts/parse_doc.py`)

```json
{
  "schema_version": "1.0",
  "slug": "xac-suat-thong-ke",
  "generated_at": "2026-11-26T15:40:00+07:00",
  "source": {
    "filename": "bai_giang.pdf",
    "relative_path": "inputs/bai_giang.pdf",
    "format": "pdf",
    "page_or_unit_count": 12,
    "char_count": 14820
  },
  "metadata": {
    "title": "Tiêu đề bài giảng tiếng Việt",
    "language": "vi",
    "detected_subject_hints": ["toan-thong-ke", "khoa-hoc-du-lieu"]
  },
  "slides": [
    {
      "page_number": 1,
      "total_pages": 35,
      "image_path": "public/runs/xac-suat-thong-ke/slides/page-01.png",
      "public_image_path": "runs/xac-suat-thong-ke/slides/page-01.png",
      "width": 1500,
      "height": 1125,
      "text_excerpt": "Nội dung tóm tắt trang 1..."
    }
  ],
  "sections": [
    {
      "id": "sec-01",
      "index": 0,
      "title": "1. Khái niệm biến ngẫu nhiên",
      "source_ref": "page 1-2",
      "page_number": 1,
      "slide_image": "runs/xac-suat-thong-ke/slides/page-01.png",
      "summary_excerpt": "Tóm tắt ngắn tối đa 320 ký tự...",
      "paragraphs": ["Đoạn văn bản gốc..."],
      "bullets": ["Ý chính 1", "Ý chính 2"],
      "formulas": ["E(X) = \\sum x_i p_i"],
      "code_blocks": [
        {
          "language": "python",
          "code": "import numpy as np"
        }
      ],
      "tables": [
        {
          "caption": "Bảng phân bố",
          "headers": ["X", "P(X)"],
          "rows": [["0", "0.2"], ["1", "0.8"]]
        }
      ],
      "key_terms": ["biến ngẫu nhiên", "kỳ vọng"]
    }
  ],
  "stats": {
    "section_count": 1,
    "bullet_count": 2,
    "formula_count": 1,
    "table_count": 1,
    "code_block_count": 1,
    "slide_image_count": 35
  }
}
```

- `source.format` bắt buộc thuộc: `"pdf" | "pptx" | "docx" | "md" | "ipynb"`.
- `sections` phải có ít nhất 1 phần tử; nếu tài liệu nguồn không có tiêu đề rõ ràng, script tạo `sec-01` chứa toàn bộ nội dung đã tách.

---

## 3. `runs/<slug>/01_storyboard.json` (Output của `01-script-director`)

```json
{
  "schema_version": "1.0",
  "slug": "xac-suat-thong-ke",
  "mode": "lecture",
  "course_title": "Xác suất và Thống kê Ứng dụng",
  "subject": "Toán - Thống kê",
  "voice": "vi-VN-NamMinhNeural",
  "speech_rate": "-5%",
  "fps": 30,
  "resolution": { "width": 1920, "height": 1080 },
  "bgm": { "file": null, "volume": 0.12 },
  "stages": [
    { "id": "stage-01", "index": 0, "label": "Nền tảng xác suất", "short_label": "Nền tảng" },
    { "id": "stage-02", "index": 1, "label": "Phân phối & Kỳ vọng", "short_label": "Phân phối" },
    { "id": "stage-03", "index": 2, "label": "Tương quan dữ liệu", "short_label": "Tương quan" },
    { "id": "stage-04", "index": 3, "label": "Ứng dụng thực tế", "short_label": "Ứng dụng" }
  ],
  "scenes": [
    {
      "id": "scene-01",
      "index": 0,
      "stage_index": 0,
      "title": "Kỳ vọng của biến ngẫu nhiên",
      "eyebrow": "CHẶNG 01 · KHÁI NIỆM CỐT LÕI",
      "component": "FormulaSpotlight",
      "accent": "cyan",
      "source_slides": "SLIDE 1 / 35",
      "pause_after_ms": 450,
      "narration_sentences": [
        "Kỳ vọng toán học cho biết giá trị trung bình dài hạn của một biến ngẫu nhiên.",
        {
          "text": "Ta tính kỳ vọng E(X) = Σ xᵢ · P(X = xᵢ) theo trọng số xác suất.",
          "tts_text": "Ta tính kỳ vọng E ích bằng tổng các tích ích i nhân xác suất tương ứng."
        }
      ],
      "visual_props": {}
    }
  ]
}
```

### Quy chuẩn trường cấp root & scene
- `mode`: `"lecture"` (mặc định, giảng sâu 8–15 phút), `"slide-by-slide"` (giảng bám sát từng trang slide từ đầu đến cuối), hoặc `"summary"` (tóm tắt 2–3 phút).
- `voice`: `"vi-VN-NamMinhNeural"` hoặc `"vi-VN-HoaiMyNeural"`.
- `speech_rate`: Mặc định `"-5%"` cho `"lecture"` và `"slide-by-slide"`, `"+0%"` cho `"summary"`.
- `stages`: Mảng có **đúng 4 phần tử**, `index` tuần tự `0, 1, 2, 3`.
- `scenes[].component`: `"ProcessFlow" | "ComparisonCards" | "DataChart" | "FormulaSpotlight" | "TimelineTrack" | "WorkedExample" | "SlideExplainer"`.
- `scenes[].source_slides` (tùy chọn, bắt buộc trong `slide-by-slide`): Chuỗi vị trí trang gốc, ví dụ `"SLIDE 13 / 35"`, hiển thị ở góc phải `SceneHeader`.
- `scenes[].accent`: `"cyan" | "pink" | "emerald" | "amber"`.
- `scenes[].pause_after_ms`: Số nguyên `200..1500` (mặc định `450`).
- `scenes[].narration_sentences`: Mảng **không rỗng**, mỗi phần tử là:
  - `string` (tương thích ngược: cả `edge-tts` và `SubtitleBar` dùng chung chuỗi này), **hoặc**
  - `{ "text": string, "tts_text"?: string }`: `text` hiển thị chuẩn trên `SubtitleBar` (giữ nguyên ký hiệu toán học & tên tiếng Anh); `tts_text` là lời đọc tiếng Việt tự nhiên dành riêng cho `edge-tts` (phiên âm tiếng Anh/viết tắt và đọc công thức thành lời). Nên giữ `text <= 24` từ để vừa tối đa 2 dòng phụ đề.

### Hợp đồng `visual_props` theo từng component

1. **`ProcessFlow`**
   ```json
   {
     "layout": "horizontal",
     "highlightSentenceMap": [0, 1, 1],
     "steps": [
       {
         "id": "s1",
         "stepNumber": 1,
         "title": "Thu thập mẫu",
         "description": "Ghi nhận dữ liệu thô từ quan sát.",
         "badge": "Đầu vào",
         "accent": "cyan"
       }
     ]
   }
   ```
   - `layout` (tùy chọn): `"horizontal" | "grid"` (mặc định `"horizontal"`, khuyên dùng `3–5` bước).

2. **`ComparisonCards`**
   ```json
   {
     "summaryNote": "Ghi chú kết luận ngắn ở chân vùng nội dung",
     "cards": [
       {
         "title": "Biến rời rạc",
         "badge": "Đếm được",
         "metric": "Σ P(x) = 1",
         "accent": "cyan",
         "bullets": ["Nhận giá trị tách biệt", "Dùng hàm khối xác suất PMF"],
         "footer": "Ví dụ: số lần tung đồng xu"
       }
     ]
   }
   ```
   - `cards`: `2–4` thẻ, mỗi thẻ tối đa `4` bullets.

3. **`DataChart`**
   Trường chung: `chartType` (`"bar" | "line" | "progress" | "scatter" | "heatmap"`), `chartTitle?`, `xLabel?`, `yLabel?`, `unit?`, `callout?`.
   - Khi `chartType` là `"bar" | "line" | "progress"`:
     ```json
     {
       "chartType": "bar",
       "chartTitle": "Phân bố xác suất",
       "xLabel": "Giá trị X",
       "yLabel": "Xác suất",
       "unit": "%",
       "callout": "Đỉnh phân bố tại X = 2",
       "data": [
         { "label": "X=0", "value": 15, "maxValue": 100, "accent": "cyan", "note": "Thấp" }
       ]
     }
     ```
   - Khi `chartType` là `"scatter"` (biểu đồ phân tán):
     ```json
     {
       "chartType": "scatter",
       "chartTitle": "Tương quan giờ học và điểm thi",
       "xLabel": "Số giờ ôn tập",
       "yLabel": "Điểm số",
       "trendLine": true,
       "xRange": [0, 12],
       "yRange": [0, 10],
       "points": [
         { "x": 2.5, "y": 5.2, "label": "Nhóm A", "group": "Cơ bản", "accent": "cyan" },
         { "x": 8.0, "y": 9.1, "label": "Nhóm B", "group": "Nâng cao", "accent": "pink" }
       ]
     }
     ```
   - Khi `chartType` là `"heatmap"` (ma trận tương quan / bảng chéo):
     ```json
     {
       "chartType": "heatmap",
       "chartTitle": "Ma trận tương quan Pearson",
       "xCategories": ["Toán", "Lý", "Hóa"],
       "yCategories": ["Toán", "Lý", "Hóa"],
       "matrix": [
         [1.0, 0.82, 0.65],
         [0.82, 1.0, 0.74],
         [0.65, 0.74, 1.0]
       ],
       "valueRange": [-1, 1],
       "showValues": true,
       "colorScale": "cyan-pink"
     }
     ```
     - `colorScale`: `"cyan-pink" | "cyan" | "diverging"`. `matrix` có kích thước `[yCategories.length][xCategories.length]`.

4. **`FormulaSpotlight`**
   ```json
   {
     "formula": "E(X) = Σ xᵢ · P(X = xᵢ)",
     "subtitle": "Tổng trung bình có trọng số theo xác suất",
     "isCode": false,
     "language": "latex",
     "annotations": [
       { "symbol": "xᵢ", "label": "Giá trị thứ i", "description": "Các kết quả có thể xảy ra", "accent": "cyan" },
       { "symbol": "P(X = xᵢ)", "label": "Trọng số xác suất", "description": "Mức độ thường xuyên của giá trị xᵢ", "accent": "pink" }
     ],
     "takeaway": "Kỳ vọng không nhất thiết là một giá trị X có thể nhận được."
   }
   ```

5. **`TimelineTrack`**
   ```json
   {
     "orientation": "horizontal",
     "events": [
       {
         "marker": "Bước 1",
         "title": "Đặt giả thuyết H₀",
         "description": "Xác định trạng thái mặc định cần kiểm chứng.",
         "tag": "Khởi tạo",
         "accent": "cyan"
       }
     ]
   }
   ```
   - `orientation` (tùy chọn): `"horizontal" | "vertical"` (khuyên dùng `3–5` events).

6. **`WorkedExample`** (Giải mẫu bài tập 2 cột)
   ```json
   {
     "problemTitle": "BÀI TOÁN BEST BUY (GỘP TOÀN PHẦN S2)",
     "problemSummary": "Tính tần suất đặt hàng chung n* và tổng chi phí hàng năm.",
     "given": [
       { "symbol": "S", "label": "Định phí xe chung", "value": "$4,000", "unit": "/chuyến", "accent": "cyan" },
       { "symbol": "sᵢ", "label": "Định phí riêng mỗi mã", "value": "$1,000", "unit": "/mã", "accent": "pink" }
     ],
     "highlightSentenceMap": [0, 1, 2],
     "steps": [
       {
         "stepNumber": 1,
         "title": "Tính tổng định phí gộp S*",
         "formula": "S* = S + Σ sᵢ",
         "substitution": "4,000 + 3 × 1,000",
         "result": "$7,000",
         "note": "Cộng đủ phí riêng của cả 3 mã.",
         "accent": "cyan"
       }
     ],
     "finalAnswer": "$136,558 / năm",
     "common_mistake": "Hay quên cộng đủ số lần sᵢ vào S*."
   }
   ```
   - `given`: `1–6` thông số đầu vào cố định ở cột trái.
   - `steps`: tối đa `3–4` bước trên mỗi cảnh; nếu bài giải dài hơn, tách thành 2 cảnh liên tiếp (`Phần 1` và `Phần 2`).

7. **`SlideExplainer`** (Giảng trực tiếp trên ảnh trang slide gốc)
   ```json
   {
     "slideImage": "runs/xac-suat-thong-ke/slides/page-13.png",
     "pageNumber": 13,
     "totalPages": 35,
     "focusTitle": "GIẢI THÍCH TRỌNG TÂM SLIDE 13",
     "highlightSentenceMap": [0, 1, 2],
     "points": [
       {
         "label": "Ý nghĩa mô hình",
         "text": "Gộp mọi mặt hàng lên cùng một chuyến xe để chia sẻ định phí S.",
         "formula": "S* = S + Σ sᵢ",
         "accent": "cyan"
       }
     ],
     "takeaway": "Gộp toàn phần giúp giảm chi phí vận tải nhưng ép mã bán chậm đặt dày."
   }
   ```
   - `slideImage`: đường dẫn tương đối trong `public/` (từ `slides[].public_image_path` trong `00_course_digest.json`).
   - `points`: `2–4` thẻ giải thích tuần tự ở cột phải.

---

## 4. `runs/<slug>/02_timings.json` (Output của `scripts/gen_audio.py`)

```json
{
  "schema_version": "1.0",
  "slug": "xac-suat-thong-ke",
  "generated_at": "2026-11-26T15:42:00+07:00",
  "fps": 30,
  "voice": "vi-VN-NamMinhNeural",
  "speech_rate": "-5%",
  "total_duration_ms": 9450,
  "total_frames": 284,
  "scenes": [
    {
      "scene_id": "scene-01",
      "index": 0,
      "stage_index": 0,
      "audio_path": "runs/xac-suat-thong-ke/audio/scene-01.mp3",
      "public_audio_path": "runs/xac-suat-thong-ke/audio/scene-01.mp3",
      "audio_duration_ms": 9000,
      "pause_after_ms": 450,
      "start_ms": 0,
      "end_ms": 9450,
      "duration_ms": 9450,
      "start_frame": 0,
      "end_frame": 284,
      "duration_frames": 284,
      "cues": [
        {
          "cue_id": "scene-01-c01",
          "sentence_index": 0,
          "text": "Ta tính kỳ vọng E(X) = Σ xᵢ · P(X = xᵢ).",
          "tts_text": "Ta tính kỳ vọng E ích bằng tổng tích ích i nhân xác suất tương ứng.",
          "scene_start_ms": 0,
          "scene_end_ms": 4500,
          "global_start_ms": 0,
          "global_end_ms": 4500,
          "scene_start_frame": 0,
          "scene_end_frame": 135,
          "global_start_frame": 0,
          "global_end_frame": 135
        }
      ]
    }
  ],
  "subtitles": [
    {
      "cue_id": "scene-01-c01",
      "scene_id": "scene-01",
      "text": "Ta tính kỳ vọng E(X) = Σ xᵢ · P(X = xᵢ).",
      "start_frame": 0,
      "end_frame": 135,
      "start_ms": 0,
      "end_ms": 4500
    }
  ]
}
```
- `cues[].tts_text` là tùy chọn (chỉ xuất hiện khi khác `text`), còn `subtitles[].text` luôn lưu văn bản hiển thị chuẩn trên `SubtitleBar`.

### Frame Continuity Invariant (Bắt buộc)
1. `scenes[0].start_frame === 0`
2. Với mọi `i > 0`: `scenes[i].start_frame === scenes[i - 1].end_frame` (không hở, không chồng lấn)
3. Với mọi cảnh `i`: `scenes[i].duration_frames === scenes[i].end_frame - scenes[i].start_frame > 0`
4. `total_frames === scenes[scenes.length - 1].end_frame`
5. Mọi `cue` trong `scenes[i].cues` có `0 <= scene_start_frame < scene_end_frame <= scenes[i].duration_frames` và `global_start_frame = scenes[i].start_frame + scene_start_frame`.
