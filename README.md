# Unity Auto-Refresh VS Code Extension

Automatically triggers Unity Editor asset database refresh when C# scripts are saved, ensuring scripts get recompiled.
This is useful for certain linux distros that have issues with directory scanning or window managers that dont properly trigger unity's window on focus events.
this is also useful if you just want your scripts recompiled immediately upon save rather than when refocusing the Unity window.

## Features

- **Automatic C# Script Detection**: Monitors saves of `.cs` files in VS Code
- **Unity Project Detection**: Automatically detects Unity projects by checking for `ProjectSettings/ProjectVersion.txt`
- **Multiple Refresh Methods**: Uses built-in Unity mechanisms without requiring custom Unity scripts:
  - Touches `.csproj` files to trigger Unity's file watcher
  - Executes Unity command line refresh when needed
  - Targets `Assembly-CSharp.csproj` specifically
- **Linux Optimized**: Specifically designed for Linux environments where Unity's file watching may not work properly

## Requirements

- **VS Code**: Version 1.60.0 or higher
- **Unity Editor**: Any recent version (2019.4+)
- **Operating System**: Linux (tested on Arch Linux with Hyprland)
- **Node.js**: Required for building the extension (version 16+ recommended)

## Installation

### From Source

1. Clone or download this repository
2. Install Node.js if not already installed:
   ```bash
   # On Arch Linux
   sudo pacman -S nodejs npm
   
   # On Ubuntu/Debian
   sudo apt install nodejs npm
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Compile the extension:
   ```bash
   npm run compile
   ```

5. Package the extension (optional):
   ```bash
   npm install -g vsce
   vsce package
   ```

6. Install in VS Code:
   - Open VS Code
   - Press `Ctrl+Shift+P`
   - Type "Extensions: Install from VSIX"
   - Select the generated `.vsix` file

### From VS Code Marketplace

*Coming soon - extension will be published to the VS Code Marketplace*

## Setup

1. **Open Unity Project**: Open your Unity project root folder in VS Code (the folder containing `Assets/`, `ProjectSettings/`, etc.)

2. **Verify Detection**: The extension automatically detects Unity projects. Check the VS Code output panel for "Unity Auto-Refresh extension activated" message.

3. **Test**: Save any `.cs` file in your project. You should see a status bar message confirming the refresh was triggered.

## Configuration

The extension provides one configuration option:

- **`unityAutoRefresh.enabled`** (boolean, default: `true`): Enable/disable automatic refresh on file save

To configure:
1. Open VS Code Settings (`Ctrl+,`)
2. Search for "Unity Auto-Refresh"
3. Toggle the "Enabled" setting

## How It Works

The extension uses Unity's built-in capabilities to trigger asset refreshes without requiring custom Unity scripts:

1. **File Save Detection**: Uses VS Code's `onDidSaveTextDocument` API to detect C# file saves
2. **Unity Project Validation**: Checks for `ProjectSettings/ProjectVersion.txt` to confirm Unity project
3. **Multi-Method Refresh**: Attempts different built-in Unity refresh triggers:
   - **Method 1**: Touches `.csproj` files to trigger Unity's automatic file monitoring
   - **Method 2**: Executes Unity Editor in batch mode with refresh command
   - **Method 3**: Specifically touches `Assembly-CSharp.csproj`

## Troubleshooting

### Extension Not Working

1. **Check Unity Project Detection**:
   - Ensure VS Code workspace is opened at Unity project root
   - Verify `ProjectSettings/ProjectVersion.txt` exists

2. **Check Extension Status**:
   - Open VS Code Output panel (`Ctrl+Shift+``)
   - Select "Unity Auto-Refresh" from the dropdown
   - Look for activation and error messages

3. **Verify Unity is Running**:
   - The extension works best when Unity Editor is running
   - Some refresh methods require Unity to be open

### Unity Not Refreshing

1. **Check File Permissions**: Ensure VS Code can modify `.csproj` files in your project
2. **Unity Path**: Verify Unity is installed in a standard location (`/opt/Unity/Editor/Unity`, `/usr/bin/unity-editor`)
3. **Project Files**: Ensure `.csproj` files exist in your project root

### Linux-Specific Issues

- **File Watching**: This extension specifically addresses file watching issues on Linux
- **Permissions**: Ensure proper file permissions for Unity project files
- **Unity Installation**: Make sure Unity Editor is properly installed and accessible

## Development

### Building from Source

```bash
git clone [repository-url]
cd unity-autorefresh-vsix
npm install
npm run compile
```

### Testing

1. Press `F5` in VS Code to launch Extension Development Host
2. Open a Unity project in the new window
3. Save a C# file and verify refresh behavior

## License

MIT License - see LICENSE file for details

## Contributing

Contributions welcome! Please open issues for bugs or feature requests.

## Changelog

### 1.0.0
- Initial release
- C# file save detection
- Multiple Unity refresh methods
- Linux optimization
- Basic configuration support
