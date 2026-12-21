/* =====================================================================
   HUDDLE SETTINGS — edit this file to change the games.
   ---------------------------------------------------------------------
   GAME 2 · GUESS THE SONG (any number of songs — one line each)
     title       Song name shown after "Got it!"
     movie       Movie name (and year) shown under the song name
     poster      Movie poster image shown after "Got it!"
                 e.g. "images/posters/01-kacchi-kali.jpg"
     song        Full song, played after a correct guess.
                 e.g. "audio/songs/song1.mp3"
     tune        OPTIONAL short clip to guess (e.g. "audio/tunes/tune1.mp3").
                 If empty, the song plays from clipStart for clipSeconds.
     clipStart   Second where the guessing clip starts inside the song.
                 Point it at an instrumental (no-lyrics) part — the intro
                 usually is, so 0 often works; check each song.
     clipSeconds How long the guessing clip plays.
     songFrom    After "Got it!", "Play song" starts here (m:ss, e.g. "0:45")
     songTo      … and stops here (m:ss). Leave "" to play to the end.
     builtin     Optional built-in carol when no song file exists:
                 deck, wewish, silent, jingle, joy, otree, hark, noel
   Drop your files into the repo with the names below and they just work.
   You can also set songs on the day from the "Set up songs" screen
   inside the game (files picked there last until the page reloads).
   ===================================================================== */
window.HUDDLE_CONFIG = {
  /* Red Nagios alert screen shown when entering the dashboard */
  alert: {
    seconds: 3,      // how long the red alert screen stays up
    siren: true      // play the siren while it's up
  },

  /* Your own songs — put the mp3 files in the repo with these names.
     If a file is missing, a built-in tune plays instead. */
  music: {
    gameBegin: "audio/game-begin.mp3",     // "Let the game begin" button (Game 1)
    gameBeginFrom: "0:00",                 //   play it from this time (m:ss) …
    gameBeginTo: "0:15",                       //   … to this time — leave "" to play to the end
    celebration: "audio/celebration.mp3"   // final "All alerts resolved" screen
  },

  riddle: {
    title: "Riddle Rumble",
    teams: ["Team 1", "Team 2", "Team 3", "Team 4", "Team 5"],   // starting teams — add or rename freely
    teamCount: 5,                                                // how many show at first
    maxTeams: 12,                                                // most teams "+ Add team" allows
    penaltySeconds: 10,                                          // added by the "+10s" hint button
    rules: [
      "Form teams — pick a team name and a captain.",
      "The host reads one riddle aloud for everyone.",
      "All team stopwatches start together the moment the riddle is read.",
      "Captain raises a hand to answer — a correct answer stops that team's stopwatch.",
      "Wrong answer? The clock keeps running, so keep thinking!",
      "Need a hint? Ask the host — it adds 10 seconds to your time.",
      "No phones, no search engines, no AI. Our monitoring will know.",
      "Fastest time wins the round. A tie goes to one sudden-death riddle."
    ]
  },

  tunes: [
    { title: "Kacchi Kali", movie: "Dhurandar",
      song: "audio/songs/01-kacchi-kali.mp3", tune: "", poster: "images/posters/01-kacchi-kali.jpg", clipStart: "0:00", clipSeconds: 8, songFrom: "0:30", songTo: "0:50" },
    { title: "Kisi Disco Mein Jaayein", movie: "Bade Miyan Chote Miyan (1998)",
      song: "audio/songs/03-kisi-disco-mein-jaayein.mp3", tune: "", poster: "images/posters/03-kisi-disco-mein-jaayein.jpg", clipStart: "0:11", clipSeconds: 10, songFrom: "0:32", songTo: "1:05" },
    { title: "Tan Tana Tan", movie: "Judwaa (1997)",
      song: "audio/songs/04-tan-tana-tan.mp3", tune: "", poster: "images/posters/04-tan-tana-tan.jpg", clipStart: "0:16", clipSeconds: 9, songFrom: "1:08", songTo: "1:35" },
    { title: "O O Jaane Jaana", movie: "Pyaar Kiya To Darna Kya (1998)",
      song: "audio/songs/05-o-o-jaane-jaana.mp3", tune: "", poster: "images/posters/05-o-o-jaane-jaana.jpg", clipStart: "1:03", clipSeconds: 7, songFrom: "1:28", songTo: "1:47" },
    { title: "Hum Dono Hain Alag Alag", movie: "Main Khiladi Tu Anari (1994)",
      song: "audio/songs/06-hum-dono-hain-alag-alag.mp3", tune: "", poster: "images/posters/06-hum-dono-hain-alag-alag.jpg", clipStart: "0:12", clipSeconds: 8, songFrom: "1:40", songTo: "2:00" },
    { title: "Chunari Chunari", movie: "Biwi No. 1 (1999)",
      song: "audio/songs/07-chunari-chunari.mp3", tune: "", poster: "images/posters/07-chunari-chunari.jpg", clipStart: "0:00", clipSeconds: 11, songFrom: "0:30", songTo: "0:50" },
    { title: "Badtameez Dil", movie: "Yeh Jawaani Hai Deewani (2013)",
      song: "audio/songs/08-badtameez-dil.mp3", tune: "", poster: "images/posters/08-badtameez-dil.jpg", clipStart: "0:00", clipSeconds: 9, songFrom: "0:35", songTo: "0:50" },
    { title: "Rock On!!", movie: "Rock On!! (2008)",
      song: "audio/songs/09-rock-on.mp3", tune: "", poster: "images/posters/09-rock-on.jpg", clipStart: "0:01", clipSeconds: 11, songFrom: "0:36", songTo: "0:54" },
    { title: "Kajra Re", movie: "Bunty Aur Babli (2005)",
      song: "audio/songs/10-kajra-re.mp3", tune: "", poster: "images/posters/10-kajra-re.jpg", clipStart: "0:37", clipSeconds: 12, songFrom: "1:03", songTo: "1:23" }
  ]
};
