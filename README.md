# Phaseform

A browser music studio with a generative sequencer and four playable patches.

## Run the studio

Run `python3 server.py` in this directory, then visit port 3000 in a browser. Set `PORT` to select a different port. The pad and electric piano run in the browser using the Web Audio API. The acoustic patches require the FluidSynth 2.x or 3.x shared library and a General MIDI SoundFont on the server. On Debian, the libfluidsynth3 and timgm6mb-soundfont packages provide these dependencies.

The bundled configuration reads the system SoundFont at `/usr/share/sounds/sf2/default-GM.sf2`. Set `PHASEFORM_SOUNDFONT` to the absolute path of another licensed GM-compatible SF2 bank before starting the server to change the acoustic instruments. SoundFont files are supplied separately.

## Sound and composition

- Aurora Drift combines two detuned periodic-wave oscillators with independent pitch drift.
- Velvet Tines uses velocity-sensitive frequency modulation and tremolo.
- Studio Grand and Chamber Strings use FluidSynth programs 0 and 48. The server renders dry stereo notes at two velocity levels, and the browser caches them for low-latency playback.
- The sequencer builds seeded chord progressions and related melodic phrases. Each session stores the seed, patch, sound controls, tempo, key and length in browser storage.

Select a patch, audition a note, then use Generate music to play a new variation. Sound controls affect newly triggered notes. Restoring a saved session recreates its sequence.
