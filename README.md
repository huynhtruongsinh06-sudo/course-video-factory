# Course Video Factory

Hệ thống tạo video bài giảng hoạt ảnh đa môn học (`1920×1080`, `30fps`, giao diện HUD nền tối, giọng đọc tiếng Việt Edge-TTS) chạy trên **Google Antigravity** kết hợp **Remotion**. Hỗ trợ đầu vào `.pdf`, `.pptx`, `.docx`, `.md`, `.ipynb`.

---

## Cài đặt nhanh trên Windows (3 bước)

**Bước 1 — Clone dự án về máy**

```powershell
git clone <repo-url>
cd course-video-factory
```

**Bước 2 — Chạy script cài đặt tự động**

Mở PowerShell tại thư mục dự án và chạy:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1
```

> Script sẽ tự mở quyền chạy script PowerShell (`RemoteSigned`), kiểm tra `Git`, `Node.js >= 20`, `Python 3`, `FFmpeg` (có tùy chọn cài qua `winget`), cài gói Node (`npm ci` / `npm install`), tạo `.venv`, cài `requirements.txt` và chạy kiểm tra cuối (`npm run lint` + import Python). Thêm `-AutoInstall` nếu muốn tự động cài công cụ còn thiếu qua `winget`.

**Bước 3 — Mở trên Google Antigravity và tạo video**

1. Mở thư mục `course-video-factory` bằng **Google Antigravity**.
2. Chép tài liệu bài giảng (PDF, PPTX, DOCX, MD, IPYNB) vào thư mục `inputs/`.
3. Gọi workflow `/make-video` kèm đường dẫn `@inputs/<ten-file>` và chế độ mong muốn.

---

## 3 chế độ tạo video (`/make-video`)

| Chế độ | Mô tả | Tốc độ đọc | Phù hợp khi |
| :--- | :--- | :--- | :--- |
| `--mode slide-by-slide` | Giảng bám sát tuần tự từng trang slide (`SlideExplainer`: ảnh slide gốc cột trái + giải thích tiếng Việt cột phải), xen kẽ `WorkedExample` và gắn badge `SLIDE X / N`. | `-5%` | Muốn giữ nguyên nhịp trình chiếu từng trang slide gốc |
| `--mode lecture` *(mặc định)* | Giảng viên phân tích chuyên sâu (`8–15` phút), mổ xẻ công thức và giải mẫu thay số từng bước với `WorkedExample`. | `-5%` | Muốn bài giảng tổng hợp mạch lạc, giảng sâu khái niệm & bài tập |
| `--mode summary` | Tóm tắt nhanh cô đọng ý chính toàn bài (`2–3` phút). | `+0%` | Cần video ôn tập ngắn gọn, điểm lại trọng tâm |

**Ví dụ lệnh gọi trên Google Antigravity:**

```text
/make-video @inputs/bai-giang.pdf --mode slide-by-slide
```

```text
/make-video @inputs/bai-giang.pdf --mode lecture
```

```text
/make-video @inputs/bai-giang.pdf --mode summary
```

---

## Tùy chọn mở rộng & Đầu ra

- **Tùy chọn kèm theo**:
  - `--voice vi-VN-NamMinhNeural` (nam, mặc định) hoặc `--voice vi-VN-HoaiMyNeural` (nữ)
  - `--rate "-5%"` hoặc `--rate "+0%"`
  - `--slug <ten-thu-muc>` để đặt tên thư mục chạy riêng
  - Nhạc nền: đặt file `.mp3` vào `public/bgm/` và chỉ định đường dẫn tương đối (ví dụ `bgm/ambient.mp3`)
- **Quy trình & Đầu ra**:
  - Workflow sẽ **tạm dừng sau bước biên tập kịch bản (`01-script-director`)** để bạn xem và duyệt dàn ý trước khi tạo giọng đọc và render.
  - Video thành phẩm và toàn bộ hồ sơ chạy được xuất tại `runs/<slug>/final.mp4`.
  - Xem trước trực tiếp trong Remotion Studio bằng lệnh: `npm run dev`.
