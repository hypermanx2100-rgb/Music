# Mobile playback

The reported symptom was moving visualization with no audible sound on iPhone. The visualizer reads the post-master Web Audio analyser, so a working graph does not by itself confirm the device's output route. The exact failure has not been reproduced on a physical iPhone.

`playback.js` requests `navigator.audioSession.type = 'playback'` on every Play/Audition gesture, rather than only at page initialization. It also starts one reusable, original silent PCM WAV through a native audio element on iPhone/iPad. This provides a media-route fallback on Safari versions without the Audio Session API. Native `play()` and context `resume()` are invoked before awaiting anything, preserving user activation. Other platforms use Web Audio directly.

Pause, Stop, audition completion and failed starts pause the native helper. Crossfade retirement leaves it alone because both takes share the same output context. Offline export never activates it. A blocked context reports a retry message instead of waiting indefinitely. Native fallback failures do not block an otherwise running Web Audio context.

Returning to the foreground retries a suspended or interrupted context without changing the score or instrument mix. If resume fails, playback stops and asks for a Play tap. The transport shows Play whenever the context is not running. This does not promise continuous live generation while iOS suspends background timers.

## Verification

- Unit checks cover synchronous gesture activation, older Safari without Audio Session, shared helper reuse, pause cleanup, denied native playback, interrupted contexts and resume timeouts.
- Chromium with strict user-activation autoplay policy and WebKit with iPhone emulation both produce nonzero post-master audio and advance the native media clock. Checks cover Play, one-tap resume, foreground restoration, New take crossfade, experimental effects, Stop and restart.
- Existing session, sound-design and export checks also pass.
- Physical iPhone testing is still needed for speaker/Bluetooth routing, silent-mode behavior, interruptions and the installed Home Screen app. Browser-engine emulation cannot verify those device behaviors.

References: [Audio Session type](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type), [AudioContext states and iOS interruption](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state).
