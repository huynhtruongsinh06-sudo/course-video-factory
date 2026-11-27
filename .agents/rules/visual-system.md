# Visual System Rules — Multi-Subject HUD Video Factory

Quy chuẩn hình ảnh bắt buộc cho mọi video bài giảng hoạt ảnh trong `course-video-factory`.

## 1. Canvas & Video Standard
- **Độ phân giải**: `1920 x 1080` (tỷ lệ `16:9`)
- **Tốc độ khung hình**: `30 fps`
- **Phong cách**: Dark Futuristic HUD, độ tương phản cao, chữ tiếng Việt sắc nét, tối ưu hiển thị biểu đồ, công thức, quy trình và bảng so sánh đa môn học.

## 2. Color Tokens
| Token | Giá trị | Vai trò |
|---|---|---|
| `--bg-base` | `#050B18` | Nền chính toàn khung hình |
| `--bg-panel` | `#0A162E` (`rgba(10, 22, 46, 0.86)`) | Nền thẻ, khối nội dung chính |
| `--bg-elevated` | `#0E1E3E` (`rgba(14, 30, 62, 0.92)`) | Nền khối nổi bật, header thẻ, tooltip |
| `--hud-grid` | `rgba(0, 240, 255, 0.16)` | Lưới tọa độ HUD mờ và đường viền khung |
| `--neon-cyan` | `#00F0FF` | Màu nhấn chính (viền góc trên-trái / dưới-phải, trục, highlight) |
| `--neon-cyan-glow` | `rgba(0, 240, 255, 0.35)` | Quầng sáng cyan cho viền và điểm dữ liệu |
| `--neon-pink` | `#FF2E93` | Màu nhấn phụ (viền góc trên-phải / dưới-trái, cảnh báo, đối chiếu) |
| `--neon-pink-glow` | `rgba(255, 46, 147, 0.35)` | Quầng sáng hồng neon |
| `--accent-emerald` | `#00E599` | Trạng thái đúng, tăng trưởng, hoàn thành |
| `--accent-amber` | `#FFB800` | Lưu ý quan trọng, hệ số, điểm chuyển tiếp |
| `--accent-violet` | `#9D4EDD` | Biến bổ trợ, chú giải phụ |
| `--text-primary` | `#F8FAFC` | Tiêu đề chính, giá trị số liệu, nội dung trọng tâm |
| `--text-secondary` | `#CBD5E1` | Nội dung giải thích, mô tả bước |
| `--text-muted` | `#7C8EA8` | Nhãn phụ, chú thích trục, metadata |
| `--text-code` | `#7DD3FC` | Mã nguồn, công thức, ký hiệu kỹ thuật |

## 3. Typography (Vietnamese-First)
- **Font chính**: `Be Vietnam Pro` nạp qua `@remotion/google-fonts/BeVietnamPro`:
  ```ts
  loadFont("normal", {
    weights: ["400", "500", "600", "700", "800"],
    subsets: ["latin", "vietnamese"],
  });
  ```
- **Font kỹ thuật / công thức / code**: `"JetBrains Mono", "Consolas", monospace`.
- **An toàn dấu tiếng Việt**:
  - `lineHeight >= 1.35` cho nội dung thân bài (`body`) và `>= 1.22` cho tiêu đề (`heading`).
  - Không đặt `overflow: "hidden"` sát mép trên/dưới của khối chứa chữ in hoa có dấu (ví dụ: `Ế`, `Ổ`, `Ự`, `Ặ`, `Ấ`, `Đ`); luôn chừa padding dọc tối thiểu `4px–8px`.
- **Giới hạn kích thước & mật độ chữ**:
  - `eyebrow`: `18–22px` (in hoa, `letterSpacing: 0.08em`, tối đa 1 dòng)
  - `sceneTitle`: `44–50px` (weight `700–800`, tối đa 2 dòng, `<= 65` ký tự)
  - `cardTitle`: `24–28px` (weight `700`)
  - `body`: `20–24px` (weight `400–500`, tối đa `4` bullet mỗi card, mỗi bullet `<= 14` từ)
  - `subtitleBar`: `30–34px` (weight `600`, tối đa 2 dòng, căn giữa, nền tối bán trong suốt có viền mờ)

## 4. Safe Zones (`1920 x 1080`)
- **Lề ngang ngoài**: `48px` mỗi bên (`x: 48..1872`, chiều rộng khả dụng `1824px`).
- **Zone A — Top 4-Stage `ProgressHeader`**: `y: 24..124` (`height: 100px`). Luôn hiển thị cố định suốt video với đúng 4 chặng.
- **Zone B — Main Visual Stage**: `y: 140..916` (`height: 776px`). Mọi component nội dung cảnh (`ProcessFlow`, `ComparisonCards`, `DataChart`, `FormulaSpotlight`, `TimelineTrack`) **bắt buộc nằm trọn trong Zone B**, không chạm Zone A hoặc Zone C.
- **Zone C — Bottom `SubtitleBar`**: `y: 932..1052` (`height: 120px`). Dành riêng cho phụ đề tiếng Việt đồng bộ theo `02_timings.json`.

## 5. HUD Framing & Motion Rules
- **Khung viền HUD**: Khung toàn màn hình và các panel chính dùng ke góc chữ L neon:
  - Góc trên-trái & dưới-phải: Cyan `#00F0FF`
  - Góc trên-phải & dưới-trái: Hồng `#FF2E93`
  - Nền có lưới tọa độ HUD mảnh (`--hud-grid`) và quầng sáng góc cực nhẹ, không làm chói chữ.
- **Quy tắc Animation Remotion**:
  - Mọi chuyển động phải điều khiển bằng `useCurrentFrame()` + `interpolate()` kết hợp `Easing.bezier()` hoặc `Easing.spring()` (hoặc `spring()`).
  - **Cấm tuyệt đối** dùng CSS `transition`, CSS `@keyframes` hoặc Tailwind animation class.
  - Nhịp chuẩn:
    - Entrance của khung cảnh / tiêu đề: `12–18` frames.
    - Reveal tuần tự các phần tử con (stagger): cách nhau `6–10` frames (hoặc neo theo timestamp từng câu trong `cues[]`).
    - Chuyển cảnh: `10–15` frames, không che khuất chữ đang đọc.

## 6. Multi-Subject Component Selection Guide
| Component | Vai trò & Khi nào dùng | Ví dụ theo môn học |
|---|---|---|
| `ProgressHeader` | Thanh tiến trình 4 chặng phía trên (persistent HUD) | Khung định hướng xuyên suốt mọi bài giảng |
| `ProcessFlow` | Quy trình từng bước, luồng xử lý, nhân-quả, cơ chế | Thuật toán/Pipeline CNTT, chu trình sinh học, phản ứng chuỗi hóa học, quy trình giải toán |
| `ComparisonCards` | Đối chiếu 2–4 khái niệm, mô hình, trường phái hoặc ưu/nhược | SQL vs NoSQL, Nguyên phân vs Giảm phân, Kinh tế vi mô vs vĩ mô, So sánh tác phẩm văn học |
| `DataChart` | Trực quan hóa số liệu (`bar`, `line`, `progress`, `scatter`, `heatmap`) | Phân bố xác suất (`bar`), tăng trưởng GDP (`line`), tỷ lệ hoàn thành (`progress`), hồi quy/tương quan (`scatter`), ma trận tương quan/nhầm lẫn (`heatmap`) |
| `FormulaSpotlight` | Làm nổi bật công thức, định luật, định nghĩa cốt lõi hoặc code snippet kèm giải thích biến | Phương trình vật lý/toán, công thức tài chính, cú pháp Python/SQL, luận điểm trọng tâm |
| `TimelineTrack` | Trục thời gian, tiến trình lịch sử, các giai đoạn phát triển | Các mốc lịch sử, lịch sử phát triển AI, tiến trình địa chất, mạch cốt truyện |
| `WorkedExample` | Giải mẫu bài tập 2 cột: cột trái cố định đề bài & bảng thông số `given[]`, cột phải hiển thị tuần tự `steps[]` (công thức `⇒` thay số `⇒` kết quả) theo `activeSentenceIndex` + hộp `common_mistake` | Bài toán EOQ / Best Buy, cân bằng phương trình hóa học, tính dòng điện mạch nối tiếp, bài tập xác suất thống kê |
| `SlideExplainer` | Giảng trực tiếp trên ảnh slide gốc (~56% cột trái với badge `SLIDE X / N`) kèm tiêu đề trọng tâm và 2–4 thẻ giải thích / công thức chạy theo `activeSentenceIndex` (~44% cột phải) | Slide bài giảng có sơ đồ gốc, bảng biểu gốc, hình minh họa lý thuyết trong chế độ `--mode slide-by-slide` |

### Quy chuẩn mật độ riêng cho `WorkedExample` & `SlideExplainer`
- `WorkedExample`: Cột trái tối đa `6` dòng thông số `given[]` (ký hiệu + nhãn + giá trị + đơn vị) và `finalAnswer` (tùy chọn); cột phải **chỉ chứa tối đa `3–4` bước giải (`steps[]`) trong một cảnh** (tách `Phần 1` và `Phần 2` nếu >= 5 bước).
- `SlideExplainer`: Cột trái giữ ảnh slide gốc tỷ lệ nguyên vẹn (`objectFit: "contain"`); cột phải tối đa `3–4` thẻ giải thích ngắn gọn + `takeaway` ở chân để vừa gọn Zone B (`y: 140..916`).
- Mọi cảnh có `source_slides` hiển thị badge **`SLIDE X / N`** ở góc phải `SceneHeader`.
