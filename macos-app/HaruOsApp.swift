import Cocoa
@preconcurrency import WebKit

// MARK: - Permanent Local Disk Store (~/Documents/HaruOsData)
final class LocalDiskStore {
    let dataDirectory: URL
    let imagesDirectory: URL
    private let ioQueue = DispatchQueue(label: "com.haruos.diskstore", qos: .userInitiated)
    private let fm = FileManager.default

    init() {
        let docs = fm.urls(for: .documentDirectory, in: .userDomainMask).first!
        self.dataDirectory = docs.appendingPathComponent("HaruOsData", isDirectory: true)
        self.imagesDirectory = self.dataDirectory.appendingPathComponent("images", isDirectory: true)
        ensureDirectory()
    }

    private func ensureDirectory() {
        if !fm.fileExists(atPath: dataDirectory.path) {
            try? fm.createDirectory(at: dataDirectory, withIntermediateDirectories: true)
        }
        if !fm.fileExists(atPath: imagesDirectory.path) {
            try? fm.createDirectory(at: imagesDirectory, withIntermediateDirectories: true)
        }
        let readmeURL = dataDirectory.appendingPathComponent("README.txt")
        if !fm.fileExists(atPath: readmeURL.path) {
            let text = """
            HaruOs Local Data Folder
            ========================
            All your HaruOs Notes, Diary entries, State check-ins, Reviews,
            Pomodoro logs, and Account preferences are automatically saved here.

            You can back up this folder anytime or sync it via iCloud Drive.
            """
            try? text.write(to: readmeURL, atomically: true, encoding: .utf8)
        }
    }

    private func safeFilename(for key: String) -> String {
        let allowed = CharacterSet.alphanumerics.union(CharacterSet(charactersIn: "_-"))
        let cleaned = key.unicodeScalars.map { allowed.contains($0) ? Character($0) : "_" }
        return String(cleaned) + ".haru.json"
    }

    /// Loads all saved key/value entries synchronously on app launch
    func loadAllEntries() -> [String: String] {
        var result: [String: String] = [:]
        guard let files = try? fm.contentsOfDirectory(at: dataDirectory, includingPropertiesForKeys: nil) else {
            return result
        }
        for fileURL in files where fileURL.lastPathComponent.hasSuffix(".haru.json") {
            guard let data = try? Data(contentsOf: fileURL),
                  let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let key = obj["key"] as? String else {
                continue
            }
            if let strVal = obj["rawValue"] as? String {
                result[key] = strVal
            } else if let jsonVal = obj["value"] {
                if let reencoded = try? JSONSerialization.data(withJSONObject: jsonVal, options: []),
                   let str = String(data: reencoded, encoding: .utf8) {
                    result[key] = str
                }
            }
        }
        return result
    }

    func save(key: String, value: String) {
        ioQueue.async { [weak self] in
            guard let self = self else { return }
            self.ensureDirectory()
            let fileURL = self.dataDirectory.appendingPathComponent(self.safeFilename(for: key))
            var payload: [String: Any] = [
                "key": key,
                "updatedAt": ISO8601DateFormatter().string(from: Date()),
                "rawValue": value
            ]
            // Also include parsed structured JSON when valid so files are pleasant to inspect
            if let valueData = value.data(using: .utf8),
               let parsed = try? JSONSerialization.jsonObject(with: valueData, options: []) {
                payload["value"] = parsed
            }
            if let outData = try? JSONSerialization.data(
                withJSONObject: payload,
                options: [.prettyPrinted, .sortedKeys]
            ) {
                try? outData.write(to: fileURL, options: .atomic)
            }
        }
    }

    func remove(key: String) {
        ioQueue.async { [weak self] in
            guard let self = self else { return }
            let fileURL = self.dataDirectory.appendingPathComponent(self.safeFilename(for: key))
            if self.fm.fileExists(atPath: fileURL.path) {
                try? self.fm.removeItem(at: fileURL)
            }
        }
    }

    func clearAll() {
        ioQueue.async { [weak self] in
            guard let self = self else { return }
            guard let files = try? self.fm.contentsOfDirectory(at: self.dataDirectory, includingPropertiesForKeys: nil) else {
                return
            }
            for fileURL in files where fileURL.lastPathComponent.hasSuffix(".haru.json") {
                try? self.fm.removeItem(at: fileURL)
            }
        }
    }

    func saveImage(filename: String, data: Data) -> Bool {
        ensureDirectory()
        let safeName = filename.replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "..", with: "_")
        let dest = imagesDirectory.appendingPathComponent(safeName)
        do {
            try data.write(to: dest, options: .atomic)
            return true
        } catch {
            return false
        }
    }

    func revealInFinder() {
        ensureDirectory()
        NSWorkspace.shared.open(dataDirectory)
    }
}

// MARK: - Embedded Static Web Bundle Scheme Handler (haruos://app/...)
final class HaruSchemeHandler: NSObject, WKURLSchemeHandler {
    private let webRoot: URL
    private let imagesRoot: URL

    init(webRoot: URL, imagesRoot: URL) {
        self.webRoot = webRoot
        self.imagesRoot = imagesRoot
        super.init()
    }

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(NSError(domain: "HaruScheme", code: 400))
            return
        }

        var relativePath = url.path
        if relativePath.isEmpty || relativePath == "/" {
            relativePath = "/index.html"
        }
        if relativePath.hasPrefix("/") {
            relativePath.removeFirst()
        }

        // Serve user-pasted local images from ~/Documents/HaruOsData/images/
        if relativePath.hasPrefix("haru-images/") {
            let imageName = String(relativePath.dropFirst("haru-images/".count))
            let imgURL = imagesRoot.appendingPathComponent(imageName).standardizedFileURL
            let rootPath = imagesRoot.standardizedFileURL.path
            guard imgURL.path.hasPrefix(rootPath),
                  let data = try? Data(contentsOf: imgURL) else {
                urlSchemeTask.didFailWithError(NSError(domain: "HaruScheme", code: 404))
                return
            }
            let mime = mimeType(for: imgURL.pathExtension.lowercased())
            let response = HTTPURLResponse(
                url: url,
                statusCode: 200,
                httpVersion: "HTTP/1.1",
                headerFields: [
                    "Content-Type": mime,
                    "Content-Length": "\(data.count)",
                    "Cache-Control": "max-age=31536000"
                ]
            )!
            urlSchemeTask.didReceive(response)
            urlSchemeTask.didReceive(data)
            urlSchemeTask.didFinish()
            return
        }

        var fileURL = webRoot.appendingPathComponent(relativePath).standardizedFileURL
        let rootStandardized = webRoot.standardizedFileURL.path

        // Guard against directory traversal
        if !fileURL.path.hasPrefix(rootStandardized) {
            urlSchemeTask.didFailWithError(NSError(domain: "HaruScheme", code: 403))
            return
        }

        if !FileManager.default.fileExists(atPath: fileURL.path) {
            fileURL = webRoot.appendingPathComponent("index.html")
        }

        guard let data = try? Data(contentsOf: fileURL) else {
            urlSchemeTask.didFailWithError(NSError(domain: "HaruScheme", code: 404))
            return
        }

        let mime = mimeType(for: fileURL.pathExtension.lowercased())
        let response = HTTPURLResponse(
            url: url,
            statusCode: 200,
            httpVersion: "HTTP/1.1",
            headerFields: [
                "Content-Type": mime,
                "Content-Length": "\(data.count)",
                "Cache-Control": "no-cache"
            ]
        )!

        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        // Nothing async to cancel
    }

    private func mimeType(for ext: String) -> String {
        switch ext {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js", "mjs": return "application/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "gif": return "image/gif"
        case "webp": return "image/webp"
        case "ico": return "image/x-icon"
        case "woff": return "font/woff"
        case "woff2": return "font/woff2"
        case "ttf": return "font/ttf"
        case "txt": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}

// MARK: - Main macOS Application Delegate
final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKUIDelegate, WKNavigationDelegate {
    private var window: NSWindow!
    private var webView: WKWebView!
    private let diskStore = LocalDiskStore()

    func applicationDidFinishLaunching(_ notification: Notification) {
        setupMenuBar()
        setupWindowAndWebView()
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag {
            window.makeKeyAndOrderFront(nil)
        }
        return true
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return false
    }

    private func setupWindowAndWebView() {
        let contentController = WKUserContentController()
        contentController.add(self, name: "haruStorage")
        contentController.add(self, name: "haruNative")
        contentController.add(self, name: "haruDownload")
        contentController.add(self, name: "haruImages")

        // Hydrate localStorage synchronously from ~/Documents/HaruOsData before React boots
        let initialEntries = diskStore.loadAllEntries()
        let jsonData = (try? JSONSerialization.data(withJSONObject: initialEntries, options: [])) ?? Data("{}".utf8)
        let jsonString = String(data: jsonData, encoding: .utf8) ?? "{}"
        let escapedDataDir = diskStore.dataDirectory.path
            .replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "\"", with: "\\\"")

        let bridgeScript = """
        (function() {
          const diskEntries = \(jsonString);
          const origSetItem = Storage.prototype.setItem;
          const origRemoveItem = Storage.prototype.removeItem;
          const origClear = Storage.prototype.clear;

          try {
            // Hydrate from real Mac disk files first
            Object.keys(diskEntries).forEach(function(k) {
              origSetItem.call(window.localStorage, k, diskEntries[k]);
            });
            // If WebKit had keys not yet on disk, persist them to disk now
            for (let i = 0; i < window.localStorage.length; i++) {
              const k = window.localStorage.key(i);
              if (k && !(k in diskEntries)) {
                const v = window.localStorage.getItem(k);
                if (v !== null) {
                  window.webkit.messageHandlers.haruStorage.postMessage({ op: 'set', key: k, value: v });
                }
              }
            }
          } catch (e) {}

          Storage.prototype.setItem = function(key, value) {
            origSetItem.call(this, key, value);
            if (this === window.localStorage) {
              try {
                window.webkit.messageHandlers.haruStorage.postMessage({
                  op: 'set',
                  key: String(key),
                  value: String(value)
                });
              } catch (e) {}
            }
          };

          Storage.prototype.removeItem = function(key) {
            origRemoveItem.call(this, key);
            if (this === window.localStorage) {
              try {
                window.webkit.messageHandlers.haruStorage.postMessage({
                  op: 'remove',
                  key: String(key)
                });
              } catch (e) {}
            }
          };

          Storage.prototype.clear = function() {
            origClear.call(this);
            if (this === window.localStorage) {
              try {
                window.webkit.messageHandlers.haruStorage.postMessage({ op: 'clear' });
              } catch (e) {}
            }
          };

          // Native macOS bridge API exposed to HaruOs UI
          const pendingImages = new Map();
          window.__HARUOS_IMAGE_CB__ = function(reqId, url, err) {
            const p = pendingImages.get(reqId);
            if (!p) return;
            pendingImages.delete(reqId);
            if (err) p.reject(new Error(err));
            else p.resolve(url);
          };

          window.__HARUOS_NATIVE__ = {
            platform: 'macos',
            dataDir: "\(escapedDataDir)",
            revealDataFolder: function() {
              try {
                window.webkit.messageHandlers.haruNative.postMessage({ action: 'revealDataFolder' });
              } catch (e) {}
            },
            setTheme: function(theme) {
              try {
                window.webkit.messageHandlers.haruNative.postMessage({ action: 'setTheme', theme: theme });
              } catch (e) {}
            },
            saveImage: function(base64Data, mimeType) {
              return new Promise(function(resolve, reject) {
                const reqId = 'img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
                pendingImages.set(reqId, { resolve: resolve, reject: reject });
                try {
                  window.webkit.messageHandlers.haruImages.postMessage({
                    reqId: reqId,
                    base64: base64Data,
                    mimeType: mimeType || 'image/png'
                  });
                } catch (e) {
                  pendingImages.delete(reqId);
                  reject(e);
                }
              });
            }
          };

          // Bridge blob: <a download="..."> clicks to native macOS NSSavePanel
          const origAnchorClick = HTMLAnchorElement.prototype.click;
          HTMLAnchorElement.prototype.click = function() {
            if (this.hasAttribute('download') && this.href && this.href.startsWith('blob:')) {
              const filename = this.getAttribute('download') || 'haruos-export.txt';
              fetch(this.href)
                .then(function(r) { return r.text(); })
                .then(function(text) {
                  window.webkit.messageHandlers.haruDownload.postMessage({
                    filename: filename,
                    content: text
                  });
                })
                .catch(function() {});
              return;
            }
            return origAnchorClick.apply(this, arguments);
          };
        })();
        """

        let userScript = WKUserScript(
            source: bridgeScript,
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        )
        contentController.addUserScript(userScript)

        let config = WKWebViewConfiguration()
        config.userContentController = contentController
        config.websiteDataStore = .default()
        config.preferences.setValue(true, forKey: "developerExtrasEnabled")

        let webRoot = Bundle.main.resourceURL!.appendingPathComponent("web", isDirectory: true)
        config.setURLSchemeHandler(HaruSchemeHandler(webRoot: webRoot, imagesRoot: diskStore.imagesDirectory), forURLScheme: "haruos")

        let initialRect = NSRect(x: 0, y: 0, width: 1280, height: 820)
        window = NSWindow(
            contentRect: initialRect,
            styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
            backing: .buffered,
            defer: false
        )
        window.title = "HaruOs"
        window.titleVisibility = .visible
        window.titlebarAppearsTransparent = false
        window.minSize = NSSize(width: 420, height: 600)
        window.center()
        window.setFrameAutosaveName("HaruOsMainWindow")

        // Apply saved theme immediately to avoid white/dark flash on launch
        if initialEntries["haruos_dark_mode"] == "true" {
            window.appearance = NSAppearance(named: .darkAqua)
            window.backgroundColor = NSColor.black
        } else {
            window.appearance = NSAppearance(named: .aqua)
            window.backgroundColor = NSColor.white
        }

        webView = WKWebView(frame: window.contentView!.bounds, configuration: config)
        webView.autoresizingMask = [.width, .height]
        webView.uiDelegate = self
        webView.navigationDelegate = self
        webView.setValue(false, forKey: "drawsBackground")

        window.contentView?.addSubview(webView)
        window.makeKeyAndOrderFront(nil)

        if let startURL = URL(string: "haruos://app/index.html") {
            webView.load(URLRequest(url: startURL))
        }
    }

    // MARK: - JS -> Swift Message Handler
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "haruStorage", let body = message.body as? [String: Any], let op = body["op"] as? String {
            switch op {
            case "set":
                if let key = body["key"] as? String, let val = body["value"] as? String {
                    diskStore.save(key: key, value: val)
                }
            case "remove":
                if let key = body["key"] as? String {
                    diskStore.remove(key: key)
                }
            case "clear":
                diskStore.clearAll()
            default:
                break
            }
            return
        }

        if message.name == "haruNative", let body = message.body as? [String: Any], let action = body["action"] as? String {
            switch action {
            case "revealDataFolder":
                diskStore.revealInFinder()
            case "setTheme":
                if let theme = body["theme"] as? String {
                    if theme == "dark" {
                        window.appearance = NSAppearance(named: .darkAqua)
                        window.backgroundColor = NSColor.black
                    } else {
                        window.appearance = NSAppearance(named: .aqua)
                        window.backgroundColor = NSColor.white
                    }
                }
            default:
                break
            }
            return
        }

        if message.name == "haruImages", let body = message.body as? [String: Any],
           let reqId = body["reqId"] as? String,
           let base64 = body["base64"] as? String {
            let mimeType = (body["mimeType"] as? String) ?? "image/png"
            let ext: String
            switch mimeType.lowercased() {
            case "image/jpeg", "image/jpg": ext = "jpg"
            case "image/webp": ext = "webp"
            case "image/gif": ext = "gif"
            case "image/svg+xml": ext = "svg"
            default: ext = "png"
            }
            let filename = "\(reqId).\(ext)"
            let cleaned = base64.components(separatedBy: ",").last ?? base64
            if let data = Data(base64Encoded: cleaned, options: .ignoreUnknownCharacters),
               diskStore.saveImage(filename: filename, data: data) {
                let imageUrl = "haruos://app/haru-images/\(filename)"
                webView.evaluateJavaScript("window.__HARUOS_IMAGE_CB__ && window.__HARUOS_IMAGE_CB__('\(reqId)', '\(imageUrl)', null);")
            } else {
                webView.evaluateJavaScript("window.__HARUOS_IMAGE_CB__ && window.__HARUOS_IMAGE_CB__('\(reqId)', null, 'Failed to save image');")
            }
            return
        }

        if message.name == "haruDownload", let body = message.body as? [String: Any],
           let filename = body["filename"] as? String,
           let content = body["content"] as? String {
            let panel = NSSavePanel()
            panel.nameFieldStringValue = filename
            panel.canCreateDirectories = true
            panel.beginSheetModal(for: window) { response in
                if response == .OK, let dest = panel.url {
                    try? content.write(to: dest, atomically: true, encoding: .utf8)
                }
            }
        }
    }

    // MARK: - Native JS Alert / Confirm / Prompt Dialogs
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let alert = NSAlert()
        alert.messageText = "HaruOs"
        alert.informativeText = message
        alert.addButton(withTitle: "OK")
        alert.beginSheetModal(for: window) { _ in completionHandler() }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = "HaruOs"
        alert.informativeText = message
        alert.addButton(withTitle: "Confirm")
        alert.addButton(withTitle: "Cancel")
        alert.beginSheetModal(for: window) { response in
            completionHandler(response == .alertFirstButtonReturn)
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let alert = NSAlert()
        alert.messageText = "HaruOs"
        alert.informativeText = prompt
        let input = NSTextField(frame: NSRect(x: 0, y: 0, width: 280, height: 24))
        input.stringValue = defaultText ?? ""
        alert.accessoryView = input
        alert.addButton(withTitle: "OK")
        alert.addButton(withTitle: "Cancel")
        alert.beginSheetModal(for: window) { response in
            completionHandler(response == .alertFirstButtonReturn ? input.stringValue : nil)
        }
    }

    // Open external http(s) links in default browser
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = navigationAction.request.url,
           let scheme = url.scheme?.lowercased(),
           scheme == "http" || scheme == "https" {
            NSWorkspace.shared.open(url)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    // MARK: - Standard macOS Menu Bar (Enables Cmd+C/V/X/A/Z/R/Q & Finder Access)
    private func setupMenuBar() {
        let mainMenu = NSMenu()

        // App Menu
        let appMenuItem = NSMenuItem()
        mainMenu.addItem(appMenuItem)
        let appMenu = NSMenu(title: "HaruOs")
        appMenu.addItem(withTitle: "About HaruOs", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        appMenu.addItem(NSMenuItem.separator())
        let revealItem = NSMenuItem(title: "Open Local Data Folder in Finder", action: #selector(revealDataFolderAction), keyEquivalent: "D")
        revealItem.keyEquivalentModifierMask = [.command, .shift]
        appMenu.addItem(revealItem)
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(withTitle: "Hide HaruOs", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        let hideOthers = NSMenuItem(title: "Hide Others", action: #selector(NSApplication.hideOtherApplications(_:)), keyEquivalent: "h")
        hideOthers.keyEquivalentModifierMask = [.command, .option]
        appMenu.addItem(hideOthers)
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(withTitle: "Quit HaruOs", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appMenuItem.submenu = appMenu

        // Edit Menu (essential for Cmd+C / Cmd+V / Cmd+A / Cmd+Z in WKWebView)
        let editMenuItem = NSMenuItem()
        mainMenu.addItem(editMenuItem)
        let editMenu = NSMenu(title: "Edit")
        editMenu.addItem(withTitle: "Undo", action: Selector(("undo:")), keyEquivalent: "z")
        let redoItem = NSMenuItem(title: "Redo", action: Selector(("redo:")), keyEquivalent: "z")
        redoItem.keyEquivalentModifierMask = [.command, .shift]
        editMenu.addItem(redoItem)
        editMenu.addItem(NSMenuItem.separator())
        editMenu.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        editMenu.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        editMenu.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        let pastePlainItem = NSMenuItem(title: "Paste and Match Style", action: #selector(NSTextView.pasteAsPlainText(_:)), keyEquivalent: "v")
        pastePlainItem.keyEquivalentModifierMask = [.command, .option, .shift]
        editMenu.addItem(pastePlainItem)
        editMenu.addItem(withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        editMenuItem.submenu = editMenu

        // View Menu
        let viewMenuItem = NSMenuItem()
        mainMenu.addItem(viewMenuItem)
        let viewMenu = NSMenu(title: "View")
        viewMenu.addItem(withTitle: "Reload", action: #selector(reloadWebView), keyEquivalent: "r")
        viewMenu.addItem(NSMenuItem.separator())
        viewMenu.addItem(withTitle: "Actual Size", action: #selector(resetZoom), keyEquivalent: "0")
        viewMenu.addItem(withTitle: "Zoom In", action: #selector(zoomIn), keyEquivalent: "+")
        viewMenu.addItem(withTitle: "Zoom Out", action: #selector(zoomOut), keyEquivalent: "-")
        viewMenu.addItem(NSMenuItem.separator())
        let fullScreenItem = NSMenuItem(title: "Enter Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        fullScreenItem.keyEquivalentModifierMask = [.command, .control]
        viewMenu.addItem(fullScreenItem)
        viewMenuItem.submenu = viewMenu

        // Window Menu
        let windowMenuItem = NSMenuItem()
        mainMenu.addItem(windowMenuItem)
        let windowMenu = NSMenu(title: "Window")
        windowMenu.addItem(withTitle: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        windowMenu.addItem(withTitle: "Close Window", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        windowMenuItem.submenu = windowMenu

        NSApp.mainMenu = mainMenu
    }

    @objc private func revealDataFolderAction() {
        diskStore.revealInFinder()
    }

    @objc private func reloadWebView() {
        webView.reload()
    }

    @objc private func resetZoom() {
        webView.pageZoom = 1.0
    }

    @objc private func zoomIn() {
        webView.pageZoom = min(2.0, webView.pageZoom + 0.1)
    }

    @objc private func zoomOut() {
        webView.pageZoom = max(0.7, webView.pageZoom - 0.1)
    }
}

// MARK: - Entry Point
let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegate = AppDelegate()
app.delegate = delegate
app.run()
