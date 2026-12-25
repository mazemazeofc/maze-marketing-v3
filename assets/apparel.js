/* Koleksi T-Shirt, disalin dari apparel.js versi publish (V.2) supaya tampilan dan isinya sama.
 * Yang berbeda dari V.2: tanpa banner atas (Presentasi di samping pencarian), jalur gambar relatif, mode terang/gelap mengikuti aplikasi, dan unduhan tetap jalan dari file://. */
(function () {
'use strict';
const DATA={
 "items": [
  {
   "id": 1,
   "name": "Design 1",
   "art": "Tshirt Design/Grafiti Ceria dan Sofa Labirin.png",
   "variants": {
    "BLACK": {
     "Mockup": "Supplement/Design01/BLACK/Mockup.webp",
     "Talent": "Supplement/Design01/BLACK/Talent.webp",
     "Split": "Supplement/Design01/BLACK/Split.webp"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Grafiti_Ceria_dan_Sofa_Labirin_3 (1).png",
     "Split": "Mockup/PUTIH/Grafiti_Ceria_dan_Sofa_Labirin_3 (2).png",
     "Mockup": "Mockup/PUTIH/Grafiti_Ceria_dan_Sofa_Labirin_3.png"
    }
   }
  },
  {
   "id": 2,
   "name": "Design 2",
   "art": "Tshirt Design/Kolase Pop Art Maze Maze Berwarna Cerah.png",
   "variants": {
    "BLACK": {
     "Mockup": "Supplement/Design02/BLACK/Mockup.webp",
     "Talent": "Supplement/Design02/BLACK/Talent.webp",
     "Split": "Supplement/Design02/BLACK/Split.webp"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Kolase_Pop_Art_Maze_Maze_Berwa_4 (1).png",
     "Mockup": "Mockup/PUTIH/Kolase_Pop_Art_Maze_Maze_Berwa_4.png",
     "Split": "Derived/Design02/PUTIH/Split_composite.webp"
    }
   }
  },
  {
   "id": 3,
   "name": "Design 3",
   "art": "Tshirt Design/Kolase Retro Musik MazeMaze.png",
   "variants": {
    "BLACK": {
     "Mockup": "Supplement/Design03/BLACK/Mockup.webp",
     "Talent": "Supplement/Design03/BLACK/Talent.webp",
     "Split": "Supplement/Design03/BLACK/Split.webp"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Kolase_Retro_Musik_MazeMaze_2 (1).png",
     "Split": "Mockup/PUTIH/Kolase_Retro_Musik_MazeMaze_2 (2).png",
     "Mockup": "Mockup/PUTIH/Kolase_Retro_Musik_MazeMaze_2.png"
    }
   }
  },
  {
   "id": 4,
   "name": "Design 4",
   "art": "Tshirt Design/Kolase Tropis Neon Bergaya Komik2.png",
   "variants": {
    "BLACK": {
     "Mockup": "Supplement/Design04/BLACK/Mockup.webp",
     "Talent": "Supplement/Design04/BLACK/Talent.webp",
     "Split": "Supplement/Design04/BLACK/Split.webp"
    },
    "PUTIH": {
     "Mockup": "Mockup/PUTIH/Kolase_Tropis_Neon_Bergaya_Kom_1 (3).png",
     "Talent": "Mockup/PUTIH/Kolase_Tropis_Neon_Bergaya_Kom_1 (4).png",
     "Split": "Mockup/PUTIH/Kolase_Tropis_Neon_Bergaya_Kom_1 (5).png"
    }
   }
  },
  {
   "id": 5,
   "name": "Design 5",
   "art": "Tshirt Design/Malam Neon Nusantara_ Menuju Hari Esok.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Malam_Neon_Nusantara_Menuju_Ha_16 (1).png",
     "Split": "Mockup/BLACK/Malam_Neon_Nusantara_Menuju_Ha_16 (2).png",
     "Mockup": "Mockup/BLACK/Malam_Neon_Nusantara_Menuju_Ha_16.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Malam_Neon_Nusantara_Menuju_Ha_16 (1).png",
     "Split": "Mockup/PUTIH/Malam_Neon_Nusantara_Menuju_Ha_16 (2).png",
     "Mockup": "Mockup/PUTIH/Malam_Neon_Nusantara_Menuju_Ha_16.png"
    }
   }
  },
  {
   "id": 6,
   "name": "Design 6",
   "art": "Tshirt Design/Matahari Terbenam Retro di Pantai.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Matahari_Terbenam_Retro_di_Pan_15 (1).png",
     "Split": "Mockup/BLACK/Matahari_Terbenam_Retro_di_Pan_15 (2).png",
     "Mockup": "Mockup/BLACK/Matahari_Terbenam_Retro_di_Pan_15.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Matahari_Terbenam_Retro_di_Pan_15 (1).png",
     "Split": "Mockup/PUTIH/Matahari_Terbenam_Retro_di_Pan_15 (2).png",
     "Mockup": "Mockup/PUTIH/Matahari_Terbenam_Retro_di_Pan_15.png"
    }
   }
  },
  {
   "id": 7,
   "name": "Design 7",
   "art": "Tshirt Design/MazeMaze_ Esok Akan Baik-baik Saja.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/MazeMaze_Esok_Akan_Baik-baik_S_14 (1).png",
     "Split": "Mockup/BLACK/MazeMaze_Esok_Akan_Baik-baik_S_14 (2).png",
     "Mockup": "Mockup/BLACK/MazeMaze_Esok_Akan_Baik-baik_S_14.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/MazeMaze_Esok_Akan_Baik-baik_S_14 (1).png",
     "Split": "Mockup/PUTIH/MazeMaze_Esok_Akan_Baik-baik_S_14 (2).png",
     "Mockup": "Mockup/PUTIH/MazeMaze_Esok_Akan_Baik-baik_S_14.png"
    }
   }
  },
  {
   "id": 8,
   "name": "Design 8",
   "art": "Tshirt Design/MazeMaze_ Senja Neon Miami Retro.png",
   "variants": {
    "BLACK": {
     "Split": "Mockup/BLACK/MazeMaze_Senja_Neon_Miami_Retr_13 (1).png",
     "Talent": "Mockup/BLACK/MazeMaze_Senja_Neon_Miami_Retr_13.png",
     "Mockup": "Supplement/Design08/MazeMaze_Senja_Neon_Miami_Retr_1.webp"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/MazeMaze_Senja_Neon_Miami_Retr_13 (1).png",
     "Split": "Mockup/PUTIH/MazeMaze_Senja_Neon_Miami_Retr_13 (2).png",
     "Mockup": "Mockup/PUTIH/MazeMaze_Senja_Neon_Miami_Retr_13.png"
    }
   }
  },
  {
   "id": 9,
   "name": "Design 9",
   "art": "Tshirt Design/MazeMaze_ Senyum di Labirin Retro.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/MazeMaze_Senyum_di_Labirin_Ret_12 (1).png",
     "Split": "Mockup/BLACK/MazeMaze_Senyum_di_Labirin_Ret_12 (2).png",
     "Mockup": "Mockup/BLACK/MazeMaze_Senyum_di_Labirin_Ret_12.png"
    },
    "PUTIH": {
     "Mockup": "Supplement/Design09/PUTIH/Mockup.webp",
     "Talent": "Supplement/Design09/PUTIH/Talent.webp",
     "Split": "Supplement/Design09/PUTIH/Split.webp"
    }
   }
  },
  {
   "id": 10,
   "name": "Design 10",
   "art": "Tshirt Design/Petualangan Senja Bali Bergaya Retro.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Petualangan_Senja_Bali_Bergaya_11 (1).png",
     "Split": "Mockup/BLACK/Petualangan_Senja_Bali_Bergaya_11 (2).png",
     "Mockup": "Mockup/BLACK/Petualangan_Senja_Bali_Bergaya_11.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Petualangan_Senja_Bali_Bergaya_11 (1).png",
     "Mockup": "Mockup/PUTIH/Petualangan_Senja_Bali_Bergaya_11.png",
     "Split": "Derived/Design10/PUTIH/Split_composite.webp"
    }
   }
  },
  {
   "id": 11,
   "name": "Design 11",
   "art": "Tshirt Design/Poster Disco Neon MAZEMAZE dengan Botol Whisky Tersembunyi.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Poster_Disco_Neon_MAZEMAZE_den_10 (1).png",
     "Split": "Mockup/BLACK/Poster_Disco_Neon_MAZEMAZE_den_10 (2).png",
     "Mockup": "Mockup/BLACK/Poster_Disco_Neon_MAZEMAZE_den_10.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Poster_Disco_Neon_MAZEMAZE_den_10 (1).png",
     "Split": "Mockup/PUTIH/Poster_Disco_Neon_MAZEMAZE_den_10 (2).png",
     "Mockup": "Mockup/PUTIH/Poster_Disco_Neon_MAZEMAZE_den_10.png"
    }
   }
  },
  {
   "id": 12,
   "name": "Design 12",
   "art": "Tshirt Design/Poster Grafiti Botol Whisky Maze Maze.png",
   "variants": {
    "BLACK": {
     "Mockup": "Supplement/Design12/BLACK/Mockup.webp",
     "Talent": "Supplement/Design12/BLACK/Talent.webp",
     "Split": "Supplement/Design12/BLACK/Split.webp"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Poster_Grafiti_Botol_Whisky_Ma_9 (1).png",
     "Split": "Mockup/PUTIH/Poster_Grafiti_Botol_Whisky_Ma_9 (2).png",
     "Mockup": "Mockup/PUTIH/Poster_Grafiti_Botol_Whisky_Ma_9.png"
    }
   }
  },
  {
   "id": 13,
   "name": "Design 13",
   "art": "Tshirt Design/Poster Grunge “Okay” Berwarna-warni.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Poster_Grunge_Okay_Berwarna-wa_8 (1).png",
     "Split": "Mockup/BLACK/Poster_Grunge_Okay_Berwarna-wa_8 (2).png",
     "Mockup": "Mockup/BLACK/Poster_Grunge_Okay_Berwarna-wa_8.png"
    },
    "PUTIH": {
     "Split": "Mockup/PUTIH/Poster_Grunge_Okay_Berwarna-wa_8 (1).png",
     "Talent": "Mockup/PUTIH/Poster_Grunge_Okay_Berwarna-wa_8.png",
     "Mockup": "Derived/Design13/PUTIH/Mockup_crop.webp"
    }
   }
  },
  {
   "id": 14,
   "name": "Design 14",
   "art": "Tshirt Design/Poster Retro Indonesia_ Skuter dan Monumen.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Poster_Retro_Indonesia_Skuter__7 (1).png",
     "Split": "Mockup/BLACK/Poster_Retro_Indonesia_Skuter__7 (2).png",
     "Mockup": "Mockup/BLACK/Poster_Retro_Indonesia_Skuter__7.png"
    },
    "PUTIH": {
     "Mockup": "Mockup/PUTIH/Poster_Retro_Indonesia_Skuter__7.png",
     "Talent": "Supplement/Design14/PUTIH/Talent.webp",
     "Split": "Supplement/Design14/PUTIH/Split.webp"
    }
   }
  },
  {
   "id": 15,
   "name": "Design 15",
   "art": "Tshirt Design/Poster Skateboarder MazeMaze Saat Senja.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Poster_Skateboarder_MazeMaze_S_6 (1).png",
     "Split": "Mockup/BLACK/Poster_Skateboarder_MazeMaze_S_6 (2).png",
     "Mockup": "Mockup/BLACK/Poster_Skateboarder_MazeMaze_S_6.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Poster_Skateboarder_MazeMaze_S_6 (1).png",
     "Split": "Mockup/PUTIH/Poster_Skateboarder_MazeMaze_S_6 (2).png",
     "Mockup": "Mockup/PUTIH/Poster_Skateboarder_MazeMaze_S_6.png"
    }
   }
  },
  {
   "id": 16,
   "name": "Design 16",
   "art": "Tshirt Design/Poster Tipografi Graffiti MAZE MAZE.png",
   "variants": {
    "BLACK": {
     "Split": "Mockup/BLACK/Poster_Tipografi_Graffiti_MAZE_5.png",
     "Talent": "Supplement/Design16/Poster_Tipografi_Graffiti_MAZE_1 (1).webp",
     "Mockup": "Supplement/Design16/Poster_Tipografi_Graffiti_MAZE_1.webp"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Poster_Tipografi_Graffiti_MAZE_5 (1).png",
     "Split": "Mockup/PUTIH/Poster_Tipografi_Graffiti_MAZE_5 (2).png",
     "Mockup": "Mockup/PUTIH/Poster_Tipografi_Graffiti_MAZE_5.png"
    }
   }
  },
  {
   "id": 17,
   "name": "Design 17",
   "art": "Tshirt Design/Poster Tipografi Psikedelik Retro Gaya 60-an.png",
   "variants": {
    "BLACK": {
     "Mockup": "Mockup/BLACK/Poster_Tipografi_Psikedelik_Re_4.png",
     "Talent": "Supplement/Design17/BLACK/Talent.webp",
     "Split": "Supplement/Design17/BLACK/Split.webp"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Poster_Tipografi_Psikedelik_Re_4 (1).png",
     "Split": "Mockup/PUTIH/Poster_Tipografi_Psikedelik_Re_4 (2).png",
     "Mockup": "Mockup/PUTIH/Poster_Tipografi_Psikedelik_Re_4.png"
    }
   }
  },
  {
   "id": 18,
   "name": "Design 18",
   "art": "Tshirt Design/Ruang Santai Retro MazeMaze.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Ruang_Santai_Retro_MazeMaze_3 (1).png",
     "Split": "Mockup/BLACK/Ruang_Santai_Retro_MazeMaze_3 (2).png",
     "Mockup": "Mockup/BLACK/Ruang_Santai_Retro_MazeMaze_3.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Ruang_Santai_Retro_MazeMaze_3 (1).png",
     "Split": "Mockup/PUTIH/Ruang_Santai_Retro_MazeMaze_3 (2).png",
     "Mockup": "Mockup/PUTIH/Ruang_Santai_Retro_MazeMaze_3.png"
    }
   }
  },
  {
   "id": 19,
   "name": "Design 19",
   "art": "Tshirt Design/Sneaker Retro di Tengah Dunia Neon.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Sneaker_Retro_di_Tengah_Dunia__2 (1).png",
     "Split": "Mockup/BLACK/Sneaker_Retro_di_Tengah_Dunia__2 (2).png",
     "Mockup": "Mockup/BLACK/Sneaker_Retro_di_Tengah_Dunia__2.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Sneaker_Retro_di_Tengah_Dunia__2 (1).png",
     "Split": "Mockup/PUTIH/Sneaker_Retro_di_Tengah_Dunia__2 (2).png",
     "Mockup": "Mockup/PUTIH/Sneaker_Retro_di_Tengah_Dunia__2.png"
    }
   }
  },
  {
   "id": 20,
   "name": "Design 20",
   "art": "Tshirt Design/Sofa Labirin_ Besok Akan Baik-Baik Saja.png",
   "variants": {
    "BLACK": {
     "Talent": "Mockup/BLACK/Sofa_Labirin_Besok_Akan_Baik-B_1 (1).png",
     "Split": "Mockup/BLACK/Sofa_Labirin_Besok_Akan_Baik-B_1 (2).png",
     "Mockup": "Mockup/BLACK/Sofa_Labirin_Besok_Akan_Baik-B_1.png"
    },
    "PUTIH": {
     "Talent": "Mockup/PUTIH/Sofa_Labirin_Besok_Akan_Baik-B_1 (1).png",
     "Split": "Mockup/PUTIH/Sofa_Labirin_Besok_Akan_Baik-B_1 (2).png",
     "Mockup": "Mockup/PUTIH/Sofa_Labirin_Besok_Akan_Baik-B_1.png"
    }
   }
  }
 ],
 "refs": [
  "Ref Tshirt/Boss Typo.jpeg",
  "Ref Tshirt/Everything will be okay.jpeg",
  "Ref Tshirt/Have A nice day.jpeg",
  "Ref Tshirt/Music makes life better.jpeg",
  "Ref Tshirt/Nostalgia.jpeg",
  "Ref Tshirt/skateboy.jpeg",
  "Ref Tshirt/sunshine state of mind.jpeg"
 ],
 "previews": {
  "Mockup/BLACK/Malam_Neon_Nusantara_Menuju_Ha_16 (1).png": "media/apparel-1.webp",
  "Mockup/BLACK/Malam_Neon_Nusantara_Menuju_Ha_16 (2).png": "media/apparel-2.webp",
  "Mockup/BLACK/Malam_Neon_Nusantara_Menuju_Ha_16.png": "media/apparel-3.webp",
  "Mockup/BLACK/Matahari_Terbenam_Retro_di_Pan_15 (1).png": "media/apparel-4.webp",
  "Mockup/BLACK/Matahari_Terbenam_Retro_di_Pan_15 (2).png": "media/apparel-5.webp",
  "Mockup/BLACK/Matahari_Terbenam_Retro_di_Pan_15.png": "media/apparel-6.webp",
  "Mockup/BLACK/MazeMaze_Esok_Akan_Baik-baik_S_14 (1).png": "media/apparel-7.webp",
  "Mockup/BLACK/MazeMaze_Esok_Akan_Baik-baik_S_14 (2).png": "media/apparel-8.webp",
  "Mockup/BLACK/MazeMaze_Esok_Akan_Baik-baik_S_14.png": "media/apparel-9.webp",
  "Mockup/BLACK/MazeMaze_Senja_Neon_Miami_Retr_13 (1).png": "media/apparel-10.webp",
  "Mockup/BLACK/MazeMaze_Senja_Neon_Miami_Retr_13.png": "media/apparel-11.webp",
  "Mockup/BLACK/MazeMaze_Senyum_di_Labirin_Ret_12 (1).png": "media/apparel-12.webp",
  "Mockup/BLACK/MazeMaze_Senyum_di_Labirin_Ret_12 (2).png": "media/apparel-13.webp",
  "Mockup/BLACK/MazeMaze_Senyum_di_Labirin_Ret_12.png": "media/apparel-14.webp",
  "Mockup/BLACK/Petualangan_Senja_Bali_Bergaya_11 (1).png": "media/apparel-15.webp",
  "Mockup/BLACK/Petualangan_Senja_Bali_Bergaya_11 (2).png": "media/apparel-16.webp",
  "Mockup/BLACK/Petualangan_Senja_Bali_Bergaya_11.png": "media/apparel-17.webp",
  "Mockup/BLACK/Poster_Disco_Neon_MAZEMAZE_den_10 (1).png": "media/apparel-18.webp",
  "Mockup/BLACK/Poster_Disco_Neon_MAZEMAZE_den_10 (2).png": "media/apparel-19.webp",
  "Mockup/BLACK/Poster_Disco_Neon_MAZEMAZE_den_10.png": "media/apparel-20.webp",
  "Mockup/BLACK/Poster_Grunge_Okay_Berwarna-wa_8 (1).png": "media/apparel-21.webp",
  "Mockup/BLACK/Poster_Grunge_Okay_Berwarna-wa_8 (2).png": "media/apparel-22.webp",
  "Mockup/BLACK/Poster_Grunge_Okay_Berwarna-wa_8.png": "media/apparel-23.webp",
  "Mockup/BLACK/Poster_Retro_Indonesia_Skuter__7 (1).png": "media/apparel-24.webp",
  "Mockup/BLACK/Poster_Retro_Indonesia_Skuter__7 (2).png": "media/apparel-25.webp",
  "Mockup/BLACK/Poster_Retro_Indonesia_Skuter__7.png": "media/apparel-26.webp",
  "Mockup/BLACK/Poster_Skateboarder_MazeMaze_S_6 (1).png": "media/apparel-27.webp",
  "Mockup/BLACK/Poster_Skateboarder_MazeMaze_S_6 (2).png": "media/apparel-28.webp",
  "Mockup/BLACK/Poster_Skateboarder_MazeMaze_S_6.png": "media/apparel-29.webp",
  "Mockup/BLACK/Poster_Tipografi_Graffiti_MAZE_5.png": "media/apparel-30.webp",
  "Mockup/BLACK/Poster_Tipografi_Psikedelik_Re_4.png": "media/apparel-31.webp",
  "Mockup/BLACK/Ruang_Santai_Retro_MazeMaze_3 (1).png": "media/apparel-32.webp",
  "Mockup/BLACK/Ruang_Santai_Retro_MazeMaze_3 (2).png": "media/apparel-33.webp",
  "Mockup/BLACK/Ruang_Santai_Retro_MazeMaze_3.png": "media/apparel-34.webp",
  "Mockup/BLACK/Sneaker_Retro_di_Tengah_Dunia__2 (1).png": "media/apparel-35.webp",
  "Mockup/BLACK/Sneaker_Retro_di_Tengah_Dunia__2 (2).png": "media/apparel-36.webp",
  "Mockup/BLACK/Sneaker_Retro_di_Tengah_Dunia__2.png": "media/apparel-37.webp",
  "Mockup/BLACK/Sofa_Labirin_Besok_Akan_Baik-B_1 (1).png": "media/apparel-38.webp",
  "Mockup/BLACK/Sofa_Labirin_Besok_Akan_Baik-B_1 (2).png": "media/apparel-39.webp",
  "Mockup/BLACK/Sofa_Labirin_Besok_Akan_Baik-B_1.png": "media/apparel-40.webp",
  "Mockup/PUTIH/Grafiti_Ceria_dan_Sofa_Labirin_3 (1).png": "media/apparel-41.webp",
  "Mockup/PUTIH/Grafiti_Ceria_dan_Sofa_Labirin_3 (2).png": "media/apparel-42.webp",
  "Mockup/PUTIH/Grafiti_Ceria_dan_Sofa_Labirin_3.png": "media/apparel-43.webp",
  "Mockup/PUTIH/Kolase_Pop_Art_Maze_Maze_Berwa_4 (1).png": "media/apparel-44.webp",
  "Mockup/PUTIH/Kolase_Pop_Art_Maze_Maze_Berwa_4.png": "media/apparel-45.webp",
  "Mockup/PUTIH/Kolase_Retro_Musik_MazeMaze_2 (1).png": "media/apparel-46.webp",
  "Mockup/PUTIH/Kolase_Retro_Musik_MazeMaze_2 (2).png": "media/apparel-47.webp",
  "Mockup/PUTIH/Kolase_Retro_Musik_MazeMaze_2.png": "media/apparel-48.webp",
  "Mockup/PUTIH/Kolase_Tropis_Neon_Bergaya_Kom_1 (3).png": "media/apparel-49.webp",
  "Mockup/PUTIH/Kolase_Tropis_Neon_Bergaya_Kom_1 (4).png": "media/apparel-50.webp",
  "Mockup/PUTIH/Kolase_Tropis_Neon_Bergaya_Kom_1 (5).png": "media/apparel-51.webp",
  "Mockup/PUTIH/Malam_Neon_Nusantara_Menuju_Ha_16 (1).png": "media/apparel-52.webp",
  "Mockup/PUTIH/Malam_Neon_Nusantara_Menuju_Ha_16 (2).png": "media/apparel-53.webp",
  "Mockup/PUTIH/Malam_Neon_Nusantara_Menuju_Ha_16.png": "media/apparel-54.webp",
  "Mockup/PUTIH/Matahari_Terbenam_Retro_di_Pan_15 (1).png": "media/apparel-55.webp",
  "Mockup/PUTIH/Matahari_Terbenam_Retro_di_Pan_15 (2).png": "media/apparel-56.webp",
  "Mockup/PUTIH/Matahari_Terbenam_Retro_di_Pan_15.png": "media/apparel-57.webp",
  "Mockup/PUTIH/MazeMaze_Esok_Akan_Baik-baik_S_14 (1).png": "media/apparel-58.webp",
  "Mockup/PUTIH/MazeMaze_Esok_Akan_Baik-baik_S_14 (2).png": "media/apparel-59.webp",
  "Mockup/PUTIH/MazeMaze_Esok_Akan_Baik-baik_S_14.png": "media/apparel-60.webp",
  "Mockup/PUTIH/MazeMaze_Senja_Neon_Miami_Retr_13 (1).png": "media/apparel-61.webp",
  "Mockup/PUTIH/MazeMaze_Senja_Neon_Miami_Retr_13 (2).png": "media/apparel-62.webp",
  "Mockup/PUTIH/MazeMaze_Senja_Neon_Miami_Retr_13.png": "media/apparel-63.webp",
  "Mockup/PUTIH/Petualangan_Senja_Bali_Bergaya_11 (1).png": "media/apparel-64.webp",
  "Mockup/PUTIH/Petualangan_Senja_Bali_Bergaya_11.png": "media/apparel-65.webp",
  "Mockup/PUTIH/Poster_Disco_Neon_MAZEMAZE_den_10 (1).png": "media/apparel-66.webp",
  "Mockup/PUTIH/Poster_Disco_Neon_MAZEMAZE_den_10 (2).png": "media/apparel-67.webp",
  "Mockup/PUTIH/Poster_Disco_Neon_MAZEMAZE_den_10.png": "media/apparel-68.webp",
  "Mockup/PUTIH/Poster_Grafiti_Botol_Whisky_Ma_9 (1).png": "media/apparel-69.webp",
  "Mockup/PUTIH/Poster_Grafiti_Botol_Whisky_Ma_9 (2).png": "media/apparel-70.webp",
  "Mockup/PUTIH/Poster_Grafiti_Botol_Whisky_Ma_9.png": "media/apparel-71.webp",
  "Mockup/PUTIH/Poster_Grunge_Okay_Berwarna-wa_8 (1).png": "media/apparel-72.webp",
  "Mockup/PUTIH/Poster_Grunge_Okay_Berwarna-wa_8.png": "media/apparel-73.webp",
  "Mockup/PUTIH/Poster_Retro_Indonesia_Skuter__7.png": "media/apparel-74.webp",
  "Mockup/PUTIH/Poster_Skateboarder_MazeMaze_S_6 (1).png": "media/apparel-75.webp",
  "Mockup/PUTIH/Poster_Skateboarder_MazeMaze_S_6 (2).png": "media/apparel-76.webp",
  "Mockup/PUTIH/Poster_Skateboarder_MazeMaze_S_6.png": "media/apparel-77.webp",
  "Mockup/PUTIH/Poster_Tipografi_Graffiti_MAZE_5 (1).png": "media/apparel-78.webp",
  "Mockup/PUTIH/Poster_Tipografi_Graffiti_MAZE_5 (2).png": "media/apparel-79.webp",
  "Mockup/PUTIH/Poster_Tipografi_Graffiti_MAZE_5.png": "media/apparel-80.webp",
  "Mockup/PUTIH/Poster_Tipografi_Psikedelik_Re_4 (1).png": "media/apparel-81.webp",
  "Mockup/PUTIH/Poster_Tipografi_Psikedelik_Re_4 (2).png": "media/apparel-82.webp",
  "Mockup/PUTIH/Poster_Tipografi_Psikedelik_Re_4.png": "media/apparel-83.webp",
  "Mockup/PUTIH/Ruang_Santai_Retro_MazeMaze_3 (1).png": "media/apparel-84.webp",
  "Mockup/PUTIH/Ruang_Santai_Retro_MazeMaze_3 (2).png": "media/apparel-85.webp",
  "Mockup/PUTIH/Ruang_Santai_Retro_MazeMaze_3.png": "media/apparel-86.webp",
  "Mockup/PUTIH/Sneaker_Retro_di_Tengah_Dunia__2 (1).png": "media/apparel-87.webp",
  "Mockup/PUTIH/Sneaker_Retro_di_Tengah_Dunia__2 (2).png": "media/apparel-88.webp",
  "Mockup/PUTIH/Sneaker_Retro_di_Tengah_Dunia__2.png": "media/apparel-89.webp",
  "Mockup/PUTIH/Sofa_Labirin_Besok_Akan_Baik-B_1 (1).png": "media/apparel-90.webp",
  "Mockup/PUTIH/Sofa_Labirin_Besok_Akan_Baik-B_1 (2).png": "media/apparel-91.webp",
  "Mockup/PUTIH/Sofa_Labirin_Besok_Akan_Baik-B_1.png": "media/apparel-92.webp",
  "Ref Tshirt/Boss Typo.jpeg": "media/apparel-93.webp",
  "Ref Tshirt/Everything will be okay.jpeg": "media/apparel-94.webp",
  "Ref Tshirt/Have A nice day.jpeg": "media/apparel-95.webp",
  "Ref Tshirt/Music makes life better.jpeg": "media/apparel-96.webp",
  "Ref Tshirt/Nostalgia.jpeg": "media/apparel-97.webp",
  "Ref Tshirt/skateboy.jpeg": "media/apparel-98.webp",
  "Ref Tshirt/sunshine state of mind.jpeg": "media/apparel-99.webp",
  "Tshirt Design/Grafiti Ceria dan Sofa Labirin.png": "media/apparel-100.webp",
  "Tshirt Design/Kolase Pop Art Maze Maze Berwarna Cerah.png": "media/apparel-101.webp",
  "Tshirt Design/Kolase Retro Musik MazeMaze.png": "media/apparel-102.webp",
  "Tshirt Design/Kolase Tropis Neon Bergaya Komik2.png": "media/apparel-103.webp",
  "Tshirt Design/Malam Neon Nusantara_ Menuju Hari Esok.png": "media/apparel-104.webp",
  "Tshirt Design/Matahari Terbenam Retro di Pantai.png": "media/apparel-105.webp",
  "Tshirt Design/MazeMaze_ Esok Akan Baik-baik Saja.png": "media/apparel-106.webp",
  "Tshirt Design/MazeMaze_ Senja Neon Miami Retro.png": "media/apparel-107.webp",
  "Tshirt Design/MazeMaze_ Senyum di Labirin Retro.png": "media/apparel-108.webp",
  "Tshirt Design/Petualangan Senja Bali Bergaya Retro.png": "media/apparel-109.webp",
  "Tshirt Design/Poster Disco Neon MAZEMAZE dengan Botol Whisky Tersembunyi.png": "media/apparel-110.webp",
  "Tshirt Design/Poster Grafiti Botol Whisky Maze Maze.png": "media/apparel-111.webp",
  "Tshirt Design/Poster Grunge “Okay” Berwarna-warni.png": "media/apparel-112.webp",
  "Tshirt Design/Poster Retro Indonesia_ Skuter dan Monumen.png": "media/apparel-113.webp",
  "Tshirt Design/Poster Skateboarder MazeMaze Saat Senja.png": "media/apparel-114.webp",
  "Tshirt Design/Poster Tipografi Graffiti MAZE MAZE.png": "media/apparel-115.webp",
  "Tshirt Design/Poster Tipografi Psikedelik Retro Gaya 60-an.png": "media/apparel-116.webp",
  "Tshirt Design/Ruang Santai Retro MazeMaze.png": "media/apparel-117.webp",
  "Tshirt Design/Sneaker Retro di Tengah Dunia Neon.png": "media/apparel-118.webp",
  "Tshirt Design/Sofa Labirin_ Besok Akan Baik-Baik Saja.png": "media/apparel-119.webp",
  "Supplement/Design16/Poster_Tipografi_Graffiti_MAZE_1 (1).webp": "media/apparel-120.webp",
  "Supplement/Design16/Poster_Tipografi_Graffiti_MAZE_1.webp": "media/apparel-121.webp",
  "Supplement/Design08/MazeMaze_Senja_Neon_Miami_Retr_1.webp": "media/apparel-122.webp",
  "Derived/Design13/PUTIH/Mockup_crop.webp": "media/apparel-123.webp",
  "Derived/Design02/PUTIH/Split_composite.webp": "media/apparel-124.webp",
  "Derived/Design10/PUTIH/Split_composite.webp": "media/apparel-125.webp",
  "Supplement/Design14/PUTIH/Talent.webp": "media/apparel-126.webp",
  "Supplement/Design14/PUTIH/Split.webp": "media/apparel-127.webp",
  "Supplement/Design17/BLACK/Talent.webp": "media/apparel-128.webp",
  "Supplement/Design17/BLACK/Split.webp": "media/apparel-129.webp",
  "Supplement/Design01/BLACK/Mockup.webp": "media/apparel-130.webp",
  "Supplement/Design01/BLACK/Talent.webp": "media/apparel-131.webp",
  "Supplement/Design01/BLACK/Split.webp": "media/apparel-132.webp",
  "Supplement/Design02/BLACK/Mockup.webp": "media/apparel-133.webp",
  "Supplement/Design02/BLACK/Talent.webp": "media/apparel-134.webp",
  "Supplement/Design02/BLACK/Split.webp": "media/apparel-135.webp",
  "Supplement/Design03/BLACK/Mockup.webp": "media/apparel-136.webp",
  "Supplement/Design03/BLACK/Talent.webp": "media/apparel-137.webp",
  "Supplement/Design03/BLACK/Split.webp": "media/apparel-138.webp",
  "Supplement/Design04/BLACK/Mockup.webp": "media/apparel-139.webp",
  "Supplement/Design04/BLACK/Talent.webp": "media/apparel-140.webp",
  "Supplement/Design04/BLACK/Split.webp": "media/apparel-141.webp",
  "Supplement/Design09/PUTIH/Mockup.webp": "media/apparel-142.webp",
  "Supplement/Design09/PUTIH/Talent.webp": "media/apparel-143.webp",
  "Supplement/Design09/PUTIH/Split.webp": "media/apparel-144.webp",
  "Supplement/Design12/BLACK/Mockup.webp": "media/apparel-145.webp",
  "Supplement/Design12/BLACK/Talent.webp": "media/apparel-146.webp",
  "Supplement/Design12/BLACK/Split.webp": "media/apparel-147.webp"
 },
 "derived": {
  "Derived/Design13/PUTIH/Mockup_crop.webp": "Crop dari split sumber, bukan mockup asli terpisah",
  "Derived/Design02/PUTIH/Split_composite.webp": "Gabungan mockup dan talent yang tersedia",
  "Derived/Design10/PUTIH/Split_composite.webp": "Gabungan mockup dan talent yang tersedia"
 }
}
function mount(host,{onClose}={}){
 const root=host.attachShadow({mode:'open'})
 const controller=new AbortController()
 const listen=(type,fn,opts={})=>window.addEventListener(type,fn,{...opts,signal:controller.signal})
 const outerHeightPx=()=>document.querySelector('.bar')?.offsetHeight||60
 root.innerHTML="<style>\n:host{color-scheme:light;--bg:#f7f6f2;--panel:#fff;--ink:#171715;--muted:#66645e;--line:#d8d6ce;--accent:#92213c;--photo:#eae8e2}:host([data-theme=dark]){color-scheme:dark;--bg:#171715;--panel:#242421;--ink:#f6f4ee;--muted:#b7b5ac;--line:#464640;--accent:#e98da3;--photo:#343430}*{box-sizing:border-box}:host{margin:0;background:var(--bg);color:var(--ink);font:14px/1.45 Arial,Helvetica,sans-serif}button,input,select{font:inherit;color:inherit}button,select,input{border:1px solid var(--line);background:var(--panel);padding:9px 13px;border-radius:4px}button{cursor:pointer}button:hover{border-color:var(--ink)}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--accent);outline-offset:2px}button.active,button.primary{background:var(--ink);color:var(--bg);border-color:var(--ink)}button:disabled{opacity:.45;cursor:not-allowed}header{position:sticky;top:0;z-index:20;background:var(--panel);border-bottom:1px solid var(--line);padding:12px clamp(12px,4vw,55px) 0}.top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.brand{font-size:23px;font-weight:950;letter-spacing:-1.5px;line-height:1}.brand small{display:block;font-size:9px;letter-spacing:1.6px;margin-top:5px}.actions,.tools,.tabs{display:flex;gap:7px;align-items:center;flex-wrap:wrap}nav{display:flex;gap:6px;overflow:auto;margin-top:10px}nav button{border:0;background:transparent;white-space:nowrap;border-radius:0;padding:11px 13px}nav button.active{background:transparent;color:var(--ink);border-bottom:3px solid var(--ink)}main{max-width:1600px;padding:24px clamp(12px,4vw,55px) 70px;margin:auto}section{scroll-margin-top:var(--header,120px);margin-bottom:65px}.hero{display:grid;grid-template-columns:1.1fr 1fr;min-height:340px;background:#171715;color:#fff;margin-bottom:30px}.hero-copy{padding:clamp(24px,5vw,75px);align-self:center}.eyebrow{font-size:10px;letter-spacing:2px;font-weight:bold;text-transform:uppercase}.hero h1{font-size:clamp(40px,6vw,95px);line-height:.91;letter-spacing:-.065em;margin:18px 0}.hero p{color:#d2cfc7}.hero-photo{display:grid;grid-template-columns:1fr 1fr;overflow:hidden;min-height:260px}.hero-photo img{width:100%;height:100%;object-fit:cover;max-height:530px}.hero button{background:white;color:#111;border:0}.sectionhead{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap;margin:20px 0}h2{font-size:clamp(25px,3vw,40px);letter-spacing:-1.4px;margin:0}h3{margin:0;font-size:17px}.muted{color:var(--muted);font-size:12px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px 15px}.product{min-width:0}.photo{position:relative;background:var(--photo);aspect-ratio:3/4;overflow:hidden;display:flex;align-items:center;justify-content:center}.photo img{height:100%;width:100%;object-fit:contain;display:block}.photo button{position:absolute;right:8px;top:8px;background:var(--panel)}.picture{border:0;padding:0;width:100%;display:block;background:none;text-align:left}.details{padding:10px 0}.details h3{font-size:15px;line-height:1.3;margin-bottom:5px}.swatch{width:23px;height:23px;padding:0;border-radius:50%;background:#111;outline-offset:2px}.swatch.white{background:#faf8ef}.swatch.selected{outline:2px solid var(--accent)}.mini{font-size:12px;padding:6px 9px}.count{font-variant-numeric:tabular-nums}.empty{padding:35px;text-align:center;border:1px dashed var(--line);color:var(--muted)}.matrix{display:grid;grid-template-columns:repeat(var(--n,2),minmax(0,1fr));gap:12px}.matrix .photo{aspect-ratio:4/5}.matrix article{min-width:0}.matrix h3{margin:10px 0}.tag{font-size:11px;letter-spacing:.7px;text-transform:uppercase;color:var(--muted);margin:8px 0 3px}.assetrow{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.assetrow label{display:flex;gap:8px;align-items:center;overflow-wrap:anywhere}.assetrow input{accent-color:var(--accent)}dialog{width:min(1100px,96vw);max-height:94vh;border:1px solid var(--line);background:var(--panel);color:var(--ink);padding:18px;overflow:auto}dialog::backdrop{background:#000a}.detailgrid{display:grid;grid-template-columns:1.15fr .85fr;gap:25px}.detailgrid .photo{aspect-ratio:4/5;max-height:75vh}.close{float:right}.thumbs{display:flex;gap:8px;margin:10px 0;overflow:auto}.thumbs button{padding:3px;min-width:68px}.thumbs img{height:65px;width:65px;object-fit:contain}.thumbs .active{border:2px solid var(--accent)}#zoom img{width:100%;max-height:82vh;object-fit:contain}#zoom{width:min(1300px,98vw)}#presentation{position:fixed;inset:0;background:var(--bg);z-index:200;overflow:auto;padding:12px 20px 25px;display:none}#presentation.on{display:block}.pbar{position:sticky;top:0;z-index:2;background:var(--panel);display:flex;justify-content:space-between;gap:7px;align-items:center;flex-wrap:wrap;padding:10px;border-bottom:1px solid var(--line)}#slide{max-width:1400px;margin:15px auto;touch-action:pan-y pinch-zoom}.slidepics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.slidepics .photo{height:min(64vh,650px);aspect-ratio:auto}.slidepics img{object-fit:contain}.slide-split-cell{grid-column:1/-1;justify-self:start;padding-top:4px}progress{width:100%;height:4px;accent-color:var(--accent)}footer{padding:25px;border-top:1px solid var(--line);text-align:center;color:var(--muted)}#toast{position:fixed;bottom:18px;right:18px;z-index:100;background:var(--ink);color:var(--bg);padding:12px 18px;border-radius:4px;max-width:90vw;display:none}.refgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}.refgrid img{width:100%;aspect-ratio:3/4;object-fit:contain;background:var(--photo)}.notice{border-left:3px solid var(--accent);padding:10px 14px;background:var(--panel);margin:10px 0}.hidden{display:none!important}@media(max-width:950px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.refgrid{grid-template-columns:repeat(4,1fr)}}@media(max-width:650px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:15px 9px}.hero{grid-template-columns:1fr}.hero-photo{max-height:280px}.hero-copy{padding:28px}.detailgrid{grid-template-columns:1fr}.matrix{grid-template-columns:repeat(2,minmax(0,1fr))}.slidepics{grid-template-columns:1fr 1fr}.slidepics .photo{height:38vh}.refgrid{grid-template-columns:repeat(3,1fr)}.actions button{font-size:11px;padding:6px 8px}.brand{font-size:20px}main{padding-top:14px}.tools input{width:100%;min-width:0}.tools select{max-width:100%}.tools{width:100%}.pbar button{padding:6px}.hero h1{font-size:48px}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important;animation:none!important}}@media print{header,.tools,button,.actions,footer,#toast,#presentation,dialog{display:none!important}:host{background:#fff;color:#111}main{padding:0}.hero{display:none}section{break-inside:auto}.product{break-inside:avoid}.grid{grid-template-columns:repeat(4,1fr)}.photo{background:#eee}.muted{color:#555}}\n\n:host{--bg:#fff;--panel:#fff;--ink:#101010;--muted:#646464;--line:#dedede;--accent:#92213c;--photo:#f0efec;--acid:#92213c}\n:host([data-theme=dark]){--bg:#131313;--panel:#1b1b1b;--ink:#f5f5f5;--muted:#b8b8b8;--line:#414141;--accent:#92213c;--photo:#292929}\n:host{font-family:Arial,Helvetica,sans-serif}header{background:#080808;color:white;padding:0 clamp(12px,4vw,55px);border-bottom:0}.announcement{text-align:center;color:#92213c;font-size:10px;font-weight:800;letter-spacing:1.4px;padding:8px 0;border-bottom:1px solid #303030}.top{padding:9px 0}.brand{display:inline-flex;align-items:center;text-decoration:none}.brand img{width:76px;height:65px;object-fit:contain}header button{background:#111;color:#fff;border-color:#484848;border-radius:0}header button.primary{background:var(--acid);color:#fff;border-color:var(--acid);font-weight:800}nav{margin-top:0;gap:12px}nav button{color:#eee;font-weight:700;text-transform:uppercase;font-size:11px;letter-spacing:.7px}nav button.active{color:var(--acid);border-bottom-color:var(--acid)}\nmain{max-width:1600px;padding-top:0}.hero{margin:0 calc(-1 * clamp(12px,4vw,55px)) 18px;grid-template-columns:.88fr 1.12fr;background:#080808;min-height:390px}.hero-copy{padding:clamp(22px,4vw,64px)}.hero h1{font-family:Impact,'Arial Narrow',Arial,sans-serif;font-stretch:condensed;font-weight:900;font-size:clamp(38px,5.3vw,85px);line-height:.92;letter-spacing:-.035em}.hero .eyebrow{color:var(--acid)}.hero button,.collectionstrip button{background:var(--acid);color:#080808;font-weight:900;border-radius:0;border:0;padding:13px 19px}.hero-photo img{max-height:480px;object-fit:cover;object-position:center 35%}.collectionstrip{background:var(--acid);color:#111;padding:15px 20px;display:flex;align-items:center;gap:15px;flex-wrap:wrap}.collectionstrip strong{font-size:17px;font-weight:900}.collectionstrip span{font-size:11px;letter-spacing:1px}.collectionstrip button{margin-left:auto;background:#111;color:white;padding:9px 14px;font-size:11px}.sectionhead{margin:35px 0 17px}.sectionhead h2{font-family:Impact,'Arial Narrow',Arial,sans-serif;font-size:clamp(30px,4vw,52px);letter-spacing:-.02em;text-transform:uppercase}.eyebrow{letter-spacing:1.5px}.grid{gap:25px 12px}.photo{aspect-ratio:4/5}.picture{border-radius:0}.product .picture:hover img{transform:scale(1.025)}.photo img{transition:transform .2s}.details h3{font-size:15px;font-weight:800}.details .muted{font-size:10px;letter-spacing:.7px}.mini,button,select,input{border-radius:0}.details .tools{gap:5px}.details .mini{font-size:11px}.details .mini.active{background:var(--acid);color:#fff;border-color:var(--acid)}.swatch{border-radius:50%}.swatch.selected{outline-color:var(--accent)}.detailgrid{grid-template-columns:1.1fr .9fr;gap:26px}.detailgrid .photo{aspect-ratio:auto;height:min(55vh,560px);max-height:none}.detailgrid h2{font-size:clamp(24px,3vw,38px);line-height:1.05}.thumbs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;overflow:visible}.thumbs button{min-width:0;padding:5px}.thumbs img{width:100%;height:70px}.thumbs .active{background:var(--acid);color:#111;border-color:#111}.thumbs .active .muted{color:#111}.thumbs .empty{padding:8px 2px;font-size:10px}.close{position:sticky;top:0;z-index:3}.assetrow{padding:8px 0}#browse{scroll-margin-top:var(--header,150px)}.notice{border-left-color:var(--accent)}footer{background:#080808;color:#ddd;text-transform:uppercase;letter-spacing:1px}.quicklinks{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}\n@media(max-width:650px){.announcement span{display:none}.brand img{width:53px;height:47px}.hero{grid-template-columns:1fr;min-height:0}.hero h1{font-size:44px}.hero-photo{max-height:260px}.collectionstrip{gap:6px;padding:12px}.collectionstrip button{margin-left:0}.detailgrid{grid-template-columns:1fr}.detailgrid .photo{height:45vh}.thumbs img{height:55px}.sectionhead{margin-top:24px}.actions{gap:4px}.actions button{padding:6px}.grid{gap:15px 9px}}\n@media print{header,.collectionstrip{display:none!important}}\n\n@font-face{font-family:'Bebas Headline';src:local('Bebas Bold'),local('Bebas Neue Bold'),local('Bebas Neue'),local('Bebas');font-weight:400 700;font-display:swap}\n:host{--acid:#92213c;--accent:#92213c;--bg:#fff;--ink:#101010;--photo:#f2f0ef}\n:host([data-theme=dark]){--accent:#e98da3;--acid:#92213c}\n.announcement{color:#fff;background:#92213c;margin:0 calc(-1 * clamp(12px,4vw,55px));padding:8px 12px}\nheader button.primary,.hero button,.details .mini.active,.thumbs .active,.collectionstrip{background:#92213c;color:#fff;border-color:#92213c}\n.thumbs .active .muted{color:#fff}\nnav button.active{color:#fff;border-bottom-color:#c34c67}\n.hero .eyebrow{color:#f3b9c5}\n.hero h1,.sectionhead h2{font-family:'Bebas Headline','Bebas Neue',Bebas,'Arial Narrow','Liberation Sans Narrow',sans-serif;font-weight:700;font-stretch:condensed;letter-spacing:.015em;text-transform:uppercase;line-height:1.02}\n.hero h1{font-size:clamp(36px,4.25vw,70px);margin:20px 0 24px}\n.sectionhead h2{font-size:clamp(28px,3.4vw,49px)}\n.detailgrid h2{font-family:'Bebas Headline','Bebas Neue',Bebas,'Arial Narrow','Liberation Sans Narrow',sans-serif;font-weight:700;letter-spacing:.015em;line-height:1.1}\n.detailgrid h2{padding-right:52px}\n.collectionstrip button{background:#080808;color:white}\n@media(max-width:650px){.hero h1{font-size:clamp(33px,9vw,52px)}.detailgrid h2{padding-right:0}}\n\n\nbutton,select,input,.mini,header button,nav button,.hero button,.collectionstrip button,.picture,.photo,.empty,dialog,.thumbs button,.refgrid img,.notice,#toast{border-radius:12px}\n.swatch{border-radius:50%}.swatch.unavailable{opacity:.38;position:relative}.swatch.unavailable:after{content:'';position:absolute;left:1px;right:1px;top:50%;height:1px;background:#a52a46;transform:rotate(-45deg)}\n.top{display:grid;grid-template-columns:minmax(76px,1fr) auto minmax(76px,1fr);align-items:center;gap:14px}.top .actions{justify-content:flex-end;flex-wrap:nowrap}.top nav{justify-content:center;align-items:center;gap:6px;overflow:auto;min-width:0}.top nav button{border:1px solid transparent;padding:10px 12px;background:#171717}.top nav button.active{background:#92213c;color:#fff;border-color:#92213c}\n.product,.matrix article,.refgrid article{border:1px solid var(--line);background:var(--panel);border-radius:16px;padding:9px;overflow:hidden;display:flex;flex-direction:column;min-width:0}.product .photo{border-radius:10px}.product .details{padding:10px 4px 4px;display:flex;flex-direction:column;gap:5px;flex:1}.product .details h3{font-size:18px;margin:0}.product .details .tools{margin-top:auto;gap:6px}.product .details .mini{flex:1;white-space:nowrap}.grid{gap:16px}.hero{border-radius:0 0 18px 18px;overflow:hidden}.collectionstrip{border-radius:14px}.thumbs .active{background:#92213c;color:#fff}.pbar{border-radius:12px;align-items:center}.slidecontrols{display:flex;gap:8px;align-items:center;justify-content:center;margin:10px auto 20px;flex-wrap:wrap}.slidecontrols button{min-width:85px}.slidecontrols button:last-child{background:#92213c;color:#fff;border-color:#92213c}.slidepics .photo{height:min(53vh,570px)}#slide{margin:12px auto 0}dialog{padding:18px}.close{border-radius:10px}.detailgrid .photo{border-radius:14px}.refgrid article{padding:6px}\n@media(max-width:1150px){.top{grid-template-columns:1fr auto}.top nav{grid-row:2;grid-column:1/-1;justify-content:center;padding-bottom:8px}.top .actions{grid-row:1;grid-column:2}}\n@media(max-width:650px){.top nav{justify-content:flex-start}.top nav button{font-size:10px;padding:8px}.product{padding:6px;border-radius:12px}.product .details .tools{gap:4px}.product .details .mini{font-size:10px;white-space:normal}.slidepics .photo{height:auto;aspect-ratio:4/5}.slide-split-cell{grid-column:auto;justify-self:stretch;display:flex;align-items:center;justify-content:center;padding-top:22px}.slide-split-cell .split-btn{width:100%;max-width:160px;padding:11px 14px;font-weight:700;background:#92213c;color:#fff;border-color:#92213c}.slidecontrols button{min-width:60px}.pbar{font-size:11px}.top .actions button{font-size:10px}}\n\n:host{display:block;min-width:0;overflow-wrap:anywhere} *{scrollbar-width:none!important} *::-webkit-scrollbar{display:none!important} header{top:var(--portal-head)!important} main section{scroll-margin-top:var(--header)} .top .actions button{white-space:nowrap}.top nav button{flex:none}@media(min-width:1051px) and (max-width:1450px){.top{grid-template-columns:76px minmax(0,1fr) auto;gap:10px}.top nav{justify-content:flex-start}.top nav button,.top .actions button{padding:8px;font-size:11px}}@media(max-width:1050px){.top{grid-template-columns:1fr auto}.top .actions{grid-row:1;grid-column:2}.top nav{grid-row:2;grid-column:1/-1;justify-content:flex-start}} \n.tools button.swatch{width:auto;height:auto;min-height:34px;padding:6px 12px;border-radius:9px;font-size:12px;font-weight:700;background:#090909;color:#fff;border:1px solid #666}\n.tools button.swatch.white{background:#fff;color:#090909;border-color:#aaa}\n.tools button.swatch.selected{outline:2px solid #d24a68;outline-offset:1px}\n.product .tools{gap:8px}\n.tools .model-preview{padding:7px 14px;min-height:34px;border-radius:9px;font-size:12px;background:#92213c;color:white;border:1px solid #b5445e}\n.model-preview:hover{background:#b42950}\n\n@media(max-width:640px),(pointer:coarse) and (max-width:980px) and (max-height:540px){footer{display:none}}\n\n#browse{scroll-margin-top:var(--header)}\n.collectionstrip .present{margin-left:auto;display:inline-flex;align-items:center;gap:7px;border-radius:10px;background:white;color:#811932;font-weight:800;padding:10px 16px}\n.collectionstrip .present:hover{background:#f6e4e9}\n.collectionstrip .present:before{content:\"\";border:5px solid transparent;border-left:8px solid currentColor;border-right:0}\n.color-switch{display:inline-flex;align-items:center;gap:0;flex:none;padding:3px;border-radius:12px;background:#8882;border:1px solid var(--line)}\n.tools .color-switch .swatch{padding:6px 11px;min-height:32px;cursor:pointer;outline:none;border-radius:8px;border:none;opacity:1}\n.tools .color-switch .swatch.selected{opacity:1;box-shadow:0 0 0 2px #d24a68;z-index:1}\n.tools .color-switch .swatch:focus-visible{outline:2px solid var(--ink);outline-offset:3px}\n.product{container-type:inline-size}\n.product .details .tools{display:flex;align-items:center;justify-content:space-between;gap:8px}\n.product .tools .model-preview{margin-left:auto;min-height:38px}\n@container (max-width:245px){\n .product .details .tools{gap:4px}\n .product .tools .color-switch .swatch{font-size:11px;padding:5px 6px}\n .product .tools .model-preview{padding:6px 8px;font-size:11px}\n}\n@container (max-width:190px){\n .product .details .tools{flex-wrap:nowrap}\n .product .tools .color-switch .swatch{padding:5px 4px;font-size:10.5px}\n .product .tools .model-preview{padding-inline:6px;font-size:10.5px}\n}\n@container (max-width:154px){\n .product .details .tools{gap:7px;flex-direction:column;align-items:stretch}\n .product .tools .color-switch .swatch{flex:1}\n .product .tools .model-preview{align-self:flex-end;min-height:34px;padding-inline:12px}\n}\nmain{padding-top:24px}#browse{margin-top:0}#browse .tools{flex-wrap:nowrap}.present{display:inline-flex;align-items:center;gap:8px;flex:none;min-height:42px;border-radius:10px;background:#92213c;color:#fff;border-color:#92213c;font-weight:800;padding:10px 16px}.present:hover{background:#b42950}.present:before{content:\"\";border:5px solid transparent;border-left:8px solid currentColor;border-right:0}\n@media(max-width:680px){#browse .tools{flex-wrap:wrap!important}#browse .tools input{flex:1 1 0!important}#browse .color-switch{order:3}#browse .tools:after{content:\"\";flex-basis:100%;order:2}}\n@media(max-width:650px){.detailgrid{clear:both;padding-top:10px}}\n@media(max-width:680px){\n #browse .tools{display:flex;flex-wrap:nowrap} #browse .tools input{flex:1;min-width:0;width:0} .collectionstrip{display:grid;grid-template-columns:minmax(0,1fr) auto}\n .collectionstrip .present{grid-column:2;grid-row:1/3;padding:9px 10px}\n .collectionstrip strong{font-size:14px}\n .collectionstrip span{font-size:10px}\n}\n</style><main>\n<section id=\"collection\"><div class=\"sectionhead\" id=\"browse\"><div><h2>Tshirt Mockup Preview</h2><div class=\"muted\" id=\"summary\"></div></div><div class=\"tools\"><input id=\"search\" placeholder=\"Cari desain…\" aria-label=\"Cari desain\" data-input=\"render()\"><button class=\"present\" data-click=\"start()\">Presentasi</button><div id=\"color\" class=\"color-switch\" role=\"group\" aria-label=\"Warna semua kaus\"></div></div></div><div id=\"products\" class=\"grid\"></div></section>\n</main><footer>MAZE MAZE APPAREL MERCHANDISE / Tomorrow will be okay.</footer>\n<dialog id=\"detail\"><button class=\"close\" data-click=\"document.getElementById('detail').close()\">Tutup ×</button><div id=\"detailbody\"></div></dialog><dialog id=\"zoom\"><button class=\"close\" data-click=\"document.getElementById('zoom').close()\">Tutup ×</button><div id=\"zoomcontent\"></div></dialog><div id=\"presentation\"><div class=\"pbar\"><span>MAZE MAZE / PRESENTATION</span><div class=\"actions\"><button data-click=\"theme()\">Light / Dark</button><button data-click=\"window.print()\">Print / PDF</button></div></div><progress id=\"progress\"></progress><div id=\"slide\"></div><div class=\"slidecontrols\"><button data-click=\"step(-1)\">← Prev</button><span id=\"slidecount\"></span><button data-click=\"step(1)\">Next →</button><button data-click=\"end()\">Keluar</button></div></div><div id=\"toast\" role=\"status\"></div>"
 const $=id=>root.getElementById(id), I=DATA.items, P=DATA.previews;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cname=c=>c==='BLACK'?'Hitam':'Putih', key=(id,c)=>id+'|'+c;
let gridColor='BLACK',onModel=false,di=1,dc='',dv='Mockup',slideIndex=0,slides=[],toastTimer;

const item=id=>I.find(x=>x.id===Number(id)), decode=k=>{let [id,c]=k.split('|');return [item(id),c]};
const variants=I.flatMap(i=>Object.keys(i.variants).map(c=>key(i.id,c)));

function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',2800)}
function path(i,c,r){return r==='Design'?i.art:i.variants[c]?.[r]}
function img(n,alt=''){return n?`<img loading="lazy" src="${P[n]}" alt="${esc(alt)}">`:'<div class="empty">Tidak tersedia</div>'}
function photo(n,alt){return `<div class="photo">${img(n,alt)}</div>`}
function switches(c,action){
 return ['BLACK','PUTIH'].map(x=>`<button type="button" class="swatch ${x==='PUTIH'?'white':''} ${x===c?'selected':''}" data-click="${action(x)}" aria-pressed="${x===c}">${cname(x)}</button>`).join('')
}
function colorButtons(i,c,fn){
 return `<div class="color-switch" role="group" aria-label="Warna ${esc(i.name)}">${switches(c,x=>fn+"("+i.id+",'"+x+"')")}</div>`
}
function choose(id,c){
 if(gridColor===c)return
 gridColor=c
 render()
 const group=id?root.querySelector('[data-design="'+id+'"]'):$('color')
 group?.querySelector('.selected')?.focus({preventScroll:true})
}
function previewModel(id){
 onModel=!onModel
 render()
 root.querySelector('[data-design="'+id+'"] .model-preview')?.focus({preventScroll:true})
}

function card(i){
 const c=gridColor, mode=onModel?'Talent':'Mockup'
 return `<article class="product" data-design="${i.id}">
  <button class="picture" aria-label="Buka ${esc(i.name)}" data-click="openDetail(${i.id},'${c}','${mode}')">${photo(path(i,c,mode),i.name+' '+cname(c)+' '+mode)}</button>
  <div class="details">
   <h3>${esc(i.name)}</h3><div class="tools">${colorButtons(i,c,'choose')}
    <button class="model-preview" aria-pressed="${onModel}" data-click="previewModel(${i.id})">${onModel?'Mockup':'Preview'}</button>
   </div>
  </div>
 </article>`
}
function render(){
 const clean=s=>s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const q=clean($('search').value)
 $('color').innerHTML=switches(gridColor,x=>"choose(0,'"+x+"')")
 const list=I.filter(i=>clean(i.name).includes(q))
 $('summary').textContent=list.length+' dari '+I.length+' desain · Preview untuk melihat kaus pada model.'
 $('products').innerHTML=list.map(card).join('')||'<div class="empty">Tidak ada desain sesuai filter.</div>'
}

function openDetail(id,c,r){di=id;dc=c;dv=path(item(id),c,r)?r:['Mockup','Talent','Split','Design'].find(t=>path(item(id),c,t));showDetail();if(!$('detail').open)$('detail').showModal()}
function detailColor(id,c){dc=c;if(!path(item(di),dc,dv))dv=['Mockup','Talent','Split','Design'].find(r=>path(item(di),dc,r));showDetail()}
function showDetail(){let i=item(di),n=path(i,dc,dv);$('detailbody').innerHTML=`<div class="detailgrid"><div><button class="picture" ${n?'data-click="zoomAsset('+JSON.stringify(n).replace(/"/g,'&quot;')+')"':'disabled'}>${photo(n,i.name+' '+dv)}</button><div class="thumbs">${['Design','Mockup','Talent','Split'].map(r=>`<button class="${dv===r?'active':''}" data-click="dv='${r}';showDetail()" ${path(i,dc,r)?'':'disabled'}>${img(path(i,dc,r),r)}<div class="muted">${r}</div></button>`).join('')}</div></div><div><h2>${esc(i.name)}</h2><p class="muted">Warna kaos: ${cname(dc)}</p><div class="tools">${colorButtons(i,dc,'detailColor')}</div><p>${n?'Klik gambar untuk memperbesar.':'Aset ini tidak tersedia pada sumber.'}</p><div class="tools"><button class="model-preview" data-click="dv='${dv==='Talent'?'Mockup':'Talent'}';showDetail()">${dv==='Talent'?'Mockup':'Preview'}</button></div><h3 style="margin-top:20px">Assets</h3>${['Design','Mockup','Talent','Split'].map(r=>{let f=path(i,dc,r);return `<div class="assetrow"><span>${r}${f&&DATA.derived?.[f]?`<small class="muted" style="display:block">${esc(DATA.derived[f])}</small>`:""}</span>${f?`<button class="mini" data-click="downloadOne(${JSON.stringify(f).replace(/"/g,'&quot;')})">Download</button>`:'<span class="muted">Tidak tersedia</span>'}</div>`}).join('')}</div></div>`}
function zoomAsset(n){$('zoomcontent').innerHTML=img(n,n);$('zoom').showModal()}
function blobFor(n){return fetch(P[n]).then(r=>r.blob())}
function filename(n){return (n.startsWith('Supplement/')||n.startsWith('Derived/'))?n.split('/').pop():n.split('/').pop().replace(/\.[^.]+$/,'_preview.webp')}
async function downloadOne(n){if(location.protocol==='file:'){const a=document.createElement('a');a.href=P[n];a.download=filename(n);a.target='_blank';document.body.append(a);a.click();a.remove();return toast('Gambar dibuka di tab baru. Setelah online langsung terunduh.')}try{let b=await blobFor(n);deliver(b,filename(n))}catch(e){toast('Unduhan gagal: '+e.message)}}
function deliver(b,name){let u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
function go(s){$(s).scrollIntoView({behavior:'smooth'})}
function syncHeader(){host.style.setProperty('--portal-head',outerHeightPx()+'px');host.style.setProperty('--header',outerHeightPx()+15+'px')}
listen('resize',syncHeader)
function setTheme(t){host.dataset.theme=t}
function theme(){setTheme(host.dataset.theme==='dark'?'light':'dark')}
function start(){slides=[...variants];slideIndex=0;$('presentation').classList.add('on');document.body.classList.add('apparel-fs');document.body.style.overflow='hidden';drawSlide()}
function end(){$('presentation').classList.remove('on');document.body.classList.remove('apparel-fs');document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});syncHeader()}
function drawSlide(){if(!slides.length)return;let [i,c]=decode(slides[slideIndex]);$('slidecount').textContent=`${slideIndex+1} / ${slides.length}`;$('progress').max=slides.length;$('progress').value=slideIndex+1;$('slide').innerHTML=`<div class="eyebrow">MAZE MAZE / DESIGN ${String(i.id).padStart(2,'0')} / ${cname(c)}</div><h2 style="margin:10px 0 20px">${esc(i.name)}</h2><div class="slidepics">${['Design','Mockup','Talent'].map(r=>`<div><div class="tag">${r}</div>${photo(path(i,c,r),i.name+' '+r)}</div>`).join('')}${path(i,c,'Split')?`<div class="slide-split-cell"><button class="split-btn" data-click="zoomAsset(${JSON.stringify(path(i,c,'Split')).replace(/"/g,'&quot;')})">Lihat split</button></div>`:''}</div>`}
function step(d){if(!slides.length)return;slideIndex=(slideIndex+d+slides.length)%slides.length;drawSlide();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('slide').animate([{transform:`translateX(${d*30}px)`,opacity:.7},{transform:'translateX(-2px)',opacity:1},{transform:'translateX(0)'}],{duration:360,easing:'ease-out'})}
listen('keydown',e=>{if(!$('presentation').classList.contains('on')||$('zoom').open||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='Escape')end()});
let touch=null;const sl=$('slide');sl.addEventListener('touchstart',e=>{if(e.touches.length===1&&!e.target.closest('button,a,input'))touch={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now(),lock:false};else touch=null},{passive:true});sl.addEventListener('touchmove',e=>{if(!touch||e.touches.length!==1){touch=null;sl.style.transform='';return}let dx=e.touches[0].clientX-touch.x,dy=e.touches[0].clientY-touch.y;if(!touch.lock&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>12){touch=null;return}if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.3)touch.lock=true;if(touch.lock&&!matchMedia('(prefers-reduced-motion: reduce)').matches)sl.style.transform=`translateX(${dx*.55}px)`},{passive:true});function resetSwipe(){sl.style.transform='';touch=null}sl.addEventListener('touchend',e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.x,ok=touch.lock&&(Math.abs(dx)>65||Math.abs(dx)>30&&Date.now()-touch.t<250);resetSwipe();if(ok)step(dx<0?1:-1);else sl.animate([{transform:`translateX(${dx*.3}px)`},{transform:'translateX(0)'}],{duration:200})});sl.addEventListener('touchcancel',resetSwipe);

setTheme(document.documentElement.dataset.theme);render();syncHeader();
for(const id of ['detail','zoom']){
 const d=$(id);let outside=false;if(id==='detail')d.addEventListener('close',()=>onClose?.());
 const hit=e=>{const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom};
 d.addEventListener('pointerdown',e=>{outside=e.target===d&&hit(e)});
 d.addEventListener('click',e=>{if(outside&&e.target===d&&hit(e))d.close();outside=false});
}

 root.addEventListener('input',e=>{if(e.target.id==='search')render()})
 root.addEventListener('change',render)
 root.addEventListener('click',e=>{
  const el=e.target.closest('[data-click]')
  if(!el)return
  e.preventDefault()
  const command=el.dataset.click
  if(command==='window.print()')return window.print()
  if(command.includes('getElementById')){
   if(command.includes('browse'))return go('browse')
   return el.closest('dialog')?.close()
  }


  if(command.startsWith('dv=')){dv=command.split("'")[1];return showDetail()}
  const methods={go,choose,previewModel,openDetail,detailColor,zoomAsset,downloadOne,theme,start,end,step}
  const pos=command.indexOf('('),name=command.slice(0,pos)
  if(!Object.hasOwn(methods,name))return
  const raw=command.slice(pos+1,-1)
  const args=JSON.parse('['+(raw.startsWith('"')?raw:raw.replaceAll("'",'"'))+']')
  methods[name](...args)
 })
 return {
  open(id){if(!item(id))return false;openDetail(Number(id),gridColor,'Mockup');return true},
  close(){$('detail').close()},
  theme:setTheme,
  stop(){controller.abort();clearTimeout(toastTimer);document.body.classList.remove('apparel-fs');document.body.style.overflow=''}
 }
}
window.MAZE_APPAREL={mount};
})();
