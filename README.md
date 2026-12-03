# TY座位表

一個用 VueJS 3 + Bootstrap 5 所寫的純前端網頁線上教室座位表，使用 Vite 建置為單一 HTML 檔，無後端。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![No Backend](https://img.shields.io/badge/Backend-None-blue.svg)](https://en.wikipedia.org/wiki/Serverless_computing)

- TY座位表網址 https://ty-seatingchart.pages.dev

![Seating Charts](https://cdn.jsdelivr.net/gh/tyroneyeh/SeatingChart/seatingchart.png)

### 功能
- 簡單即時的座位安排，用瀏覽器即可操作
- 純粹使用 VueJS 3 語法與 Bootstrap 5 的 CSS，以 Vite 建置為單一 HTML 檔
- 多班級管理：可新增、切換、重新命名班級，各班級資料獨立保存
- 定義排與列數以便輸入資料
- 點選姓名或座號區域進入編輯模式
- 利用 JSON 與瀏覽器的本地儲存庫來儲存資料
- 可下載 JSON 資料檔備份所輸入的內容與上傳資料
- 貼上名單功能
- 隨機座位
- 拖曳名單到座位與交換座位
- 放大縮小文字
- 選擇字型：注音、拼音或兩者皆有的字型
- 班長、副班長與股長設定
- 座位底色標記
- 學生照片存於瀏覽器索引式資料庫，可只顯示照片
- 抽籤功能
- 文字轉語音
- 產生分享連結與 QR Code（資料經壓縮後內嵌於網址）
- 多語系介面，依瀏覽器語言自動切換
- 列印 (輸出 PDF)
- 支援離線使用（Service Worker 快取）

## Students Classroom Seating Chart

TY SeatingChart is a pure front-end online classroom seating chart built with **VueJS 3** + **Bootstrap 5**, bundled into a single HTML file with **Vite** — no backend required.

- TY SeatingChart URL https://ty-seatingchart.pages.dev

### Features
- Simple and real-time seat arrangement, directly accessible from the browser
- Built purely with VueJS 3 syntax and Bootstrap 5 CSS, bundled into a single HTML file with Vite
- Multiple class support: create, switch and rename classes, each with independent data
- Define rows and columns for data input
- Click on a name or seat number area to enter edit mode
- Store data using JSON and the browser's Local Storage
- Download JSON files to back up entered data and upload saved files
- Paste-in roster feature
- Random seating assignment
- Drag and drop to place or swap seats
- Zoom in and out text
- Choose fonts: Zhuyin, Pinyin or both
- President, vice president and group leader roles
- Seat background color marking
- Student photos stored in the browser's IndexedDB, with photo-only display option
- Bingo / draw function
- Text to speech
- Generate share links and QR codes (data is compressed into the URL)
- Multi-language UI that follows the browser language
- Print (Export PDF)
- Offline support via Service Worker caching
