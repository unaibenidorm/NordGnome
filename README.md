# 🌐 NordGnome — NordVPN Toggle for GNOME Shell

> Toggle NordVPN directly from the GNOME Quick Settings panel, without leaving your desktop.

***
<img width="361" height="342" alt="image" src="https://github.com/user-attachments/assets/41bbbd44-6880-4b17-8354-43777e5b380c" />


## ✨ Features

- **One-click toggle** from the GNOME Quick Settings panel
- **Quick controls** for Kill Switch, Auto-connect, and Threat Protection Lite
- **Technology selection** (NordLynx / OpenVPN)
- Native integration with GNOME Shell's visual style
- Real-time NordVPN status detection (connected / disconnected)

***

## 📋 Requirements

- GNOME Shell **45 or higher**
- [NordVPN CLI](https://support.nordvpn.com/hc/es/articles/20196094470929-Instalar-NordVPN-en-distribuciones-de-Linux) installed and configured

***

## 🚀 Installation

### 1. Install NordVPN CLI

Follow the official guide for your distribution:  
👉 https://support.nordvpn.com/hc/es/articles/20196094470929-Instalar-NordVPN-en-distribuciones-de-Linux

### 2. Log in

```bash
nordvpn login
```

### 3. Install the extension manually

```bash
# Clone the repository
git clone https://github.com/unaibenidorm/NordGnome.git

# Copy the extension to your GNOME extensions directory
cp -r NordGnome ~/.local/share/gnome-shell/extensions/nordgnome@unaibenidorm

# Enable the extension
gnome-extensions enable nordgnome@unaibenidorm
```

> 💡 If you don't see the changes immediately, restart GNOME Shell or log out and back in.

***

## 🔧 Usage

Once enabled, a toggle button will appear in the **Quick Settings** panel (top-right corner). Click it to instantly connect or disconnect NordVPN. Use the arrow next to the toggle to access settings like Kill Switch and Protocol selection.

***

## 📄 License

This project is distributed under the same license as the WarpGnome repository. See the `LICENSE` file for more details.
