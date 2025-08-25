# FCLBPlayer: Custom Wrapper for HTMLAudioElement

The default HTMLAudioElement is just fine for playing music but has absolutely no APIs for handling multiple tracks. FCLBPlayer is a wrapper that minimally extends HTMLAudioElement by adding 4 buttons ("next", "random", "auto", "download"), and a text display.

Current Deployment Steps:
1) Place CSS in the appropriate place for your project.
2) Put the `div#player-container` element in the appropriate place on your project.
3) Rename `script.js` and import `FCLBPlayer`.
4) Call `const fclbplayer = new FCLBPlayer("player-container")`.

### Roadmap
- Play lists & play next/last feature
- Make FCLBPlayer control panel look better.
- ✨ Spectrum analyzer!
- HTMLAudioElement -> Web Audio API?

### Types

```
type PlayObject {
  src: string;
  href: string;
  display: string;
}
```

### Properties
`mainElement: HTMLDivElement`
- Top level element for FCLBPlayer

`audioElem: HTMLAudioElement`
- HTML audio element

`currentTrack: string`
- Current src loaded into .audioElem

`isPlaying: boolean`
- Play state. Used primarily by .toggle

`isRandom: boolean`
- Random track state

`isAuto: boolean`
- Autoplay state

### Methods
`setUIState(playerState: "playing" | "paused"): void {}`
- Sets UI buttons to state

`play(PlayObject | string | null): void {}`
- Sets trackSrc to .audioElem src, then play's .audioElem

`pause(void): void {}`
- Pauses .audioElem

`togglePlay(void): void {}`
- Toggles play state

`toggleRandom(void): void {}`
- Toggles .isRandom

`toggleAuto(void): void {}`
- Toggles .isAuto

`scrubPause(void): void {}`
- Stops play without mainpulating .isPlaying

`scrubPlay(void): void {}`
- Starts play without mainpulating .isPlaying

`handleScrub(event: Event): void {}`
- Binds scrubber input to audio elements current time

`handleVolume(event: Event): void {}`
- Binds vertical input to audio elements current volume

`setCurrentTime(time: number): void {}`
- Sets track cursor at time in seconds

`getCurrentTime(void): number {}`
- Gets current time of track cursor

`getDuration(void): number {}`
- Gets track duration in time seconds

`next(void): void {}`
- Calls .nextCallback

`secondsToTimeString(duration: number): string {}`
- Accepts seconds, returns string of time format: mm:ss

`setNextButtonFunction(callback: () => {}): void {]`
- Accepts callback which runs when .next is called or .buttonNext is "clicked"

`setDisplayText(displayText: string, isError: boolean = false): void {}`
- Sets the text of player's display, isError set's display color: red

`setDisplayHref(target: string | null = null): void {}`
- Sets scroll-to-target when clicking on player's display text
