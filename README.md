# Our Story — Romantic Website

## How to run
Just open `index.html` in a browser, or serve the folder with any static server.

## Add your song
Drop your own MP3 at:
    audio/khalik-maaya.mp3
The player already points to that path — no code changes needed. Until the file exists,
the music player UI stays fully functional, it will just silently fail to play (with a
gentle reminder alert if you press Play manually).

## Edit content
- **Photos & captions:** edit the `PHOTOS` array at the top of `script.js`. Every gallery
  (Memories, Masonry, Slideshow, Timeline floaters) reads from this one list.
- **Anniversary date:** change `ANNIVERSARY_DATE` near the top of `script.js`.
- **Timeline story:** edit the timeline cards directly inside `index.html` (search for `id="timelineList"`).
- **Surprise message:** edit the text inside `id="modalMessage"` in `index.html`.
- **Ending name:** edit `id="endingTitle"` in `index.html` if the name ever needs to change.

## Folder structure
    index.html
    style.css
    script.js
    images/   -> your 7 photos (photo-01.jpg ... photo-07.jpg)
    audio/    -> put khalik-maaya.mp3 here
    icons/    -> reserved for any favicon/icons you want to add
