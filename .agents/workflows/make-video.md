---
name: make-video
description: Quy trình tạo video bài giảng hoạt ảnh đa môn học (1920x1080, 30fps, HUD nền tối) hỗ trợ --mode lecture (mặc định), --mode slide-by-slide (giảng bám từng trang slide với SlideExplainer + WorkedExample) và --mode summary, có điểm dừng duyệt sau bước 01-script-director.
---

# Workflow `/make-video` — Course Video Factory

Chạy toàn bộ dây chuyền sản xuất video bài giảng tiếng Việt từ tài liệu đầu vào `@inputs/<file>` với thư mục làm việc riêng `runs/<slug>/`.

## Đầu vào & Tùy chọn
- **Đầu vào bắt buộc**: `@inputs/<file>` (hỗ trợ `.pdf`, `.pptx`, `.docx`, `.md`, `.ipynb`).
- **Tùy chọn người dùng có thể kèm theo**:
  - `--mode lecture` (**mặc định**): Chế độ Giảng viên tổng hợp sâu (`8–15` phút, tốc độ `-5%`), mổ xẻ công thức và dùng `WorkedExample` giải mẫu thay số từng bước (tối đa `3–4` bước/cảnh, tách `Phần 1`/`Phần 2` nếu dài hơn) + `tts_text`.
  - `--mode slide-by-slide`: Chế độ Giảng bám sát tuần tự từng trang slide từ đầu đến cuối (tốc độ `-5%`), dùng **`SlideExplainer`** hiển thị ảnh slide gốc (cột trái) + giải thích tiếng Việt (cột phải), xen kẽ **`WorkedExample`** ở các trang bài tập và gắn badge **`SLIDE X / N`** lên `SceneHeader`.
  - `--mode summary`: Chế độ Tóm tắt nhanh (`2–3` phút, tốc độ `+0%`).
  - Giọng đọc: `--voice vi-VN-NamMinhNeural` (nam, mặc định) hoặc `--voice vi-VN-HoaiMyNeural` (nữ).
  - Tốc độ đọc: `--rate "-5%"` (mặc định khi `lecture` / `slide-by-slide`) hoặc `--rate "+0%"`.
  - Nhạc nền: đường dẫn tương đối trong `public/bgm/` (ví dụ `bgm/ambient.mp3`).
  - Tên thư mục chạy tùy chỉnh: `--slug <slug>`.
- **Môi trường Windows PowerShell**:
  - Mọi lệnh Python bắt buộc dùng `.\.venv\Scripts\python.exe` và giữ chuẩn UTF-8 tiếng Việt.
  - Tuân thủ tuyệt đối [.agents/rules/visual-system.md](file:///c:/Users/surface/course-video-factory/.agents/rules/visual-system.md) và [.agents/rules/schema-contract.md](file:///c:/Users/surface/course-video-factory/.agents/rules/schema-contract.md).

---

## Các bước thực thi tuần tự

### Bước 0 — Bóc tách đầy đủ học liệu (`00-course-ingestor`)
1. Gọi subagent **`00-course-ingestor`** với đường dẫn tệp đầu vào `inputs/<file>` (và `<slug>` nếu người dùng chỉ định).
2. Bóc đầy đủ từng slide/section (`--max-section-chars 12000`), giữ nguyên toàn bộ số liệu đề bài, bảng biểu và ví dụ tính toán; nếu là PDF, tự động xuất ảnh PNG từng trang (`DPI 150`) vào `public/runs/<slug>/slides/page-01.png`... và ghi `slides[]` + `page_number` vào `runs/<slug>/00_course_digest.json`.

### Bước 1 — Biên tập kịch bản 4 chặng (`01-script-director`)
1. Gọi subagent **`01-script-director`** đọc `runs/<slug>/00_course_digest.json` cùng chế độ **`--mode lecture`**, **`--mode slide-by-slide`** hoặc **`--mode summary`**.
2. Tạo `runs/<slug>/01_storyboard.json`:
   - Chia đúng **4 chặng**, chọn component HUD phù hợp (`SlideExplainer`, `WorkedExample`, `FormulaSpotlight`, `ProcessFlow`, `ComparisonCards`, `DataChart`, `TimelineTrack`) và gắn `source_slides` (`SLIDE X / N`).
   - Tuân thủ giới hạn `3–4` bước/cảnh cho `WorkedExample` (tách `Phần 1` & `Phần 2` nếu dài hơn) và quy tắc phiên âm `tts_text` (`D` → `Đê`, `C` → `Xê`, `Pooling` → `Pu-linh`...).

---

### ⏸️ ĐIỂM DỪNG BẮT BUỘC — CHỜ NGƯỜI DÙNG DUYỆT DÀN Ý & KỊCH BẢN
> **NGỪNG THỰC THI TẠI ĐÂY** sau khi `01-script-director` hoàn tất. Tuyệt đối **không** tự ý chạy Bước 2 khi người dùng chưa xác nhận.

Trình bày cho người dùng bản tóm tắt rõ ràng gồm:
1. `<slug>`, `mode` (`lecture` / `slide-by-slide` / `summary`), `speech_rate`, giọng đọc dự kiến, tổng số cảnh, ước tính tổng thời lượng (phút) và link tới `runs/<slug>/01_storyboard.json`.
2. Danh sách **4 chặng** (`stages`).
3. Bảng các cảnh: `ID` | `Slide gốc` | `Chặng` | `Component` | `Tiêu đề` | `Ví dụ text / tts_text` | `Ước tính thời lượng`.
4. Hỏi người dùng xác nhận duyệt dàn ý chi tiết trước khi chạy Bước 2.

*Chỉ khi người dùng phản hồi duyệt, mới tiếp tục từ Bước 2.*

---

### Bước 2 — Sản xuất giọng đọc & timestamps (`02-audio-producer`)
1. Gọi subagent **`02-audio-producer`** chạy `.\.venv\Scripts\python.exe scripts/gen_audio.py --storyboard "runs/<slug>/01_storyboard.json" --output "runs/<slug>/02_timings.json" --max-retries 25`.
2. Đọc theo `tts_text` (mặc định tốc độ `-5%` cho `lecture` và `slide-by-slide`), xuất MP3 từng cảnh vào `runs/<slug>/audio/` + `public/runs/<slug>/audio/` và tạo `runs/<slug>/02_timings.json` giữ nguyên `text` hiển thị trên `SubtitleBar`.

### Bước 3 — Dựng scene Remotion (`03-motion-coder`)
1. Gọi subagent **`03-motion-coder`** tạo `runs/<slug>/render_props.json` khớp từng frame theo `02_timings.json` (và đăng ký vào `src/courses/registry.ts` nếu cần xem trước riêng trong Studio).
2. Chạy `npm run lint` xác nhận 0 lỗi TypeScript và ESLint.

### Bước 4 — Kiểm tra thị giác (`04-visual-qa`)
1. Gọi subagent **`04-visual-qa`** render PNG đại diện từng cảnh vào `runs/<slug>/qa/` (dùng `npx remotion render CourseVideo ... --sequence --image-format=png --muted`, thêm `--rspack=false` nếu cần fallback Webpack trên Windows).
2. Mở kiểm tra từng ảnh bằng `read_file` (bao gồm ảnh slide gốc & badge `SLIDE X / N` trên `SlideExplainer` / `SceneHeader`, bố cục 2 cột của `WorkedExample`, dấu tiếng Việt `Be Vietnam Pro`, safe-zone HUD) và ghi `runs/<slug>/qa_report.md`.
3. **Vòng tự sửa (tối đa 2 vòng)**: Nếu `qa_report.md` kết luận `FAIL`, gọi lại `03-motion-coder` chỉnh sửa và chạy lại `04-visual-qa` cho tới khi đạt `PASS`.

### Bước 5 — Đóng gói & Render video thành phẩm (`05-video-assembler`)
1. Gọi subagent **`05-video-assembler`** ghép audio lời thoại, phụ đề tiếng Việt `SubtitleBar`, nhạc nền BGM (nếu có) và render `runs/<slug>/final.mp4` (`1920x1080`, `30fps`).
2. Bàn giao cho người dùng kèm liên kết trực tiếp tới:
   - `runs/<slug>/final.mp4`
   - `runs/<slug>/01_storyboard.json`
   - `runs/<slug>/02_timings.json`
   - `runs/<slug>/qa_report.md`
