# Case #001: where we are (handoff for Claude Code)

Read `IDENTITY.md` and `SKILL.md` first. This file says what is already done for Case #001 and what is left.

## Done
- Story, facts, sources, 5 hooks (chosen: A) and script: `SCRIPT.md`.
- Voice: `voice/voice.wav` (Kokoro, 60 % am_onyx + 40 % bm_fable, speed 1.08, 56.3 s), word timings `voice/words.json`,
  generator `voice/make_voice.py`. Timings are computed (per sentence, words split by phoneme count), not measured by
  speech-to-text: check them against the audio and hand-fix if a cut lands off a word.
- Scene `templates/island/` (Remotion composition `IslandShort`, 1716 frames, 1080x1920, uses the shared engine in
  `templates/bridge/`):
  - `story.ts`: 10 shots timed to the voice, cameras, DOF, ship state (position, foliage cover 0..1).
  - `world.ts`: sea, archipelago, Java harbour, Geraldton quay with jetty and lighthouse, minesweeper with growing foliage
    and palms, wake, enemy planes, horizon smoke, night look.
  - `cast.ts`: who stands where per shot; the Witness is in every 3D shot except shot 7.
  - `Notebook.tsx`: shot 9, the 2D notebook beat drawing itself on the voice, Witness in the corner.
  - `look.ts`: night light preset and grade (day and golden come from `bridge/`).
  - The voice plays from `public/case001/voice.wav` (copied by `mettre-a-jour.bat`).
- Test stills of every shot were checked at --scale 0.5 (software WebGL). Framing is OK; details below can be improved.

## Left to do
1. Render stills of every shot on this PC (GPU) and review them against IDENTITY.md section 7 (anti-template checklist).
2. Polish: sailors' axes read weakly (hammer prop), planes are simple, Java horizon smoke barely visible, shot 2 Witness tiny.
3. Sound: SFX + original music with the audio pipeline in `templates/audio/` (cues keyed on `voice/words.json`), standard mix
   (music +3 dB, SFX -6 dB, voice unchanged). Ideas: waves, wind in leaves, axe chops (shot 6), plane drone (shots 4, 7),
   notebook pencil scratch and page tick (shot 9, same sounds on every Short), harbour bustle (shot 2).
4. Final render 1440x2560 (`--scale 1.3333`), QA, then title / description with the 3 sources from `SCRIPT.md`.
EOF
cd /home/claude/claude-animated-shorts && git add -A && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "Case #001: note de passation pour Claude Code; voix dans la composition

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013bwz4U9VE51zhmdmV4rpsk" && git -c push.negotiate=true push 2>&1 | tail -1; tail -c 200 /home/claude/render/out/render.log