# Composing across intensities

Version 16 separates a take’s intensity from its sound palette. New take cycles Calm → Flowing → Driving → Peak, starting a new seed, key, palette and tempo on the next available bar. The four buttons select a level directly. New sessions start at Flowing. Pause resumes; Stop → Play selects the next intensity unless a groove is held, and respects manually locked tempo/key.

These are chosen listening ranges for this app, not definitions of genre boundaries. In particular, a high-intensity Ambient performance means more harmonic motion and pulses, not drums.

| Style | Calm BPM | Flowing BPM | Driving BPM | Peak BPM | Musical contrast |
| --- | --- | --- | --- | --- | --- |
| Synthwave | 72–88 | 90–106 | 108–122 | 124–138 | Long melodies → pulsing bass & anthemic hooks |
| Vaporwave | 52–64 | 65–76 | 77–86 | 87–96 | Suspended chords → syncopated cassette grooves |
| Chillwave | 64–78 | 79–92 | 93–104 | 105–116 | Hazy space → sunlit rhythmic layers |
| Darksynth | 84–98 | 99–112 | 113–130 | 131–148 | Dark sustained tension → aggressive sequences |
| Chiptune | 80–102 | 103–124 | 125–148 | 149–170 | Sparse pulse melodies → fast interlocking chip voices |
| French house | 104–112 | 113–120 | 121–126 | 127–132 | Relaxed disco comping → chopped funk & percussion |
| Deep House | 104–112 | 113–118 | 119–124 | 125–130 | Warm chord space → rolling bass & organ replies |
| Acid House | 112–120 | 121–128 | 129–136 | 137–144 | Restrained acid phrases → accented resonant runs |
| Techno | 112–124 | 125–134 | 135–144 | 145–156 | Minimal pulse → interlocking percussion & tension |
| Dub Techno | 92–104 | 105–116 | 117–128 | 129–138 | Long dub echoes → busier skanks with open space |
| Trance | 112–124 | 125–134 | 135–142 | 143–150 | Floating themes → offbeat drive & soaring arpeggios |
| Liquid D&B | 144–154 | 155–164 | 165–172 | 173–180 | Soulful long phrases → rolling breaks & bass answers |
| Jungle | 144–154 | 155–164 | 165–172 | 173–180 | Atmospheric breaks → chopped snares & syncopated sub |
| UK Garage | 110–120 | 121–128 | 129–134 | 135–142 | Open swung keys → tightly syncopated two-step |
| Breakbeat | 92–108 | 109–122 | 123–134 | 135–146 | Laid-back break grooves → driving broken rhythms |
| Future Bass | 108–124 | 125–140 | 141–154 | 155–170 | Gentle half-time melodies → rhythmic chord hooks |
| Lo-fi Hip Hop | 56–66 | 67–76 | 77–86 | 87–96 | Sparse piano space → busier swung jazz phrases |
| Trip-Hop | 60–72 | 73–84 | 85–96 | 97–108 | Noir sustained themes → layered broken grooves |
| Ambient | 45–54 | 55–64 | 65–76 | 77–88 | Nearly still harmony → flowing pulses; no drum drop |
| Café Jazz | 72–86 | 87–102 | 103–118 | 119–136 | Ballad phrasing → walking bass & swung comping |

## How a performance develops

- Harmony comes from each palette’s genre vocabulary. Calm performances hold chords longer; stronger performances usually change them sooner. Inversions minimize voice movement, and pads sustain through repeated harmony. Warm, soul and jazz palettes use seventh chords; Vaporwave extends them to ninths.
- The seed writes a short melodic motif and a recurring rhythm. Strong accents land on chord tones, passing notes connect them, and phrase endings resolve. The lead leaves alternate bars for a supporting instrument’s answer. A bridge changes the harmonic area and develops the melodic contour.
- Bass, comping and drums use genre-specific rules: house offbeats, dub skanks, acid sequences, breakbeat ghost snares, jazz comping and walking bass. Intensity adjusts note lengths, subdivisions and fills within those rules.
- Sections vary in sequence and number of returning hooks. Builds introduce drums and lead gradually; breakdowns and rests leave chords and pads with space for effect tails. Supporting players can sit out individual bars on returning sections.
- Automatic tempo changes happen at phrase boundaries, capped at eight BPM per transition. Rests target a slower pace, while hooks return toward the home tempo. A new cycle selects a nearby home target within the chosen intensity; optional related-key changes happen after rests. New take deliberately permits a larger tempo change.

Every melodic event is constructed before rendering. The existing MSFA, analog voices, samples and effects interpret that score. Intensity is not a master-volume multiplier. The synthesizers and iPhone audio activation path are unchanged in this revision.

## Repeatability and testing

A saved session stores the arrangement version, seed, intensity, palette, key, phrase length, mix and section context. Hold and export use the same score. Version 15 and older saves retain their generators until the listener explicitly starts a new performance.

The Node suite checks every palette and intensity for valid notes, repeatability, meaningful changes in rhythm and sustain, quiet sections, preserved genre accents and varied forms/melodies. Real browser checks render the actual FM/studio audio, exercise next-bar transitions and MP3 export, and verify the mobile layout. Those checks catch regressions and invalid audio; they do not measure artistic quality.
