import * as vscode from 'vscode';
import * as path from 'path';
import { getImageSize, ImageDimensions } from '../utils/imageSize';
import { getFontSize } from '../utils/fontSize';
import { pxToRem } from '../utils/remConverter';

// 快捷指令定义
interface SnippetDef {
  label: string;
  detail: string;
  insertText: string;
  sortText: string;
}

export class WhrCompletionProvider implements vscode.CompletionItemProvider {
  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    token: vscode.CancellationToken,
    context: vscode.CompletionContext
  ): vscode.ProviderResult<vscode.CompletionItem[]> {
    const lineText = document.lineAt(position).text;
    const textBeforeCursor = lineText.substring(0, position.character);
    const trimmedText = textBeforeCursor.trimEnd();

    console.log('Completion triggered, textBeforeCursor:', JSON.stringify(trimmedText));

    // 匹配：
    // - 单独的 'w'
    // - 'wh' 开头的任意组合
    // - 'whr', 'whpx', 'whbs' 等完整指令
    const shouldTrigger =
      /w$/i.test(trimmedText) ||          // 以 w 结尾
      /wh\w*$/i.test(trimmedText) ||     // 以 wh 开头
      /^wh/i.test(trimmedText);           // 以 wh 开头（整行）

    if (!shouldTrigger) {
      console.log('No match, returning empty');
      return [];
    }

    console.log('Pattern matched!');

    // 查找 background-image URL
    const imageUrl = this.findBackgroundImageUrl(document, position);

    return this.createCompletionItems(document, position, imageUrl);
  }

  private findBackgroundImageUrl(
    document: vscode.TextDocument,
    position: vscode.Position
  ): string | null {
    const text = document.getText();
    const offset = document.offsetAt(position);

    const backgroundRegex = /background(?:-image)?\s*:\s*url\s*\(\s*['"]?([^'")]+)['"]?\s*\)/gi;
    let match;
    let lastMatch: RegExpExecArray | null = null;

    while ((match = backgroundRegex.exec(text)) !== null) {
      if (match.index < offset) {
        lastMatch = match;
      } else {
        break;
      }
    }

    return lastMatch ? lastMatch[1] : null;
  }

  private createCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    imageUrl: string | null
  ): vscode.CompletionItem[] {
    const items: vscode.CompletionItem[] = [];

    if (!imageUrl) {
      items.push(this.createNoImageItem());
      return items;
    }

    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
      items.push(this.createErrorItem('No workspace folder found'));
      return items;
    }

    const imagePath = this.resolveImagePath(imageUrl, document.fileName, workspaceFolder.uri.fsPath);
    if (!imagePath) {
      items.push(this.createErrorItem(`Cannot resolve path: ${imageUrl}`));
      return items;
    }

    const size = getImageSize(imagePath);
    if (!size) {
      items.push(this.createErrorItem(`Cannot read image: ${path.basename(imagePath)}`));
      return items;
    }

    const fontSize = getFontSize();
    const snippets = this.generateSnippets(size, fontSize, imagePath);

    snippets.forEach(snippet => {
      const item = new vscode.CompletionItem(snippet.label, vscode.CompletionItemKind.Snippet);
      item.detail = snippet.detail;
      item.insertText = new vscode.SnippetString(snippet.insertText);
      item.sortText = snippet.sortText;
      item.preselect = snippet.label === 'whr';
      items.push(item);
    });

    return items;
  }

  private generateSnippets(
    size: ImageDimensions,
    fontSize: number,
    imagePath: string
  ): SnippetDef[] {
    const { width, height } = size;
    const widthRem = pxToRem(width, fontSize);
    const heightRem = pxToRem(height, fontSize);
    const halfWidthRem = pxToRem(width / 2, fontSize);
    const halfHeightRem = pxToRem(height / 2, fontSize);

    return [
      // ========== rem 单位 ==========
      {
        label: 'whr',
        detail: `📏 W&H (rem): ${width}×${height}px → ${widthRem}×${heightRem}rem`,
        insertText: `width: \${1:${widthRem}}rem;\nheight: \${2:${heightRem}}rem;`,
        sortText: '0'
      },
      {
        label: 'whrw',
        detail: `📏 Width (rem): ${width}px → ${widthRem}rem`,
        insertText: `width: \${1:${widthRem}}rem;`,
        sortText: '1'
      },
      {
        label: 'whrh',
        detail: `📏 Height (rem): ${height}px → ${heightRem}rem`,
        insertText: `height: \${1:${heightRem}}rem;`,
        sortText: '2'
      },

      // ========== px 单位 ==========
      {
        label: 'whpx',
        detail: `📐 W&H (px): ${width}×${height}px`,
        insertText: `width: \${1:${width}}px;\nheight: \${2:${height}}px;`,
        sortText: '3'
      },
      {
        label: 'whpxw',
        detail: `📐 Width (px): ${width}px`,
        insertText: `width: \${1:${width}}px;`,
        sortText: '4'
      },
      {
        label: 'whpxh',
        detail: `📐 Height (px): ${height}px`,
        insertText: `height: \${1:${height}}px;`,
        sortText: '5'
      },

      // ========== 居中定位 (rem) ==========
      {
        label: 'whlc',
        detail: `🎯 Left Center (rem): calc(50% - ${widthRem}/2) = calc(50% - ${halfWidthRem}rem)`,
        insertText: `left: calc(50% - \${1:${halfWidthRem}}rem);`,
        sortText: '6'
      },
      {
        label: 'whtc',
        detail: `🎯 Top Center (rem): calc(50% - ${heightRem}/2) = calc(50% - ${halfHeightRem}rem)`,
        insertText: `top: calc(50% - \${1:${halfHeightRem}}rem);`,
        sortText: '7'
      },
      {
        label: 'whcc',
        detail: `🎯 Center Center (rem): left + top`,
        insertText: `left: calc(50% - \${1:${halfWidthRem}}rem);\ntop: calc(50% - \${2:${halfHeightRem}}rem);`,
        sortText: '8'
      },

      // ========== 居中定位 (px) ==========
      {
        label: 'whlcpx',
        detail: `🎯 Left Center (px): calc(50% - ${width / 2}px)`,
        insertText: `left: calc(50% - \${1:${width / 2}}px);`,
        sortText: '9'
      },
      {
        label: 'whtcpx',
        detail: `🎯 Top Center (px): calc(50% - ${height / 2}px)`,
        insertText: `top: calc(50% - \${1:${height / 2}}px);`,
        sortText: 'a'
      },
      {
        label: 'whccpx',
        detail: `🎯 Center Center (px): left + top`,
        insertText: `left: calc(50% - \${1:${width / 2}}px);\ntop: calc(50% - \${2:${height / 2}}px);`,
        sortText: 'b'
      },

      // ========== background-size (rem) ==========
      {
        label: 'whbs',
        detail: `🖼️ background-size (rem): ${width}×${height}px → ${widthRem}×${heightRem}rem`,
        insertText: `background-size: \${1:${widthRem}}rem \${2:${heightRem}}rem;`,
        sortText: 'c'
      },
      {
        label: 'whbsw',
        detail: `🖼️ background-size width (rem): ${width}px → ${widthRem}rem`,
        insertText: `background-size: \${1:${widthRem}}rem auto;`,
        sortText: 'd'
      },

      // ========== background-size (px) ==========
      {
        label: 'whbsp',
        detail: `🖼️ background-size (px): ${width}×${height}px`,
        insertText: `background-size: \${1:${width}}px \${2:${height}}px;`,
        sortText: 'e'
      },
      {
        label: 'whbspw',
        detail: `🖼️ background-size width (px): ${width}px`,
        insertText: `background-size: \${1:${width}}px auto;`,
        sortText: 'f'
      },

      // ========== background-size: cover/contain ==========
      {
        label: 'whbsc',
        detail: `🖼️ background-size: cover`,
        insertText: `background-size: cover;`,
        sortText: 'a'
      },
      {
        label: 'whbct',
        detail: `🖼️ background-size: contain`,
        insertText: `background-size: contain;`,
        sortText: 'b'
      },

      // ========== 组合 ==========
      {
        label: 'whall',
        detail: `⭐ All (rem): W + H + BG-Size`,
        insertText: `width: \${1:${widthRem}}rem;\nheight: \${2:${heightRem}}rem;\nbackground-size: \${3:${widthRem}}rem \${4:${heightRem}}rem;`,
        sortText: 'c'
      },
      {
        label: 'whallpx',
        detail: `⭐ All (px): W + H + BG-Size`,
        insertText: `width: \${1:${width}}px;\nheight: \${2:${height}}px;\nbackground-size: \${3:${width}}px \${4:${height}}px;`,
        sortText: 'd'
      }
    ];
  }

  private createNoImageItem(): vscode.CompletionItem {
    const item = new vscode.CompletionItem('whr', vscode.CompletionItemKind.Snippet);
    item.detail = '📏 Auto Width & Height Rem';
    item.documentation = new vscode.MarkdownString(
      `**No background-image found**\n\n` +
      `Add a background-image first, then use:\n` +
      '- `whr` - width + height (rem)\n' +
      '- `whpx` - width + height (px)\n' +
      '- `whbs` - background-size (rem)\n' +
      '- `whbsc` - background-size: cover'
    );
    item.insertText = new vscode.SnippetString('whr');
    item.sortText = '0';
    return item;
  }

  private createErrorItem(message: string): vscode.CompletionItem {
    const item = new vscode.CompletionItem('whr', vscode.CompletionItemKind.Snippet);
    item.detail = '📏 Auto Width & Height Rem';
    item.documentation = new vscode.MarkdownString(`❌ **Error:** ${message}`);
    item.insertText = new vscode.SnippetString('whr');
    item.sortText = '0';
    return item;
  }

  private resolveImagePath(
    imageUrl: string,
    documentPath: string,
    workspacePath: string
  ): string | null {
    if (path.isAbsolute(imageUrl)) {
      return imageUrl;
    }

    if (imageUrl.startsWith('@/')) {
      return path.join(workspacePath, imageUrl.slice(2));
    }

    const documentDir = path.dirname(documentPath);
    return path.resolve(documentDir, imageUrl);
  }
}
