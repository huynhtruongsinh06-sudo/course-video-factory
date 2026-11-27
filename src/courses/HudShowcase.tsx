import React from "react";
import {
  CoursePlayer,
  StoryboardData,
  TimingsData,
} from "../components";

const SHOWCASE_STORYBOARD: StoryboardData = {
  schema_version: "1.0",
  slug: "hud-showcase",
  course_title: "Phân tích Dữ liệu & Thống kê Đa môn",
  subject: "KHOA HỌC DỮ LIỆU · HUD SHOWCASE",
  voice: "vi-VN-NamMinhNeural",
  speech_rate: "+0%",
  fps: 30,
  resolution: { width: 1920, height: 1080 },
  bgm: { file: null, volume: 0.12 },
  stages: [
    {
      id: "stage-01",
      index: 0,
      label: "Quy trình & Mô hình",
      short_label: "Chặng 1 • Quy trình",
    },
    {
      id: "stage-02",
      index: 1,
      label: "Công thức & Hiệu năng",
      short_label: "Chặng 2 • Công thức",
    },
    {
      id: "stage-03",
      index: 2,
      label: "Phân tán & Tương quan",
      short_label: "Chặng 3 • Phân tích",
    },
    {
      id: "stage-04",
      index: 3,
      label: "Lộ trình triển khai",
      short_label: "Chặng 4 • Lộ trình",
    },
  ],
  scenes: [
    {
      id: "scene-01",
      index: 0,
      stage_index: 0,
      title: "Chặng 1 • Quy trình phân tích dữ liệu chuẩn",
      eyebrow: "PROCESS FLOW · CHẶNG 01",
      component: "ProcessFlow",
      accent: "cyan",
      pause_after_ms: 0,
      narration_sentences: [
        "Quy trình khoa học dữ liệu bắt đầu từ làm sạch mẫu, trực quan hóa đến mô hình hóa.",
      ],
      visual_props: {
        layout: "horizontal",
        highlightSentenceMap: [1],
        steps: [
          {
            stepNumber: 1,
            title: "Thu thập & Làm sạch",
            description: "Loại bỏ nhiễu, xử lý giá trị khuyết thiếu và chuẩn hóa dữ liệu gốc.",
            badge: "Bước 1",
            accent: "cyan",
          },
          {
            stepNumber: 2,
            title: "Khám phá trực quan",
            description: "Phát hiện quy luật phân phối, ngoại lệ và tương quan giữa các biến.",
            badge: "Bước 2",
            accent: "pink",
          },
          {
            stepNumber: 3,
            title: "Huấn luyện mô hình",
            description: "Xây dựng hàm dự báo tối ưu và kiểm thử chéo độ ổn định.",
            badge: "Bước 3",
            accent: "emerald",
          },
          {
            stepNumber: 4,
            title: "Đánh giá & Triển khai",
            description: "Giám sát sai số thực tế và cập nhật tự động theo dữ liệu mới.",
            badge: "Bước 4",
            accent: "amber",
          },
        ],
      },
    },
    {
      id: "scene-02",
      index: 1,
      stage_index: 0,
      title: "So sánh 3 nhóm thuật toán Học máy phổ biến",
      eyebrow: "COMPARISON CARDS · ĐỐI CHIẾU",
      component: "ComparisonCards",
      accent: "pink",
      pause_after_ms: 0,
      narration_sentences: [
        "Tùy vào bài toán có nhãn hay không nhãn, ta chọn Học có giám sát, Không giám sát hoặc Tăng cường.",
      ],
      visual_props: {
        summaryNote: "Kết hợp đúng mô hình giúp tối ưu độ chính xác và chi phí tính toán.",
        cards: [
          {
            title: "Có giám sát",
            badge: "Phổ biến",
            metric: "Input → Nhãn (Y)",
            accent: "cyan",
            bullets: [
              "Học từ cặp dữ liệu đã gán nhãn sẵn.",
              "Giải bài toán hồi quy và phân loại.",
              "Dễ đo lường độ chính xác bằng F1, RMSE.",
            ],
            footer: "Ví dụ: Dự báo điểm thi, nhận diện ảnh.",
          },
          {
            title: "Không giám sát",
            badge: "Khám phá",
            metric: "Chỉ có Input (X)",
            accent: "pink",
            bullets: [
              "Tự tìm cấu trúc ẩn trong dữ liệu thô.",
              "Phân cụm khách hàng và giảm chiều dữ liệu.",
              "Không tốn công sức gán nhãn thủ công.",
            ],
            footer: "Ví dụ: K-Means, PCA phân tích hành vi.",
          },
          {
            title: "Học tăng cường",
            badge: "Tác tử AI",
            metric: "Thưởng / Phạt",
            accent: "emerald",
            bullets: [
              "Tương tác liên tục với môi trường động.",
              "Tối ưu hóa chuỗi quyết định dài hạn.",
              "Tự cải thiện chiến lược qua thử và sai.",
            ],
            footer: "Ví dụ: Điều khiển robot, tối ưu lộ trình.",
          },
        ],
      },
    },
    {
      id: "scene-03",
      index: 2,
      stage_index: 1,
      title: "Công thức hệ số tương quan tuyến tính Pearson",
      eyebrow: "FORMULA SPOTLIGHT · CHẶNG 02",
      component: "FormulaSpotlight",
      accent: "cyan",
      pause_after_ms: 0,
      narration_sentences: [
        "Hệ số tương quan Pearson đo mức độ liên hệ tuyến tính giữa hai biến X và Y trong đoạn từ trừ một đến một.",
      ],
      visual_props: {
        formula: "r(X, Y) = Cov(X, Y) / (σₓ · σᵧ)",
        subtitle: "Chuẩn hóa hiệp phương sai bằng tích độ lệch chuẩn của hai biến",
        isCode: false,
        language: "Thống kê toán",
        annotations: [
          {
            symbol: "Cov(X, Y)",
            label: "Hiệp phương sai",
            description: "Đo chiều hướng biến thiên đồng thời giữa X và Y.",
            accent: "cyan",
          },
          {
            symbol: "σₓ · σᵧ",
            label: "Tích độ lệch chuẩn",
            description: "Đưa giá trị r về chuẩn không thứ nguyên trong [-1, 1].",
            accent: "pink",
          },
          {
            symbol: "|r| → 1",
            label: "Tương quan mạnh",
            description: "Điểm dữ liệu bám sát đường thẳng tuyến tính.",
            accent: "emerald",
          },
        ],
        takeaway: "Cẩn trọng: Tương quan cao không đồng nghĩa với quan hệ nhân quả trực tiếp.",
      },
    },
    {
      id: "scene-04",
      index: 3,
      stage_index: 1,
      title: "Chi phí đặt hàng và lưu kho hàng năm (Best Buy)",
      eyebrow: "DATA CHART (BAR) · ĐÁNH GIÁ CHI PHÍ",
      component: "DataChart",
      accent: "cyan",
      pause_after_ms: 0,
      narration_sentences: [
        "Biểu đồ cột cho thấy chiến lược gộp tùy chỉnh giúp giảm tổng chi phí xuống còn một trăm ba mươi nghìn bảy trăm sáu mươi bảy đô la.",
      ],
      visual_props: {
        chartType: "bar",
        chartTitle: "Tổng chi phí đặt hàng và lưu kho hàng năm (USD)",
        xLabel: "Chiến lược đặt hàng",
        yLabel: "Chi phí năm ($)",
        unit: "",
        callout: "S3 tiết kiệm 15.7% so với S1",
        data: [
          { label: "S1: Đặt độc lập", value: 155140, maxValue: 165000, accent: "pink" },
          { label: "S2: Gộp toàn phần", value: 136558, maxValue: 165000, accent: "cyan" },
          { label: "S3: Gộp tùy chỉnh", value: 130767, maxValue: 165000, accent: "emerald" },
          { label: "Mục tiêu tối ưu", value: 118500, maxValue: 165000, accent: "amber" },
        ],
      },
    },
    {
      id: "scene-05",
      index: 4,
      stage_index: 2,
      title: "Chặng 3 • Biểu đồ phân tán",
      eyebrow: "DATA CHART (SCATTER) · HỒI QUY TUYẾN TÍNH",
      component: "DataChart",
      accent: "cyan",
      pause_after_ms: 0,
      narration_sentences: [
        "Chặng 3 biểu đồ phân tán thể hiện mối liên hệ thuận chiều rõ rệt giữa số giờ ôn tập và điểm số.",
      ],
      visual_props: {
        chartType: "scatter",
        chartTitle: "Tương quan số giờ tự học và điểm đánh giá tổng kết",
        xLabel: "Số giờ tự học mỗi tuần",
        yLabel: "Điểm tổng kết (thang 10)",
        trendLine: true,
        xRange: [0, 14],
        yRange: [3, 10],
        callout: "Đường xu hướng tuyến tính dương",
        points: [
          { x: 1.5, y: 4.1, group: "Cơ bản", accent: "cyan" },
          { x: 2.3, y: 4.8, group: "Cơ bản", accent: "cyan" },
          { x: 3.1, y: 5.0, group: "Cơ bản", accent: "cyan" },
          { x: 4.0, y: 5.6, group: "Cơ bản", accent: "cyan" },
          { x: 4.8, y: 6.1, group: "Cơ bản", accent: "cyan" },
          { x: 5.5, y: 6.4, group: "Cơ bản", accent: "cyan" },
          { x: 6.2, y: 6.9, group: "Cơ bản", accent: "cyan" },
          { x: 7.4, y: 7.3, group: "Nâng cao", accent: "pink" },
          { x: 8.1, y: 7.9, group: "Nâng cao", accent: "pink" },
          { x: 9.0, y: 8.2, group: "Nâng cao", accent: "pink" },
          { x: 9.8, y: 8.6, group: "Nâng cao", accent: "pink" },
          { x: 10.6, y: 8.9, group: "Nâng cao", accent: "pink" },
          { x: 11.5, y: 9.3, group: "Nâng cao", accent: "pink" },
          { x: 12.6, y: 9.6, group: "Nâng cao", accent: "pink", label: "Top 1%" },
        ],
      },
    },
    {
      id: "scene-06",
      index: 5,
      stage_index: 2,
      title: "Ma trận tương quan 8×8",
      eyebrow: "DATA CHART (HEATMAP) · ĐA BIẾN TIẾNG VIỆT",
      component: "DataChart",
      accent: "pink",
      pause_after_ms: 0,
      narration_sentences: [
        "Ma trận tương quan 8×8 giúp đối chiếu nhanh hệ số tương quan giữa tám môn học khối tự nhiên và xã hội.",
      ],
      visual_props: {
        chartType: "heatmap",
        chartTitle: "Hệ số tương quan Pearson giữa 8 môn học (Điểm chuẩn hóa)",
        xCategories: ["Toán", "Lý", "Hóa", "Sinh", "Tin", "Văn", "Sử", "Anh"],
        yCategories: ["Toán", "Lý", "Hóa", "Sinh", "Tin", "Văn", "Sử", "Anh"],
        matrix: [
          [1.0, 0.84, 0.72, 0.45, 0.88, -0.18, -0.25, 0.34],
          [0.84, 1.0, 0.79, 0.41, 0.76, -0.22, -0.31, 0.28],
          [0.72, 0.79, 1.0, 0.68, 0.54, -0.15, -0.21, 0.22],
          [0.45, 0.41, 0.68, 1.0, 0.38, 0.14, 0.08, 0.31],
          [0.88, 0.76, 0.54, 0.38, 1.0, -0.12, -0.28, 0.52],
          [-0.18, -0.22, -0.15, 0.14, -0.12, 1.0, 0.78, 0.61],
          [-0.25, -0.31, -0.21, 0.08, -0.28, 0.78, 1.0, 0.46],
          [0.34, 0.28, 0.22, 0.31, 0.52, 0.61, 0.46, 1.0],
        ],
        valueRange: [-1, 1],
        showValues: true,
        colorScale: "diverging",
        callout: "Thang [-1.0 → +1.0]",
      },
    },
    {
      id: "scene-07",
      index: 6,
      stage_index: 3,
      title: "Lộ trình ứng dụng & Tổng kết bài học",
      eyebrow: "TIMELINE TRACK · CHẶNG 04",
      component: "TimelineTrack",
      accent: "emerald",
      pause_after_ms: 0,
      narration_sentences: [
        "Hoàn thiện bốn chặng từ chuẩn hóa dữ liệu, đối chiếu công thức đến kiểm định thực tế giúp dự án bền vững.",
      ],
      visual_props: {
        orientation: "horizontal",
        events: [
          {
            marker: "Tuần 1",
            title: "Chuẩn hóa nguồn dữ liệu",
            description: "Xác định biến đầu vào, làm sạch mẫu và kiểm tra phân phối.",
            tag: "Khởi tạo",
            accent: "cyan",
          },
          {
            marker: "Tuần 2",
            title: "Phân tích tương quan",
            description: "Vẽ scatter và heatmap để chọn đặc trưng có ý nghĩa nhất.",
            tag: "Thống kê",
            accent: "pink",
          },
          {
            marker: "Tuần 3",
            title: "Đào tạo & Kiểm thử",
            description: "So sánh chéo các mô hình và tinh chỉnh siêu tham số.",
            tag: "Mô hình",
            accent: "emerald",
          },
          {
            marker: "Tuần 4",
            title: "Báo cáo & Vận hành",
            description: "Đóng gói kết quả trực quan và theo dõi sai số định kỳ.",
            tag: "Hoàn tất",
            accent: "amber",
          },
        ],
      },
    },
    {
      id: "scene-08",
      index: 7,
      stage_index: 3,
      title: "Giải mẫu từng bước: Chi phí gộp toàn phần S2 (Best Buy)",
      eyebrow: "WORKED EXAMPLE · GIẢNG VIÊN GIẢI MẪU",
      component: "WorkedExample",
      accent: "cyan",
      pause_after_ms: 0,
      narration_sentences: [
        {
          text: "Bước 3: Thay n* = 9.75 vào công thức TC để ra chi phí năm $136,558.",
          tts_text: "Bước ba, thay n sao bằng chín phẩy bảy năm vào công thức tổng chi phí để ra một trăm ba mươi sáu nghìn năm trăm năm mươi tám đô la.",
        },
      ],
      visual_props: {
        problemTitle: "BÀI TOÁN BEST BUY (GỘP TOÀN PHẦN S2)",
        problemSummary:
          "Tính tần suất đặt hàng chung n* và tổng chi phí hàng năm khi gộp cả 3 dòng máy tính trên cùng một chuyến xe.",
        given: [
          { symbol: "D_L,M,H", label: "Nhu cầu 3 dòng máy", value: "12,000 | 1,200 | 120", unit: "sp/năm", accent: "cyan" },
          { symbol: "S", label: "Định phí vận chuyển chung", value: "$4,000", unit: "/chuyến", accent: "cyan" },
          { symbol: "sᵢ", label: "Định phí riêng mỗi mã", value: "$1,000", unit: "/mã", accent: "pink" },
          { symbol: "C · h", label: "Chi phí lưu kho 1 đơn vị", value: "$500 × 20%", unit: "= $100/năm", accent: "amber" },
        ],
        steps: [
          {
            stepNumber: 1,
            title: "Tính tổng định phí gộp mỗi chuyến S*",
            formula: "S* = S + s_L + s_M + s_H",
            substitution: "4,000 + 3 × 1,000",
            result: "$7,000",
            accent: "cyan",
          },
          {
            stepNumber: 2,
            title: "Tìm tần suất đặt hàng chung tối ưu n*",
            formula: "n* = √[ Σ(Dᵢ · h · Cᵢ) / (2 · S*) ]",
            substitution: "√[ 1,332,000 / 14,000 ]",
            result: "9.75 đơn/năm",
            accent: "pink",
          },
          {
            stepNumber: 3,
            title: "Tính tổng chi phí năm TC (Lưu kho + Đặt hàng)",
            formula: "TC = Σ(Dᵢ·h·Cᵢ / 2n*) + n*·S*",
            substitution: "68,279 + 68,279",
            result: "$136,558",
            note: "Tại điểm tối ưu EOQ, chi phí lưu kho luôn bằng chi phí đặt hàng!",
            accent: "emerald",
          },
        ],
        finalAnswer: "$136,558 / năm",
        common_mistake:
          "Nhiều bạn hay quên cộng đủ 3 lần sᵢ (3 × $1,000) vào S* nên tính ra S* = $5,000, làm sai lệch hoàn toàn tần suất n*.",
      },
    },
  ],
};

const SCENE_LEN = 90;

const getDisplayText = (
  item: string | { text: string; tts_text?: string },
): string => (typeof item === "string" ? item : item.text);

const SHOWCASE_TIMINGS: TimingsData = {
  schema_version: "1.0",
  slug: "hud-showcase",
  generated_at: "2026-11-26T15:55:00+07:00",
  fps: 30,
  voice: "vi-VN-NamMinhNeural",
  speech_rate: "+0%",
  total_duration_ms: SHOWCASE_STORYBOARD.scenes.length * 3000,
  total_frames: SHOWCASE_STORYBOARD.scenes.length * SCENE_LEN,
  scenes: SHOWCASE_STORYBOARD.scenes.map((scene, idx) => {
    const startFrame = idx * SCENE_LEN;
    const endFrame = startFrame + SCENE_LEN;
    const text = getDisplayText(scene.narration_sentences[0]);
    return {
      scene_id: scene.id,
      index: idx,
      stage_index: scene.stage_index,
      audio_path: "",
      public_audio_path: "",
      audio_duration_ms: 3000,
      pause_after_ms: 0,
      start_ms: idx * 3000,
      end_ms: (idx + 1) * 3000,
      duration_ms: 3000,
      start_frame: startFrame,
      end_frame: endFrame,
      duration_frames: SCENE_LEN,
      cues: [
        {
          cue_id: `${scene.id}-c01`,
          sentence_index: 0,
          text,
          scene_start_ms: 0,
          scene_end_ms: 3000,
          global_start_ms: idx * 3000,
          global_end_ms: (idx + 1) * 3000,
          scene_start_frame: 0,
          scene_end_frame: SCENE_LEN,
          global_start_frame: startFrame,
          global_end_frame: endFrame,
        },
      ],
    };
  }),
  subtitles: SHOWCASE_STORYBOARD.scenes.map((scene, idx) => ({
    cue_id: `${scene.id}-c01`,
    scene_id: scene.id,
    text: getDisplayText(scene.narration_sentences[0]),
    start_frame: idx * SCENE_LEN,
    end_frame: (idx + 1) * SCENE_LEN,
    start_ms: idx * 3000,
    end_ms: (idx + 1) * 3000,
  })),
};

export const HudShowcase: React.FC = () => {
  return (
    <CoursePlayer
      storyboard={SHOWCASE_STORYBOARD}
      timings={SHOWCASE_TIMINGS}
      muteAudio
    />
  );
};
