# STILLBREAK
### Port Aurelia • 18:47:03

One second before a wave reaches the city, Kai can still ride.

Open **index.html** in a recent desktop browser with WebGL 2 and hardware acceleration. Choose a district with the arrows, then select **Start riding**. Everything, including the music, is in the file. The game makes no network requests.

The playable world is a 960 m ribbon through seven districts. You can steer across the riding surface, stop, turn back, or start at a different district. The surrounding city is scenery. There's no countdown, high score or required trick.

## Water riding

Select **Ride the wave ∞** to enter the endless barrel directly. The current carries you even when you release W. Tap A or D to carve. Hold W for speed or add Shift to sprint. Hold S to brake. Press 1 and tap Space for a backflip. V turns around. After a wipeout, the current continues moving and you reappear on a safe line in the middle of the water. R starts another run. Press Escape and choose **City ride** to return to the seven districts.

For the original run from the roofs into the water, select district 05 with the arrows and choose **Start riding**.

The course uses a moving wave surface. Two tire probes drive the pitch and contact depth, while angled sheets, a foam trail and ballistic droplets respond to speed and steering. The sound changes from tire rumble to stereo spray, with a separate impact on re-entry. This is assisted arcade riding with simulated water contact.

## First ride

Hold **W**. Pick a trick with the number keys before the lip of the first ramp. Try **1** for a backflip. For a jump anywhere else, hold **Space** to compress and release to jump. With the default bunny hop you can also left-click early in the air for a surprise move. If you like a particular move, it'll stay selected for the next jump.

Use **G** to open the trick book. Select a move to return to the ride. **6** restores a plain bunny hop.

| Control | Action |
| --- | --- |
| W or ↑ | Pedal |
| A / D or ← / → | Steer |
| Shift | Sprint while pedalling |
| S or ↓ | Brake |
| V | Turn around while grounded |
| Space | Compress and jump on release |
| Q / E + Space | Backflip or 360 on release |
| 0–9 / Shift + 0–7 | Pick a trick |
| Mouse wheel | Cycle tricks |
| B or right mouse / N | Rear / front wheel balance |
| F | Slide near rail stretches |
| T | Push out a pulse of water |
| L | Toggle slow motion |
| P | Freeze the ride for a photo, drag to orbit and scroll to zoom |
| C | Cycle chase camera distance |
| H / M | Toggle display / music and effects |
| Escape | Pause and switch districts |
| R | Return to your chosen district |

Touch controls offer basic steering, riding, jumping and trick selection. Desktop is the primary version.

## Finding a line

1. **Hanging Gardens** opens beneath a whale. The first jump leads down to the sea.
2. **Glass Avenue** passes under a tram and over flooded stone.
3. **Drowned Cathedral** runs between stained-glass bays, suspended lamps and rose windows.
4. **Floating Express** follows the elevated railway past drifting carriages.
5. **Leviathan** puts you under the whales. Listen for their low calls.
6. **Inside the Wave** takes you inside the curl, where you can carve across the face.
7. **Inverted Harbor** passes suspended propellers, container stacks and a passenger jet before the last jump.

## Making the game

The Three.js scene is built from geometry, procedural shaders and seeded variation. The bicycle and figure are articulated meshes animated with joint targets. The game uses a fixed 120 Hz simulation. The time wake is an artistic proximity effect. It affects spray, nearby droplets and selected scenery. This is an arcade sports game, with assisted ramps and open edges.

Run `npm ci` and `npm run build` in the repository root to produce index.html. The pre-rendered music track is included. The game itself renders in real time.

The film is a deterministic ride with authored steering, tricks and camera moves. It uses the same scene and rider as the game. The one-minute Riptide edit enters the wave at 6.1 seconds and spends the final 20 seconds in endless mode. Aftershock follows a full one-minute ride with one wipeout and a successful retry. The 12-second Wave Cut demonstrates the new surface and a jump within the barrel.

## Wipeouts

Steer off either side to wipe out. The bike and rider break into colored blocks shaped from their current pose. You return to your last checkpoint in the city, or the center of the moving wave in endless mode, after 1.5 seconds, even if you were using slow motion. Keep W held to carry on riding. The steering input clears on respawn so the same turn won't take you off the track twice. Release a held steering key and press again to steer.

## Credits

Three.js r170 is included under its [MIT license](Three-LICENSE.txt). Sea Change is an original score for this project. The performance blends synthesis with [Versilian Studios Community Edition orchestral samples](https://github.com/sgossner/VSCO-2-CE) released under CC0. The game synthesizes wheel, water, bell and time effects with Web Audio.

