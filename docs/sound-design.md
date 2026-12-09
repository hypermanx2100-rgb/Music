# Genre sound design — optional experiment, revision 1

The **Genre sound design** switch is below Live instruments. It starts **off** in a new browser visit. Saved sessions remember the setting; older sessions load with it off. Switching does not regenerate notes or change the seed, key, tempo, mix, selected patch, take, or held groove. It applies to new synthesized notes; existing notes and effect tails finish naturally. MP3/WAV exports use the selected setting. Previously exported recordings are unchanged.

This is our own Web Audio implementation. It does not run Babylon, copy a plugin's code, use its presets, or require a new software license. Off follows the previous rendering path. Experimental settings are separate from the patch definitions and from composition version 14.

## Evidence and interpretation

Reviewed December 9, 2026. These tutorials illustrate useful production practices, not universal genre rules. Their plugin knob positions are not portable DSP specifications. The frequencies, timings, gains and limits in `tone-design.js` are Phaseform's adaptations, tested with our instruments. The broader genre-family mappings below are our design judgments. This first experiment shapes synth voices; existing recorded drums, acoustic sample patches, atmosphere layers, reverb and delay keep their current rendering.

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
| Synthwave | Opening analog contour; subtle delayed lead vibrato | Punchy bass and fast filter plucks | S1, S5, S12 |
| Vaporwave | Rounded electric-key attacks, darker body, gentle sustained-note motion | Warm bass; restrained upper transients | S6, S7, S12; retro-family adaptation |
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
| Future Bass | Slower opening chord filter with shallow eighth-note motion | Broad lead sustain, clean sub | S5, S14; future-bass adaptation |
| Lo-fi Hip Hop | Softer transients and darker keyboard body | Warm bass without extra detuning | S7, S12 |
| Trip-Hop | Dark chord contours and lingering melodic decay | Round bass | S4, S7; downtempo adaptation |
| Ambient | Slow amplitude/filter blooms with longer release | Clean low foundation and gentle upper detail | S11 |
| Café Jazz | Velocity-sensitive attack and natural decay | Preserve upright-like bass; no added distortion | S14; conservative acoustic interpretation |

## Implementation limits

- No new random draws. Genre, instrument role, selected voice, note velocity, note duration and tempo determine settings. Existing composition/evolution remains independent.
- Cloud pads retain slow articulation, sub voices remain clean, and nylon/harp-like voices keep an acoustic contour. Choosing a different sound still works.
- Partial keyboard tracking prevents the highest notes from becoming excessively bright. Cutoff is capped below Nyquist; resonance is capped at 3.8; releases at 1.5 seconds (bass at 0.22 seconds before user release scaling).
- Saturation uses a shared curve cache with unity slope near zero. It does not add a master gain boost. Bass stays centered. Existing waveform layers are reused; no extra unison bank is allocated.
- Filter decay follows tempo within bounded envelopes. Delayed vibrato is limited to selected held leads; no new automatic pitch slides. Future Bass adds only a shallow filter modulation on held chords.
- This setting affects catalog synth voices and the existing cassette-key/legacy groove synth path. Acoustic sample patches and supporting texture layers remain available alongside them.

## Validation of this revision

- Unit checks cover all 20 style mappings, deterministic settings, velocity response, short/long note envelopes, register/tempo limits and clean-sub/pad exceptions. Composition and legacy-session regression checks still pass.
- Chromium offline renders compared the previous renderer, new renderer with the switch off, and experimental on for every style. Off matched the prior render within a 0.0001 PCM tolerance (offline convolution also shows small differences between two untouched-renderer runs). All experimental renders were finite with headroom; measured peaks ranged from 0.208 to 0.453 full scale in this fixture set. These are signal checks, not a claim of subjective superiority.
- Browser checks cover live/held switching without note regeneration, next-bar take crossfades, saving and restoring the setting, old sessions defaulting off, 24-bit stereo WAV and MP3 export, and layouts from 320 to 1280 px.
- [Synthwave comparison](https://music.hypermanx.com/listen/synthwave-tone-study.mp3): current sound first, experimental at about 11.2 seconds.
- [Vaporwave comparison](https://music.hypermanx.com/listen/vaporwave-tone-study.mp3): current sound first, experimental at about 15.0 seconds.
- Each comparison uses the same notes, take, key, tempo and mix. The halves are matched to -20 LUFS using constant gain, with a short gap between them. No new limiter/compressor is used to manufacture the comparison. The in-app switch keeps the user's volume setting.
