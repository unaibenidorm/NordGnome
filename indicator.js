import Gio from "gi://Gio";
import GLib from "gi://GLib";
import GObject from "gi://GObject";
import St from "gi://St";
import Clutter from "gi://Clutter";
import * as Main from "resource:///org/gnome/shell/ui/main.js";
import { spawnCommandLine } from "resource:///org/gnome/shell/misc/util.js";
import * as QuickSettings from "resource:///org/gnome/shell/ui/quickSettings.js";
import * as PopupMenu from "resource:///org/gnome/shell/ui/popupMenu.js";

const NordVPNStatus = Object.freeze({
  Connected: "Connected",
  Connecting: "Connecting",
  Disconnected: "Disconnected",
  Reconnecting: "Reconnecting",
  Error: "Error",
});

const countryToFlag = (country) => {
  const flags = {
    "Afghanistan": "🇦🇫", "Albania": "🇦🇱", "Algeria": "🇩🇿", "Andorra": "🇦🇩",
    "Angola": "🇦🇴", "Argentina": "🇦🇷", "Armenia": "🇦🇲", "Australia": "🇦🇺",
    "Austria": "🇦🇹", "Azerbaijan": "🇦🇿", "Bahamas": "🇧🇸", "Bahrain": "🇧🇭",
    "Bangladesh": "🇧🇩", "Barbados": "🇧🇧", "Belgium": "🇧🇪", "Belize": "🇧🇿",
    "Bermuda": "🇧🇲", "Bhutan": "🇧🇹", "Bolivia": "🇧🇴", "Bosnia_And_Herzegovina": "🇧🇦",
    "Brazil": "🇧🇷", "Brunei_Darussalam": "🇧🇳", "Bulgaria": "🇧🇬", "Cambodia": "🇰🇭",
    "Canada": "🇨🇦", "Cayman_Islands": "🇰🇾", "Chad": "🇹🇩", "Chile": "🇨🇱",
    "Colombia": "🇨🇴", "Comoros": "🇰🇲", "Costa_Rica": "🇨🇷", "Cote_Divoire": "🇨🇮",
    "Croatia": "🇭🇷", "Cyprus": "🇨🇾", "Czech_Republic": "🇨🇿", "Denmark": "🇩🇰",
    "Dominican_Republic": "🇩🇴", "Ecuador": "🇪🇨", "Egypt": "🇪🇬", "El_Salvador": "🇸🇻",
    "Estonia": "🇪🇪", "Ethiopia": "🇪🇹", "Fiji": "🇫🇯", "Finland": "🇫🇮",
    "France": "🇫🇷", "Georgia": "🇬🇪", "Germany": "🇩🇪", "Ghana": "🇬🇭",
    "Greece": "🇬🇷", "Greenland": "🇬🇱", "Guam": "🇬🇺", "Guatemala": "🇬🇹",
    "Honduras": "🇭🇳", "Hong_Kong": "🇭🇰", "Hungary": "🇭🇺", "Iceland": "🇮🇸",
    "India": "🇮🇳", "Indonesia": "🇮🇩", "Iraq": "🇮🇶", "Ireland": "🇮🇪",
    "Isle_Of_Man": "🇮🇲", "Israel": "🇮🇱", "Italy": "🇮🇹", "Jamaica": "🇯🇲",
    "Japan": "🇯🇵", "Jersey": "🇯🇪", "Jordan": "🇯🇴", "Kazakhstan": "🇰🇿",
    "Kenya": "🇰🇪", "Kuwait": "🇰🇼", "Lao_Peoples_Democratic_Republic": "🇱🇦", "Latvia": "🇱🇻",
    "Lebanon": "🇱🇧", "Libyan_Arab_Jamahiriya": "🇱🇾", "Liechtenstein": "🇱🇮", "Lithuania": "🇱🇹",
    "Luxembourg": "🇱🇺", "Malaysia": "🇲🇾", "Malta": "🇲🇹", "Mauritania": "🇲🇷",
    "Mauritius": "🇲🇺", "Mexico": "🇲🇽", "Moldova": "🇲🇩", "Monaco": "🇲🇨",
    "Mongolia": "🇲🇳", "Montenegro": "🇲🇪", "Morocco": "🇲🇦", "Mozambique": "🇲🇿",
    "Myanmar": "🇲🇲", "Nepal": "🇳🇵", "Netherlands": "🇳🇱", "New_Zealand": "🇳🇿",
    "Nigeria": "🇳🇬", "North_Macedonia": "🇲🇰", "Norway": "🇳🇴", "Pakistan": "🇵🇰",
    "Panama": "🇵🇦", "Papua_New_Guinea": "🇵🇬", "Paraguay": "🇵🇾", "Peru": "🇵🇪",
    "Philippines": "🇵🇭", "Poland": "🇵🇱", "Portugal": "🇵🇹", "Puerto_Rico": "🇵🇷",
    "Qatar": "🇶🇦", "Romania": "🇷🇴", "Rwanda": "🇷🇼", "Senegal": "🇸🇳",
    "Serbia": "🇷🇸", "Singapore": "🇸🇬", "Slovakia": "🇸🇰", "Slovenia": "🇸🇮",
    "Somalia": "🇸🇴", "South_Africa": "🇿🇦", "South_Korea": "🇰🇷", "Spain": "🇪🇸",
    "Sri_Lanka": "🇱🇰", "Suriname": "🇸🇷", "Sweden": "🇸🇪", "Switzerland": "🇨🇭",
    "Taiwan": "🇹🇼", "Tajikistan": "🇹🇯", "Tanzania": "🇹🇿", "Thailand": "🇹🇭",
    "Togo": "🇹🇬", "Trinidad_And_Tobago": "🇹🇹", "Tunisia": "🇹🇳", "Turkey": "🇹🇷",
    "Ukraine": "🇺🇦", "United_Arab_Emirates": "🇦🇪", "United_Kingdom": "🇬🇧", "United_States": "🇺🇸",
    "Uruguay": "🇺🇾", "Uzbekistan": "🇺🇿", "Venezuela": "🇻🇪", "Vietnam": "🇻🇳",
    "Yemen": "🇾🇪"
  };
  const normalizedCountry = country.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join('_');
  return flags[normalizedCountry] || "🏳️";
};

/**
 * Helper: safely close the Quick Settings panel.
 */
function _safeCloseQuickSettings() {
  try {
    if (Main.panel.statusArea.quickSettings)
      Main.panel.statusArea.quickSettings.menu.close();
  } catch (_e) {
    // ignore
  }
}

/**
 * Make an existing PopupSubMenuMenuItem's submenu scrollable.
 *
 * In GNOME Shell 50, PopupSubMenu.actor is already a St.ScrollView
 * but with vscrollbar_policy=NEVER. The built-in _needsScrollbar()
 * checks the top-level menu's CSS max-height, which doesn't apply
 * for QuickToggleMenu. So we override the open() method to always
 * enable scrolling when content exceeds maxHeight, and we manually
 * handle scroll events so they don't bubble to the parent menu.
 */
function _makeSubmenuScrollable(subMenuItem, maxHeight) {
  const submenu = subMenuItem.menu;        // PopupSubMenu instance
  const scrollView = submenu.actor;        // St.ScrollView

  // Set CSS max-height on the ScrollView itself
  scrollView.style = `max-height: ${maxHeight}px;`;

  // Override _needsScrollbar() — the original checks the TOP menu's CSS
  // max-height, which doesn't apply for QuickToggleMenu. We check the
  // actual content height against our maxHeight constraint instead.
  // The original open() method already calls this and sets
  // vscrollbar_policy accordingly.
  submenu._needsScrollbar = function() {
    const [, naturalHeight] = submenu.box.get_preferred_height(-1);
    return naturalHeight > maxHeight;
  };

  // Intercept scroll events on the ScrollView so they don't bubble
  // up to the parent QuickToggleMenu/BoxPointer
  scrollView.reactive = true;
  const scrollHandlerId = scrollView.connect('scroll-event', (_actor, event) => {
    // Only intercept if the scrollbar is actually active
    if (scrollView.vscrollbar_policy === St.PolicyType.NEVER)
      return Clutter.EVENT_PROPAGATE;

    const vscrollBar = scrollView.get_vscroll_bar();
    if (!vscrollBar || !vscrollBar.visible)
      return Clutter.EVENT_PROPAGATE;

    const adjustment = vscrollBar.get_adjustment();
    const step = adjustment.step_increment || 40;
    let value = adjustment.get_value();
    const direction = event.get_scroll_direction();

    if (direction === Clutter.ScrollDirection.UP) {
      value = Math.max(adjustment.lower, value - step);
    } else if (direction === Clutter.ScrollDirection.DOWN) {
      value = Math.min(adjustment.upper - adjustment.page_size, value + step);
    } else if (direction === Clutter.ScrollDirection.SMOOTH) {
      const [, dy] = event.get_scroll_delta();
      value = Math.max(adjustment.lower,
        Math.min(adjustment.upper - adjustment.page_size, value + dy * step));
    } else {
      return Clutter.EVENT_PROPAGATE;
    }

    adjustment.set_value(value);
    return Clutter.EVENT_STOP;
  });

  // Return a cleanup function
  return () => {
    if (scrollHandlerId)
      scrollView.disconnect(scrollHandlerId);
  };
}


const NordVPNToggle = GObject.registerClass(
  class NordVPNToggle extends QuickSettings.QuickMenuToggle {
    _init(extensionObject) {
      super._init({
        title: "NordVPN",
        gicon: Gio.icon_new_for_string(
          extensionObject.path + "/icons/nordvpn-symbolic.svg"
        ),
      });

      this._scrollCleanups = [];

      // Fake top-menu manager for country items.
      // Country submenus use this instead of the real QuickToggleMenu
      // so that opening a country doesn't auto-close the parent
      // "Countries" submenu via _setOpenedSubMenu().
      this._countryMenuManager = {
        _openedSubMenu: null,
        _setOpenedSubMenu(submenu) {
          if (this._openedSubMenu && this._openedSubMenu !== submenu)
            this._openedSubMenu.close(false);
          this._openedSubMenu = submenu;
        },
      };

      this.menu.setHeader(
        Gio.icon_new_for_string(extensionObject.path + "/icons/nordvpn-symbolic.svg"),
        "NordGnome"
      );

      // ── 1. Version and Technology ──────────────────────────────────────────
      this._versionItem = new PopupMenu.PopupMenuItem("Loading...", { reactive: false });
      this.menu.addMenuItem(this._versionItem);
      this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

      // ── 2. Locations ───────────────────────────────────────────────────────
      // Countries and Specialized are direct submenus of the top menu
      // (not nested inside a parent "Locations" submenu) because GNOME Shell's
      // _setOpenedSubMenu() auto-closes siblings, which breaks deeply nested menus.
      this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem("Locations"));

      this._countriesItem   = new PopupMenu.PopupSubMenuMenuItem("Countries");
      this._specializedItem = new PopupMenu.PopupSubMenuMenuItem("Specialized Servers");

      this.menu.addMenuItem(this._countriesItem);
      this.menu.addMenuItem(this._specializedItem);

      // Make Countries and Specialized scrollable
      this._scrollCleanups.push(_makeSubmenuScrollable(this._countriesItem, 350));
      this._scrollCleanups.push(_makeSubmenuScrollable(this._specializedItem, 250));

      this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

      // ── 3. Technology ──────────────────────────────────────────────────────
      this._techItem  = new PopupMenu.PopupSubMenuMenuItem("Technology");
      this._techItems = [];
      this.menu.addMenuItem(this._techItem);

      const addTech = (label, tech, proto) => {
        const item = new PopupMenu.PopupMenuItem(label);
        item.connect("activate", () => {
          spawnCommandLine(`nordvpn set technology ${tech}`);
          if (proto) spawnCommandLine(`nordvpn set protocol ${proto}`);
          this._updateSettings();
        });
        item._tech  = tech;
        item._proto = proto ?? null;
        this._techItem.menu.addMenuItem(item);
        this._techItems.push(item);
      };

      addTech("NordLynx",        "NordLynx");
      addTech("OpenVPN (UDP)",   "OpenVPN", "UDP");
      addTech("OpenVPN (TCP)",   "OpenVPN", "TCP");
      addTech("NordWhisper",     "NordWhisper");
      this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

      // ── 4. Settings ────────────────────────────────────────────────────────
      this._settingsSubMenu = new PopupMenu.PopupSubMenuMenuItem("Settings");
      this.menu.addMenuItem(this._settingsSubMenu);

      // Make Settings submenu scrollable
      this._scrollCleanups.push(_makeSubmenuScrollable(this._settingsSubMenu, 300));

      const addSwitch = (label, cmd) => {
        const item = new PopupMenu.PopupSwitchMenuItem(label, false);
        item.connect("toggled", (_item, state) => {
          spawnCommandLine(`nordvpn set ${cmd} ${state ? "on" : "off"}`);
          this._updateSettings();
        });
        this._settingsSubMenu.menu.addMenuItem(item);
        return item;
      };

      this._killSwitchItem       = addSwitch("Kill Switch",            "killswitch");
      this._firewallItem         = addSwitch("Firewall",               "firewall");
      this._lanDiscoveryItem     = addSwitch("LAN Discovery",          "landiscovery");
      this._threatProtectionItem = addSwitch("Threat Protection Lite", "threatprotectionlite");
      this._meshnetItem          = addSwitch("Meshnet",                "meshnet");
      this._postQuantumItem      = addSwitch("Post-quantum VPN",       "postquantum");
      this._autoConnectItem      = addSwitch("Auto-connect",           "autoconnect");
      this._virtualLocationItem  = addSwitch("Virtual Location",       "virtuallocation");
      this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

      // ── 5. Account ─────────────────────────────────────────────────────────
      this._accountItem = new PopupMenu.PopupSubMenuMenuItem("Account: Loading...");
      this.menu.addMenuItem(this._accountItem);

      this._accountEmailItem = new PopupMenu.PopupMenuItem("No info available", { reactive: false });
      this._accountItem.menu.addMenuItem(this._accountEmailItem);

      this._loginItem = new PopupMenu.PopupMenuItem("Login");
      this._loginItem.connect("activate", () => {
        spawnCommandLine("nordvpn login");
        _safeCloseQuickSettings();
      });
      this._accountItem.menu.addMenuItem(this._loginItem);

      this._logoutItem = new PopupMenu.PopupMenuItem("Logout");
      this._logoutItem.connect("activate", () => {
        spawnCommandLine("nordvpn logout");
        this._updateSettings();
      });
      this._accountItem.menu.addMenuItem(this._logoutItem);

      this._openStateChangedId = this.menu.connect("open-state-changed", (_menu, open) => {
        if (open) {
          this._updateSettings();
          this._updateLocations();
        }
      });
    }

    destroy() {
      // Clean up scroll event handlers
      for (const cleanup of this._scrollCleanups) {
        try { cleanup(); } catch (_e) { /* ignore */ }
      }
      this._scrollCleanups = [];

      if (this._openStateChangedId) {
        this.menu.disconnect(this._openStateChangedId);
        this._openStateChangedId = null;
      }
      super.destroy();
    }

    async _runCommand(args) {
      try {
        const proc = Gio.Subprocess.new(
          args,
          Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
        );
        return await new Promise((resolve, reject) => {
          proc.communicate_utf8_async(null, null, (proc, res) => {
            try {
              const [, stdout] = proc.communicate_utf8_finish(res);
              if (proc.get_successful()) resolve(stdout ?? "");
              else reject(new Error("Command failed"));
            } catch (e) {
              reject(e);
            }
          });
        });
      } catch {
        return "";
      }
    }

    async _updateSettings() {
      try {
        const [settingsOut, accountOut, versionOut] = await Promise.all([
          this._runCommand(["nordvpn", "settings"]),
          this._runCommand(["nordvpn", "account"]),
          this._runCommand(["nordvpn", "--version"]),
        ]);

        const getVal = (key) => {
          const re = new RegExp(`${key}:\\s*(enabled|disabled|on|off|[^\\n]+)`, "i");
          const match = settingsOut.match(re);
          return match ? match[1].trim() : null;
        };

        const technology = getVal("Technology") || "Unknown";
        const protocol   = getVal("Protocol")   || "";

        const versionMatch = versionOut.match(/Version\s+(.+)/i);
        const version = versionMatch ? versionMatch[1].trim() : "";

        const protocolString = protocol ? ` (${protocol})` : "";
        this._versionItem.label.text = version
          ? `NordGnome v${version}  ·  ${technology}${protocolString}`
          : `NordGnome  ·  ${technology}${protocolString}`;

        this._techItem.label.text = `Technology: ${technology}${protocolString}`;

        for (const item of this._techItems) {
          let active = technology.toLowerCase() === item._tech.toLowerCase();
          if (active && item._proto)
            active = protocol.toLowerCase() === item._proto.toLowerCase();
          item.setOrnament(active ? PopupMenu.Ornament.DOT : PopupMenu.Ornament.NONE);
        }

        this._killSwitchItem.setToggleState(       getVal("Kill Switch")            === "enabled");
        this._firewallItem.setToggleState(          getVal("Firewall")               === "enabled");
        this._lanDiscoveryItem.setToggleState(      getVal("LAN Discovery")          === "enabled");
        this._threatProtectionItem.setToggleState(  getVal("Threat Protection Lite") === "enabled");
        this._meshnetItem.setToggleState(           getVal("Meshnet")                === "enabled");
        this._postQuantumItem.setToggleState(       getVal("Post-quantum VPN")       === "enabled");
        this._autoConnectItem.setToggleState(       getVal("Auto-connect")           === "enabled");
        this._virtualLocationItem.setToggleState(   getVal("Virtual Location")       === "enabled");

        const emailMatch = accountOut.match(/Email address:\s*(.+)/);
        if (emailMatch) {
          this._accountItem.label.text       = `Account: ${emailMatch[1]}`;
          this._accountEmailItem.label.text  = emailMatch[1];
          this._loginItem.visible            = false;
          this._logoutItem.visible           = true;
        } else {
          this._accountItem.label.text       = "Account: Not logged in";
          this._accountEmailItem.label.text  = "Please login to continue";
          this._loginItem.visible            = true;
          this._logoutItem.visible           = false;
        }
      } catch (err) {
        log(`[NordGnome] _updateSettings: ${err}`);
      }
    }

    async _updateLocations() {
      if (this._locationsLoaded || this._locationsLoading) return;
      this._locationsLoading = true;

      try {
        const [countriesOut, groupsOut] = await Promise.all([
          this._runCommand(["nordvpn", "countries"]),
          this._runCommand(["nordvpn", "groups"]),
        ]);

        const parseList = (out) =>
          out
            .split(/[\n\t,]+|\s{2,}/)
            .map(s => s.trim())
            .filter(l => l && !l.startsWith("*") && !l.includes("Welcome to") && l !== "Cities");

        const countries = parseList(countriesOut);
        const groups    = parseList(groupsOut);

        // ── Countries ────────────────────────────────────────────────────────
        this._countriesItem.menu.removeAll();
        countries.sort().forEach(country => {
          const label = country.replace(/_/g, " ");
          const flag  = countryToFlag(country);

          // Each country is a submenu that lazy-loads cities
          const item = new PopupMenu.PopupSubMenuMenuItem(`${flag}  ${label}`);

          // CRITICAL FIX: Override _getTopMenu() on the country item.
          // Without this, when a country submenu opens, the built-in
          // _subMenuOpenStateChanged calls _getTopMenu()._setOpenedSubMenu()
          // which reaches the QuickToggleMenu and auto-closes the parent
          // "Countries" submenu. By returning a local fake manager, the
          // country submenus only manage siblings among themselves.
          item._getTopMenu = () => this._countryMenuManager;

          const loadingItem = new PopupMenu.PopupMenuItem("Loading cities...", { reactive: false });
          item.menu.addMenuItem(loadingItem);

          item.menu.connect("open-state-changed", async (_menu, open) => {
            if (!open || item._citiesLoaded) return;
            item._citiesLoaded = true;

            try {
              const citiesOut = await this._runCommand(["nordvpn", "cities", country]);
              const cities = parseList(citiesOut);

              item.menu.removeAll();

              const connectItem = new PopupMenu.PopupMenuItem("⚡  Quick Connect");
              connectItem.connect("activate", () => {
                spawnCommandLine(`nordvpn connect ${country}`);
                _safeCloseQuickSettings();
              });
              item.menu.addMenuItem(connectItem);
              item.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

              if (cities.length === 0) {
                item.menu.addMenuItem(
                  new PopupMenu.PopupMenuItem("No cities available", { reactive: false })
                );
              } else {
                cities.sort().forEach(city => {
                  const cityLabel = city.replace(/_/g, " ");
                  const cityItem = new PopupMenu.PopupMenuItem(cityLabel);
                  cityItem.connect("activate", () => {
                    spawnCommandLine(`nordvpn connect "${city}"`);
                    _safeCloseQuickSettings();
                  });
                  item.menu.addMenuItem(cityItem);
                });
              }
            } catch (_error) {
              item.menu.removeAll();
              item.menu.addMenuItem(
                new PopupMenu.PopupMenuItem("Error loading cities", { reactive: false })
              );
            }
          });

          this._countriesItem.menu.addMenuItem(item);
        });

        // ── Specialized Servers ──────────────────────────────────────────────
        this._specializedItem.menu.removeAll();
        groups.forEach(group => {
          const item = new PopupMenu.PopupMenuItem(group.replace(/_/g, " "));
          item.connect("activate", () => {
            spawnCommandLine(`nordvpn connect ${group}`);
            _safeCloseQuickSettings();
          });
          this._specializedItem.menu.addMenuItem(item);
        });

        this._locationsLoaded = true;
      } catch (err) {
        log(`[NordGnome] _updateLocations: ${err}`);
      } finally {
        this._locationsLoading = false;
      }
    }
  }
);

export var NordVPNIndicator = GObject.registerClass(
  class NordVPNIndicator extends QuickSettings.SystemIndicator {
    _init(extensionObject) {
      super._init();
      this._indicator        = this._addIndicator();
      this._settings         = extensionObject.getSettings();
      this._indicator.visible = false;
      this._indicator.gicon  = Gio.icon_new_for_string(
        extensionObject.path + "/icons/nordvpn-symbolic.svg"
      );

      this._toggle = new NordVPNToggle(extensionObject);
      this._toggle.connect("clicked", () => {
        const wantsConnect = !this._toggle.checked;
        if (wantsConnect) {
          this.setStatus(true, NordVPNStatus.Connecting);
          spawnCommandLine("nordvpn connect");
        } else {
          this.setStatus(false, NordVPNStatus.Disconnected);
          spawnCommandLine("nordvpn disconnect");
        }
        if (!this._settings.get_boolean("status-check"))
          this.updateStatusWhileConnecting();
      });
    }

    async updateStatusWhileConnecting() {
      const status = await this.checkStatusAndUpdate();
      if (status !== NordVPNStatus.Connecting && status !== NordVPNStatus.Reconnecting) {
        if (this._connectingTimeoutId) {
          GLib.source_remove(this._connectingTimeoutId);
          this._connectingTimeoutId = null;
        }
        return;
      }
      this._connectingTimeoutId = GLib.timeout_add(
        GLib.PRIORITY_DEFAULT, 1000,
        () => {
          this._connectingTimeoutId = null;
          this.updateStatusWhileConnecting();
          return GLib.SOURCE_REMOVE;
        }
      );
    }

    destroy() {
      this._settings = null;
      if (this._connectingTimeoutId) {
        GLib.source_remove(this._connectingTimeoutId);
        this._connectingTimeoutId = null;
      }
      this._indicator.destroy();
      super.destroy();
    }

    setStatus(isActive, optionalStatus) {
      this._indicator.visible = isActive;
      this._toggle.set({ checked: isActive, subtitle: optionalStatus ?? "" });
    }

    async checkStatusAndUpdate() {
      try {
        const proc = Gio.Subprocess.new(
          ["nordvpn", "status"],
          Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
        );
        const stdout = await new Promise((resolve, reject) => {
          proc.communicate_utf8_async(null, null, (proc, res) => {
            try {
              const [, out] = proc.communicate_utf8_finish(res);
              if (proc.get_successful()) resolve(out ?? "");
              else reject(new Error("nordvpn status failed"));
            } catch (e) { reject(e); }
          });
        });

        const statusMatch = stdout.match(/Status:\s*(Connected|Connecting|Disconnected|Reconnecting)/i);
        const status      = statusMatch ? statusMatch[1] : NordVPNStatus.Disconnected;

        let subtitle = status;
        if (status === NordVPNStatus.Connected) {
          const country = stdout.match(/Country:\s*(.+)/i)?.[1];
          const city    = stdout.match(/City:\s*(.+)/i)?.[1];
          subtitle = city && country ? `${city}, ${country}` : country ?? status;
        }

        this.setStatus(status === NordVPNStatus.Connected, subtitle);
        return status;
      } catch (err) {
        this.setStatus(false, NordVPNStatus.Error);
        log(`[NordGnome] checkStatusAndUpdate: ${err}`);
        return NordVPNStatus.Error;
      }
    }
  }
);
