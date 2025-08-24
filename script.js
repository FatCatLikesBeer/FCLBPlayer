"use strict";
/**
 * Designed for Portability
 */
class AudioPlayer {
  /**
   * @param {string} playerID
   */
  constructor(playerID) {
    //////////////////////////////////////////////////////////////
    //              Property Declarations
    //////////////////////////////////////////////////////////////
    this.mainElement = /** @type {HTMLDivElement} */ (document.getElementById(playerID));
    this.audioElem = /** @type {HTMLAudioElement} */ (this.mainElement.querySelector("audio"));
    this.audioElem.volume = 0.15;

    this.currentTrack = this.audioElem.src;
    this.isPlaying = false;
    this.isRandom = false;
    this.isAuto = false;

    // Left side controlls
    this.buttonPlayPause = this.mainElement.querySelector("#player-play-pause");
    this.buttonNext = this.mainElement.querySelector("#player-next");
    this.buttonRandom = this.mainElement.querySelector("#player-random");
    this.buttonAuto = this.mainElement.querySelector("#player-auto");

    // Central controlls & display
    this.display = /** @type {HTMLSpanElement} */ (this.mainElement.querySelector("#player-title span"));
    this.currentTime = /** @type {HTMLSpanElement} */ (this.mainElement.querySelector("#player-current-time"));
    this.duration = /** @type {HTMLSpanElement} */ (this.mainElement.querySelector("#player-duration"));
    this.scrubber = /** @type {HTMLInputElement} */ (this.mainElement.querySelector("#player-scrubber"));
    this.volumeSlider = /** @type {HTMLInputElement} */ (this.mainElement.querySelector("#player-volume"));

    // Right side controlls
    this.downloadButton = /** @type {HTMLAnchorElement} */ (this.mainElement.querySelector("#player-download"));


    //////////////////////////////////////////////////////////////
    //              Bindings
    //////////////////////////////////////////////////////////////
    this.play = this.play.bind(this);
    this.pause = this.pause.bind(this);
    this.togglePlay = this.togglePlay.bind(this);
    this.toggleAuto = this.toggleAuto.bind(this);
    this.toggleRandom = this.toggleRandom.bind(this);
    this.handleScrub = this.handleScrub.bind(this);
    this.handleVolume = this.handleVolume.bind(this);
    this.scrubPlay = this.scrubPlay.bind(this);
    this.scrubPause = this.scrubPause.bind(this);
    this.setUIState = this.setUIState.bind(this);
    this.getDuration = this.getDuration.bind(this);
    this.setDisplayText = this.setDisplayText.bind(this);
    this.setDisplayHref = this.setDisplayHref.bind(this);
    this.getCurrentTime = this.getCurrentTime.bind(this);
    this.setCurrentTime = this.setCurrentTime.bind(this);
    this.secondsToTimeString = this.secondsToTimeString.bind(this);

    this.nextCallback = function() {
      console.log("%cNext button is currently undefined", "color: red");
      console.log("use setNextButtonFunction method to assign behavior to this element");
    }


    //////////////////////////////////////////////////////////////
    //              Event Listener Assignments
    //////////////////////////////////////////////////////////////

    // Left
    this.buttonPlayPause?.addEventListener("click", this.togglePlay);
    this.buttonNext?.addEventListener("click", () => {
      this.next();
    });
    this.buttonRandom?.addEventListener("click", this.toggleRandom);
    this.buttonAuto?.addEventListener("click", this.toggleAuto)
    // Center
    this.scrubber.addEventListener("mousedown", this.scrubPause);
    this.scrubber.addEventListener("mouseup", this.scrubPlay);
    this.scrubber.addEventListener("input", this.handleScrub);
    this.volumeSlider.addEventListener("input", this.handleVolume);
    // Right: Not needed


    //////////////////////////////////////////////////////////////
    //              Renter "Loop"
    //////////////////////////////////////////////////////////////
    this.audioElem.addEventListener("loadedmetadata", () => {
      this.duration.innerText = this.secondsToTimeString(this.audioElem.duration);
      this.volumeSlider.value = this.audioElem.volume.toString();
      this.downloadButton.href = this.audioElem.src;
    })
    this.audioElem.addEventListener("timeupdate", () => {
      this.currentTime.innerText = this.secondsToTimeString(this.audioElem.currentTime);
      this.scrubber.value = (this.audioElem.currentTime / this.audioElem.duration).toString();
    });
    this.audioElem.addEventListener("ended", () => {
      this.setUIState("paused");
      if (this.isAuto) this.next();
    });
    this.audioElem.addEventListener("pause", () => {
      this.setUIState("paused");
    });
    this.audioElem.addEventListener("playing", () => {
      this.setUIState("playing");
    });
    this.audioElem.addEventListener("error", (err) => {
      this.setCurrentTime(0);
      this.duration.innerText = this.secondsToTimeString(0);
      this.scrubber.value = "0";
      console.error(err);
    });
  }

  //////////////////////////////////////////////////////////////
  //              Method Defintiions
  //////////////////////////////////////////////////////////////
  /**
   * Sets UI to state
   * @param {"playing" | "paused"} playerState
   * @returns {void}
   */
  setUIState(playerState) {
    const playIcon = this.buttonPlayPause?.querySelector("#player-play-icon");
    const pauseIcon = this.buttonPlayPause?.querySelector("#player-pause-icon");
    if ("playing" == playerState) {
      playIcon?.classList.replace("selected", "unselected");
      pauseIcon?.classList.replace("unselected", "selected");
    } else if ("paused" == playerState) {
      playIcon?.classList.replace("unselected", "selected");
      pauseIcon?.classList.replace("selected", "unselected");
    }
  }

  /**
   * 1) If trackSrc passed, sets audio src to arg
   * 2) Calls play method on autio element
   * @param {string | null} trackSrc
   * @returns {void}
   */
  play(trackSrc = null) {
    // Load track then play
    if (trackSrc) this.audioElem.src = trackSrc;

    this.audioElem
      .play()
      .then(() => {
        this.isPlaying = true;
      }).catch((err) => {
        // Stop play, strip data
        // Render state
        // Display/log error
        if (!this.display) return;
        this.audioElem.removeAttribute("src");
        this.setCurrentTime(0);
        this.duration.innerText = this.secondsToTimeString(0);
        this.setDisplayText(`404 - Could not find track: ${trackSrc}`, true);
        console.error(`Could not play track, track requested: ${trackSrc}`, err);
      });
  }

  /**
   * Calls pause method on audio element.
   * @returns {void}
   */
  pause() {
    this.isPlaying = false;
    this.audioElem.pause();
  }

  /**
   * Toggle on play/pause
   * @returns {void}
   */
  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  /**
   * Toggles on/off random
   * @returns {void}
   */
  toggleRandom() {
    this.isRandom = !this.isRandom;
    const element = /** @type {SVGAElement} */ (this.mainElement.querySelector("#player-random svg"));
    if (this.isRandom) {
      element.setAttribute("fill", "dodgerblue");
    } else {
      element.setAttribute("fill", "grey");
    }
  }

  /**
   * Toggles on/off Auto Play
   */
  toggleAuto() {
    this.isAuto = !this.isAuto;
    const element = /** @type {SVGAElement} */ (this.mainElement.querySelector("#player-auto svg"));
    if (this.isAuto) {
      element.setAttribute("fill", "dodgerblue");
    } else {
      element.setAttribute("fill", "grey");
    }
  }

  /**
   * This is the pause method to use
   * when manipulating scrubbing
   */
  scrubPause() {
    this.audioElem.pause();
  }

  /**
   * This is the play method to use
   * when manipulating scrubbing
   */
  scrubPlay() {
    if (this.isPlaying) {
      this.audioElem.play();
    }
  }

  /**
   * Binds scrubber input to audio elements current time
   * @param {Event} e
   * @returns {void}
   */
  handleScrub(e) {
    if (e.type != "input") return;
    const target = /** @type {HTMLInputElement} */ (e.target);
    this.audioElem.currentTime = (parseFloat(target.value) * this.audioElem.duration);
  }

  /**
   * Binds vertical input to audio elements current volume
   * @param {Event} e
   * @returns {void}
   */
  handleVolume(e) {
    if (e.type != "input") return;
    const target = /** @type {HTMLInputElement} */ (e.target);
    this.audioElem.volume = parseFloat(target.value);
  }

  /**
   * @param {number} time
   * @returns {void}
   */
  setCurrentTime(time) {
    this.audioElem.currentTime = time;
  }

  /**
   * Retruns autio elements current time
   * @returns {number}
   */
  getCurrentTime() {
    return this.audioElem.currentTime;
  }

  /**
   * Returns duration of track loaded in audio element
   * @returns {number}
   */
  getDuration() {
    return this.audioElem.duration;
  }

  back() {
    console.log("This method is undefined");
  }

  /**
   * Calls the callback function passed in nextCallback method
   * @returns {void}
   */
  next() {
    this.nextCallback();
  }

  /**
   * Seconds to Time String
   * @param {number} duration time in seconds
   * @returns {string} Time in minutes & seconds
   */
  secondsToTimeString(duration) {
    const minutes = Math.floor(duration / 60).toString().padStart(2, " ");
    const seconds = Math.floor(duration % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  /**
   * Pass a callback function to define the
   * behavior of 'next' button
   * @param {() => void} callback
   * @returns {void}
   */
  setNextButtonFunction(callback) {
    if (!callback) throw new Error("Callback function required");
    if ("function" != typeof callback) throw new Error("Argument is not a function");
    this.nextCallback = callback;
  }

  /**
   * Sets Display Text
   * @param {string} displayText
   * @param {boolean} isError
   */
  setDisplayText(displayText, isError = false) {
    const container = /** @type {HTMLDivElement} */ (document.getElementById("player-title"));
    this.display.innerHTML = isError ? `<span style="color: red">${displayText}</span>` : displayText;
    const overflow = this.display.scrollWidth - container.clientWidth;
    if (overflow > 0) {
      this.display.style.setProperty("--scroll-distance", `-${overflow}px`);
      this.display.style.animation = "scroll-dynamic 12s linear infinite alternate";
    } else {
      this.display.style.removeProperty("animation");
    }
  }

  /**
   * Sets/Removes Display Anchor tag href attribute
   * @param {string | null} target
   */
  setDisplayHref(target = null) {
    const href = this.mainElement.querySelector("#player-title a");
    if (null == target) {
      href?.removeAttribute("href");
      return;
    }
    href?.setAttribute("href", target);
  }
}

const player = new AudioPlayer("player-container");
player.audioElem.src = "./tracks/01_Klax_Lucid_2018.mp3";

let index = 0, trackIndex = 0;
document.getElementById("title-changer")?.addEventListener("click", () => {
  if (1 == (index++ % 2)) {
    player.setDisplayText("TODO: Manipulating display should be handled by a setDisplay method which updates CSS variables for animation scrolling");
  } else {
    player.setDisplayText("TODO: Manipulating display should be handled b", true);
  }
});

const tracks = [
  "./tracks/01_Klax_Lucid_2018.mp3",
  "./tracks/02_Klax_feat_Charli_Brix_Become_2018.mp3",
  "./tracks/03_Klax_Boogieboard_2018.mp3",
  "./tracks/04_Klax_Regulus_2018.mp3",
  "./tracks/05_Klax_Phased_Out_2018.mp3",
  "./tracks/05_Klax_Seven_Dials_2018.mp3",
  "./tracks/Pornhub_Ringtone.m4r",
  "this will throw an error?!",
];

player.setNextButtonFunction(() => {
  const selectedTrack = tracks[(player.isRandom ? Math.floor(Math.random() * tracks.length) : ++trackIndex) % tracks.length];
  player.play(selectedTrack);
  player.setDisplayText(selectedTrack.split("/")[2].split(".")[0]);
  player.setDisplayHref(`/#content${Math.ceil(Math.random() * 4)}`);
});
