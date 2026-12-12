"""Phaseform studio and FluidSynth sample renderer. Run with python3 server.py."""
import ctypes as C
from ctypes.util import find_library
from functools import lru_cache
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from threading import Lock
from urllib.parse import urlparse
import subprocess
import os
import wave

ROOT = Path(__file__).resolve().parent
RATE = 32000
LOCK = Lock()
FONT = os.environ.get("PHASEFORM_SOUNDFONT", "/usr/share/sounds/sf2/default-GM.sf2")


@lru_cache(maxsize=1)
def library():
    lib = C.CDLL(find_library("fluidsynth") or "libfluidsynth.so.3")
    pointer, integer, string = C.c_void_p, C.c_int, C.c_char_p
    for name, args, result in [
        ("new_fluid_settings", [], pointer),
        ("fluid_settings_setnum", [pointer, string, C.c_double], integer),
        ("fluid_settings_setint", [pointer, string, integer], integer),
        ("new_fluid_synth", [pointer], pointer),
        ("fluid_synth_sfload", [pointer, string, integer], integer),
        ("fluid_synth_program_select", [pointer, integer, integer, integer, integer], integer),
        ("fluid_synth_all_sounds_off", [pointer, integer], integer),
        ("fluid_synth_noteon", [pointer, integer, integer, integer], integer),
        ("fluid_synth_write_s16", [pointer, integer, pointer, integer, integer, pointer, integer, integer], integer),
    ]:
        func = getattr(lib, name)
        func.argtypes, func.restype = args, result
    settings = lib.new_fluid_settings()
    lib.fluid_settings_setnum(settings, b"synth.sample-rate", RATE)
    lib.fluid_settings_setnum(settings, b"synth.gain", 0.9)
    for effect in (b"synth.reverb.active", b"synth.chorus.active"):
        lib.fluid_settings_setint(settings, effect, 0)
    synth = lib.new_fluid_synth(settings)
    font_id = lib.fluid_synth_sfload(synth, os.fsencode(FONT), 1)
    if font_id < 0:
        raise RuntimeError("A readable GM soundfont is required")
    return lib, synth, font_id


@lru_cache(maxsize=64)
def render(program, note, velocity):
    with LOCK:
        lib, synth, font_id = library()
        lib.fluid_synth_all_sounds_off(synth, 0)
        lib.fluid_synth_program_select(synth, 0, font_id, 0, program)
        lib.fluid_synth_noteon(synth, 0, note, velocity)
        frames = RATE * 7
        samples = (C.c_short * (frames * 2))()
        lib.fluid_synth_write_s16(synth, frames, samples, 0, 2, samples, 1, 2)
    output = BytesIO()
    with wave.open(output, "wb") as stream:
        stream.setparams((2, 2, RATE, 0, "NONE", ""))
        stream.writeframes(bytes(samples))
    return output.getvalue()


class Studio(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        public = {"covers.js", "wave-studio.js", "voices.js", "studio-parts.js", "orchestration.js", "performance.js", "fm-engine.js", "musical-form.js", "index.html", "playback.js", "audio.js", "style-catalog.js", "studio-mix.js", "genre-character.js", "evolution.js", "genre-takes.js", "takes.js", "visualizer.js", "arrangement.js", "groove-voices.js", "tone-design.js", "app.js", "style.css", "export.js"}
        route = urlparse(path).path
        name = "index.html" if route == "/" else route[1:]
        if name == "listen/wave-covers.js":
            return str(ROOT / "covers.js")
        if name in {"listen/waves", "listen/waves.html"}:
            return str(ROOT / "web-assets/listen/waves.html")
        if name in {"vendor/msfa/" + f.name for f in (ROOT / "web-assets/vendor/msfa").iterdir()}:
            return str(ROOT / "web-assets" / name)
        if name in {"dm-sans-latin.woff2", "listen/vaporwave-studio17.mp3", "listen/synthwave-studio17.mp3", "listen/synthwave-studio18.mp3", "listen/vaporwave-studio18.mp3", "listen/chiptune-studio19.mp3", "listen/garage-studio19.mp3", "listen/cafe-studio19.mp3", "listen/acidHouse-studio19.mp3", "studio-export-1.js", "listen/vaporwave-sound-comparison.mp3", "listen/vaporwave-held-chords.mp3", "listen/style-sampler.mp3", "listen/studio-mix-comparison.mp3", "listen/genre-character-sampler.mp3", "listen/endless-vaporwave.mp3", "listen/vaporwave-new-takes.mp3", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"}:
            return str(ROOT / "web-assets" / name)
        if name in {f"audio/kit-1-{kit}.flac" for kit in
                    ("soft","machine","chip","club","metal","deep","break","skip","half","brush")}:
            return str(ROOT / "web-assets" / name)
        return str(ROOT / (name if name in public else "__missing__"))

    def do_POST(self):
        if self.path != "/export.mp3":
            return self.send_error(404)
        if self.headers.get_content_type() != "application/octet-stream":
            return self.send_error(415)
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self.send_error(400)
        # 16 bars at the minimum tempo fits in 16 MiB of stereo 44.1 kHz PCM.
        if size <= 0 or size > 16 * 1024 * 1024 or size % 4:
            return self.send_error(413)
        pcm = self.rfile.read(size)
        if len(pcm) != size:
            return self.send_error(400)
        try:
            result = subprocess.run(
                ["ffmpeg", "-nostdin", "-v", "error", "-f", "s16le", "-ar", "44100",
                 "-ac", "2", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "192k",
                 "-f", "mp3", "pipe:1"], input=pcm, capture_output=True, check=True, timeout=45,
            )
        except (OSError, subprocess.SubprocessError):
            return self.send_error(503, "MP3 encoder unavailable")
        self.send_response(200)
        self.send_header("Content-Type", "audio/mpeg")
        self.send_header("Content-Length", str(len(result.stdout)))
        self.end_headers()
        self.wfile.write(result.stdout)

    def do_GET(self):
        path = urlparse(self.path).path
        if not path.startswith("/voice/"):
            return super().do_GET()
        try:
            program, note, velocity = map(int, path.removeprefix("/voice/").split("/"))
            if program not in (0, 48) or note not in range(24, 97, 4) or velocity not in (64, 96):
                raise ValueError
        except ValueError:
            return self.send_error(400)
        try:
            data = render(program, note, velocity)
        except (OSError, RuntimeError):
            return self.send_error(503, "Sample engine unavailable")
        self.send_response(200)
        self.send_header("Content-Type", "audio/wav")
        self.send_header("Cache-Control", "public, max-age=86400")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    os.chdir(ROOT)
    ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("PORT", 3000))), Studio).serve_forever()
