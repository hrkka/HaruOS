import Cocoa

guard CommandLine.arguments.count > 1 else {
    fputs("Usage: swift generate-icon.swift <output-iconset-dir>\n", stderr)
    exit(1)
}

let iconsetPath = CommandLine.arguments[1]
let fm = FileManager.default
try? fm.createDirectory(atPath: iconsetPath, withIntermediateDirectories: true)

func renderIcon(pixelSize: Int) -> Data? {
    let size = CGFloat(pixelSize)
    guard let rep = NSBitmapImageRep(
        bitmapDataPlanes: nil,
        pixelsWide: pixelSize,
        pixelsHigh: pixelSize,
        bitsPerSample: 8,
        samplesPerPixel: 4,
        hasAlpha: true,
        isPlanar: false,
        colorSpaceName: .deviceRGB,
        bytesPerRow: 0,
        bitsPerPixel: 0
    ) else { return nil }

    NSGraphicsContext.saveGraphicsState()
    guard let ctx = NSGraphicsContext(bitmapImageRep: rep) else { return nil }
    NSGraphicsContext.current = ctx
    let cg = ctx.cgContext

    cg.setAllowsAntialiasing(true)
    cg.setShouldAntialias(true)

    // macOS Big Sur / Sequoia icon inset (10% padding around squircle)
    let pad = size * 0.095
    let rect = CGRect(x: pad, y: pad, width: size - pad * 2, height: size - pad * 2)
    let cornerRadius = rect.width * 0.225
    let path = NSBezierPath(roundedRect: rect, xRadius: cornerRadius, yRadius: cornerRadius)

    // Subtle drop shadow
    cg.saveGState()
    let shadow = NSShadow()
    shadow.shadowColor = NSColor.black.withAlphaComponent(0.28)
    shadow.shadowOffset = NSSize(width: 0, height: -size * 0.018)
    shadow.shadowBlurRadius = size * 0.035
    shadow.set()
    NSColor(calibratedRed: 0.72, green: 0.36, blue: 0.17, alpha: 1.0).setFill()
    path.fill()
    cg.restoreGState()

    // Clip to squircle and draw Dieter Rams terracotta gradient
    cg.saveGState()
    path.addClip()

    let gradient = NSGradient(
        starting: NSColor(calibratedRed: 0.78, green: 0.41, blue: 0.20, alpha: 1.0), // lighter warm terracotta top
        ending: NSColor(calibratedRed: 0.65, green: 0.31, blue: 0.13, alpha: 1.0)    // deep terracotta bottom
    )
    gradient?.draw(in: rect, angle: -90)

    // Subtle top edge highlight for hardware tactility
    let rimPath = NSBezierPath(roundedRect: rect.insetBy(dx: size * 0.008, dy: size * 0.008), xRadius: cornerRadius * 0.96, yRadius: cornerRadius * 0.96)
    rimPath.lineWidth = max(1.0, size * 0.012)
    NSColor.white.withAlphaComponent(0.18).setStroke()
    rimPath.stroke()

    // Crisp geometric white "H" + subtle hardware indicator dot
    let hWidth = rect.width * 0.46
    let hHeight = rect.height * 0.50
    let strokeW = rect.width * 0.125
    let originX = rect.midX - hWidth / 2
    let originY = rect.midY - hHeight / 2
    let barRadius = strokeW * 0.28

    NSColor.white.setFill()

    // Left vertical stem
    let leftStem = NSBezierPath(
        roundedRect: CGRect(x: originX, y: originY, width: strokeW, height: hHeight),
        xRadius: barRadius,
        yRadius: barRadius
    )
    leftStem.fill()

    // Right vertical stem
    let rightStem = NSBezierPath(
        roundedRect: CGRect(x: originX + hWidth - strokeW, y: originY, width: strokeW, height: hHeight),
        xRadius: barRadius,
        yRadius: barRadius
    )
    rightStem.fill()

    // Center crossbar
    let crossH = strokeW * 0.88
    let crossBar = NSBezierPath(
        roundedRect: CGRect(x: originX, y: rect.midY - crossH / 2, width: hWidth, height: crossH),
        xRadius: barRadius * 0.6,
        yRadius: barRadius * 0.6
    )
    crossBar.fill()

    // Tiny matte-black hardware status dot in top-right corner
    let dotSize = rect.width * 0.072
    let dotRect = CGRect(
        x: rect.maxX - rect.width * 0.18,
        y: rect.maxY - rect.height * 0.18,
        width: dotSize,
        height: dotSize
    )
    NSColor.black.withAlphaComponent(0.28).setFill()
    NSBezierPath(ovalIn: dotRect).fill()

    cg.restoreGState()
    NSGraphicsContext.restoreGraphicsState()

    return rep.representation(using: .png, properties: [:])
}

let specs: [(String, Int)] = [
    ("icon_16x16.png", 16),
    ("icon_16x16@2x.png", 32),
    ("icon_32x32.png", 32),
    ("icon_32x32@2x.png", 64),
    ("icon_128x128.png", 128),
    ("icon_128x128@2x.png", 256),
    ("icon_256x256.png", 256),
    ("icon_256x256@2x.png", 512),
    ("icon_512x512.png", 512),
    ("icon_512x512@2x.png", 1024),
]

for (filename, px) in specs {
    if let data = renderIcon(pixelSize: px) {
        let outURL = URL(fileURLWithPath: iconsetPath).appendingPathComponent(filename)
        try? data.write(to: outURL)
    }
}
