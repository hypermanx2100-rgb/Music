# Phaseform

Phaseform is a mobile-friendly generative music studio with Synthwave, Vaporwave, and Liquid D&B arrangements. Each style has its own tempo, drum pattern, bass rhythm and lead phrasing.

## Run

Use Python 3.9+ and run `python3 server.py` from this directory. Open port 3000, or set the `PORT` environment variable. The studio serves its interface and audio endpoints from the same origin.

The wavetable pad, FM electric piano, drums and other synthesized instruments use Web Audio in the browser. Studio Grand and Chamber Strings require the FluidSynth shared library and a General MIDI SoundFont on the server. MP3 export requires FFmpeg with libmp3lame. On Debian these dependencies are available in the libfluidsynth3, timgm6mb-soundfont and ffmpeg packages.

The acoustic renderer uses the system SoundFont at `/usr/share/sounds/sf2/default-GM.sf2`. Set `PHASEFORM_SOUNDFONT` to the absolute path of another licensed GM-compatible SF2 bank to use different samples.

## Play

1. Choose a style, key, tempo and phrase length. Select **Generate music** to play a new variation.
2. Tap a pad under **Live instruments** to fade its part out or back in. **Add instrument** introduces an arpeggiator or FM bells in time with the phrase. The active patch supplies the chords.
3. Select **Fixed phrase** for one pass or turn on its loop button to repeat. **Endless** generates the next phrase at the current tempo and key.
4. **Hold groove** captures the current phrase. Choose **Loop** to repeat it, or **Develop** to cycle through the hook, bridge, hook and breakdown. **Release groove** resumes endless generation at a phrase boundary.
5. **Save session** stores an editable mix, including its phrase seed, instrument states and hold settings, in this browser. **Export MP3** renders the current mix of the held hook or current phrase offline, then encodes it as stereo MP3. The exported groove also has a native audio player with a Repeat option for listening on a phone.
6. Use the expand button on the patch artwork for a fullscreen audio-reactive visualizer.

Live generation uses a Web Audio scheduler. Mobile operating systems can suspend browser timers when the screen locks. The native player for exported recordings provides a separate listening path. Confirm lock-screen behavior on target devices before relying on it for a performance.
