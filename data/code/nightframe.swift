func enqueue(data: Data, eventSlug: String, displayName: String, message: String) throws -> PendingUpload {
    let id = UUID()
    let item = PendingUpload(id: id, eventSlug: eventSlug, displayName: displayName, message: message, createdAt: .now, imageFileName: "\(id.uuidString).jpg")
    try data.write(to: directory.appendingPathComponent(item.imageFileName), options: .atomic)
    try JSONEncoder().encode(item).write(to: metadataURL(id), options: .atomic)
    return item
}

/// Returns false when the photo is already being sent, for example by an event screen
/// that was closed and opened again. Sending it twice would use two shots.
func claim(_ item: PendingUpload) -> Bool { uploading.insert(item.id).inserted }
func release(_ item: PendingUpload) { uploading.remove(item.id) }
