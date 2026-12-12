# Phaseform sound study

[Play Chiptune with Skyline](https://music.hypermanx.com/?demo=chiptune&view=skyline) · [Switch between previous and new mixes](https://music.hypermanx.com/listen/waves)

## What the recordings showed

I recorded browser playback from the current public [Backdrop](https://plus.qwertious.org/backdrop) app for each of its 20 genres, checked the player names and tempo displayed during playback, and examined the stereo signal. I checked its catalog of 66 variations and 12 individual visualizers. The initial clips ran for at least 12 seconds per genre. Chiptune got extra takes and a separate study of the song controls. The other genres each represent one generated example. These measurements describe the selected takes and do not establish which mix a listener will prefer.

The strongest finding was how much space Backdrop left for one distinctive instrument to carry a part. Its 144 BPM Chiptune example used only four active parts. The previous Phaseform mix placed much more energy in the bass and spread the accompaniment widely across the stereo field. At the same key, pace and seed, the updated Pixel Sprint gives the short pulse melody and rapid chord changes more room on smaller speakers.

| Share of signal energy | 30–150 Hz | 150–600 Hz | 600–2,500 Hz | 2,500–10,000 Hz |
| --- | ---: | ---: | ---: | ---: |
| Backdrop, 8-bit, 144 BPM | 42% | 35% | 19% | 4% |
| Phaseform, previous Pixel Sprint, 144 BPM | 69% | 17% | 6% | 8% |
| Phaseform, new Pixel Sprint, 144 BPM | 41% | 36% | 19% | 4% |

Figures use 4,096-sample Hann windows and both channels, normalized over the four listed bands. Rounding can affect totals. The reference and Phaseform are different compositions. In four reference takes the bottom band contributed 33–43%. In the three previous Phaseform takes it was 65–71%. Across the four new test takes it was 35–43%. The mix comparison player uses the same eight-bar seed, tempo and key for each old/new pair, with gain matched to approximately −20 LUFS. There are no Backdrop recordings, patches or graphics in the public player.

## A guide to the sound choices

Each reference entry below is one generated take. The last column points out what to listen for in Phaseform. Some genres share an influence or a way of arranging, without sharing the same meter or music style.

| Backdrop example | BPM | Parts in the recording | Phaseform treatment |
| --- | ---: | --- | --- |
| Chiptune, 8-bit | 144 | Pulse lead, broken chords, triangle bass, noise | Four independently gated parts. Pixel Sprint uses fast stepped rolls. Pocket Funk uses FM. Starfield opens up the phrasing. Final Stage favors a minor key, pedal bass and sharp octave figures. |
| Synthwave, Darkwave | 95 | Choir, thick bass, violin, sequencer | Keep the existing violin and octave-led Synthwave arrangements. Darksynth adds shorter bass gates and hard syncopated chords. |
| Vaporwave, Late-night FM | 76 | Tines, fretless bass, sax, tape | Preserve sustained ninth chords and room tails. Try Velvet Pulse for reed and chorus keys, Cassette Dusk for a softer flute. |
| French House, Filter disco | 127 | Filtered chords, synth bass and machine drums | Offbeat chords answer the groove with a brighter tone as the phrase progresses. |
| House, Organ house | 122 | Organ, warm pad, bass and machine drums | Try Organ Afterhours in Deep House for held offbeat chords and a sparser backing. |
| Acid House, Acid lounge | 112 | Electric piano, resonant bass and kit | Leave longer gaps between stabs. Bass accents open the filter and connected notes slide from the previous pitch. |
| Techno, Minimal | 129 | Sub, short mallet tones, drums | A tight rim rhythm and short chord strikes keep the center of the beat clear. |
| Dub Techno, Deep haze | 118 | Chord echoes, sub, drums, surface noise | Delay gets space to decay across empty bars. The lead is optional. |
| Trance, Progressive | 127 | Crystal pad, plucked melody and rolling bass | Fast bass subdivisions at high intensity, with a gradually brighter sequence. |
| Drum & Bass, Jungle | 169 | Organ, sub, string pad and broken drums | Jungle uses ghost snares, displaced kicks and clipped organ responses. Liquid D&B carries longer chords across the gaps. |
| Breakcore, Gabber break | 196 | Hard kick, chopped breaks, FM bass | The related Jungle and Breakbeat arrangements borrow displaced accents and broken fills. Phaseform does not have a dedicated 196 BPM Breakcore mode. |
| UK Garage, Soulful | 125 | Electric keys, sax, sub and skippy drums | Two-step kicks, three swing amounts and short replies from the keys. |
| Future Bass, Kawaii | 165 | Wide chords, square lead, music box and sub | Chord swells leave the first sixteenth clear for the kick before the chord opens. |
| Lo-fi Hip Hop, Late night | 69 | Warm keys, wood bass, sax and rain | Laid-back chord attacks with different amounts of swing and a softer top end. |
| Trip-Hop, Smoke | 87 | Electric piano, sub, strings, vinyl and breaks | Long dark chords leave space for displaced kicks and sustained backing. |
| Ambient, Drift | 61 | Strings, glass pad, celesta, harp and air | A wider interval between sustained voices and a gentler lead, with no kick or bass part. |
| Café Jazz, Bossa | 112 | Flute, electric piano, nylon guitar and bass | Phaseform's quartet leans towards walking bass and swung ride, with softer hats and syncopated piano. |
| Sunrise, Morning | 91 | Bells, harp, flute, acoustic kit | Chillwave carries the softer lead and sustained upper parts. It remains its own electronic style. |
| Rainy Night, Rain | 66 | Piano, strings, celesta, wood bass in 12/8 | Lo-fi and Trip-Hop borrow the open spacing. The studio still counts four beats with sixteenth subdivisions. |
| Waltz, Ballroom | 108 | Piano, wood bass, violin and strings in 3/4 | A true three-beat waltz would require changes to the transport, score and export. No waltz preset is claimed here. |

## Evolve and Breathe

I ran four 50-second Chiptune tests on Backdrop with the switches set independently. Both off gave a steady 133 BPM and no reported rests. With Breathe alone the tempo stayed at 163 while a part dropped out and returned. With Evolve alone the display moved from 120 to 117 to 118 BPM without announcing any rests. With both enabled the tempo moved from 121 to 120 to 124 BPM and as many as two players rested together. Each run used its own generated take.

In Phaseform, **Evolve** changes the density of upcoming phrases and respects the individual tempo, related-key and effect checkboxes. Turning it off keeps your checkbox choices. The written song form still moves through sections. Use **Hold groove** for an exact repeat.

**Breathe** can give one player a phrase off when at least four eligible parts are enabled. It leaves the drums, chord foundation, sustained beds and continuous textures alone. It skips custom timbres, adjusted faders, added instruments and muted players. It never schedules two consecutive breaks. An outlined light and a Resting label identify the player. A held phrase remembers the break, including when exported.

## Visuals

**Skyline** maps 56 frequency bands to window rows and reflected lights. **Bloom** uses band strength and peak levels to change the lengths of three layers of petals. **Prism** draws the incoming waveform and spreads its energy into seven colored frequency bands. All three use the live output and support fullscreen. The visualizer menu remembers the last manual selection on that device.
