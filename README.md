# FCLBPlayer: Custom Wrapper for `HTMLAudioElement`
<img width="696" height="92" alt="FCLBPlayer" src="https://github.com/user-attachments/assets/1683e861-74f7-41f6-a8cb-1f854b2a15ce" />


The default `HTMLAudioElement` is just fine for playing music but has absolutely no APIs for handling multiple tracks. FCLBPlayer is a wrapper that minimally extends `HTMLAudioElement` by adding 4 buttons ("next", "random", "auto", "download"), and a scrolling text display that links to other page elements via URL hash.

Current Deployment Steps:
1. Put the `div#player-container` element in the appropriate place on your project.
1. Run `import FCLBPlayer from "./FCLBPlayer.js"`.
1. Define `const player = new FCLBPlayer("player-container")`.
1. Preload a track using the `.preloadTrack` API.
1. Define the behavior for the "Next" button using `.setNextButtonFunction` API.

### Roadmap
- Consolidate and organize public API
- Builtin or companion
- Make FCLBPlayer control panel look better.
- ✨ Spectrum analyzer!
- HTMLAudioElement -> Web Audio API?

### Types

```
type PlayObject {
  src: string;
  display: string;
  href: string;
}
```

### Properties
`isRandom: boolean`
- Returns `true ` if "Random Next" button is toggled on

`isAuto: boolean`
- Returns `true` if "Auto Play" button is toggled on

### Methods
`preloadTrack(arg: PlayObject): void {}`
- First track to be loaded when play is pressed

`setNextButtonFunction(callback: () => {}): void {]`
- Pass a callback to define the logic for the "Next" track

`play(PlayObject | string | null): void {}`
- Loads FCLBPlayer's audio source, updates UI, then plays

`getHref(void): void {}`
- Returns the display's link

`setCurrentTime(time: number): void {}`
- Manually set player's current time using seconds

`getCurrentTime(void): number {}`
- Returns current time of track cursor position in seconds

`getDuration(void): number {}`
- Returns track duration in seconds

`setDisplayText(displayText: string, isError: boolean = false): void {}`
- Manually set display to `displayText`, colored red if `isError` is true

`setDisplayHref(target: string | null = null): void {}`
- Manually set display's link
