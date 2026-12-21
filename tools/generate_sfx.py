#!/usr/bin/env python3
"""Generate a small, D-minor arcade SFX bank without external Python packages."""

from __future__ import annotations

import argparse
import math
import random
import shutil
import subprocess
import tempfile
import wave
from array import array
from pathlib import Path


SAMPLE_RATE = 44_100
PEAK = 10 ** (-1.5 / 20)
TEMP_ROOT = Path("/tmp/round_table_sfx")


def adsr(
    duration: float,
    attack: float = 0.003,
    decay: float = 0.04,
    sustain: float = 0.35,
    release: float = 0.04,
) -> list[float]:
    count = max(1, round(duration * SAMPLE_RATE))
    release = min(release, duration)
    envelope = []
    for index in range(count):
        time = index / SAMPLE_RATE
        if attack and time < attack:
            value = time / attack
        elif decay and time < attack + decay:
            value = 1.0 - (1.0 - sustain) * (time - attack) / decay
        elif time >= duration - release and release:
            value = sustain * max(0.0, (duration - time) / release)
        else:
            value = sustain
        envelope.append(value)
    return envelope


def _wave_value(phase: float, shape: str) -> float:
    if shape == "sine":
        return math.sin(2.0 * math.pi * phase)
    if shape == "triangle":
        return 1.0 - 4.0 * abs(phase - 0.5)
    if shape == "saw":
        return 2.0 * phase - 1.0
    if shape == "square":
        return 1.0 if phase < 0.5 else -1.0
    raise ValueError(f"Unsupported waveform: {shape}")


def oscillator(
    duration: float,
    frequency: float,
    end_frequency: float | None = None,
    shape: str = "sine",
    attack: float = 0.003,
    decay: float = 0.04,
    sustain: float = 0.35,
    release: float = 0.04,
    detune_cents: float = 0.0,
    vibrato_hz: float = 0.0,
    vibrato_depth: float = 0.0,
) -> list[float]:
    """Create an enveloped oscillator, optionally with a quiet detuned layer."""
    end_frequency = frequency if end_frequency is None else end_frequency
    envelope = adsr(duration, attack, decay, sustain, release)
    count = len(envelope)
    phase_a = 0.0
    phase_b = 0.0
    detune = 2 ** (detune_cents / 1200.0)
    result = []
    for index, env in enumerate(envelope):
        time = index / SAMPLE_RATE
        base = frequency + (end_frequency - frequency) * index / max(1, count - 1)
        if vibrato_hz:
            base *= 1.0 + vibrato_depth * math.sin(2.0 * math.pi * vibrato_hz * time)
        phase_a = (phase_a + base / SAMPLE_RATE) % 1.0
        primary = _wave_value(phase_a, shape)
        if detune_cents:
            phase_b = (phase_b + base * detune / SAMPLE_RATE) % 1.0
            primary = (primary + 0.32 * _wave_value(phase_b, shape)) / 1.32
        result.append(primary * env)
    return result


def noise(duration: float, rng: random.Random, pink: bool = False) -> list[float]:
    count = max(1, round(duration * SAMPLE_RATE))
    result = []
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0
    for _ in range(count):
        white = rng.uniform(-1.0, 1.0)
        if pink:
            b0 = 0.99886 * b0 + white * 0.0555179
            b1 = 0.99332 * b1 + white * 0.0750759
            b2 = 0.96900 * b2 + white * 0.1538520
            b3 = 0.86650 * b3 + white * 0.3104856
            b4 = 0.55000 * b4 + white * 0.5329522
            b5 = -0.7616 * b5 - white * 0.0168980
            value = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
            b6 = white * 0.115926
        else:
            value = white
        result.append(value)
    return result


def lowpass(samples: list[float], cutoff: float) -> list[float]:
    cutoff = min(max(10.0, cutoff), SAMPLE_RATE * 0.45)
    alpha = 1.0 - math.exp(-2.0 * math.pi * cutoff / SAMPLE_RATE)
    output = []
    state = 0.0
    for sample in samples:
        state += alpha * (sample - state)
        output.append(state)
    return output


def lowpass_sweep(
    samples: list[float], start_cutoff: float, end_cutoff: float
) -> list[float]:
    output = []
    state = 0.0
    last = max(1, len(samples) - 1)
    for index, sample in enumerate(samples):
        cutoff = start_cutoff + (end_cutoff - start_cutoff) * index / last
        cutoff = min(max(10.0, cutoff), SAMPLE_RATE * 0.45)
        alpha = 1.0 - math.exp(-2.0 * math.pi * cutoff / SAMPLE_RATE)
        state += alpha * (sample - state)
        output.append(state)
    return output


def highpass(samples: list[float], cutoff: float) -> list[float]:
    low = lowpass(samples, cutoff)
    return [sample - filtered for sample, filtered in zip(samples, low)]


def bandpass(samples: list[float], low_cutoff: float, high_cutoff: float) -> list[float]:
    return lowpass(highpass(samples, low_cutoff), high_cutoff)


def add(
    destination: list[float],
    samples: list[float],
    start: float = 0.0,
    gain: float = 1.0,
) -> None:
    offset = round(start * SAMPLE_RATE)
    available = min(len(samples), len(destination) - offset)
    for index in range(max(0, available)):
        destination[offset + index] += samples[index] * gain


def echo(
    samples: list[float], delay: float = 0.075, feedback: float = 0.22, repeats: int = 2
) -> list[float]:
    result = samples.copy()
    delay_samples = round(delay * SAMPLE_RATE)
    for repeat in range(1, repeats + 1):
        offset = delay_samples * repeat
        gain = feedback**repeat
        for index in range(min(len(samples), len(result) - offset)):
            result[index + offset] += samples[index] * gain
    return result


def soft_clip(samples: list[float]) -> list[float]:
    scale = math.tanh(1.15)
    return [math.tanh(sample * 1.15) / scale for sample in samples]


def finish(samples: list[float]) -> list[float]:
    threshold = 0.0005
    first = next((i for i, sample in enumerate(samples) if abs(sample) > threshold), 0)
    samples = samples[first:]
    if not samples:
        raise ValueError("A generated sound effect was silent")

    fade_samples = min(round(0.003 * SAMPLE_RATE), len(samples) // 2)
    for index in range(fade_samples):
        samples[index] *= index / max(1, fade_samples)
        samples[-index - 1] *= index / max(1, fade_samples)

    samples = soft_clip(samples)
    peak = max(abs(sample) for sample in samples)
    if peak == 0:
        raise ValueError("A generated sound effect was silent")
    gain = PEAK / peak
    return [max(-1.0, min(1.0, sample * gain)) for sample in samples]


def make_shotgun(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.32 * SAMPLE_RATE)
    cock = bandpass(noise(0.045, rng), 1600, 8500)
    add(out, cock, gain=0.48)
    add(out, oscillator(0.27, 180, 42, "triangle", 0.001, 0.06, 0.12, 0.12), 0.025, 0.9)
    blast = lowpass_sweep(noise(0.27, rng, pink=True), 6500, 380)
    add(out, blast, 0.035, 0.52)
    return finish(out)


def make_punch(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.16 * SAMPLE_RATE)
    add(out, bandpass(noise(0.07, rng), 500, 7800), gain=0.2)
    add(out, oscillator(0.145, 160, 48, "triangle", 0.001, 0.035, 0.13, 0.07), 0.006, 1.0)
    add(out, lowpass(noise(0.12, rng), 420), 0.01, 0.38)
    return finish(out)


def make_blade_slash(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.28 * SAMPLE_RATE)
    for frequency, gain in ((1420, 0.42), (2110, 0.3), (2790, 0.18)):
        add(
            out,
            oscillator(0.17, frequency, frequency * 0.91, "sine", 0.001, 0.045, 0.12, 0.1,
                       detune_cents=3.0, vibrato_hz=7, vibrato_depth=0.002),
            0.015,
            gain,
        )
    whoosh = bandpass(noise(0.19, rng), 900, 9200)
    add(out, whoosh, 0.025, 0.36)
    add(out, lowpass(noise(0.12, rng, pink=True), 1800), 0.16, 0.2)
    return finish(out)


def make_hit_flesh(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.14 * SAMPLE_RATE)
    add(out, highpass(noise(0.045, rng), 2100), gain=0.22)
    add(out, oscillator(0.13, 280, 90, "triangle", 0.001, 0.03, 0.1, 0.065), 0.004, 0.82)
    add(out, lowpass(noise(0.1, rng), 950), 0.012, 0.22)
    return finish(out)


def make_gate_hit(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.38 * SAMPLE_RATE)
    add(out, oscillator(0.34, 110, 32, "triangle", 0.002, 0.09, 0.18, 0.14), 0.018, 0.95)
    add(out, lowpass_sweep(noise(0.33, rng, pink=True), 1300, 170), 0.02, 0.58)
    add(out, oscillator(0.32, 54, 43, "sine", 0.002, 0.08, 0.12, 0.12), 0.035, 0.3)
    return finish(out)


def make_ui_click(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.07 * SAMPLE_RATE)
    add(out, oscillator(0.066, 900, 1350, "triangle", 0.001, 0.018, 0.12, 0.025), 0.002, 0.5)
    add(out, bandpass(noise(0.018, rng), 1800, 9000), gain=0.12)
    return finish(out)


def make_coin(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.26 * SAMPLE_RATE)
    for start, duration, fundamental in ((0.0, 0.14, 988.0), (0.095, 0.16, 1318.5)):
        add(out, oscillator(duration, fundamental, shape="triangle", attack=0.001,
                            decay=0.025, sustain=0.06, release=duration * 0.72,
                            detune_cents=2.0), start, 0.56)
        add(out, oscillator(duration * 0.72, fundamental * 2.01, shape="sine",
                            attack=0.001, decay=0.02, sustain=0.025, release=0.09),
            start, 0.18)
    return finish(out)


def make_summon(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.28 * SAMPLE_RATE)
    for start, duration, frequency in ((0.0, 0.09, 293.66), (0.065, 0.09, 440.0),
                                       (0.13, 0.14, 587.33)):
        add(out, oscillator(duration, frequency, shape="triangle", attack=0.002,
                            decay=0.025, sustain=0.16, release=0.055,
                            detune_cents=2.5), start, 0.46)
    add(out, bandpass(noise(0.055, rng), 1200, 7000), 0.005, 0.18)
    return finish(out)


def make_upgrade(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.55 * SAMPLE_RATE)
    notes = ((293.66, 0.0), (349.23, 0.1), (440.0, 0.2), (587.33, 0.3), (880.0, 0.4))
    for frequency, start in notes:
        duration = min(0.19, 0.55 - start)
        add(out, oscillator(duration, frequency, shape="triangle", attack=0.003,
                            decay=0.045, sustain=0.18, release=0.11), start, 0.42)
        add(out, oscillator(duration, frequency * 1.004, shape="saw", attack=0.003,
                            decay=0.04, sustain=0.04, release=0.1,
                            detune_cents=4.0), start, 0.12)
    return finish(echo(out, delay=0.075, feedback=0.16, repeats=1))


def make_skill_arrow(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.45 * SAMPLE_RATE)
    for index, start in enumerate((0.0, 0.075, 0.16, 0.255, 0.35)):
        duration = 0.095
        snap = bandpass(noise(0.025, rng), 1800, 10000)
        add(out, snap, start, 0.22)
        rush = bandpass(noise(duration, rng), 550, 8500)
        rush = lowpass_sweep(rush, 7200 - index * 250, 950)
        add(out, rush, start + 0.012, 0.27)
        add(out, oscillator(0.07, 1250, 280, "triangle", 0.001, 0.025, 0.08, 0.035),
            start, 0.14)
    return finish(out)


def make_skill_ice(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.52 * SAMPLE_RATE)
    for index, (frequency, start) in enumerate(((1800, 0.0), (2450, 0.055),
                                                 (3150, 0.11), (4200, 0.16))):
        duration = 0.29 - index * 0.025
        add(out, oscillator(duration, frequency, frequency * 0.985, "sine", 0.001,
                            0.04, 0.045, 0.19, detune_cents=1.5),
            start, 0.3 if index < 3 else 0.22)
    add(out, bandpass(noise(0.11, rng), 2400, 11000), 0.018, 0.32)
    return finish(echo(out, delay=0.09, feedback=0.18, repeats=2))


def make_skill_horn(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.75 * SAMPLE_RATE)
    for frequency, gain in ((146.83, 0.46), (220.0, 0.26), (293.66, 0.2)):
        brass = oscillator(0.69, frequency, shape="saw", attack=0.16, decay=0.12,
                           sustain=0.48, release=0.2, detune_cents=1.5,
                           vibrato_hz=5.1, vibrato_depth=0.004)
        add(out, lowpass(brass, 1900), 0.01, gain)
    return finish(echo(out, delay=0.115, feedback=0.19, repeats=2))


def make_skill_fire(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.60 * SAMPLE_RATE)
    roar = lowpass_sweep(noise(0.58, rng, pink=True), 280, 5200)
    add(out, roar, 0.015, 0.62)
    tail = lowpass_sweep(noise(0.27, rng), 3900, 420)
    add(out, tail, 0.315, 0.28)
    add(out, oscillator(0.48, 120, 35, "sine", 0.002, 0.08, 0.16, 0.15), 0.02, 0.85)
    sparks = highpass(noise(0.34, rng), 3200)
    add(out, sparks, 0.08, 0.2)
    return finish(out)


def make_boss_warn(rng: random.Random) -> list[float]:
    out = [0.0] * round(0.95 * SAMPLE_RATE)
    for start, frequency in ((0.035, 86), (0.34, 70)):
        add(out, oscillator(0.3, frequency, 38, "triangle", 0.002, 0.07,
                            0.12, 0.15), start, 0.88)
        add(out, lowpass(noise(0.25, rng, pink=True), 520), start, 0.5)
    for frequency, gain in ((73.42, 0.28), (110.0, 0.2)):
        horn = oscillator(0.84, frequency, shape="saw", attack=0.38, decay=0.12,
                          sustain=0.34, release=0.22, vibrato_hz=4.2,
                          vibrato_depth=0.003)
        add(out, lowpass(horn, 780), 0.08, gain)
    return finish(echo(out, delay=0.13, feedback=0.16, repeats=2))


def make_crit_kill(rng: random.Random) -> list[float]:
    """Crisp bone-crack + punchy low thud for crits and kills."""
    out = [0.0] * round(0.18 * SAMPLE_RATE)
    add(out, bandpass(noise(0.032, rng), 2400, 9200), 0.0, 0.42)
    add(out, oscillator(0.075, 920, 310, "triangle", 0.001, 0.018, 0.12, 0.04), 0.004, 0.55)
    add(out, oscillator(0.15, 220, 62, "triangle", 0.001, 0.035, 0.15, 0.08), 0.006, 0.78)
    add(out, lowpass(noise(0.09, rng), 1100), 0.015, 0.22)
    return finish(out)


def make_heal(rng: random.Random) -> list[float]:
    """Warm gentle D-minor/F-major chime shimmer for healer casts."""
    out = [0.0] * round(0.36 * SAMPLE_RATE)
    notes = ((587.33, 0.0, 0.18), (698.46, 0.06, 0.20), (880.0, 0.12, 0.22))
    for frequency, start, dur in notes:
        add(out, oscillator(dur, frequency, shape="sine", attack=0.008,
                            decay=0.05, sustain=0.16, release=0.11,
                            detune_cents=2.5), start, 0.42)
        add(out, oscillator(dur * 0.85, frequency * 2.0, shape="triangle", attack=0.006,
                            decay=0.03, sustain=0.04, release=0.08), start, 0.14)
    add(out, bandpass(noise(0.14, rng, pink=True), 1600, 4800), 0.02, 0.08)
    return finish(echo(out, delay=0.08, feedback=0.14, repeats=1))


def make_star_clear(rng: random.Random) -> list[float]:
    """Bright celebratory fanfare chime for 3-star stage clear."""
    out = [0.0] * round(0.62 * SAMPLE_RATE)
    notes = ((587.33, 0.0, 0.16), (739.99, 0.09, 0.16), (880.0, 0.18, 0.18), (1174.66, 0.28, 0.30))
    for frequency, start, dur in notes:
        add(out, oscillator(dur, frequency, shape="triangle", attack=0.003,
                            decay=0.04, sustain=0.22, release=0.12,
                            detune_cents=3.0), start, 0.44)
        add(out, oscillator(dur, frequency * 2.0, shape="sine", attack=0.003,
                            decay=0.03, sustain=0.06, release=0.10), start, 0.15)
    return finish(echo(out, delay=0.09, feedback=0.18, repeats=1))


SOUNDS = (
    ("sfx_shotgun.mp3", make_shotgun),
    ("sfx_punch.mp3", make_punch),
    ("sfx_blade_slash.mp3", make_blade_slash),
    ("sfx_hit_flesh.mp3", make_hit_flesh),
    ("sfx_gate_hit.mp3", make_gate_hit),
    ("sfx_ui_click.mp3", make_ui_click),
    ("sfx_coin_collect.mp3", make_coin),
    ("sfx_summon.mp3", make_summon),
    ("sfx_upgrade.mp3", make_upgrade),
    ("sfx_skill_arrow.mp3", make_skill_arrow),
    ("sfx_skill_ice.mp3", make_skill_ice),
    ("sfx_skill_horn.mp3", make_skill_horn),
    ("sfx_skill_fire.mp3", make_skill_fire),
    ("sfx_boss_warn.mp3", make_boss_warn),
    ("sfx_crit_kill.mp3", make_crit_kill),
    ("sfx_heal.mp3", make_heal),
    ("sfx_star_clear.mp3", make_star_clear),
)


def write_wav(path: Path, samples: list[float]) -> None:
    pcm = array("h", (round(sample * 32767) for sample in samples))
    if pcm.itemsize != 2:
        raise RuntimeError("This platform does not provide 16-bit signed array samples")
    with wave.open(str(path), "wb") as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(SAMPLE_RATE)
        output.writeframes(pcm.tobytes())


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 16-bit arcade SFX bank.")
    parser.add_argument("--only-missing", action="store_true", help="Only generate missing SFX files.")
    args = parser.parse_args()

    ffmpeg = shutil.which("ffmpeg")
    if ffmpeg is None:
        raise RuntimeError("ffmpeg is required; install it and rerun this script")

    project_root = Path(__file__).resolve().parents[1]
    audio_dir = project_root / "assets" / "resources" / "sfx"
    audio_dir.mkdir(parents=True, exist_ok=True)
    items = [
        (filename, generator, audio_dir / filename)
        for filename, generator in SOUNDS
        if not (args.only_missing and (audio_dir / filename).exists())
    ]
    if not items:
        print("All SFX files already exist.")
        return
    outputs = [path for _, _, path in items]
    conflicts = [path for path in outputs if path.exists()]
    if conflicts:
        names = ", ".join(path.name for path in conflicts)
        raise FileExistsError(f"Refusing to overwrite existing audio file(s): {names}")

    TEMP_ROOT.mkdir(parents=True, exist_ok=True)
    created_outputs: list[Path] = []
    try:
        with tempfile.TemporaryDirectory(prefix="run_", dir=TEMP_ROOT) as temp_dir:
            temp_path = Path(temp_dir)
            for index, (filename, generator, output_path) in enumerate(items):
                rng = random.Random(0xD00D + index)
                wav_path = temp_path / f"{output_path.stem}.wav"
                write_wav(wav_path, generator(rng))
                created_outputs.append(output_path)
                subprocess.run(
                    [
                        ffmpeg, "-y", "-i", str(wav_path), "-ac", "1", "-ar",
                        str(SAMPLE_RATE), "-b:a", "96k", str(output_path),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.PIPE,
                    text=True,
                )
    except Exception:
        for path in created_outputs:
            path.unlink(missing_ok=True)
        raise

    total_bytes = 0
    print(f"{'File':<24} {'Duration':>9} {'Size (KB)':>11}")
    print("-" * 47)
    for output_path in outputs:
        probe = subprocess.run(
            [
                ffmpeg, "-i", str(output_path), "-f", "null", "-",
            ],
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            text=True,
        )
        duration = _duration_from_ffmpeg(probe.stderr)
        size = output_path.stat().st_size
        total_bytes += size
        print(f"{output_path.name:<24} {duration:>8.3f}s {size / 1024:>10.2f}")
    print("-" * 47)
    print(f"Total ({len(outputs)} files): {total_bytes / 1024:.2f} KB")


def _duration_from_ffmpeg(stderr: str) -> float:
    marker = "Duration: "
    start = stderr.find(marker)
    if start < 0:
        raise RuntimeError("Could not read the generated MP3 duration from ffmpeg")
    value = stderr[start + len(marker):start + len(marker) + 11]
    hours, minutes, seconds = value.split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


if __name__ == "__main__":
    main()
