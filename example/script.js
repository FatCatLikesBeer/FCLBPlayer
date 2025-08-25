"use strict"
import { FCLBPlayer } from "./FCLBPlayer.js";

const player = new FCLBPlayer("player-container");
player.audioElem.src = "./tracks/01_Klax_Lucid_2018.mp3";

let index = 0, trackIndex = 0;
document.getElementById("title-changer")?.addEventListener("click", () => {
  if (1 == (index++ % 2)) {
    player.setDisplayText("TODO: Manipulating display should be handled by a setDisplay method which updates CSS variables for animation scrolling");
    // Long text to demonstrate scrolling
  } else {
    player.setDisplayText("TODO: Manipulating display should be handled b", true);
    // Displays can render errors too
  }
});

const tracks = [
  "./tracks/01_Klax_Lucid_2018.mp3",
  "./tracks/02_Klax_feat_Charli_Brix_Become_2018.mp3",
  "./tracks/03_Klax_Boogieboard_2018.mp3",
  "./tracks/04_Klax_Regulus_2018.mp3",
  "./tracks/05_Klax_Phased_Out_2018.mp3",
  "./tracks/05_Klax_Seven_Dials_2018.mp3",
  "this will throw an error?!",
];

player.setNextButtonFunction(() => {
  const selectedTrack = tracks[(player.isRandom ? Math.floor(Math.random() * tracks.length) : ++trackIndex) % tracks.length];
  player.play(selectedTrack);
  player.setDisplayText(selectedTrack.split("/")[2].split(".")[0]);
  player.setDisplayHref(`/#content${Math.ceil(Math.random() * 4)}`);
});
