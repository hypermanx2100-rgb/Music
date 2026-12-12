# Phaseform

Phaseform is a mobile-friendly generative music studio with 20 styles in four families. Each style has four compositional intensities: Calm, Flowing, Driving and Peak. They change harmonic pace, melodic phrasing, bass movement, chord rhythm, percussion and instrumentation as well as tempo. New takes cycle through these levels and select from 61 sound palettes; fresh seeds generate the notes and harmonic progressions.

## Run

Use Python 3.9+ and run `python3 server.py` from this directory. Open port 3000, or set the `PORT` environment variable. The studio serves its interface and audio endpoints from the same origin.

The wavetable pad, FM electric piano, drums and other synthesized instruments use Web Audio in the browser. Studio Grand and Chamber Strings require the FluidSynth shared library and a General MIDI SoundFont on the server. MP3 export requires FFmpeg with libmp3lame. On Debian these dependencies are available in the libfluidsynth3, timgm6mb-soundfont and ffmpeg packages.

The acoustic renderer uses the system SoundFont at `/usr/share/sounds/sf2/default-GM.sf2`. Set `PHASEFORM_SOUNDFONT` to the absolute path of another licensed GM-compatible SF2 bank to use different samples.

## Play

1. Choose a family, tap a style at the top of the studio and press **Play**. **New take**, beside Play, selects a different ensemble and generates a new composition, key and tempo within that genre. During playback it lands on the next available bar with a short crossfade; tap again to cancel a pending take. The title in the player identifies the current palette. **New take** cycles Calm → Flowing → Driving → Peak; the four intensity buttons select a level directly. Synthwave now ranges from 72–88 BPM sustained, gentle phrasing to 124–138 BPM pulsing bass and shorter rhythmic hooks. Each other genre has its own ranges and playing rules. A selected intensity starts a new performance; it does not change master volume. **Vary this groove** keeps the ensemble and changes its musical phrase. During playback that smaller variation waits for the next phrase boundary. **Pause** resumes the same performance. **Stop → Play** creates a new take, unless a groove is held, and respects manually locked tempo and key. Loading a saved session plays its saved phrase first. Browsing a family keeps the current groove playing. During playback, tapping another style cues it for the next available bar. Tap the current style to cancel. A new take or queued groove variation releases a held groove when it starts.
2. Tap a pad under **Live instruments** to fade its part out or back in. Drag its level from 0–125%. Each lit dot brightens when the score plays that part. The reset arrow restores all instrument levels to 100%. Levels follow the next take within the same style, save with the session and apply to both export formats. Each style starts with its own instrument selection. **Add instrument** brings in additional parts for that style. In new sessions, the default patch uses that style's chord voice; selecting another patch replaces it. **Sounds** lets you change the bass voice, lead voice or drum kit. Your choices apply on the next note and follow saved sessions and MP3 exports.
   **Genre effects · Experimental** is an optional on/off comparison under Live instruments. It starts off; switching adds continuous genre-specific filtering and stereo movement across the melodic layers, with clearer note envelopes and richer electric-piano sustains. Held notes respond immediately through a short fade; new notes receive the revised articulation. The groove stays the same. Each genre uses a documented recipe for envelopes, filters and articulation. Saved sessions remember it and exports use it. Read the [source notes and genre mappings](docs/sound-design.md).
3. Select **Fixed phrase** for one pass or turn on its loop button to repeat. **Endless** opens directly on the groove, then visits a bridge or breakdown, a returning hook and a rest. With **Follow the tempo of each section** enabled, new performances change pace by up to eight BPM at a phrase boundary, moving toward lower targets in rests and returning toward their home tempo in hooks. Each new cycle can choose a target within its intensity range. A deliberate New take can make a larger jump into another intensity on the next bar. **Explore related keys** allows a change after a rest, using relative major/minor keys or a neighboring key on the circle of fifths. **Let tone and space evolve** changes filter contours, echo and room depth with the sections. Uncheck it to keep one production profile across subsequent phrases. Fixed and held phrases keep a steady tempo and key. Entering a BPM or selecting a key switches off its automatic changes.
4. **Hold groove** captures the current phrase. Choose **Loop** to repeat it, or **Develop** to cycle through the hook, bridge, hook and breakdown. **Release** resumes endless generation at a phrase boundary.
5. **Save session** stores an editable mix, including its phrase seed, instrument states and hold settings, in this browser. Choose **MP3** or **WAV · 24-bit** under **Format** and tap **Export** to render the held hook or current phrase in stereo at 44.1 kHz. File encoding runs in a worker. The exported groove also has a native audio player with a Repeat option for listening on a phone.
6. Tap the visualizer name to choose **Horizon**, **Orbit**, **Waterfall**, **Spectrum**, **Waveform** or **Ribbons**. Use the expand button for fullscreen. These read the live signal after the master volume. The last view is remembered on this device.

Live generation uses a Web Audio scheduler. Mobile operating systems can suspend browser timers when the screen locks. The native player for exported recordings provides a separate listening path. Confirm lock-screen behavior on target devices before relying on it for a performance.

On iPhone and iPad, Play activates the media audio session and a shared silent native player to support older Safari audio routing. The actual music continues through Web Audio. Returning to the page retries an interrupted audio context; if the browser requires a gesture, tap Play to resume the same groove. See [playback implementation and checks](docs/playback.md).


## Reverb

**Live instruments → Reverb** switches the generated room and hall ambience on or off. The **Amount** slider runs from 0–100%; 25% preserves the original reverb level for the selected style, 50% reaches the previous slider’s maximum, and 100% doubles that previous maximum. The full sweep now applies twice as much reverb at every nonzero setting. Changes fade smoothly during playback, including held notes and existing tails. Turning it off keeps the chosen amount for the next time it is enabled.

The control covers the patch convolution, Studio mix room reflections and Vaporwave hall. Echo, chorus and ambience recorded into instrument samples remain part of their own sounds. Reverb follows New take and style changes, is saved with sessions, and is rendered into MP3/WAV exports. Older sessions without a reverb preference load enabled at 50%. Saved percentages are retained and use the stronger range.

After building, run `python tests/reverb-browser.py` (or add `--webkit`) for real audio checks of all three reverb returns, live bypass, slider changes, session persistence, take crossfades and MP3 export.

## Studio mix

New sessions open with **Sounds → Studio mix** enabled. Switch it off during playback to compare the same notes in the original mix. Stereo kits have two velocity layers and two strikes per layer, with separate drumhead, wire, cymbal and room components. Short, filtered stereo reflections give melodic parts depth. In the dance styles a kick briefly ducks the backing instruments; muting the drums releases the backing. The mode is saved with the session.

Each kit downloads on demand and is cached for offline playback after use. Synthesized hits cover an unavailable kit. To rebuild the original drum banks, run `python3 tools/render_studio_drums.py` with NumPy, SciPy and FFmpeg installed.

Version 11 gives the default chord patch a style-specific voice, envelope and stereo spread: analog brass for Synthwave, filtered stabs for French House, wide saw chords for Trance, darker stabs with long echoes for Dub Techno, and warm or dusty keys for Deep House, Lo-fi and Café Jazz. Vaporwave keeps its cassette piano, choir and long hall. Brightness, Motion, Space and Release remain adjustable. Studio mix adds tempo-synced, filtered echoes and gradual phrase-scale filter movement.

Version 12 adds a separate hammer-like FM attack and independently decaying upper harmonics to the electric-piano voices. Sustained synths open their filters into the note and drift gently in pitch. Each performance chooses bounded tone, attack, release and stereo settings; supporting instruments take occasional bars off on returning sections. The Studio mix removes excess low frequencies from backing instruments and uses one shared stereo chorus instead of a separate chorus for every note. Vaporwave retains its existing chorus and hall. Effects glide toward their next settings while the existing delay and reverb tails continue across phrases. Older saved arrangements keep their previous synthesis and arrangement behavior.

The [endless Vaporwave example](https://music.hypermanx.com/listen/endless-vaporwave.mp3) is a continuous render through nine sections. It opens at 78 BPM in F major, rests at about 1:13, and returns in C major at about 1:26. It demonstrates actual phrase scheduling, tempo changes and related-key modulation, with the same instruments and effects used in the app.

Version 13 separates a new take from a variation of the existing groove. Each genre offers alternate instrument selections. Vaporwave has four distinct approaches: Cassette dusk (cassette piano and reed), Glass atrium (electric piano and mallets without drums), Slow orbit (sustained pads and strings), and Velvet pulse (syncopated keys, organ and bass). Their chord articulation, lead rhythms, bass patterns, tempo ranges and space differ. The seeded composer generates new notes within each approach, and adjacent new takes never select the same palette. Manual sound choices still override that take's voices. Saved sessions include the take, ensemble and seed.

The [40-second live Vaporwave take demonstration](https://music.hypermanx.com/listen/vaporwave-new-takes.mp3) follows the requested sequence: play for ten seconds, request a new take, play for fifteen seconds, and request another take. Transitions land on the next bar, so the audible changes follow the button presses slightly. The outgoing reverb fades while the new ensemble enters; both engines share one audio context and cached buffers, and the outgoing graph is then disconnected.

New performances use compact chord inversions, occasional lead rests, laid-back timing in quieter styles and a Reese bass for Liquid D&B. Selecting a different style also chooses an initial key; the key selector remains editable. Saved versions 10 and earlier retain their previous arrangement and chord sound. The [36-second genre sampler](https://music.hypermanx.com/listen/genre-character-sampler.mp3) presents Synthwave, French House, Trance, Dub Techno, Vaporwave and Café Jazz, six seconds each, at matched loudness.

## Style families

| Family | Styles |
| --- | --- |
| Wave & synth | Synthwave, Vaporwave, Chillwave, Darksynth, Chiptune |
| House & techno | French house, Deep House, Acid House, Techno, Dub Techno, Trance |
| Bass & breaks | Liquid D&B, Jungle, UK Garage, Breakbeat, Future Bass |
| Downtempo & jazz | Lo-fi Hip Hop, Trip-Hop, Ambient, Café Jazz |

Each of the sixteen added styles has ten available mixer parts and opens with a selection of five to seven. The arrangements use genre-specific harmony, timing and articulation. Café Jazz walks its bass over seventh chords, Acid House accents a resonant bass sequence, and Ambient opens with choir and harp. Generate a new groove for another variation within the same style.

## Arrangement layers

Synthwave places a plucked square-wave arpeggio above the bass pulse, with a triangle response at the ends of alternate bars. Vaporwave spreads a soft, synthesized piano chord across the beat and sustains a detuned pad in a higher register. Liquid D&B offsets metallic tambourine and shaker accents against the break, brings the piano in on alternate bars, and sweeps noise into four-bar boundaries. During breakdowns the tambourine rests and the keys and pad carry the harmony.

Layer events are derived from the phrase seed, chord and section. The live mixer, held groove and MP3 renderer all use the same arrangement. Sessions created with the previous mixer retain their instrument selections and original arpeggio pattern.

New phrases use style-specific chord weights. Vaporwave favors chords that share notes, and the electric piano chooses the inversion that moves its four voices the shortest total distance. French house can linger on a vamp, and Synthwave tends to move off a sustained chord sooner. Four-bar endings lean toward a turnaround. In a sixteen-bar phrase the opening two chords return in bars nine and ten. The Sequence panel shows the current bar's harmony and the chord planned for the next bar.

The **Arp** plays separate chord-tone plucks. Loading a session with a saved sweeping arp maps its pad to this instrument. Phrase accents retain their bends and vibrato.

French house combines four-on-the-floor kicks with offbeat chord and clav stabs. Drawbar organ, resonant mallets, rim clicks, clav and phrase accents expand the instrument palette. The accent voice can bend several pitches in parallel and introduce vibrato as they settle. The arrangement brings these parts in and out automatically while respecting the live mixer.

New Synthwave grooves pair a wide brass pad with a saw pluck. In a hook or bridge, the arp can answer a rest in the lead. Vaporwave uses cassette-colored electric piano, sometimes re-striking the upper chord notes while the lower notes sustain. The groove seed recalls the same sound and answers on hold, reload and export. Sessions saved before these voices were introduced retain their original sound.

New Vaporwave arrangements use a 64–84 BPM pocket, a lightly accented sixteenth-note shaker, extended electric-piano chords and a sustained lead with delayed vibrato. Filtered stereo reflections spread the keys and pad, while tempo-synced repeats answer the lead. The kick and bass feed the center of the mix. New Vaporwave grooves add a choir pad that carries shared chord tones across bar lines, bowed strings that answer in the lead’s rests, and a quiet stereo record surface. The pad and strings feed a long, dark hall. Air pad, hi-hat, shaker and bass pickups leave space for those tails. Each new instrument has its own mixer pad.

Velvet Tines uses three FM operator pairs for the sustained body, pickup harmonics and short hammer attack. Note velocity changes the balance of those components. In Vaporwave, a slow stereo chorus moves the upper instruments around a centered plucked bass. Aurora Drift spreads its detuned oscillators across the stereo field.

The [listening comparison](https://music.hypermanx.com/listen/vaporwave-sound-comparison.mp3) plays the same four bars twice at matched loudness. The updated sound starts at 0:14.

## Hosted web app

Run `npm ci`, `npm test` and `npm run build` to produce the public site in `dist/`. Serve that directory over HTTPS. The hosting build includes lossless FLAC renders of the two acoustic patches, the pinned browser MP3 encoder, and the installable app shell. The service worker keeps the shell and previously used acoustic notes available offline. Sessions stay in the browser that saved them.

Use **Install app** on supported browsers. In iPhone Safari, open **Share**, then **Add to Home Screen**. While you mix, a compact player appears once the main player scrolls out of view. Tap its title to return to the visualizer.

To regenerate the acoustic assets on Debian with FluidSynth, TimGM6mb and FFmpeg installed, run `python3 tools/render_samples.py`. The original SoundFont and notices are in `web-assets/licenses/`.

Production is served by the Cloudflare assets-only Worker `phaseform-music` at https://music.hypermanx.com. To release a tested revision, build the site as above and run `cf deploy ./dist` from the repository root with the owning Cloudflare account selected. The package name selects the production Worker. GitHub stores the source on `main`. Deployments currently run as a separate release step.

## Take regression checks

`npm test` checks that each genre’s three new palettes differ in drum, bass, chord and lead patterns at the same seed and key, validates every enabled instrument and section, and verifies that saved version 13 scores and the approved Vaporwave arrangements remain unchanged. Version 14 sessions use the expanded palettes; earlier sessions retain their original arrangements.

## Structured performances and MSFA (version 15)

Version 15 performances separate genre form, harmonic rhythm, melodic phrasing and instrument roles. Ambient harmony can last four bars, Vaporwave two, and dance/break styles retain longer vamps. A melodic question leaves room for a selected answering instrument, hooks return after bridges, and supporting parts rest during breakdowns. Common pad/chord pitches can sustain across bar lines. Each genre family has its own section sequence; the selected 4/8/16-bar phrase length still controls each section's duration. Existing tempo/key evolution happens at these section boundaries. This is a seeded rule-based composer, not a model trained on songs.

**DX-style FM instruments** defaults on for new sessions and is saved separately from **Genre sound design**. It uses the actual MSFA six-operator / 32-algorithm synthesis core compiled to WebAssembly in the MIT-licensed webdx7 port. `fm-engine.js` supplies original operator patches and connects their audio to the existing per-track mixer/effects. Seven patches cover tines, glass/mallets, reeds, warm pads, bass, clav and organ. Eligible instruments use them; analog saws, acid bass, drums and acoustic samples retain their existing engines. Changing the switch affects subsequent notes. Sessions without an FM preference load with the original instruments.

`web-assets/vendor/msfa/NOTICE.txt` pins the upstream commit and links the included Apache 2.0, MIT and tuning-library notices. No proprietary plugin or commercial preset bank is required. The upstream WASM and generated loader are unchanged; `processor-1.js` is an original scheduling adapter with audio-clock events, retrigger-safe note release and a bounded pool of C++ instruments. Rendering is in 128-frame blocks; each instrument supports 16 notes. This port uses the original engine's 16-bit output and is not a claim of bit-exact hardware emulation. A worklet load failure falls back to original instruments with visible status. Export uses the same MSFA engine and reports failure if it cannot render the selected engine.

Run `python tests/fm-browser.py` after building for real Chromium checks: all 20 genres, finite unclipped output, actual WASM startup, saved preferences, legacy sessions, offline WAV, repeated take crossfades and load-failure fallback. `--webkit` runs the same checks in WebKit with a configured Playwright installation. Browser emulation does not replace listening and performance testing on a physical iPhone. `tests/musical-form.cjs` checks 2,745 structured arrangements and their harmony, phrase bounds, rests, repeatability and section transitions; legacy score checks remain in the existing suite.

## Intensity-aware composition (version 16)

All 20 genres now use the composer in `performance.js`. Intensity changes the note construction before sound rendering: harmonic spans, comping patterns, lead rhythm and note lengths, bass figures, drum subdivisions, answer instruments and the default ensemble. Genre anchors remain intact: Ambient stays drumless, house retains its four-beat kick, break styles keep broken accents, and Café Jazz develops toward swung comping and walking bass. The [composition guide](docs/performance.md) lists all ranges and how the rules work.

Endless performances use varied section sequences. A seed supplies a recurring motif and harmonic progression; bridges reinterpret it, selected supporting players answer in lead rests, builds gather activity, and breakdowns/rests retain sustained harmony. Per-bar energy gestures shape activity within sections. This remains a seeded rule-based composer, not a trained music model. Version 15 and older saved arrangements retain their original generators. Save/recall, Hold groove and export preserve version 16 intensity and composition.

`tests/performance.cjs` checks every palette across 20 genres, four intensities, three seeds, three lengths and five sections, plus legacy v15 fixtures, melodic diversity, genre rhythm anchors and bounded tempo journeys. After building, `python tests/performance-browser.py --audio-audit` tests the interface, a next-bar Peak-to-Calm change, FM playback, held scores, session compatibility, MP3 export and responsive layout, then renders all 80 genre/intensity combinations through the actual audio engine. `--webkit` checks the same interface/audio path in WebKit; it requires a configured Playwright WebKit installation. These automated checks establish functional behavior and signal validity; listening still determines musical quality.

## Studio refresh (version 17)

The listening comparisons start with the previous studio and switch to the new one after eight bars. Both halves use the same key, tempo, ensemble index, seed (4581), Flowing intensity, studio kit, FM setting and 50% reverb. These compare the combined arrangement and sound changes. Each encoded pair is matched to within 0.1 LUFS of integrated loudness.

| Comparison | New version starts | Listen for |
| --- | --- | --- |
| [Synthwave](https://music.hypermanx.com/listen/synthwave-studio17.mp3) | 0:18.82 · D minor · 102 BPM | Brass attack, lead and bell responses, pulsing low end |
| [Vaporwave](https://music.hypermanx.com/listen/vaporwave-studio17.mp3) | 0:25.95 · F major · 74 BPM | Sustained ninth chords, space between phrases, tape keys and background strings |

### Composition and synthesis

The previous composer used shared melodic timing for several styles. In six controlled renders, at least one enabled supporting instrument had no notes in the opening phrase. In version 17 the 61 ensembles feed genre-specific harmony, reply rhythms, fills, register and articulation. The composer writes a part for each available voice, including optional instruments, and schedules rests elsewhere in the song. A recurring hook gets a contrasting rhythm part, a bridge can invert the melody, and breakdowns leave the sustained layers exposed. Ambient keeps its drumless profile. Regular arpeggios stay articulated.

The browser still runs the six-operator MSFA engine for compatible instruments, with additional flute, tape piano and mallet patches. The new oscillator bank blends periodic waves with different harmonic content, filter envelopes and a delayed vibrato. The string model uses a filtered fractional-delay loop for harp, nylon and upright bass. All use the same instrument buses, room sends and offline exporter. The default style voice is shown in the Chord sound panel. Select another patch for direct control over that part.

Other options reviewed included [Tone.js](https://github.com/Tonejs/Tone.js), a framework with its own scheduling and effects, [smplr](https://github.com/danigb/smplr), a collection of sample-based instruments, and [Surge XT](https://github.com/surge-synthesizer/surge), a desktop synthesizer. The existing Web Audio graph already handles scheduling, mixing and offline rendering. Adding original browser voices here keeps the current playback path and avoids an extra plug-in host, remote synth service or large sample download.

### Reproduction and tests

Run `npm test` for deterministic score, take, playback and export checks. Build with `npm run build` before the following Playwright tests.

- `python tests/performance-browser.py --audio-audit` checks live take transitions and renders six seconds at each intensity for all 20 styles. The reference run had sample peaks at or below 0.472. This is a finite test at the default mix. Other seeds, manual gains or effect amounts can change the peaks.
- `python tests/studio-browser.py` exercises the player from 320 to 1440 CSS pixels, the family selectors, all six visualizers, fullscreen, mute, faders, recall and decoded WAV levels.
- `python tests/reverb-browser.py` checks all three reverb returns, bypass, persistence and MP3 export.
- Add `--webkit` for WebKit integration tests. Real hardware remains the best check for interruptions, lock screen and thermal behavior.

Saved arrangements through version 16 keep their previous score generators. Start a new take to use the new composer. The interface uses locally served DM Sans under the SIL Open Font License in `web-assets/licenses/dm-sans.txt`.

## Synthwave and Vaporwave (version 18)

[Compare the two versions](https://music.hypermanx.com/listen/waves) at the same bar. The comparison recordings use seed 4581, eight bars, default reverb and the original master settings, followed by constant gain adjustment to match loudness. The download contains the previous mix first, then the new mix. The public recordings contain only Phaseform output.

| Open a performance | Timing | What to listen for |
| --- | --- | --- |
| [Vaporwave](https://music.hypermanx.com/?demo=vaporwave) | F major, 70 BPM | Gaps in the beat, a fretless line under electric piano, a flute answering the chords |
| [Synthwave](https://music.hypermanx.com/?demo=synthwave) | D minor, 113 BPM | An octave lead, sustained unison chords, a pulsing bass and a sequencer that steps aside for the lead |

The two genres have seven arrangements. Their new voices layer generated harmonic spectra, velocity-sensitive filters, gentle detuning and delayed vibrato. A band-limited gated room follows the drum fader. A mono component in the reverb tail gives sustained chords a stable center while retaining stereo movement. The dry signal and the 0–100% reverb control keep their previous routing and range. The other 18 styles still use the version 17 composer.

Open [the previous studio sound](https://music.hypermanx.com/?mix=original) to generate version 17 takes. Saved sessions retain their own version. Run `npm test`, then `npm run build` and `python tests/performance-browser.py --wave-audit` to verify the score rules and 28 stereo renders. Run `python tests/compare-browser.py` and add `--webkit` to test playback, switching and the links on mobile WebKit.
## Style variations and player motion (version 19)

[Play Chiptune](https://music.hypermanx.com/?demo=chiptune&view=skyline) or [compare six pairs of studio mixes](https://music.hypermanx.com/listen/waves). See the [genre study and signal measurements](docs/sound-audit-19.md) for the design choices and limits of the comparison.

The Variation row selects any of 62 arrangements across 20 styles. A selection made during playback lands at the next bar. New take generates another performance. Chiptune uses four monophonic parts by default, with two optional replies. Its sounds use band-limited pulse and triangle tables, FM and a seeded shift register for percussion. Earlier sessions keep their original score versions.

In Endless mode the Composition panel has independent Evolve and Breathe switches. The former controls density and the three automation settings. The latter can give a player a phrase off while keeping its mix settings. Skyline, Bloom and Prism bring the visualizer count to nine.

Run `npm test`, then `npm run build` before the Playwright checks in `tests/chip-browser.py`, `tests/compare-browser.py`, `tests/studio-browser.py` and `tests/performance-browser.py --audio-audit`. Use the optional `--webkit` flag to test with an iPhone-sized WebKit profile.
