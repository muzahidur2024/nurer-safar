# নূরের সফর: design for the GTA 6 look and full audio

25 December 2026. Waiting for your OK. Nothing in the game has been changed yet.

## 1. What we are making and why

You asked for better UI and UX, full audio, and a GTA 6 vibe. I take that to mean: a child opens the game and it feels like a big modern open-world game, while still teaching the same duas, prayer, Umrah and stories.

**It succeeds if** the first screen looks like a poster, driving feels alive, every line can be heard, and a child can still play on an ordinary phone.

**It fails if** it becomes slow on phones, a lesson gets lost, or sacred places feel like an arcade.

**Not included:** crime, weapons, police chases, hitting people, online play, new missions, and any GTA name, logo, artwork, font or sound.

## 2. Ways to build it

| Way | Good | Bad |
|---|---|---|
| A. New colours only | Fast, safe | Would not feel like GTA 6 |
| **B. New layer on your current game (my pick)** | Keeps all missions, duas and saves. Every promised part fits | World stays low-poly, not realistic |
| C. Start again in a big game engine | Closest to real GTA 6 graphics | Loses the simple browser game, needs far more art, too heavy for many phones |

I would go with B.

## 3. The look

| Use | Colour |
|---|---|
| Night base | `#1B1035` |
| Violet | `#5B2A86` |
| Pink, main accent | `#FF5FA2` |
| Orange, main buttons | `#FF9A56` |
| Sand, text on dark | `#FFE3B0` |
| Aqua, map route and goals | `#23D5C5` |

- Panels are dark glass with thin light edges. The thick cartoon button shadows go.
- Lettering stays in the Bangla fonts already in the game, larger and bolder.
- **Dua, Quran and prayer cards have their own calm style:** cream paper, deep green, no pink, no movement.
- Text stays readable: strong contrast, buttons at least 48 px, and less movement when the phone asks for it.

## 4. Title screen

```
+------------------------------------------+
|   sunset sky, palms, sea, slow camera    |
|                                          |
|        নূরের                              |
|          সফর        big poster letters   |
|        মদিনা থেকে মক্কা                    |
|                                          |
|   [ সফর শুরু ]                            |
|   জ্ঞানের পথ   মিশন   ঘুরে দেখি            |
|   (ইউসুফ) (মারইয়াম)                      |
|   small note: this is a learning game    |
+------------------------------------------+
```

The scene is the Jeddah seafront with the family car, not a mosque behind buttons. Sound here is sea and wind only.

## 5. Driving screen

```
(map + route)          [goal distance]  dates / stars
 Noor FM: station                          [phone]


          "Abbu: চলো যাই"   <- mission text
 (wheel)                      58 কিমি
                          [brake]  [ go ]
```

- **Minimap:** larger (96 to 128 px), dark, with an aqua line along the road to the goal. It stays at the top left because the steering wheel needs the bottom left.
- **Mission text** moves to the lower middle, above the controls. It sits between wheel and pedals on a sideways phone.
- **Controls:** same wheel, arrows, pedals, joystick and keyboard. Only the look changes.
- **Place names** fade in large when you enter a new area.
- In the Haram, the map, step panel, Auto and Skip keep their present size and places, because they depend on each other.

## 6. The phone

The menu button opens a smartphone that slides up. The game pauses.

| App | What it opens |
|---|---|
| ম্যাপ | New full map. Tap a place to drive there |
| মিশন | Mission list |
| জ্ঞানের পথ | Scholar stories |
| লাইব্রেরি | Books collected |
| দোয়ার বই | Dua book, including adding your own audio |
| পাসপোর্ট | Stamps |
| গ্যারেজ | Car colours |
| কল | Ammu, Nanu and Bilal, plus old calls |
| ভালো কাজ | Good deed of the day |
| রেডিও | Choose a station |
| সেটিংস | Settings |

"Back to game", "free drive" and "I'm stuck" are always visible at the bottom of the phone.

**Calls:** the phone buzzes in the corner with Accept and Later. A call never interrupts a prayer, dua, quiz, conversation or the Haram. At most one call comes after each mission. Declining has no penalty. Words also show as text.

## 7. Noor FM: Quran recitation in place of music

There is no music anywhere in the game.

| Station | What plays |
|---|---|
| কুরআন | Recitation by a real reciter |
| দোয়া | The travel duas in the game now |
| গল্প | Stories of scholars the child has already met |
| পথের সঙ্গী | Radio host and facts about places |
| বন্ধ | Off |

**Rules for the Quran station**
1. Real recordings only, from a reciter you have permission to use. Never an AI voice.
2. Nobody talks over it. For a conversation, call or quiz it pauses, then continues from the same point.
3. Engine and street sounds become quieter while it plays.
4. It is never used as a sound effect or behind the title, menus, shop or victory screen.
5. The screen shows only the surah name, in the calm style.

**First ten surahs:** Al-Fatihah, Ad-Duha, Ash-Sharh, Al-Asr, Al-Kawthar, Al-Kafirun, An-Nasr, Al-Ikhlas, Al-Falaq, An-Nas.

After ihram at the Miqat, the radio moves to the dua station by itself so the Talbiyah plays, as it does today.

## 8. The world

- **Light:** richer golden hour, sunset and night skies. In free drive the day moves slowly from morning to night and back, about 12 minutes each way. **Missions keep their own times**, because Zuhr, iftar and Maghrib depend on them.
- **Night in Jeddah and the Bangladesh bazaar:** neon shop signs in Bangla with invented names, and soft glow.
- **Madinah, Makkah, the Hajj places and the old scholar cities:** warm lamps and lanterns only. No neon.
- **Wet roads:** darker, shiny roads with light streaks after rain. Rain can come in Bangladesh and sometimes in free drive.
- **Traffic:** from 9 cars to up to 24, with headlights at night. More rickshaws in Bangladesh.
- **People:** up to 12 walking on pavements near you, without faces as now. They greet you. They stay off the road, so nobody can be hit.
- **Car feel:** a little camera pull at speed, dust on sand, brake lights and headlights.

## 9. Mission complete

The screen slows, darkens and shows large letters: **মিশন সম্পূর্ণ**, then stars, dates and stamps one by one, then Next and Free drive. After Umrah and Hajj it uses the calm style and keeps the reminder that this is a learning game.

## 10. Audio

- The full list is in `audio-script/`. Your existing file names stay the same.
- Any file you have not recorded yet simply shows as text. Missing effects use the sounds the game already makes.
- One person speaks at a time. Order: conversation and calls, then lessons, then goals, then radio.
- Settings get separate volume for voice, radio and effects.
- A small helper file scans the audio folders and updates the lists, so nobody types file names by hand.
- The azan mission plays the real azan when you add it, and the radio stays silent during it.

## 11. Speed on phones

| | Light | Medium | High |
|---|---|---|---|
| Traffic | 9 | 16 | 24 |
| People | 4 | 8 | 12 |
| Neon glow, road shine | Off | Simple | Full |

The game already lowers quality by itself when it becomes slow. That will control these too. Target: 30 frames a second on a mid-range phone. I can measure on this computer at phone size, but only you can confirm on a real phone.

## 12. Files and saves

- Your zip stays untouched as the backup. The new version goes in a `game/` folder.
- Progress, stars, dates and added audio continue to work, if the game stays at the same web address.
- New parts go in their own files (look, phone, radio, city life, mission screen), with small connections into the old ones.

## 13. Build order

1. Colours, title screen, driving screen
2. Phone, map and calls
3. Radio, Quran station, audio mixing, helper
4. Light, night, neon, wet roads
5. Traffic, people, car feel
6. Mission complete screen
7. Full test

**Test:** every one of the 6 main and all side missions starts and finishes; old saves load; upright phone, sideways phone and computer sizes; works with no audio files and with test files; Quran pauses and continues correctly; no neon or effects in the calm places; no errors.

## 14. Choices I made for you

Change any of these:
- Radio is named **Noor FM**.
- The friend on the phone is **Bilal**.
- No neon in Madinah or Makkah.
- Quran station starts with ten short surahs.
- No photo camera app in this version.

## 15. Needs a person

- Recordings, and permission from the reciter.
- A scholar's check of the Bangla meanings, stories and prayer steps. The game's own notes already ask for this.
