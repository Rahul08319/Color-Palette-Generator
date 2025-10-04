import { Color } from '../types';

// Helper to convert color names to CSS-friendly variable names (e.g., "Forest Green" -> "forest-green")
const toKebabCase = (str: string) =>
  str
    .replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/ /g, '-');

export const generateCssContent = (colors: Color[]): string => {
  const cssVariables = colors
    .map(color => `  --${toKebabCase(color.name)}: ${color.hex};`)
    .join('\n');
  return `:root {\n${cssVariables}\n}`;
};

export const generateJsonContent = (colors: Color[]): string => {
  return JSON.stringify(colors, null, 2);
};

export const generateTxtContent = (colors: Color[]): string => {
  return colors.map(color => color.hex).join('\n');
};

/**
 * Converts a hex color string to an array of RGB float values [0, 1].
 * @param hex The hex color string (e.g., "#RRGGBB").
 * @returns An array of three numbers [r, g, b].
 */
const hexToRgbFloat = (hex: string): [number, number, number] => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    return [r, g, b];
};

/**
 * Generates the binary content for an Adobe Swatch Exchange (.ase) file.
 * @param colors The array of color objects.
 * @returns A Blob containing the binary .ase file data.
 */
export const generateAseContent = (colors: Color[]): Blob => {
    // Pre-calculate the total size needed for the ArrayBuffer
    let totalSize = 12; // Header size
    const nameBuffers = colors.map(c => {
        // Create a buffer for the name: (UTF-16BE encoded name) + (UTF-16BE null terminator)
        const nameBuffer = new ArrayBuffer((c.name.length + 1) * 2);
        const nameView = new DataView(nameBuffer);
        for (let i = 0; i < c.name.length; i++) {
            nameView.setUint16(i * 2, c.name.charCodeAt(i), false); // false for big-endian
        }
        nameView.setUint16(c.name.length * 2, 0, false); // Null terminator
        return { buffer: new Uint8Array(nameBuffer), charLength: c.name.length + 1 };
    });

    nameBuffers.forEach(nb => {
        // block type(2) + block length(4) + [name length(2) + name bytes + model(4) + values(12) + type(2)]
        totalSize += 6 + (2 + nb.buffer.byteLength + 4 + 12 + 2);
    });

    const buffer = new ArrayBuffer(totalSize);
    const view = new DataView(buffer);
    let offset = 0;

    // --- Write Header ---
    // 'ASEF' signature
    view.setUint8(offset++, 0x41); view.setUint8(offset++, 0x53); view.setUint8(offset++, 0x45); view.setUint8(offset++, 0x46);
    // Version 1.0
    view.setUint16(offset, 1, false); offset += 2;
    view.setUint16(offset, 0, false); offset += 2;
    // Number of blocks
    view.setUint32(offset, colors.length, false); offset += 4;

    // --- Write Color Blocks ---
    colors.forEach((color, index) => {
        const nameInfo = nameBuffers[index];
        const blockContentLength = 2 + nameInfo.buffer.byteLength + 4 + 12 + 2;

        // Block Type: Color
        view.setUint16(offset, 0xc001, false); offset += 2;
        // Block Length
        view.setUint32(offset, blockContentLength, false); offset += 4;
        
        // --- Block Content ---
        // Name Length (number of UTF-16 characters, including null terminator)
        view.setUint16(offset, nameInfo.charLength, false); offset += 2;
        
        // Name Bytes
        new Uint8Array(buffer).set(nameInfo.buffer, offset);
        offset += nameInfo.buffer.byteLength;
        
        // Color Model 'RGB '
        view.setUint8(offset++, 0x52); view.setUint8(offset++, 0x47); view.setUint8(offset++, 0x42); view.setUint8(offset++, 0x20);
        
        // Color values as floats
        const [r, g, b] = hexToRgbFloat(color.hex);
        view.setFloat32(offset, r, false); offset += 4;
        view.setFloat32(offset, g, false); offset += 4;
        view.setFloat32(offset, b, false); offset += 4;
        
        // Color Type: Global
        view.setUint16(offset, 0, false); offset += 2;
    });

    return new Blob([buffer], { type: 'application/octet-stream' });
};

export const downloadFile = (content: string | Blob, filename: string, mimeType?: string) => {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};