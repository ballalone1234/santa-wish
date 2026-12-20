# Santa's Magical Christmas Wish

A Christmas wish page for children. Visitors decorate a tree with Santa, Ellie the Elf and Rudy the Reindeer, light it up, and send a wish up into the sky as a star. Every wish saved on the device takes a turn in the sky, one at a time, in random order.

- Thai and English, phone, tablet and desktop
- Toy decorations and child-friendly wish ideas, with the original wish categories still available
- Spark Coding Lab Korat branding
- No sign-up. Wishes stay in the browser (localStorage) and are never sent anywhere.
- Character voices: ElevenLabs. Music box and sound effects: made in the browser.

## Run
Open `index.html` in a browser. It needs the `assets/`, `fonts/` and `voice/` folders next to it.

## Edit
The source is in `src/`. After a change, rebuild `index.html`:

```
python build.py
```

- Voices: edit `src/lines.json`, then run `node tools/voice.mjs` (needs ffmpeg and an `ELEVENLABS_API_KEY`).
- Music: put an mp3 you have the right to use at `music/santa.mp3` and it plays instead of the music box.
- Tests: start Chrome with `--remote-debugging-port=9334`, then run `node test/run.mjs test/flow.json`.

## Credits
Font: [Mali](https://github.com/cadsondemak/Mali), SIL Open Font License 1.1 (`fonts/OFL.txt`).
