// Changing one row of a list in a form

export const changeAt = (list, index, part) => list.map((row, n) => (n === index ? { ...row, ...part } : row));

export const removeAt = (list, index) => list.filter((_ROW, n) => n !== index);
