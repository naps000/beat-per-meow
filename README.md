# Beat Per Meow

Static web app. Serve the repository root with `python3 -m http.server 8080` or deploy the root as a static site on Vercel. No build, dependencies or environment variables required.

Each visit opens Montagem Miau by default and picks a solo cat. Use Change song to switch to a built-in track. The player requests autoplay and may need a click on Play for browser audio permission. Tap cats to switch soloists or enable Choir for automatic rotation. The arrows beside Choir browse five sets of ten. The song controls switch tracks. Tap BPM to set tempo.

## Handoff

### Pending correction from the owner

**Use [Montagem Miau](https://www.youtube.com/watch?v=B_DUFF8_5CY) as the actual beat for the default cat player.** The current standalone video hides the chart and stops the cat sequencer. That misses the requested experience.

- Map the full song, including the chorus, to timed beats and meow notes. Use those events to drive the scrolling chart, cat reactions, meow feed and counters. Keep Miau Funk as a separate selectable song.
- Keep the chart visible on phones and desktops. Start with a random solo cat and preserve all 50 cats, manual play and Choir mode.
- Synchronize to the song position through pauses, seeks and loop restarts. Avoid layering an unrelated metronome or Miau Funk over the track.
- The YouTube iframe provides playback time but no raw audio for beat analysis. Verify timing against the recording using a timed transcription or a supplied audio file. This session could not access YouTube playback. Check the chorus and loop transition by ear before marking this complete.

### Current implementation

- index.html and style.css define the responsive layout. script.js includes the Web Audio scheduler, song patterns, chart renderer and controls.
- Each pattern contains 16 sixteenth notes. Digits select pitches and dots indicate rests. Each 48-beat loop contains eight verse bars and four original chorus bars. Tap the current track title to open Songs. Montagem Miau uses a separate looping YouTube embed with a direct link fallback. Local playback and the chart pause while the picker is open.
- The 50 generated meme-inspired WebP images are indexed from 0 to 49. The cats share a pitched meow sample.
- Test with autoplay allowed and blocked. Verify Play, Pause, Chorus, switching soloists, Choir, tempo and wraparound after beat 48 on phone and desktop sizes.
- Fredoka is distributed under the SIL Open Font License in OFL.txt. [Meow](https://assets.scratch.mit.edu/internalapi/asset/83c36d806dc92327b9e7049a565c6bff.wav/get) by the Scratch Team is used under [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Pitch and timing changes happen at playback.
