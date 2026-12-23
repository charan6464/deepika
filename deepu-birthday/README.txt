HAPPY BIRTHDAY, DEEPU

RUN IN VS CODE
1. Extract the zip, then File > Open Folder > deepu-birthday
2. Install the "Live Server" extension
3. Right-click index.html > Open with Live Server

Or just double-click happy-birthday-single-file.html (works on its own).
Double-click the page for full screen.

FILES
index.html          page text, including the birthday message
style.css           layout, colours, fonts
config.js           friend's name
main.js             flower videos and scroll effects
assets/portrait.js  word-portrait animation
assets/photo.js     portrait photo (stored as text)
assets/memory.jpg   message background photo
assets/peonies.mp4  flower animation
python/             flower source code (only needed to re-render the video)

Changes to index.html, style.css etc. do NOT update the single-file version.

RE-RENDER FLOWERS (optional, takes several minutes)
pip install pygame numpy "imageio[ffmpeg]"
python python/luminous_peonies.py --scale 1 --export social
Output: video/luminous_peonies.mp4. Rename it to peonies.mp4 and put it in assets/.
