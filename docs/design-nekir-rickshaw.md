# নেকির রিকশা: design and build steps

Agreed with the owner on 2026-12-29 ("Build it. I build the full round: passengers, gates, good deeds, newspaper, daily tasks").

## Why

Children should learn Islam by playing, and Nurer Safar should be more fun to pick up than baperrasta.com. Today the story needs four taps before the child drives. The rickshaw starts with one tap, makes them laugh, and each passenger teaches words the child can use the same day.

## The round (about 3 minutes)

One round is one trip through the green village, from one end of the road to the other. The next round goes back the other way. Three passengers ride, one after another.

For each passenger: pick up, a funny line, a moment that needs an Arabic reply, road fun, a good deed, a second moment, drop off.

- **Learning gates.** Something happens (the uncle sneezes). Three gates stand ahead, with the three answers also shown as cards at the top of the screen in the same order and colours. A card can be tapped to hear the recording. The child steers through one.
- **First time a phrase is met**, the right card glows. After that it does not. So: shown, then tried, then remembered.
- **Wrong gate:** no loss. The right one glows, its recording plays, and the same moment comes back a little later.
- **Good deeds:** let ducks cross, move a stone, give water, greet people with salam, stop at azan time.
- **Road fun:** ramps, puddles, date chains that give a burst of speed, a funny horn.
- **End:** the newspaper দৈনিক সুখবর with a real picture from the round, the good deeds, the words learned, and a share button.
- **Come back for:** three small daily tasks, ten passengers and eight rickshaw paintings to unlock.

## Rules that must hold

- No music, no luck prizes, no money, nothing lost by staying away, no ranking of children.
- The score is হাসি (smiles). The newspaper says: হাসি খেলার পয়েন্ট। আসল সওয়াব শুধু আল্লাহ দেন।
- People have no faces. Allah's name stays overhead or at the top of the screen, never on the road.
- Arabic is heard only from the files in `audio/`. A phrase without a file is shown as text. Azan sounds only if `audio/azan.mp3` exists.
- Every fact and phrase shows its source, taken from the texts already in the game.
- Save key `noor-safar-1` stays. All new progress sits in `sv.ride`.
- Works at 320×568, 390×844, 844×390 and 1280×720; buttons at least 48 px; reduced motion respected.
- Story, missions and নূর দ্বীপ stay as they are.

## Approaches looked at

| Way | Good | Bad |
|---|---|---|
| Use the car's free driving | Little new code | Children get stuck off the road and miss gates |
| **Ride on the road line, steer left and right (chosen)** | One tap to play, never stuck, gates always work, same on phone and computer | Needs its own controls and camera |
| Separate mini game outside the world | Simple | Loses the village and looks like another game |

## Files

| File | Job |
|---|---|
| `game/js/ride-data.js` | Words only: passengers, moments, deeds, tasks, headlines, paintings. Gives every spoken line its file name (`rk-…`) |
| `game/js/bazaar.js` | Adds shops, people, parked rickshaws, flags and flowers to the village |
| `game/js/ride-kit.js` | Models: the rickshaw, passengers, gates, ducks, ramps, particles |
| `game/js/ride.js` | The round itself: controls, camera, passengers, gates, deeds |
| `game/js/news.js` | Newspaper, sharing, daily tasks, paintings, home button |
| `game/css/ride.css` | Its look |

Changed lightly: `index.html` (files and home button), `js/desk.js` (Enter on the first screen starts the rickshaw).

## Steps

1. Data, bazaar, models, round with steering. Check: a round runs end to end without errors.
2. Passengers and gates. Check: right gate, wrong gate, the moment coming back, first-time glow.
3. Deeds and road fun. Check: ducks are never touched even if the child does nothing.
4. Newspaper, share picture, tasks, unlocks, home button. Check: progress is kept after a reload; tasks change by date.
5. Play whole rounds at the four sizes, measure speed, and check that story, missions and the island still open.
6. Recording script for the new lines, same style as `audio-script/all-voices/`.

## Most likely to go wrong

- Leaving a round half way must bring the car, traffic and dates back.
- A child who presses nothing at all must still reach the end.
- A phone turned sideways in the middle of a round.
- The game lowering its graphics during a round must not bring the old traffic back.
- A browser that cannot share files must save the picture instead.
