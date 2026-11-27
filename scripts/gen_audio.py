#!/usr/bin/env python3
"""Generate Vietnamese narration MP3s via edge-tts and output 02_timings.json.

Always run with .\\.venv\\Scripts\\python.exe on Windows PowerShell.
Measures exact MP3 durations using a pure-Python MPEG frame parser (no ffmpeg required)
and enforces contiguous frame boundaries across scenes and sentence cues.
"""

from __future__ import annotations

import argparse
import asyncio
import datetime as dt
import json
import math
import shutil
import sys
from pathlib import Path
from typing import Any

import edge_tts

ALLOWED_VOICES = ("vi-VN-NamMinhNeural", "vi-VN-HoaiMyNeural")
DEFAULT_VOICE = "vi-VN-NamMinhNeural"
DEFAULT_FPS = 30
DEFAULT_PAUSE_MS = 450

# MPEG Layer III bitrate tables (kbps) indexed by [version_group][bitrate_index]
# version_group: 0 = MPEG 1, 1 = MPEG 2 / 2.5
BITRATES_L3 = {
    0: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0],
    1: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0],
}

# Sample rate table indexed by version_id (0=MPEG2.5, 2=MPEG2, 3=MPEG1)
SAMPLE_RATES = {
    0: [11025, 12000, 8000, 0],
    2: [22050, 24000, 16000, 0],
    3: [44100, 48000, 32000, 0],
}


def configure_utf8_stdio() -> None:
    """Ensure stdout/stderr handle Vietnamese text cleanly on Windows."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")


def _sync_safe_int(b: bytes) -> int:
    return ((b[0] & 0x7F) << 21) | ((b[1] & 0x7F) << 14) | ((b[2] & 0x7F) << 7) | (b[3] & 0x7F)


def strip_id3_and_measure_mp3(data: bytes) -> tuple[bytes, float]:
    """Strip ID3 tags/metadata frames and return (clean_mpeg_frames, duration_ms)."""
    n = len(data)
    pos = 0

    if n >= 10 and data[:3] == b"ID3":
        tag_size = _sync_safe_int(data[6:10])
        pos = min(n, 10 + tag_size)

    end = n
    if end - pos >= 128 and data[end - 128 : end - 125] == b"TAG":
        end -= 128

    clean_chunks: list[bytes] = []
    total_ms = 0.0
    frame_count = 0

    while pos + 4 <= end:
        if data[pos] != 0xFF or (data[pos + 1] & 0xE0) != 0xE0:
            pos += 1
            continue

        b1, b2, b3 = data[pos + 1], data[pos + 2], data[pos + 3]
        version_id = (b1 >> 3) & 0x03
        layer = (b1 >> 1) & 0x03
        bitrate_idx = (b2 >> 4) & 0x0F
        sample_idx = (b2 >> 2) & 0x03
        padding = (b2 >> 1) & 0x01

        if version_id == 1 or layer != 1 or bitrate_idx in (0, 15) or sample_idx == 3:
            pos += 1
            continue

        ver_group = 0 if version_id == 3 else 1
        bitrate = BITRATES_L3[ver_group][bitrate_idx] * 1000
        sample_rate = SAMPLE_RATES[version_id][sample_idx]
        if bitrate == 0 or sample_rate == 0:
            pos += 1
            continue

        samples_per_frame = 1152 if version_id == 3 else 576
        frame_len = (samples_per_frame // 8) * bitrate // sample_rate + padding
        if frame_len < 4 or pos + frame_len > end:
            pos += 1
            continue

        frame_bytes = data[pos : pos + frame_len]
        # Skip Xing / Info VBR header frame if it appears as the first frame
        is_vbr_header = frame_count == 0 and (b"Xing" in frame_bytes[:48] or b"Info" in frame_bytes[:48])
        if not is_vbr_header:
            clean_chunks.append(frame_bytes)
            total_ms += (samples_per_frame / sample_rate) * 1000.0
        frame_count += 1
        pos += frame_len

    if not clean_chunks or total_ms <= 0:
        raise ValueError("No valid MPEG Layer III audio frames found in synthesized MP3 data.")

    return b"".join(clean_chunks), total_ms


async def synthesize_sentence(
    text: str,
    voice: str,
    rate: str,
    max_retries: int = 25,
) -> tuple[bytes, float]:
    """Synthesize one Vietnamese sentence with edge-tts and measure exact duration."""
    last_error: Exception | None = None
    for attempt in range(1, max_retries + 1):
        try:
            communicate = edge_tts.Communicate(text, voice=voice, rate=rate)
            audio_parts: list[bytes] = []
            async for chunk in communicate.stream():
                if chunk.get("type") == "audio":
                    audio_parts.append(chunk["data"])
            raw_mp3 = b"".join(audio_parts)
            if not raw_mp3:
                raise RuntimeError("edge-tts returned an empty audio stream.")
            return strip_id3_and_measure_mp3(raw_mp3)
        except Exception as exc:
            last_error = exc
            if attempt < max_retries:
                await asyncio.sleep(min(3.0, 0.4 * attempt))
    raise RuntimeError(f"TTS synthesis failed after {max_retries} attempts: {last_error}") from last_error


def normalize_sentence_item(item: Any, scene_id: str, idx: int) -> tuple[str, str]:
    """Extract (display_text, tts_text) from a narration_sentences item (str or dict)."""
    if isinstance(item, str):
        text = item.strip()
        if not text:
            raise ValueError(f"Scene '{scene_id}' sentence {idx} is empty.")
        return text, text
    if isinstance(item, dict):
        text = str(item.get("text") or "").strip()
        tts_text = str(item.get("tts_text") or text).strip()
        if not text or not tts_text:
            raise ValueError(f"Scene '{scene_id}' sentence {idx} has empty 'text' or 'tts_text'.")
        return text, tts_text
    raise ValueError(f"Scene '{scene_id}' sentence {idx} must be str or dict with 'text'.")


def validate_storyboard(storyboard: dict[str, Any]) -> None:
    """Validate required storyboard contract fields before audio generation."""
    if not storyboard.get("slug"):
        raise ValueError("Storyboard missing required 'slug'.")
    stages = storyboard.get("stages")
    if not isinstance(stages, list) or len(stages) != 4:
        raise ValueError("Storyboard 'stages' must contain exactly 4 items.")
    scenes = storyboard.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        raise ValueError("Storyboard 'scenes' must be a non-empty list.")
    for idx, scene in enumerate(scenes):
        scene_id = str(scene.get("id") or f"scene-{idx + 1:02d}")
        sentences = scene.get("narration_sentences")
        if not isinstance(sentences, list) or not sentences:
            raise ValueError(f"Scene index {idx} ('{scene_id}') has invalid 'narration_sentences'.")
        for s_idx, item in enumerate(sentences):
            normalize_sentence_item(item, scene_id, s_idx)


async def generate_timings(
    storyboard_path: Path,
    output_path: Path,
    voice_override: str,
    rate_override: str,
    mode_override: str,
    max_retries: int,
    copy_to_public: bool,
    workspace_root: Path,
) -> dict[str, Any]:
    """Generate MP3 per scene and compile 02_timings.json."""
    storyboard = json.loads(storyboard_path.read_text(encoding="utf-8"))
    validate_storyboard(storyboard)

    slug = str(storyboard["slug"])
    mode = mode_override or str(storyboard.get("mode") or "summary")
    fps = int(storyboard.get("fps") or DEFAULT_FPS)
    voice = voice_override or str(storyboard.get("voice") or DEFAULT_VOICE)
    if voice not in ALLOWED_VOICES:
        raise ValueError(f"Unsupported voice '{voice}'. Allowed: {ALLOWED_VOICES}")
    default_rate = "-5%" if mode in ("lecture", "slide-by-slide") else "+0%"
    speech_rate = rate_override or str(storyboard.get("speech_rate") or default_rate)

    audio_dir = output_path.parent / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    public_audio_dir = workspace_root / "public" / "runs" / slug / "audio"
    if copy_to_public:
        public_audio_dir.mkdir(parents=True, exist_ok=True)

    scenes_out: list[dict[str, Any]] = []
    subtitles_out: list[dict[str, Any]] = []

    global_cursor_ms = 0.0
    global_cursor_frame = 0

    for idx, scene in enumerate(storyboard["scenes"]):
        scene_id = str(scene.get("id") or f"scene-{idx + 1:02d}")
        stage_index = int(scene.get("stage_index", 0))
        pause_after_ms = int(scene.get("pause_after_ms", DEFAULT_PAUSE_MS))
        sentence_pairs = [
            normalize_sentence_item(item, scene_id, s_idx)
            for s_idx, item in enumerate(scene["narration_sentences"])
        ]

        scene_audio_chunks: list[bytes] = []
        cue_drafts: list[dict[str, Any]] = []
        scene_cursor_ms = 0.0

        for s_idx, (display_text, tts_text) in enumerate(sentence_pairs):
            clean_frames, sent_ms = await synthesize_sentence(
                tts_text,
                voice=voice,
                rate=speech_rate,
                max_retries=max_retries,
            )
            scene_audio_chunks.append(clean_frames)
            await asyncio.sleep(0.25)

            cue_start_ms = scene_cursor_ms
            cue_end_ms = scene_cursor_ms + sent_ms
            scene_cursor_ms = cue_end_ms

            draft: dict[str, Any] = {
                "cue_id": f"{scene_id}-c{s_idx + 1:02d}",
                "sentence_index": s_idx,
                "text": display_text,
                "scene_start_ms": round(cue_start_ms),
                "scene_end_ms": round(cue_end_ms),
            }
            if tts_text != display_text:
                draft["tts_text"] = tts_text
            cue_drafts.append(draft)

        mp3_filename = f"{scene_id}.mp3"
        scene_mp3_path = audio_dir / mp3_filename
        scene_mp3_path.write_bytes(b"".join(scene_audio_chunks))

        if copy_to_public:
            shutil.copy2(scene_mp3_path, public_audio_dir / mp3_filename)

        try:
            rel_audio_path = scene_mp3_path.resolve().relative_to(workspace_root.resolve()).as_posix()
        except ValueError:
            rel_audio_path = scene_mp3_path.as_posix()

        audio_duration_ms = round(scene_cursor_ms)
        scene_duration_ms = audio_duration_ms + pause_after_ms
        scene_start_ms = round(global_cursor_ms)
        scene_end_ms = scene_start_ms + scene_duration_ms

        start_frame = global_cursor_frame
        duration_frames = max(1, math.ceil((scene_duration_ms / 1000.0) * fps))
        end_frame = start_frame + duration_frames

        # Convert cue timestamps into exact contiguous scene/global frames
        cues_out: list[dict[str, Any]] = []
        prev_cue_scene_frame = 0
        last_cue_idx = len(cue_drafts) - 1

        for c_idx, draft in enumerate(cue_drafts):
            c_start_ms = draft["scene_start_ms"]
            c_end_ms = draft["scene_end_ms"]
            scene_start_frame = prev_cue_scene_frame

            if c_idx == last_cue_idx:
                # Let the final cue hold cleanly up to end of audio (or at least 1 frame before end of scene)
                raw_end_frame = math.ceil((c_end_ms / 1000.0) * fps)
                scene_end_frame = min(duration_frames, max(scene_start_frame + 1, raw_end_frame))
            else:
                raw_end_frame = round((c_end_ms / 1000.0) * fps)
                remaining_cues = last_cue_idx - c_idx
                max_allowed = duration_frames - remaining_cues
                scene_end_frame = min(max_allowed, max(scene_start_frame + 1, raw_end_frame))

            prev_cue_scene_frame = scene_end_frame
            g_start_ms = scene_start_ms + c_start_ms
            g_end_ms = scene_start_ms + c_end_ms
            g_start_frame = start_frame + scene_start_frame
            g_end_frame = start_frame + scene_end_frame

            cue_obj: dict[str, Any] = {
                "cue_id": draft["cue_id"],
                "sentence_index": draft["sentence_index"],
                "text": draft["text"],
                "scene_start_ms": c_start_ms,
                "scene_end_ms": c_end_ms,
                "global_start_ms": g_start_ms,
                "global_end_ms": g_end_ms,
                "scene_start_frame": scene_start_frame,
                "scene_end_frame": scene_end_frame,
                "global_start_frame": g_start_frame,
                "global_end_frame": g_end_frame,
            }
            if "tts_text" in draft:
                cue_obj["tts_text"] = draft["tts_text"]
            cues_out.append(cue_obj)
            subtitles_out.append(
                {
                    "cue_id": draft["cue_id"],
                    "scene_id": scene_id,
                    "text": draft["text"],
                    "start_frame": g_start_frame,
                    "end_frame": g_end_frame,
                    "start_ms": g_start_ms,
                    "end_ms": g_end_ms,
                }
            )

        scenes_out.append(
            {
                "scene_id": scene_id,
                "index": idx,
                "stage_index": stage_index,
                "audio_path": rel_audio_path,
                "public_audio_path": f"runs/{slug}/audio/{mp3_filename}",
                "audio_duration_ms": audio_duration_ms,
                "pause_after_ms": pause_after_ms,
                "start_ms": scene_start_ms,
                "end_ms": scene_end_ms,
                "duration_ms": scene_duration_ms,
                "start_frame": start_frame,
                "end_frame": end_frame,
                "duration_frames": duration_frames,
                "cues": cues_out,
            }
        )

        global_cursor_ms = float(scene_end_ms)
        global_cursor_frame = end_frame

    timings_payload = {
        "schema_version": "1.0",
        "slug": slug,
        "generated_at": dt.datetime.now().astimezone().isoformat(timespec="seconds"),
        "fps": fps,
        "voice": voice,
        "speech_rate": speech_rate,
        "total_duration_ms": round(global_cursor_ms),
        "total_frames": global_cursor_frame,
        "scenes": scenes_out,
        "subtitles": subtitles_out,
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(timings_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return timings_payload


def main() -> int:
    configure_utf8_stdio()
    parser = argparse.ArgumentParser(
        description="Generate Vietnamese TTS MP3s via edge-tts and write 02_timings.json"
    )
    parser.add_argument("-s", "--storyboard", required=True, help="Path to 01_storyboard.json")
    parser.add_argument(
        "-o",
        "--output",
        default="",
        help="Optional output path for 02_timings.json (default: runs/<slug>/02_timings.json)",
    )
    parser.add_argument(
        "-v",
        "--voice",
        default="",
        choices=["", *ALLOWED_VOICES],
        help="Override TTS voice (vi-VN-NamMinhNeural or vi-VN-HoaiMyNeural)",
    )
    parser.add_argument("--rate", default="", help="Override speech rate, e.g. +5% or -5%")
    parser.add_argument(
        "--mode",
        default="",
        choices=["", "lecture", "slide-by-slide", "summary"],
        help="Override storyboard mode ('lecture' / 'slide-by-slide' default to -5%% speech rate)",
    )
    parser.add_argument(
        "--max-retries",
        type=int,
        default=25,
        help="Max TTS retry attempts per sentence (default: 25)",
    )
    parser.add_argument(
        "--no-public-copy",
        action="store_true",
        help="Do not copy MP3 files into public/runs/<slug>/audio/",
    )
    args = parser.parse_args()

    workspace_root = Path.cwd()
    storyboard_path = Path(args.storyboard)
    if not storyboard_path.is_file():
        print(f"ERROR: Storyboard file not found: {storyboard_path}", file=sys.stderr)
        return 1

    storyboard_data = json.loads(storyboard_path.read_text(encoding="utf-8"))
    slug = str(storyboard_data.get("slug") or "course-run")
    output_path = Path(args.output) if args.output else workspace_root / "runs" / slug / "02_timings.json"

    timings = asyncio.run(
        generate_timings(
            storyboard_path=storyboard_path,
            output_path=output_path,
            voice_override=args.voice,
            rate_override=args.rate,
            mode_override=args.mode,
            max_retries=args.max_retries,
            copy_to_public=not args.no_public_copy,
            workspace_root=workspace_root,
        )
    )

    summary = {
        "status": "ok",
        "slug": timings["slug"],
        "voice": timings["voice"],
        "output": output_path.as_posix(),
        "scene_count": len(timings["scenes"]),
        "total_duration_ms": timings["total_duration_ms"],
        "total_frames": timings["total_frames"],
    }
    print(json.dumps(summary, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
