import * as vscode from 'vscode';
import { WhrCompletionProvider } from './providers/snippetProvider';

export function activate(context: vscode.ExtensionContext) {
  console.log('Auto Width Height Rem extension is now active!');

  // Register completion provider for CSS, SCSS, Sass, Less, and Vue
  const languages = ['css', 'scss', 'sass', 'less', 'vue'];
  const provider = new WhrCompletionProvider();

  languages.forEach(language => {
    const selector: vscode.DocumentSelector = { language, scheme: 'file' };

    // Register with ALL possible trigger characters
    const completionProvider = vscode.languages.registerCompletionItemProvider(
      selector,
      provider,
      'w',  // w
      'h',  // h
      'r',  // r
      'p',  // p (for whpx)
      'b',  // b (for whbs)
      's',  // s (for whbs)
      'c',  // c (for whbsc, whcc)
      't',  // t (for whbct, whtc)
      'a',  // a (for whall)
      'l',  // l (for whlc)
      ' '   // space
    );
    context.subscriptions.push(completionProvider);
  });
}

export function deactivate() {}
