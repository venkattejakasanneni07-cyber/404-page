/**
 * Story data, diary entries, Page Finder index, Recycle Bin files,
 * and Disk 404 collectible metadata for "Insert Disk 404".
 */

export const DESK_MEMORY_PHOTO = '/src/assets/images/rohan_desk_1999_1795960328242.jpg';

export const DISK_PIECES = [
  {
    id: 'piece-rain',
    number: 1,
    sectorCode: 'SECTOR A · BUFFER',
    name: 'Disk Piece 1 — Rain Buffer Sector',
    sourceApp: 'Letter Rain',
    hint: 'Play Letter Rain and score at least 120 points, or catch the glowing amber [DISK] tile that drops mid-game.',
    foundSummary: 'Recovered from the Letter Rain memory buffer after the October power surge.'
  },
  {
    id: 'piece-finder',
    number: 2,
    sectorCode: 'SECTOR B · ADDRESS',
    name: 'Disk Piece 2 — Terrace Homepage Index',
    sourceApp: 'Page Finder',
    hint: 'Check Rohan’s Diary or Recycle Bin history for the missing page name, then search for it in Page Finder.',
    foundSummary: 'Recovered from the orphaned local path /terrace1999.html using Page Finder.'
  },
  {
    id: 'piece-recycle',
    number: 3,
    sectorCode: 'SECTOR C · FAREWELL',
    name: 'Disk Piece 3 — Decrypted Farewell Draft',
    sourceApp: 'Recycle Bin',
    hint: 'Inspect the deleted files in Recycle Bin and unlock farewell_draft.enc using the 4-digit year clue.',
    foundSummary: 'Recovered by decrypting farewell_draft.enc inside the Recycle Bin.'
  }
];

export const DIARY_ENTRIES = [
  {
    id: 'entry-1',
    number: 1,
    date: 'October 14, 1999 · 9:15 PM',
    title: 'Before the Train to Mumbai',
    paragraphs: [
      'Aai finally packed my steel trunk today. Only ten days left until I leave for the engineering hostel, and the upstairs study already feels too quiet.',
      'Papa got this second-hand Pentium II monitor last summer so I could learn HTML and C. I spent all evening listening to the ceiling fan click at speed 3 while writing a small surprise webpage for you before I go.',
      'If you ever turn this computer on after I leave, do not panic if it acts strange. The MSEB power cuts have been brutal every evening this week.'
    ],
    clue: 'Note in margin: "Remember to back up the homepage onto the blue floppy labeled DISK 404."'
  },
  {
    id: 'entry-2',
    number: 2,
    date: 'October 17, 1999 · 10:08 PM',
    title: 'Letter Rain & the Sticky Keyboard',
    paragraphs: [
      'I coded a small typing game called Letter Rain so you could practice without staring at boring typing-tutor charts. The spacebar still sticks a little if you press it on the left corner.',
      'Tonight the tube light flickered twice while I was saving my webpage and testing Letter Rain at the same time. Half the floppy write buffer dumped straight into the game’s score routine!',
      'I checked the crash dump: the missing disk piece still floats out inside Letter Rain if someone scores 120 points—or catches the amber [DISK] sector letter when it falls.'
    ],
    clue: 'Clue for Disk Piece 1: Play Letter Rain and reach 120 points, or catch the amber [DISK] tile.'
  },
  {
    id: 'entry-3',
    number: 3,
    date: 'October 19, 1999 · 8:50 PM',
    title: 'Monsoon Chai on the Terrace',
    paragraphs: [
      'Late October rain caught us by surprise. We took two steel tumblers of ginger chai up to the terrace and watched the streetlights reflect on wet tar.',
      'I scanned the Kodak print of this wooden desk and named my secret homepage after tonight: terrace1999. If the browser ever throws a 404 error, the Page Finder utility can still locate the raw sector on disk.',
      'Funny how a whole year of evenings can fit inside one 1.44 MB floppy.'
    ],
    clue: 'Clue for Disk Piece 2: Open Page Finder and search for "terrace1999".'
  },
  {
    id: 'entry-4',
    number: 4,
    date: 'October 21, 1999 · 11:20 PM',
    title: 'Why I Hid the Last Draft',
    paragraphs: [
      'I tried writing a proper goodbye letter in Notepad, felt silly halfway through, and dragged it straight into the Recycle Bin as farewell_draft.enc.',
      'Just in case someone snoops before I board the Deccan Queen train, I locked that deleted file with a 4-digit passkey: the year written on the wall calendar right above this desk—1999.',
      'If you find it, restore it. I meant every word I wrote.'
    ],
    clue: 'Clue for Disk Piece 3: Open Recycle Bin, select farewell_draft.enc, and enter passkey 1999.'
  },
  {
    id: 'entry-5',
    number: 5,
    date: 'October 23, 1999 · 10:41 PM',
    title: 'Power Cut Mid-Save',
    paragraphs: [
      'The UPS beeped once and died right at 67% copy progress. The monitor blinked black, the street went silent, and my floppy split across three corners of the hard drive.',
      'My train is at 6:30 AM tomorrow. I am out of time to rebuild Disk 404 myself, so I am leaving the clues right here on the desktop.',
      'Collect all three disk pieces—from Letter Rain, Page Finder, and Recycle Bin—then open Disk 404. The missing page is waiting for you.'
    ],
    clue: 'Goal: Collect all 3 Disk Pieces and open Disk 404 on the desktop.'
  },
  {
    id: 'entry-6',
    number: 6,
    date: 'Restored Epilogue · Disk 404 Complete',
    title: 'P.S. From Hostel Room 204',
    locked: true,
    paragraphs: [
      'You actually pieced it all back together. I knew you would not close the browser at the first 404 screen.',
      'Keep the study desk warm for me. Play Letter Rain whenever it rains outside, leave the table lamp on when you study late, and never let anyone tell you old computers cannot hold real memories.',
      'See you during Diwali holidays. Save me the corner seat by the window. — Rohan Bhaiya'
    ],
    clue: 'All 3 Disk 404 sectors restored. Memory archive complete.'
  }
];

export const PAGE_FINDER_ENTRIES = [
  {
    keys: ['terrace1999', 'terrace', 'terrace1999.html', '/terrace1999'],
    title: 'terrace1999.html (Fragmented Sector Found)',
    path: 'C:\\ROHAN\\HOMEPAGE\\TERRACE1999.HTML',
    status: 'RECOVERABLE SECTOR B',
    body: 'Match confirmed! This is the missing page Rohan tried to save during the October 23 power cut. The HTML header is intact, and Sector B of Disk 404 is attached right here.',
    grantsPiece: 'piece-finder'
  },
  {
    keys: ['monsoon', 'rain', 'pune'],
    title: 'monsoon_notes.txt',
    path: 'C:\\ROHAN\\NOTES\\MONSOON_NOTES.TXT',
    status: 'ARCHIVE MATCH',
    body: 'A short memo from October 19: "The best chai tastes like wet earth and ginger. Named the homepage file terrace1999 so I never forget this roof." Try searching for terrace1999 directly.'
  },
  {
    keys: ['404', 'error', 'requested-page', '/requested-page', 'missing'],
    title: 'HTTP_404_LOG.TXT',
    path: 'C:\\LOCALHOST\\LOGS\\HTTP_404_LOG.TXT',
    status: 'DIAGNOSTIC LOG',
    body: 'The requested page returned 404 because Disk 404 lost three sectors during a 10:41 PM UPS shutdown. Check Rohan’s Diary for the exact homepage filename saved before the outage.'
  },
  {
    keys: ['rohan', 'cousin', 'bhaiya'],
    title: 'USER_PROFILE.INI',
    path: 'C:\\WINDOWS\\PROFILES\\ROHAN\\USER_PROFILE.INI',
    status: 'PROFILE FOUND',
    body: 'Owner: Rohan Sharma · Study Desk, Upstairs Room, Pune. Last login: Oct 23, 1999 at 10:41 PM. Favorite bookmark: terrace1999.'
  },
  {
    keys: ['home', 'index', 'index.html', 'homepage'],
    title: 'index_draft_v2.html (Broken Symlink)',
    path: 'C:\\ROHAN\\HOMEPAGE\\INDEX_DRAFT_V2.HTML',
    status: 'REDIRECT HINT',
    body: 'This old draft redirects to a renamed file: "Moved final time capsule to terrace1999." Search for terrace1999 to inspect the live sector.'
  },
  {
    keys: ['chai', 'tea', 'lamp', 'desk'],
    title: 'desk_inventory.txt',
    path: 'C:\\ROHAN\\NOTES\\DESK_INVENTORY.TXT',
    status: 'LOCAL FILE',
    body: 'On the teak desk: 1 steel tumbler of adrak chai, 1 tungsten brass lamp, 7 floppy disks, 1 spiral notebook, and a calendar flipped to October 1999.'
  },
  {
    keys: ['diary', 'journal', 'notebook'],
    title: 'DIARY.TXT Shortcut',
    path: 'C:\\DESKTOP\\DIARY.TXT',
    status: 'DESKTOP APP',
    body: 'Rohan’s Diary is right on the desktop. Entry #3 mentions the exact filename you should search here, and Entry #4 mentions the 4-digit Recycle Bin code.'
  },
  {
    keys: ['recycle', 'bin', 'trash', 'farewell', '1999'],
    title: 'RECYCLED_INDEX.DAT',
    path: 'C:\\RECYCLED\\INDEX.DAT',
    status: 'HIDDEN POINTER',
    body: 'Contains 5 deleted items, including an encrypted draft (farewell_draft.enc). The wall calendar above the desk reads October 1999.'
  },
  {
    keys: ['letter rain', 'game', 'score', 'arcade'],
    title: 'LETTER_RAIN.EXE',
    path: 'C:\\GAMES\\LETTER_RAIN.EXE',
    status: 'EXECUTABLE',
    body: 'A homemade typing arcade game by Rohan. Diagnostic warning: Disk Sector A is lodged in the high-score buffer (unlocks at 120 points or by catching the amber [DISK] tile).'
  },
  {
    keys: ['music', 'winamp', 'songs', 'playlist', 'vsnl', 'dialup'],
    title: 'DIALUP_AND_SONGS.LOG',
    path: 'C:\\ROHAN\\MEDIA\\DIALUP_AND_SONGS.LOG',
    status: 'NOSTALGIA LOG',
    body: 'VSNL 56k dial-up connected for 18 minutes before Mummy needed the landline phone. Winamp playlist archived inside Recycle Bin.'
  },
  {
    keys: ['hostel', 'train', 'mumbai', 'deccan'],
    title: 'TICKET_REMINDER.TXT',
    path: 'C:\\ROHAN\\TRAVEL\\TICKET_REMINDER.TXT',
    status: 'LOCAL FILE',
    body: 'Deccan Queen Express — Pune Junction to Mumbai CST, 06:30 AM. Coach D4, Window Seat. Do not forget steel trunk keys and floppy disks.'
  },
  {
    keys: ['secret', 'disk', 'disk 404', 'help', 'clue'],
    title: 'RECOVERY_GUIDE.TXT',
    path: 'C:\\SYSTEM\\RECOVERY_GUIDE.TXT',
    status: 'HELP FILE',
    body: 'Three Disk 404 pieces are missing: (1) Play Letter Rain, (2) Search "terrace1999" in Page Finder, (3) Unlock farewell_draft.enc in Recycle Bin with passkey 1999.'
  }
];

export const RECYCLE_BIN_FILES = [
  {
    id: 'file-todo',
    name: 'todo_before_train.txt',
    originalPath: 'C:\\ROHAN\\DESKTOP',
    size: '1.2 KB',
    deletedAt: 'Oct 22, 1999',
    encrypted: false,
    content: [
      'HOSTEL PACKING CHECKLIST',
      '------------------------',
      '[x] Iron two cotton shirts',
      '[x] Pack Casio scientific calculator',
      '[x] Borrow cassette walkman batteries',
      '[ ] Lock farewell_draft.enc with the year on our wall calendar',
      '[ ] Copy terrace1999.html onto DISK 404 before lights out',
      '',
      'Note: If the power goes out again, save the floppy first!'
    ].join('\n')
  },
  {
    id: 'file-history',
    name: 'browser_history.bak',
    originalPath: 'C:\\NETSCAPE\\CACHE',
    size: '2.8 KB',
    deletedAt: 'Oct 23, 1999',
    encrypted: false,
    content: [
      'RECENT LOCAL ADDRESSES (NETSCAPE NAVIGATOR 4.5)',
      '-----------------------------------------------',
      '21:54  http://localhost/index_draft_v2.html   [200 OK]',
      '22:12  http://localhost/terrace1999           [200 OK]',
      '22:38  http://localhost/games/letter_rain     [200 OK]',
      '22:41  http://localhost/requested-page        [404 NOT FOUND]',
      '',
      'Hint: Try searching "terrace1999" inside Page Finder.'
    ].join('\n')
  },
  {
    id: 'file-crash',
    name: 'ups_crash_log.err',
    originalPath: 'C:\\WINDOWS\\SYSTEM',
    size: '0.9 KB',
    deletedAt: 'Oct 23, 1999',
    encrypted: false,
    content: [
      'POWER MANAGEMENT EVENT LOG',
      '--------------------------',
      '22:41:02  MAINS VOLTAGE DROP DETECTED (PUNE GRID)',
      '22:41:05  SWITCHED TO BATTERY BACKUP (4% REMAINING)',
      '22:41:09  WRITE INTERRUPTED ON DRIVE A: [DISK 404]',
      '          -> SECTOR A LOST IN LETTER_RAIN MEMORY',
      '          -> SECTOR B ORPHANED IN PAGE FINDER INDEX',
      '          -> SECTOR C TRAPPED IN RECYCLE BIN (ENCRYPTED)',
      '22:41:10  SAFE SHUTDOWN FAILED.'
    ].join('\n')
  },
  {
    id: 'file-winamp',
    name: 'winamp_playlist.m3u',
    originalPath: 'C:\\MUSIC\\LATE_NIGHT',
    size: '0.6 KB',
    deletedAt: 'Oct 21, 1999',
    encrypted: false,
    content: [
      '#EXTM3U — LATE NIGHT CODING MIX (1999)',
      '01. Lucky Ali - O Sanam (128kbps).mp3',
      '02. Silk Route - Dooba Dooba.mp3',
      '03. Euphoria - Maeri (Acoustic).mp3',
      '04. Monsoon Rain on Tin Roof (Mic Recording).wav',
      '05. Dial-Up Modem Handshake (Sample).wav'
    ].join('\n')
  },
  {
    id: 'file-farewell',
    name: 'farewell_draft.enc',
    originalPath: 'C:\\ROHAN\\PRIVATE',
    size: '4.4 KB',
    deletedAt: 'Oct 23, 1999',
    encrypted: true,
    passkey: '1999',
    lockedPreview: [
      '[ENCRYPTED FILE — PASSKEY REQUIRED]',
      'Filename: farewell_draft.enc',
      'Attached Data: DISK 404 · SECTOR C',
      '',
      'Clue: Enter the 4-digit year written on the October wall calendar above Rohan’s desk (also mentioned in Diary Entry #4).'
    ].join('\n'),
    decryptedContent: [
      'DECRYPTED SUCCESSFULLY — DISK 404 SECTOR C ATTACHED',
      '---------------------------------------------------',
      'Hey little cousin,',
      '',
      'I know I act tough about leaving for college, but I am going to miss fighting over who gets the computer chair after dinner.',
      '',
      'I built this whole little digital corner so the desk never feels empty when I am away. Whenever you miss our late-night talks, switch on the lamp, boot Disk 404, and look at the terrace photo.',
      '',
      '— Rohan (Oct 23, 1999)'
    ].join('\n'),
    grantsPiece: 'piece-recycle'
  }
];
