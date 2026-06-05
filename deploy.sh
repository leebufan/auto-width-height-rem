#!/bin/bash

# VSCode 插件部署脚本 (Mac)

echo "🚀 开始部署 VSCode 插件..."
echo ""

# 1. 检查是否安装了 vsce
if ! command -v vsce &> /dev/null; then
    echo "📦 安装打包工具 @vscode/vsce..."
    npm install -g @vscode/vsce
fi

# 2. 编译项目
echo "🔨 编译 TypeScript..."
npm run compile

if [ $? -ne 0 ]; then
    echo "❌ 编译失败！"
    exit 1
fi

# 3. 打包
echo "📦 打包插件..."
vsce package

if [ $? -ne 0 ]; then
    echo "❌ 打包失败！"
    exit 1
fi

# 4. 查找生成的 vsix 文件
VSIX_FILE=$(ls -1 *.vsix 2>/dev/null | head -1)

if [ -z "$VSIX_FILE" ]; then
    echo "❌ 未找到 .vsix 文件"
    exit 1
fi

echo ""
echo "✅ 打包成功！"
echo ""
echo "📁 生成的文件: $VSIX_FILE"
echo ""
echo "📋 安装步骤:"
echo "   1. 打开 VSCode"
echo "   2. 按 Cmd + Shift + P"
echo "   3. 输入 'Extensions: Install from VSIX...'"
echo "   4. 选择文件: $(pwd)/$VSIX_FILE"
echo ""
echo "或者直接运行以下命令打开VSCode:"
echo "   code --install-extension $VSIX_FILE"
echo ""
