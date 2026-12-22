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
    gameBegin: "game-begin.mp3",     // "Let the game begin" button (Game 1)
    gameBeginFrom: "0:00",                 //   play it from this time (m:ss) …
    gameBeginTo: "0:15",                       //   … to this time — leave "" to play to the end
    celebration: "celebration.mp3"   // final "All alerts resolved" screen
  },

  riddle: {
    title: "Riddle Rumble",
    teams: ["T-1", "T-2", "T-3", "T-4", "T-5"],   // starting teams — add or rename freely
    teamCount: 5,                                                // how many show at first
    maxTeams: 12,                                                // most teams "+ Add team" allows
    penaltySeconds: 10,                                          // added by the "+10s" hint button
    rules: [
      "Captain only: each team picks a captain. Only the captain gives answers to the volunteer; the whole team can discuss.",
      "3 chances: each question gives 3 chances. After a correct answer, or after 3 wrong ones, the volunteer then handsout next question.",
      "Final riddle: Q5 is given only after Q1 to Q4 are done. Combine the letters, find the word, then find the item.",
      "Winning: the first team to bring the correct item to the host wins.",
      "Fair play: no peeking at other teams' sheets, and the host's decision is final."
    ]
  },

  tunes: [
    { title: "Dhating Nacch", movie: "Phata Poster Nikhla Hero",
      song: "audio/songs/Dhating Naach - Pritam.mp3", tune: "", poster: "images/posters/phata-poster.jpg", clipStart: "0:00", clipSeconds: 10, songFrom: "0:51", songTo: "1:05" },
    { title: "Kacchi Kali", movie: "Dhurandar",
      song: "audio/songs/01-kacchi-kali.mp3", tune: "", poster: "images/posters/01-kacchi-kali.jpg", clipStart: "0:44", clipSeconds: 8, songFrom: "1:24", songTo: "1:36" },
	{ title: "JUST CHILL", movie: "Maine Pyaar Kyun Kiya",
      song: "audio/songs/JUST CHILL - Sonu Nigam.mp3", tune: "", poster: "images/posters/Maine-Pyaar.jpg", clipStart: "0:00", clipSeconds: 12, songFrom: "1:48", songTo: "2:00" },  
    { title: "Kisi Disco Mein Jaayein", movie: "Bade Miyan Chote Miyan (1998)",
      song: "audio/songs/03-kisi-disco-mein-jaayein.mp3", tune: "", poster: "images/posters/03-kisi-disco-mein-jaayein.jpg", clipStart: "0:11", clipSeconds: 10, songFrom: "0:32", songTo: "1:05" },
	{ title: "Subha Hone Na De", movie: "Desi Boyz",
      song: "audio/songs/Subha Hone Na De - Pritam.mp3", tune: "", poster: "images/posters/desi.jpeg", clipStart: "0:00", clipSeconds: 06, songFrom: "0:55", songTo: "1:05" },  
    { title: "Tan Tana Tan", movie: "Judwaa (1997)",
      song: "04-tan-tana-tan.mp3", tune: "", poster: "images/posters/04-tan-tana-tan.jpg", clipStart: "0:16", clipSeconds: 9, songFrom: "1:18", songTo: "1:35" },
	{ title: "Let's Nacho", movie: "Kapoor & Sons",
      song: "audio/songs/Let's Nacho - Nucleya.mp3", tune: "", poster: "images/posters/kapoor-and-sons.jpg", clipStart: "0:00", clipSeconds: 10, songFrom: "1:04", songTo: "1:15" },  
    { title: "O O Jaane Jaana", movie: "Pyaar Kiya To Darna Kya (1998)",
      song: "audio/songs/05-o-o-jaane-jaana.mp3", tune: "", poster: "images/posters/05-o-o-jaane-jaana.jpg", clipStart: "1:03", clipSeconds: 7, songFrom: "1:28", songTo: "1:47" },
    { title: "Hum Dono Hain Alag Alag", movie: "Main Khiladi Tu Anari (1994)",
      song: "06-hum-dono-hain-alag-alag.mp3", tune: "", poster: "images/posters/06-hum-dono-hain-alag-alag.jpg", clipStart: "0:12", clipSeconds: 8, songFrom: "1:40", songTo: "2:00" },
    { title: "Chunari Chunari", movie: "Biwi No. 1 (1999)",
      song: "07-chunari-chunari.mp3", tune: "", poster: "images/posters/07-chunari-chunari.jpg", clipStart: "0:00", clipSeconds: 11, songFrom: "0:30", songTo: "0:50" },
    { title: "Badtameez Dil", movie: "Yeh Jawaani Hai Deewani (2013)",
      song: "08-badtameez-dil.mp3", tune: "", poster: "images/posters/08-badtameez-dil.jpg", clipStart: "0:00", clipSeconds: 9, songFrom: "0:35", songTo: "0:50" },
    { title: "Rock On!!", movie: "Rock On!! (2008)",
      song: "09-rock-on.mp3", tune: "", poster: "images/posters/09-rock-on.jpg", clipStart: "0:01", clipSeconds: 11, songFrom: "0:36", songTo: "0:54" },
    { title: "Kajra Re", movie: "Bunty Aur Babli (2005)",
      song: "10-kajra-re.mp3", tune: "", poster: "images/posters/10-kajra-re.jpg", clipStart: "0:37", clipSeconds: 12, songFrom: "1:03", songTo: "1:23" }
  ]
};
