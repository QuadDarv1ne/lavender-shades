function parseHex(hex) {
  const value = hex.replace("#", "");
  if (!/^[0-9A-Fa-f]{6}(?:[0-9A-Fa-f]{2})?$/.test(value)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    channels: [0, 2, 4].map((offset) =>
      parseInt(value.slice(offset, offset + 2), 16),
    ),
    alpha: value.length === 8 ? parseInt(value.slice(6, 8), 16) / 255 : 1,
  };
}

function luminance(channels) {
  const linearChannels = channels.map((value) => {
    const normalized = value / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return (
    0.2126 * linearChannels[0] +
    0.7152 * linearChannels[1] +
    0.0722 * linearChannels[2]
  );
}

function contrast(foreground, background) {
  const foregroundColor = parseHex(foreground);
  const backgroundColor = parseHex(background);
  if (backgroundColor.alpha !== 1) {
    throw new Error(`Contrast background must be opaque: ${background}`);
  }
  const visibleForeground = foregroundColor.channels.map(
    (channel, index) =>
      channel * foregroundColor.alpha +
      backgroundColor.channels[index] * (1 - foregroundColor.alpha),
  );
  const foregroundLuminance = luminance(visibleForeground);
  const backgroundLuminance = luminance(backgroundColor.channels);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

module.exports = { contrast };
