"""Rebuild the original Phaseform drum bank with NumPy, SciPy and FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

RATE = 32000
SLOT = 16384
TIME = np.arange(SLOT) / RATE
# Order is shared with studio-mix.js. Each row specifies kick tuning and decay,
# snare head tuning and wire decay, then the high-hat cutoff and stereo room.
KITS = [
    ("soft",    48, .092, 164, .083, 3900, .21),
    ("machine", 46, .124, 199, .101, 6100, .32),
    ("chip",    60, .061, 260, .043, 7800, .04),
    ("club",    45, .134, 205, .079, 6800, .16),
    ("metal",   43, .126, 172, .117, 4900, .26),
    ("deep",    42, .153, 151, .102, 4600, .30),
    ("break",   54, .084, 224, .086, 5800, .23),
    ("skip",    50, .088, 237, .065, 6900, .15),
    ("half",    44, .142, 184, .123, 7300, .24),
    ("brush",   56, .081, 144, .137, 3850, .32),
]

def band(noise, low, high):
    return sosfilt(butter(2, (low, high), fs=RATE, btype="bandpass", output="sos"), noise)

def hit(kit, index, instrument, layer, stick):
    name, fundamental, boom, head, wire, bright, room = kit
    rng = np.random.default_rng(43309 + index*43 + instrument*11 + layer*2 + stick)
    noise = rng.normal(0, .53, SLOT)
    t = TIME
    if instrument == 0:
        bend = (73 + 46*layer) * (1.13 if name in ("machine","metal","club") else .84)
        tau = .021 if name != "brush" else .036
        phase = 2*np.pi*(fundamental*t + bend*tau*(1-np.exp(-t/tau)))
        shell = np.sin(phase) + (.18+.06*layer)*np.sin(2*phase)*np.exp(-t/.057)
        beater = band(noise, 730, 3500) * np.exp(-t/.0068)
        mono = .68*np.tanh(1.38*shell)*np.exp(-t/boom) + (.10+.22*layer)*beater
        attack, pan, room = .0014, 0, 0
    elif instrument == 1:
        f = head*(.986+.024*stick+.025*layer)
        phase = 2*np.pi*f*(t+.024*(1-np.exp(-t/.024)))
        membrane = (.77*np.sin(phase)+.27*np.sin(1.48*phase)+.12*np.sin(2.17*phase))*np.exp(-t/(.052+.013*layer))
        wires = band(noise, 920 if name=="brush" else 1450, min(12700, bright*1.65))
        stroke = np.exp(-t/wire)
        if name in ("club","half","machine"):
            for delay in (.012,.025):
                stroke += np.where(t>=delay,.78*np.exp(-np.maximum(0,t-delay)/.012),0)
        brush = name=="brush"
        mono = (.14 if brush else .36)*membrane + (.84 if brush else .74)*wires*stroke
        attack,pan = (.020 if brush else .0016), -.055
    else:
        # Inharmonic metal modes and two bands of noise separate tip and edge strokes.
        life = (.037+.044*layer)*(1.25 if name=="brush" else 1)
        edge = band(noise, bright*.7, min(14900, bright*2.3))
        metal = np.zeros_like(t)
        for ratio in (1,1.33,1.78,2.31,2.85):
            freq = (1820+129*index)*(1+.012*stick)*ratio
            metal += .14*np.sin(2*np.pi*freq*t+rng.random()*6)*np.exp(-t/(life*.68))
        mono = .48*(edge*np.exp(-t/life)+metal)
        attack,pan = .0015,.20+stick*.08
    mono *= (1-np.exp(-t/attack)) * np.clip((t[-1]-t)/.024,0,1)
    stereo = np.stack([mono*np.sqrt(1-pan), mono*np.sqrt(1+pan)],axis=1)
    for ch,delay in enumerate((.017,.031)):
        k=round(delay*RATE)
        stereo[k:,ch]+=room*.43*mono[:-k]
    stereo[-192:] *= np.linspace(1,0,192)[:,None]
    return np.clip(stereo,-.98,.98)

if __name__ == "__main__":
    directory = Path(__file__).resolve().parents[1]/"web-assets/audio"
    directory.mkdir(exist_ok=True)
    for i, kit in enumerate(KITS):
        bank=np.concatenate([hit(kit,i,part,layer,stick)
                             for part in range(3) for layer in range(2) for stick in range(2)])
        output=directory/f"kit-1-{kit[0]}.flac"
        subprocess.run(["ffmpeg","-loglevel","error","-y","-f","s16le","-ar",str(RATE),"-ac","2","-i","-",
                        "-c:a","flac","-compression_level","8",str(output)],
                       input=np.round(bank*32767).astype("<i2").tobytes(),check=True)
