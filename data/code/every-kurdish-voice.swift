/// Every transcript (Live Sorani, Whisper, OmniASR) passes here before it is shown or saved.
/// Kurdish letters are normalised; anything Kurdish can't be written with (Cyrillic, Han, emoji…) is
/// dropped, and the drop is logged in Debug. An empty result means nothing Kurdish was heard.
static func transcript(_ text: String) -> String {
    var dropped = ""
    let kept = letters(text).unicodeScalars.compactMap { scalar -> Character? in
        if let digit = persianDigits.firstIndex(of: scalar) { return Character(UnicodeScalar(0x0660 + digit)!) }
        if canWrite(String(scalar)) { return Character(scalar) }
        dropped.unicodeScalars.append(scalar)
        return nil
    }
#if DEBUG
    if !dropped.isEmpty { print("EKV_NOT_KURDISH dropped=«\(dropped)»") }
#endif
    return String(kept).split(whereSeparator: \.isWhitespace).joined(separator: " ")
