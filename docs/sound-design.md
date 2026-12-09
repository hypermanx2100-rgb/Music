# Genre sound design — optional experiment, revision 2

The **Genre sound design** switch is below Live instruments. It starts **off** in a new browser visit. Saved sessions remember the setting; older sessions load with it off. Switching does not regenerate notes or change the seed, key, tempo, mix, selected patch, take, or held groove. The continuous tone layer fades in or out over 180 ms, including on notes that are already sustaining. Revised note envelopes and harmonics apply on subsequent notes; existing note envelopes and reverb tails finish naturally. MP3/WAV exports use the selected setting. Previously exported recordings are unchanged.

This is our own Web Audio implementation. It does not run Babylon, copy a plugin's code, use its presets, or require a new software license. Off uses the previous note renderer and a transparent insert bypass. Experimental settings are separate from the patch definitions and from composition version 14.

## What changed in revision 2

The first revision mostly altered note attacks. This revision keeps more harmonics in the electric-piano sustain and puts a continuously moving insert across chords, keys, leads, arps, strings, choir and air pads. Synthwave uses a broad analog filter sweep; Vaporwave combines rounded FM key bodies, slower filtering and stereo delay modulation; House and Future Bass use tempo-related filtering. Acoustic and chip styles keep conservative, static tone shaping instead of acquiring a wobble.

The insert filter operates in the instruments' audible middle register, where it can shape the sound even after the attack. Supporting parts get their own insert before their instrument fader, so switching an instrument off silences its processed signal too. Lead filtering is shallower and brighter than the chord bed. Bass and percussion do not enter the stereo insert. Their existing note envelopes and genre-specific articulation are retained.

One pair of modulation oscillators is shared across an engine. Insert nodes are created per active melodic track, not per note; repeated toggles reuse them. In a fresh off session the wet processors are not allocated. Stop and outgoing-take cleanup dispose them. The dry signal retains a center, and opposing filtered delay copies add movement at the sides. There is no master gain increase.

## Evidence and interpretation

Reviewed December 9, 2026. These tutorials illustrate useful production practices, not universal genre rules. Their plugin knob positions are not portable DSP specifications. The frequencies, timings, gains and limits in `tone-design.js` are Phaseform's adaptations, tested with our instruments. The broader genre-family mappings below are our design judgments. The experiment shapes synth voices and applies continuous coloration to melodic instrument groups. Selected acoustic patches also pass through that tone layer. Drums, surface noise and the existing reverb/delay algorithms keep their current rendering.

| Source | Documented principle used |
| --- | --- |
| [S1 — EDMProd: How to Make Synthwave](https://www.edmprod.com/how-to-make-synthwave/) | Analog filter movement, softened saw pads, defined plucks, and cohesive spatial treatment. The guide also covers gated drum reverb; this experiment does not add another drum-reverb chain. |
| [S2 — Attack: Old-School House Chords](https://www.attackmagazine.com/technique/synth-secrets/old-school-house-chords/) | Low-pass cutoff controlled by a modulation envelope; attack, decay and resonance shape how chords fit the groove. |
| [S3 — Attack: Techno Synth Stabs](https://www.attackmagazine.com/technique/synth-secrets/techno-synth-stabs/) | Separate amplitude/filter envelopes, short percussive articulation, and variations in filter attack. |
| [S4 — Attack: Dub Techno Synth Chords](https://www.attackmagazine.com/technique/synth-secrets/dub-techno-synth-chords/) | Envelope-shaped chords with spectral space for bass; filtering and delay are central. The tutorial uses high-pass modulation; our existing mix high-pass and dub echoes remain, while the experiment adds a dark low-pass contour. |
| [S5 — Attack: Sylenth Supersaw](https://www.attackmagazine.com/technique/synth-secrets/sylenth-supersaw/) | Detuned saw layers, stereo separation, amplitude release and restrained drive. We reuse existing oscillator layers rather than duplicating the tutorial's large voice stack. |
| [S6 — Attack: Ageing Your Synths With VHS-Style Effects](https://www.attackmagazine.com/technique/tutorials/ageing-your-synths-with-vhs-style-effects/) | Gentle pitch/filter motion, chorus and low-level saturation for retro coloration. |
| [S7 — Attack: Dirtying Up a Mix With Lo-Fi Texture and Vibe](https://www.attackmagazine.com/technique/tutorials/dirtying-up-a-mix-with-lo-fi-texture-and-vibe/) | Restrained saturation, wow/flutter, dark chorus and positioning supporting sounds behind the main part. |
| [S8 — Attack: How to Make an Acid House Bassline](https://www.attackmagazine.com/technique/tutorials/how-to-make-an-acid-house-bassline/) | Resonant filter movement, accents, harmonic saturation and filtered rhythmic echoes. Existing slides and delays are retained. |
| [S9 — Attack: Old-School Jungle Bass](https://www.attackmagazine.com/technique/synth-secrets/learn-how-to-make-an-old-school-jungle-bass-with-baby-audios-ba-1/) | Low-pass shaping that leaves some upper harmonics, fast attack, medium sustain and short release. |
| [S10 — Attack: Gritty D&B Bass](https://www.attackmagazine.com/technique/synth-secrets/gritty-db-bass-with-u-he-zebra/) | Harmonic complexity and envelope control in bass synthesis. Our first pass keeps the chosen bass engine and shapes its existing partials. |
| [S11 — Attack: Make Beautiful Pads With Hive 2](https://www.attackmagazine.com/technique/synth-secrets/make-beautiful-pads-with-hive-2/) | Detuning, longer releases and independent filter envelopes for evolving sustained tones. |
| [S12 — Reverb Machine: Mac DeMarco Synth Sounds](https://reverbmachine.com/blog/mac-demarco-synth-sounds/) | Vintage synth patches with filter envelopes, reduced keyboard tracking, chorus and decaying lead/keyboard articulation. This is an adjacent retro-pop reference, not a definition of Vaporwave. |
| [S13 — FamiStudio: Editing Instruments](https://famistudio.org/doc/instruments/) | Volume/pitch/duty-cycle envelopes, loops and release points in chip instruments. We use crisp amplitude shaping while retaining the existing pulse timbres. |
| [S14 — Ableton Live instrument reference](https://www.ableton.com/en/live-manual/12/live-instrument-reference/) | Separate envelopes, velocity-sensitive parameters, filter tracking and modulation controls. |

## Style adaptations

| Phaseform style | Chords and lead | Bass / arp emphasis | Basis |
| --- | --- | --- | --- |
| Synthwave | Opening analog contour; broad continuous filter movement | Punchy bass and fast filter plucks | S1, S5, S12 |
| Vaporwave | Rounded electric-key attacks, darker body, richer sustained FM body and slow stereo movement | Warm bass; restrained upper transients | S6, S7, S12; retro-family adaptation |
| Chillwave | Slow pad bloom and warm melodic decay | Round bass, soft key/pluck contour | S6, S11, S12; adaptation |
| Darksynth | Shorter attacks and harmonic drive | Controlled detuned bass, crisp arps | S1, S3, S10; adaptation |
| Chiptune | Fast, clearly gated amplitude contour | Clear pulse/triangle harmonics; no added drive | S13 |
| French House | Fast, velocity-sensitive filter chops | Short accented bass and plucks | S2; disco/filter-house adaptation |
| Deep House | Rounded electric-key transients | Warm, short-release bass | S2, S14; adaptation |
| Acid House | Short resonant stabs | Accented resonant bass decay; clean sub if selected | S8 |
| Techno | Separate percussive amplitude and filter contours | Punchy bass, short arps | S3 |
| Dub Techno | Dark chord attack with release into existing echoes | Clean sub and soft upper voices | S4; low-pass adaptation |
| Trance | Broader detuned sustain and opening filter | Defined plucks above a compact bass | S5 |
| Liquid D&B | Gentle key detail with sustained lead body | Controlled moving bass | S9, S10, S14; liquid adaptation |
| Jungle | Compact dub-like chord articulation | Controlled bass harmonics and short releases | S4, S9 |
| UK Garage | Percussive keys and plucks | Accented, rounded bass attack | S2, S3; garage adaptation |
| Breakbeat | Short chord transients and stronger lead articulation | Defined harmonic bass | S3, S9, S10; adaptation |
| Future Bass | Slower opening chord filter with continuous beat-synced motion | Broad lead sustain, clean sub | S5, S14; future-bass adaptation |
| Lo-fi Hip Hop | Softer transients and darker keyboard body | Warm bass without extra detuning | S7, S12 |
| Trip-Hop | Dark chord contours and lingering melodic decay | Round bass | S4, S7; downtempo adaptation |
| Ambient | Slow amplitude/filter blooms with longer release | Clean low foundation and gentle upper detail | S11 |
| Café Jazz | Velocity-sensitive attack and natural decay | Preserve upright-like bass; no added distortion | S14; conservative acoustic interpretation |

## Implementation limits

- No new random draws. Genre, instrument role, selected voice, note velocity, note duration and tempo determine settings. Existing composition/evolution remains independent.
- Cloud pads retain slow articulation, sub voices remain clean, and nylon/harp-like voices keep an acoustic contour. Choosing a different sound still works.
- Partial keyboard tracking prevents the highest notes from becoming excessively bright. Cutoff is capped below Nyquist; resonance is capped at 3.8; releases at 1.5 seconds (bass at 0.22 seconds before user release scaling).
- Saturation uses a shared curve cache with unity slope near zero. It does not add a master gain boost. Bass stays centered. Existing waveform layers are reused; no extra unison bank is allocated.
- Filter decay follows tempo within bounded envelopes. Delayed vibrato is limited to selected held leads; no new automatic pitch slides. Future Bass combines held-note modulation with a continuous beat-synced filter.
- Note envelopes affect catalog synth voices and the cassette-key/legacy groove synth path. Continuous inserts also cover supporting melodic layers and selected acoustic samples. Existing noise/percussion routing remains unchanged.

## Validation of this revision

- `npm test` covers all 20 mappings, parameter bounds, clean-sub/pad exceptions and composition/session/export regressions.
- After building, `python tests/tone-stage-browser.py` uses Chromium and Python Playwright to toggle processing halfway through one held note. It checks sustained change, transparent bypass, muted returns, bass exclusion, shared modulation and disposal. This distinguishes a lasting tone change from a different initial attack.
- Four-bar stereo offline renders compare the previously deployed renderer with off and on for every style, including sample kits. Off retains the original signal within a 0.0001 PCM tolerance; convolution can vary slightly across untouched renders. On is checked for finite samples and headroom. These are signal checks, not a claim of subjective superiority or a physical-iPhone performance benchmark.
- Browser checks cover live/held switching without regeneration, new-take crossfades, saved preferences, old sessions defaulting off, stereo MP3/WAV export, mobile layout and the iPhone audio-activation path in WebKit.
- [Synthwave comparison](https://music.hypermanx.com/listen/synthwave-character-v2.mp3): original sound first, revised experiment at about 11.6 seconds.
- [Vaporwave comparison](https://music.hypermanx.com/listen/vaporwave-character-v2.mp3): original sound first, revised experiment at about 15.4 seconds.
- Each comparison uses the same phrase, instruments and settings, with constant-gain loudness matching and a short gap. The app does not turn the master volume up when enabling the experiment. The revision 1 listening files remain available for reference.
