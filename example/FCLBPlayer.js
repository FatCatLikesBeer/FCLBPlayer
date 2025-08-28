/**
 * FCLBPlayer
 * @param {string} playerID ID string of HTMLAudioElement
 */
export default class FCLBPlayer {
  /**
   * @param {string} playerID
   */
  constructor(playerID) {
    //////////////////////////////////////////////////////////////
    //              Property Declarations
    //////////////////////////////////////////////////////////////
    this.mainElement = /** @type {HTMLDivElement} */ (document.getElementById(playerID));
    this.#injectHTML();
    this.#injectCSS();
    this.audioElem = /** @type {HTMLAudioElement} */ (this.mainElement.querySelector("audio"));
    this.audioElem.volume = 0.15; // Set low because my speakers are default loud

    this.isPlaying = false;
    this.isRandom = false;
    this.isAuto = false;

    // Left side controlls
    this.buttonPlayPause = this.mainElement.querySelector("#fclb-player-play-pause");
    this.buttonNext = this.mainElement.querySelector("#fclb-player-next");
    this.buttonRandom = this.mainElement.querySelector("#fclb-player-random");
    this.buttonAuto = this.mainElement.querySelector("#fclb-player-auto");

    // Central controlls & display
    this.display = /** @type {HTMLSpanElement} */ (this.mainElement.querySelector("#fclb-player-title span"));
    this.currentTime = /** @type {HTMLSpanElement} */ (this.mainElement.querySelector("#fclb-player-current-time"));
    this.duration = /** @type {HTMLSpanElement} */ (this.mainElement.querySelector("#fclb-player-duration"));
    this.scrubber = /** @type {HTMLInputElement} */ (this.mainElement.querySelector("#fclb-player-scrubber"));
    this.volumeSlider = /** @type {HTMLInputElement} */ (this.mainElement.querySelector("#fclb-player-volume"));

    // Right side controlls
    this.downloadButton = /** @type {HTMLAnchorElement} */ (this.mainElement.querySelector("#fclb-player-download"));


    //////////////////////////////////////////////////////////////
    //              Bindings
    //////////////////////////////////////////////////////////////
    this.injectHTML = this.#injectHTML.bind(this);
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
    this.getHref = this.getHref.bind(this);
    this.getDuration = this.getDuration.bind(this);
    this.preloadTrack = this.preloadTrack.bind(this);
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
    //              Render "Loop"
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
    navigator.mediaSession.setActionHandler("play", () => {
      this.play();
    });
    navigator.mediaSession.setActionHandler("pause", () => {
      this.pause();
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
    const playIcon = this.buttonPlayPause?.querySelector("#fclb-player-play-icon");
    const pauseIcon = this.buttonPlayPause?.querySelector("#fclb-player-pause-icon");
    if ("playing" == playerState) {
      playIcon?.classList.replace("fclb-selected", "fclb-unselected");
      pauseIcon?.classList.replace("fclb-unselected", "fclb-selected");
    } else if ("paused" == playerState) {
      playIcon?.classList.replace("fclb-unselected", "fclb-selected");
      pauseIcon?.classList.replace("fclb-selected", "fclb-unselected");
    }
  }

  /**
   * 1) If trackSrc passed, sets audio src to arg
   * 2) Calls play method on autio element
   * @param {string | PlayObject | null} playObject
   * @returns {void}
   */
  play(playObject = null) {
    // Load track then play
    if ("string" == typeof playObject) {
      this.audioElem.src = playObject;
    } else if ("object" == typeof playObject) {
      if (playObject?.src) this.audioElem.src = playObject.src;
      if (playObject?.display) this.setDisplayText(playObject.display);
      if (playObject?.href) this.setDisplayHref(playObject.href);
    }

    /** @type {string} display */
    let display;

    if ("string" == typeof playObject) {
      display = playObject
    } else {
      display = playObject?.src ?? "null";
    }

    this.audioElem
      .play()
      .then(() => {
        this.isPlaying = true;
      })
      .catch((err) => {
        // Stop play, strip data
        // Render state
        // Display/log error
        if (!this.display) return;
        this.audioElem.removeAttribute("src");
        this.setCurrentTime(0);
        this.duration.innerText = this.secondsToTimeString(0);
        this.setDisplayText(`404 - Could not find track: ${display}`, true);
        console.error(`Could not play track, track requested: ${display}`, err);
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
    const element = /** @type {SVGAElement} */ (this.mainElement.querySelector("#fclb-player-random svg"));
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
    const element = /** @type {SVGAElement} */ (this.mainElement.querySelector("#fclb-player-auto svg"));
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
   * @param {Event} event
   * @returns {void}
   */
  handleScrub(event) {
    if (event.type != "input") return;
    const target = /** @type {HTMLInputElement} */ (event.target);
    this.audioElem.currentTime = (parseFloat(target.value) * this.audioElem.duration);
  }

  /**
   * Binds vertical input to audio elements current volume
   * @param {Event} event
   * @returns {void}
   */
  handleVolume(event) {
    if (event.type != "input") return;
    const target = /** @type {HTMLInputElement} */ (event.target);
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
    const container = /** @type {HTMLDivElement} */ (document.getElementById("fclb-player-title"));
    this.display.innerHTML = isError ? `<span style="color: red">${displayText}</span>` : displayText;
    const overflow = this.display.scrollWidth - container.clientWidth;
    if (overflow > 0) {
      this.display.style.setProperty("--scroll-distance", `-${overflow}px`);
      this.display.style.animation = "fclb-scroll-dynamic 12s linear infinite alternate";
    } else {
      this.display.style.removeProperty("animation");
    }
  }

  /**
   * Sets/Removes Display Anchor tag href attribute
   * @param {string | null} target
   */
  setDisplayHref(target = null) {
    const href = this.mainElement.querySelector("#fclb-player-title a");
    if (null == target) {
      href?.removeAttribute("href");
      return;
    }
    href?.setAttribute("href", target);
  }

  /**
   * Loads track into player
   * @param {PlayObject} targetData
   * @returns {void}
   */
  preloadTrack(targetData) {
    this.audioElem.src = targetData.src;
    this.setDisplayText(targetData.display);
    this.setDisplayHref(targetData.href);
  }

  /**
   * Returns the href of display text
   * @returns {string | null | undefined}
   */
  getHref() {
    const result = /** @type {HTMLAnchorElement} */ (document.querySelector("#fclb-player-title a"));
    return result.getAttribute("href");
  }

  /**
   * Injects CSS into document
   * @returns {void}
   */
  #injectCSS() {
    const style = document.createElement("style");
    style.textContent = `
      .fclb-selected {
        display: block;
      }
      .fclb-unselected {
        display: none;
      }
      .fclb-td-none {
        text-decoration: none;
        color: black;
        cursor: pointer;
      }
      #fclb-player-container {
        font-family: monospace;
      }
      #fclb-player-scrubber-container {
        display: flex;
        flex-direction: row;
        gap: 12px;
      }
      #fclb-player-scrubber {
        width: stretch;
      }
      #fclb-player-interface {
        display: flex;
        flex-direction: row;
        justify-content: start;
        align-items: center;
      }
      #fclb-player-display-container-1 {
        border: 1px solid black;
        border-left: none;
        border-right: none;
        padding: 0px 8px;
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
      }
      #fclb-player-display-container {
        display: flex;
        width: 60vw;
        min-width: 200px;
        max-width: 500px;
        height: 40px;
        flex-direction: column;
        justify-content: center;
        align-items: left;
        gap: 8px;
        padding-left: 8px;
        padding-right: 8px;
      }
      #fclb-player-controlls-container {
        border: 1px black solid;
        border-right: 1px black dotted;
        border-radius: 12px 0 0 12px ;
        padding: 0px 8px;
        height: 64px;
        display: flex;
        flex-direction: column;
        justify-content: space-evenly;
        align-items: center;
      }
      #fclb-player-tail {
        border: 1px black solid;
        border-left: 1px black dotted;
        border-radius: 0 12px 12px 0;
        padding: 0 8px;
        height: 64px;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
      }
      #fclb-player-controlls-container>div {
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
        gap: 16px;
      }
      #fclb-player-controlls-container :first-child {
        margin-top: 1px;
      }
      #fclb-player-volume {
        height: 60px;
        writing-mode: vertical-lr;
        direction: rtl;
      }
      #fclb-player-title {
        width: auto;
        align-self: left;
        overflow-x: clip;
        text-wrap: nowrap;
      }
      #fclb-player-title span {
        display: inline-block;
      }
      #fclb-player-controlls-container #fclb-player-auto svg {
        vertical-align: 4px;
      }

      @keyframes fclb-scroll-dynamic {
        0% {
          transform: translateX(0);
        }
        30% {
          transform: translateX(var(--scroll-distance));
        }
        50% {
          transform: translateX(var(--scroll-distance));
        }
        80% {
          transform: translateX(0);
        }
        100% {
          transform: translateX(0);
        }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Injects HTML into mainElement
   * @returns {void}
   */
  #injectHTML() {
    this.mainElement.innerHTML = `
    <div id="fclb-player-container">
      <audio id="fclb-player-audio-element" hidden></audio>
      <div id="fclb-player-interface">
        <div id="fclb-player-controlls-container">
          <div>
            <div id="fclb-player-play-pause" title="Play/Pause">
              <a class="fclb-td-none">
                <div id="fclb-player-play-icon" class="fclb-selected">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-play-fill" viewBox="0 0 16 16">
                    <path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393"/>
                  </svg>
                </div>
                <div id="fclb-player-pause-icon" class="fclb-unselected">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-pause-fill" viewBox="0 0 16 16">
                    <path d="M5.5 3.5A1.5 1.5 0 0 1 7 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5m5 0A1.5 1.5 0 0 1 12 5v6a1.5 1.5 0 0 1-3 0V5a1.5 1.5 0 0 1 1.5-1.5"/>
                  </svg>
                </div>
              </a>
            </div>
            <div id="fclb-player-next" title="Play Next">
              <a class="fclb-td-none">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-skip-forward-fill" viewBox="0 0 16 16">
                  <path d="M15.5 3.5a.5.5 0 0 1 .5.5v8a.5.5 0 0 1-1 0V8.753l-6.267 3.636c-.54.313-1.233-.066-1.233-.697v-2.94l-6.267 3.636C.693 12.703 0 12.324 0 11.693V4.308c0-.63.693-1.01 1.233-.696L7.5 7.248v-2.94c0-.63.693-1.01 1.233-.696L15 7.248V4a.5.5 0 0 1 .5-.5"/>
                </svg>
              </a>
            </div>
          </div>
          <div>
            <div id="fclb-player-random" title="Random Next">
              <a class="fclb-td-none">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="grey" class="bi bi-shuffle" viewBox="0 0 16 16">
                  <path fill-rule="evenodd" d="M0 3.5A.5.5 0 0 1 .5 3H1c2.202 0 3.827 1.24 4.874 2.418.49.552.865 1.102 1.126 1.532.26-.43.636-.98 1.126-1.532C9.173 4.24 10.798 3 13 3v1c-1.798 0-3.173 1.01-4.126 2.082A9.6 9.6 0 0 0 7.556 8a9.6 9.6 0 0 0 1.317 1.918C9.828 10.99 11.204 12 13 12v1c-2.202 0-3.827-1.24-4.874-2.418A10.6 10.6 0 0 1 7 9.05c-.26.43-.636.98-1.126 1.532C4.827 11.76 3.202 13 1 13H.5a.5.5 0 0 1 0-1H1c1.798 0 3.173-1.01 4.126-2.082A9.6 9.6 0 0 0 6.444 8a9.6 9.6 0 0 0-1.317-1.918C4.172 5.01 2.796 4 1 4H.5a.5.5 0 0 1-.5-.5"/>
                  <path d="M13 5.466V1.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384l-2.36 1.966a.25.25 0 0 1-.41-.192m0 9v-3.932a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384l-2.36 1.966a.25.25 0 0 1-.41-.192"/>
                </svg>
              </a>
            </div>
            <div id="fclb-player-auto" title="Auto Play Next/Random">
              <a class="fclb-td-none">
                <div class="fclb-selected">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="grey" class="bi bi-forward" viewBox="0 0 16 16">
                    <path d="M9.502 5.513a.144.144 0 0 0-.202.134V6.65a.5.5 0 0 1-.5.5H2.5v2.9h6.3a.5.5 0 0 1 .5.5v1.003c0 .108.11.176.202.134l3.984-2.933.042-.028a.147.147 0 0 0 0-.252l-.042-.028zM8.3 5.647a1.144 1.144 0 0 1 1.767-.96l3.994 2.94a1.147 1.147 0 0 1 0 1.946l-3.994 2.94a1.144 1.144 0 0 1-1.767-.96v-.503H2a.5.5 0 0 1-.5-.5v-3.9a.5.5 0 0 1 .5-.5h6.3z"/>
                  </svg>
                </div>
                <div class="fclb-unselected" hidden>
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-forward-fill" viewBox="0 0 16 16">
                    <path d="m9.77 12.11 4.012-2.953a.647.647 0 0 0 0-1.114L9.771 5.09a.644.644 0 0 0-.971.557V6.65H2v3.9h6.8v1.003c0 .505.545.808.97.557"/>
                  </svg>
                </div>
              </a>
            </div>
          </div>
        </div>
        <div id="fclb-player-display-container-1">
          <div id="fclb-player-display-container">
            <div id="fclb-player-title">
              <a class="fclb-td-none"><span><span style="color:dodgerblue;">Click a track to play!</span></span></a>
            </div>
            <div id="fclb-player-scrubber-container">
              <span id="fclb-player-current-time">0:00</span>
              <input title="Track Scrubber" id="fclb-player-scrubber" type="range" min="0" max="1" step="any" value="0"></input>
              <span id="fclb-player-duration">0:00</span>
            </div>
          </div>
          <input title="Volume" id="fclb-player-volume" type="range" min="0" max="1" step="any" value="0"></input>
        </div>
        <div id="fclb-player-tail">
          <div title="Download">
            <a id="fclb-player-download" download class="fclb-td-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-download" viewBox="0 0 16 16">
                <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5"/>
                <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
    `;
  }
}

/**
 * @typedef PlayObject
 * @property {string} src
 * @property {string} display
 * @property {string} href
 */

// TODO: Throw error if trying to create more than FCLBPlayer instance.
// TODO: make use of private methods/properties
// TODO: Organize Setter/Getter functions
// TODO: Create setters/getters for Display, href, and src
// TODO: Get rid of publicly accessable properties like isRandom and isAuto
