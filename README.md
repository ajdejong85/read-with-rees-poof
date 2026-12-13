# Read with Rees Poof

A Montessori-inspired reading game for children (English and Dutch), guided by Rees Poof the cat.

Play: https://ajdejong85.github.io/read-with-rees-poof/

On iPhone or iPad, open the link in Safari, tap Share, then "Add to Home Screen".

## Rees Poof's recorded voice

Rees speaks with recorded clips from `voice/<lang>/` when a clip exists for every sentence of a line, and with the device voice otherwise.

To make clips: add the repository secret `ELEVENLABS_API_KEY`, then open Actions → "Make Rees Poof voice clips" → Run workflow.
Start with mode `estimate` (free, counts characters), then `sample`, then `all`. The job only makes clips that are still missing, so re-run `all` after new words or stories are added. To try another voice, change `voice_id` in `tools/voice/voice.config.json` and run with `force`.
