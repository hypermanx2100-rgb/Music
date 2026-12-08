"""Recreate the hosted lossless note bank with the studio's native renderer."""
import os
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
os.environ.setdefault("PHASEFORM_SOUNDFONT", "/usr/share/sounds/sf2/TimGM6mb.sf2")
from server import FONT, render

assets = root / "web-assets"
for program in (0, 48):
    for note in range(24, 97, 4):
        directory = assets / "voice" / str(program) / str(note)
        directory.mkdir(parents=True, exist_ok=True)
        for velocity in (64, 96):
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", "pipe:0", "-map_metadata", "-1",
                 "-c:a", "flac", "-compression_level", "8", str(directory / f"{velocity}.flac")],
                input=render(program, note, velocity), check=True,
            )
licenses = assets / "licenses"
licenses.mkdir(exist_ok=True)
shutil.copyfile(FONT, licenses / "TimGM6mb.sf2")
shutil.copyfile("/usr/share/doc/timgm6mb-soundfont/copyright", licenses / "TimGM-notice.txt")
shutil.copyfile("/usr/share/common-licenses/GPL-2", licenses / "GPL-2.txt")
