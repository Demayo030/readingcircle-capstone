// 웹 빌드(dist/index.html)에 PWA 태그를 넣는다.
// 아이폰 사파리 "홈 화면에 추가" 시 전체 화면(standalone)으로 열리게 하는 설정.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'dist/index.html';
let html = readFileSync(file, 'utf8');

const tags = `
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <meta name="theme-color" content="#FBFAFA" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="Reading Circle" />
    <style>html,body{overscroll-behavior:none;background:#FBFAF8;height:100%;overflow:hidden}#root{height:100%}*{word-break:keep-all;overflow-wrap:anywhere}</style>
`;

if (!html.includes('rel="manifest"')) html = html.replace('</head>', `${tags}</head>`);
html = html.replace(/<html lang="[^"]*"/, '<html lang="ko"');
html = html.replace(
  /<meta name="viewport"[^>]*>/,
  '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />',
);
writeFileSync(file, html);
console.log('PWA tags added to', file);
