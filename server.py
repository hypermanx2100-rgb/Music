"""Phaseform studio and FluidSynth sample renderer. Run with python3 server.py."""
import ctypes as C
from ctypes.util import find_library
from functools import lru_cache
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from threading import Lock
from urllib.parse import urlparse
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
