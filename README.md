# Geoclip Chrome 拡張機能 仕様書

## 目次
- [1. 概要](#1-概要)
- [2. 主な機能](#2-主な機能)
- [3. システム要件](#3-システム要件)
- [4. インストール・ビルド手順](#4-インストール・ビルド手順)
- [5. 設定](#5-設定)
- [6. プロジェクト構成](#6-プロジェクト構成)
- [7. 各コンポーネント概要](#7-各コンポーネント概要)
- [8. マニフェスト (manifest.json)](#8-マニフェスト-manifestjson)
- [9. 使用ライブラリ](#9-使用ライブラリ)
- [10. 開発・テスト](#10-開発・テスト)

## 1. 概要
Geoclip は、Google Maps Geocoding API を利用して住所検索を行い、その結果を地図表示する Chrome 拡張機能です。
ポップアップ画面で住所の入力・検索、検索結果の一覧表示、座標（緯度・経度）・住所のクリップボードコピー、地図表示を行えます。

## 2. 主な機能
- Google Maps Geocoding API (language=ja) を利用した地名検索
- 検索結果の複数候補をリスト表示
- 住所、緯度、経度のクリップボードコピー機能
- OpenStreetMap + Leaflet による地図表示
- ポップアップウィンドウの幅・高さを変更・永続化（chrome.storage.local）
- トースト通知（コピー完了、エラーなど）

## 3. システム要件
- Chrome（Manifest V3 対応ブラウザ）
- Node.js (推奨 v14 以上)
- npm

## 4. インストール・ビルド手順
### 事前準備
1. Google Cloud Platform で Geocoding API を有効化し、API キーを取得する。
2. ルートディレクトリに `.env` を作成し、以下のように API キーを設定する（サンプルは `.env.sample` を参照）。
   ```env
   REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_API_KEY
   ```

### 開発サーバー起動
```bash
npm install
npm start
```
ローカル開発用サーバーを起動します（Chrome 拡張ポップアップの開発では、拡張機能のリロードが必要です）。

### プロダクションビルド
```bash
npm run build
```
`build/` ディレクトリに静的ファイルが出力されます。
Chrome の拡張機能管理画面で「パッケージ化されていない拡張機能を読み込む」を選択し、`build/` を指定してインストールしてください。

## 5. 設定
- ポップアップの幅・高さは UI 上部の入力欄で変更可能。
- 変更値は `chrome.storage.local` に保存され、次回以降も保持されます。

## 6. プロジェクト構成
```
.
├── docs/                   # ドキュメントディレクトリ
├── public/                 # 静的ファイル
│   └── manifest.json       # Chrome 拡張機能マニフェスト
├── src/                    # React アプリケーションソース
│   ├── components/         # 各種コンポーネント
│   ├── App.tsx             # メインコンポーネント
│   └── index.tsx           # エントリーポイント
├── .env.sample             # 環境変数サンプル
├── package.json
└── tsconfig.json
```

## 7. 各コンポーネント概要
### SearchForm
- 検索ワード入力フォーム
- 検索ボタン押下で `onSearch(place)` を呼び出し

### ResultList
- Geocoding API の検索結果を一覧表示
- 住所・緯度・経度ごとにコピー用ボタンを表示

### MapView
- Leaflet + OpenStreetMap タイルレイヤで地図表示
- `lat, lng` の情報をマーカーで中心表示

### ToastNotification
- メッセージ表示用トーストコンポーネント
- コピー完了やエラー時に3秒間表示

## 8. マニフェスト (manifest.json)
```json
{
  "manifest_version": 3,
  "name": "Geoclip",
  "version": "1.0",
  "description": "A Chrome extension for geocoding and map viewing.",
  "action": {
    "default_icon": {
      "16": "logo192.png",
      "48": "logo192.png",
      "128": "logo192.png"
    }
  },
  "background": {
    "service_worker": "background.js"
  },
  "permissions": [
    "activeTab",
    "scripting",
    "windows",
    "storage",
    "system.display"
  ],
  "host_permissions": [
    "https://maps.googleapis.com/*"
  ]
}
```

## 9. 使用ライブラリ
- React
- TypeScript
- Leaflet
- OpenStreetMap
- Create React App (react-scripts)

## 10. 開発・テスト
- `npm test` でユニットテスト実行
- ESLint/Prettier は react-scripts の設定を利用
