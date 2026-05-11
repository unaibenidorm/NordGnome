import GLib from "gi://GLib";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import * as Main from "resource:///org/gnome/shell/ui/main.js";
import { NordVPNIndicator } from "./indicator.js";

export default class NordVPNExtension extends Extension {
  enable() {
    this._settings = this.getSettings();
    this._indicator = new NordVPNIndicator(this);

    this._indicator.quickSettingsItems.push(this._indicator._toggle);
    Main.panel.statusArea.quickSettings.addExternalIndicator(this._indicator);

    if (this._settings.get_boolean("status-check")) {
      this.startStatusCheckLoop();
    } else {
      this._indicator.checkStatusAndUpdate();
    }

    this._settingsChangedId = this._settings.connect("changed", (settings) => {
      if (settings.get_boolean("status-check")) {
        this.startStatusCheckLoop();
      } else {
        this._removeStatusCheckLoop();
      }
    });
  }

  disable() {
    this._indicator.quickSettingsItems.forEach((item) => item.destroy());
    this._indicator.destroy();
    this._indicator = null;

    this._removeStatusCheckLoop();

    if (this._settingsChangedId) {
      this._settings.disconnect(this._settingsChangedId);
      this._settingsChangedId = null;
    }

    this._settings = null;
  }

  _removeStatusCheckLoop() {
    if (this._statusCheckSourceId) {
      GLib.source_remove(this._statusCheckSourceId);
      this._statusCheckSourceId = null;
    }
  }

  startStatusCheckLoop() {
    this._removeStatusCheckLoop();

    const freq = this._settings.get_uint("status-check-freq");
    if (freq <= 0) return;

    // Use GLib.timeout_add_seconds for a repeating timer.
    // Returns a source ID that can be cleanly removed on disable().
    this._statusCheckSourceId = GLib.timeout_add_seconds(
      GLib.PRIORITY_DEFAULT, freq,
      () => {
        if (this._indicator) {
          this._indicator.checkStatusAndUpdate();
        }
        return GLib.SOURCE_CONTINUE;
      }
    );
  }
}
