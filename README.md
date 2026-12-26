# Amnuay Silpa School, a student's version

A homepage and a 3D campus tour for Amnuay Silpa School in Phaya Thai, Bangkok, in English and Thai.
Student project, not an official school website.

    npm install
    npm run dev      # work on it
    npm test         # checks the spring maths
    npm run build    # makes dist/

| | Homepage `/` | Tour `/tour` |
|---|---|---|
| Words, dates, news, links | `src/school.js` | `src/data.js` (photos go in `public/photos/`) |
| Layout | `index.html`, `src/home.css` | `tour.html`, `src/style.css` |
| Behaviour | `src/home.js` | `src/main.js` |

Shared: buildings in `src/campus.js`, light and camera in `src/stage.js`, colours in `src/base.css`.

News and dates are typed in by hand, so they need updating. The Open Day block hides itself once its date has passed.

Building shapes start from [OpenStreetMap](https://www.openstreetmap.org/copyright) (© contributors, ODbL), corrected with the student's own map.
Stops marked `check: true` in `data.js` are real rooms, but which building they are in is a guess.
