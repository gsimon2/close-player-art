import constants from "../Constants.js";
import { registerSettings } from "./settings.js";

const socketName = `module.${constants.modName}`;

const closeImagePopout = () => {
   const imagePopout = document.querySelector(
      '.image-popout button[data-action="close"]'
   );
   if (imagePopout) {
      imagePopout.click();
      return;
   }

   const legacyImagePopout = document.querySelector(".image-popout a.close");
   if (legacyImagePopout) {
      legacyImagePopout.click();
      return;
   }

   const journalPopout = document.querySelector(".journal-sheet a.close");
   if (journalPopout) {
      journalPopout.click();
      return;
   }
};

// Closes the open image popout for the GM and on every player's screen.
// Non-GM users can only close their own popout.
const closeForAll = () => {
   closeImagePopout();
   if (game.user.isGM === true) {
      game.socket.emit(socketName);
   }
};

// Public API, usable from macros:
//   ClosePlayerArt.closeImagePopout();
//   game.modules.get("close-player-art").api.closeImagePopout();
export class ClosePlayerArt {
   static closeImagePopout() {
      closeForAll();
   }
}

Hooks.on("init", () => {
   registerSettings();
   globalThis.ClosePlayerArt = ClosePlayerArt;
   game.modules.get(constants.modName).api = ClosePlayerArt;
});

Hooks.on("ready", () => {
   if (game.user.isGM === true) {
      document.addEventListener("keypress", (e) => {
         if (
            e.key == game.settings.get(constants.modName, "hotkey") &&
            e.target.tagName.toUpperCase() != "INPUT" &&
            e.target.tagName.toUpperCase() != "TEXTAREA"
         ) {
            closeForAll();
         }
      });
   }

   game.socket.on(socketName, closeImagePopout);
});
