
if (device.is_blocked) {
  return blocked(state, 'DEVICE_BLOCKED', 'This device has been blocked.', false);
}

const cooldownUntil = state.cooldowns[input.user_id] ?? 0;
if (cooldownUntil > state.now_ms) {
  return blocked(state, 'COOLDOWN_ACTIVE', 'Please wait for the device-switch cooldown.', false);
}

