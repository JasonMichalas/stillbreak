# STILLBREAK · Riptide

**[Play in your browser](https://jasonmichalas.github.io/stillbreak/)** · [Production prompt](PROMPT.md) · [Game source](src/) · [Full controls](GUIDE.md)

[![A BMX rider carving through a wave in Port Aurelia](cover.jpg)](https://jasonmichalas.github.io/stillbreak/)

Port Aurelia is one second away from being swallowed by a wave. You have a BMX and all the time in the world.

Choose **Ride the wave ∞** to go straight into the barrel. The current carries you forward. Steer with **A** and **D**, press **1** to select a backflip, then tap **Space**. If you ride off the edge, the rider and bike break into blocks. You’re back on the water 1.5 seconds later.

Choose **Start riding** for the 960 m city route through seven districts. To replay the approach from the film, use the arrows to select **05 / Leviathan**.

| Key | Action |
| --- | --- |
| W / S | Pedal / brake |
| A / D | Carve left / right |
| Shift + W | Sprint |
| G | Open the trick book with 18 moves |
| Space | Hold to compress, release to jump |
| V | Turn around |
| R | Restart |
| P | Freeze for a photo and drag to orbit |
| Escape | Pause and switch modes |

A desktop browser with WebGL 2 works best. On touchscreens, turn the device sideways for the on-screen controls.

## Build and play offline

The [single HTML file](https://github.com/JasonMichalas/stillbreak/raw/refs/heads/main/index.html) contains the game, Three.js, textures, and soundtrack. Save the file and open it in a browser to play offline.

To build it locally, install Node.js and run these commands from the repository root.

```sh
npm ci
npm run build
```

Open `index.html`. The [build script](build.cjs) bundles the scripts and embeds the assets. The game uses a fixed 120 Hz simulation. The [water shader and tire probes](src/port/hydro.js) drive the wake. The [endless course](src/port/current.js) recycles distant sections while the rider stays near the local origin. [Wipeouts](src/fracture.js) sample the rider’s pose to color and position the blocks.

## Credits

Three.js r170 is included under its [MIT license](Three-LICENSE.txt). The original score, *Sea Change*, combines synthesis with [Versilian Studios Community Edition orchestral samples](https://github.com/sgossner/VSCO-2-CE) released under CC0. The game generates ride and water sounds with Web Audio.
