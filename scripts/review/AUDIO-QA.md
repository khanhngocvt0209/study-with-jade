# NPL listening release checks

The Cloudflare build runs checkVoice on the extracted files. A missing, changed, clipped, silent, incorrectly formatted or truncated WAV, incorrect number of speech segments, or a mismatched Write answer stops the upload. The checks cover 20 dictations, 50 model questions and 10 short answers. Existing MP3 activities are outside this WAV gate.

For every recording change, compare the spoken script with both the prompt and key. Check B, D, P, H and R, names with repeated letters, final consonants and number contrasts in particular. Listen for trailing vowels, buzzing, pitch changes and speech cut off at either end. Use headphones and a phone speaker. Update voice-sha.json only with the intended recordings. Signal tests cannot establish pronunciation.

Before handing off, test on desktop and mobile. Start Listen & Write with an old slow-speed preference. Confirm 1×, replay, seek, speed changes and correct answers after shuffling. Check that speech stops when moving to another question. Try Listen & repeat, wait through both pauses, stop mid-round and change lessons. Verify the deployed audio URLs against the tested files. Report any device or listening checks still pending.
