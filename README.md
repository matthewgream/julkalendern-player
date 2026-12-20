# Julkalendern Player

A small offline player for learning Swedish with Sveriges Radio's *Julkalendern* (2026: *Djuphavsjul*). It plays an episode's audio and shows each Swedish subtitle with its English translation directly underneath, highlighting each line as it's spoken.

**The subtitles are already made.** As of 13 December 2026, Swedish and English subtitles for episodes 1–11 are included in `files/`, so to use the player you don't need to generate anything. The series runs to 24 December, and later episodes are added as they come out.

## Online

Use it in your browser at **<https://julkalendern.branna.net/>**, with nothing to install. To run it on your own computer instead, see below.

## Windows / Mac

| | Windows | Mac |
| --- | --- | --- |
| **Start** | Double-click `player.bat` | Double-click `player.command` |
| **Needs** | [Python 3](https://www.python.org/downloads/) (with the `py` launcher) | [Python 3](https://www.python.org/downloads/), or run `xcode-select --install` |
| **Stop** | Close the minimized **Julkalendern server** window | Close the Terminal window |

**Mac, first time:** macOS may block `player.command` because it was downloaded from the internet. If so, go to **System Settings → Privacy & Security** and click **Open Anyway**. If it still won't open, open Terminal, type `bash ` (with a space), drag `player.command` into the window and press Return.

## 1. Play

1. Double-click **`player.bat`** (Windows) or **`player.command`** (Mac). It starts a small local web server (reachable only from your computer) and opens `player.html` in your browser.
2. Pick an episode.

The episode list groups the files automatically and sorts them by episode number. Each card shows whether you've finished the episode, where to resume, or which files are missing. Refresh the page after adding new files.

![Episode list](player-listing.jpg)

The episode page shows the current line large at the top, with the full transcript below. Click any line to jump to it.

![Playing an episode with Swedish and English subtitles](player-episode.jpg)

| Control | Key |
| --- | --- |
| Play / pause | Space |
| Previous / next line | ← / → |
| Replay current line | R |
| Blur English (hover to peek) | E |
| Playback speed (0.6×–1.25×) | — |
| Pause after each line | — |
| Side by side (English after the Swedish instead of underneath) | — |
| Columned (with side by side: line the English up in its own column) | — |

Your position in each episode and your settings are saved in the browser.

### Without the launcher

If you open `player.html` directly from disk, the browser won't let it list the `files/` folder. Click **Choose the “files” folder…** to pick it (Chrome or Edge).

## 2. Make subtitles for new episodes

You only need this for an episode that doesn't have subtitles in `files/` yet. Each episode needs three files with the same base name:

| File | What it is |
| --- | --- |
| `<episode>.mp3` | The audio, downloaded from Sveriges Radio |
| `<episode>.srt` | Swedish subtitles |
| `<episode>_translated_en.srt` | English translation |

**Generate the Swedish subtitles.** Upload the mp3 to [SubtitleKit › Generate Subtitles](https://subtitlekit.com/en/generate-subtitles/) and set the language to Swedish. Keep the tab open while it transcribes.

![Transcribing an episode in SubtitleKit](subtitles-generator.jpg)

When it's done, click **Download SRT** to save `<episode>.srt`.

![Finished Swedish transcription](subtitles-generated.jpg)

**Translate to English.** Click **Translate → Open in the translator**, set the target language to English, and download the result as `<episode>_translated_en.srt`. The timings stay the same, so each English line pairs with its Swedish line.

![Translating the subtitles to English](subtitles-translator.jpg)

Put all three files in the `files/` folder and refresh the player.

Machine transcription isn't perfect: expect the odd misheard word or name in both languages.
