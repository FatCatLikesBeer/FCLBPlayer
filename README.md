# FCPlayer: Custom Wrapper for HTMLAudioElement

The default HTMLAudioElement is just fine for playing music but
has absolutely no APIs for handling multiple tracks. FCPlayer
is a wrapper that minimally extends HTMLAudioElement by adding
4 buttons ("next", "random", "auto", "download"), and a text display.

### Properties
`mainElement: HTMLDivElement`
- Top level element for FCPlayer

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

`currentTime: HTMLSpanElement`

`duration: HTMLSpanElement`

`scrubber: HTMLInputElement`

`volumeSlider: HTMLInputElement`

### Methods
`setUIState(playerState: "playing" | "paused"): void {}`
- Sets UI buttons to state

`play(trackSrc = null): void {}`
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

`handleScrub(e: Event): void {}`
- Binds scrubber input to audio elements current time

`handleVolume(e: Event): void {}`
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
