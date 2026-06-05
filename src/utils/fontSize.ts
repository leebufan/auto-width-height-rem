import * as vscode from 'vscode';

// Default: 100px means 1rem = 100px
// User's requirement: font-size 100, so 750px image = 7.5rem
const DEFAULT_FONT_SIZE = 100;

export function getFontSize(): number {
  const config = vscode.workspace.getConfiguration('autoWidthHeightRem');
  const fontSize = config.get<number>('fontSize', DEFAULT_FONT_SIZE);

  console.log('Config fontSize:', config.get('fontSize'), 'Using:', fontSize);

  // Ensure fontSize is valid
  if (fontSize <= 0 || !isFinite(fontSize)) {
    console.log('Invalid fontSize, using default:', DEFAULT_FONT_SIZE);
    return DEFAULT_FONT_SIZE;
  }

  return fontSize;
}
