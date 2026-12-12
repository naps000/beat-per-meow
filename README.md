# Beat Per Meow

Static web app. Serve the repository root with `python3 -m http.server 8080` or deploy the root as a static site on Vercel. No build, dependencies or environment variables required.

Each visit opens Montagem Miau by default and picks a solo cat. Use Change song to switch to a built-in track. The player requests autoplay and may need a click on Play for browser audio permission. Tap cats to switch soloists or enable Choir for automatic rotation. The arrows beside Choir browse five sets of ten. The song controls switch tracks. Tap BPM to set tempo.

## Handoff

- index.html and style.css define the responsive layout. script.js includes the Web Audio scheduler, song patterns, chart renderer and controls.
- Each pattern contains 16 sixteenth notes. Digits select pitches and dots indicate rests. Each 48-beat loop contains eight verse bars and four original chorus bars. Tap the current track title to open Songs. Montagem Miau uses a separate looping YouTube embed with a direct link fallback. Local playback and the chart pause while the picker is open.
- The 50 generated meme-inspired WebP images are indexed from 0 to 49. The cats share a pitched meow sample.
- Test with autoplay allowed and blocked. Verify Play, Pause, Chorus, switching soloists, Choir, tempo and wraparound after beat 48 on phone and desktop sizes.
- Fredoka is distributed under the SIL Open Font License in OFL.txt. [Meow](https://assets.scratch.mit.edu/internalapi/asset/83c36d806dc92327b9e7049a565c6bff.wav/get) by the Scratch Team is used under [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Pitch and timing changes happen at playback.
