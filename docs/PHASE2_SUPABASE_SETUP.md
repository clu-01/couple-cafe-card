# Phase 2 快速啟用指南：Supabase 雙人即時同步

本專案已完整實作 `SupabaseRepository`（支援 Realtime 即時推送）與「私密卡冊代碼＋選角色」配對介面，只要 3 分鐘完成以下步驟即可讓兩支手機即時同步！

## 步驟 1：建立免費 Supabase 專案與資料表

1. 前往 [Supabase](https://supabase.com/) 建立一個免費的新專案（Free Plan 對兩人使用綽綽有餘）。
2. 進入專案後，點選左側 **SQL Editor** → **New query**。
3. 將本專案中的 [supabase/schema.sql](../supabase/schema.sql) 完整貼上並點擊 **Run**。
   - 這會建立 `couple_notebooks` 資料表並開啟 Realtime 訂閱。

## 步驟 2：填入連線金鑰

1. 在 Supabase 左側點選 **Project Settings** → **API**，複製：
   - **Project URL**
   - **anon / public key**
2. 在本專案根目錄複製 `.env.example` 為 `.env.local`，填入剛才複製的值：

```env
VITE_SUPABASE_URL=https://你的專案ID.supabase.co
VITE_SUPABASE_ANON_KEY=你的anon_public_key
```

3. 重新啟動本機伺服器（`npm run dev`），或部署到 Vercel／Netlify 時在網站的 **Environment Variables** 填入這兩個變數。

## 步驟 3：兩支手機配對測試

1. 打開網站後，點擊頂部右側的 **「配對」** 按鈕。
2. 輸入你們專屬的私密代碼（例如 `NOUS-520`）或按「隨機產生」，選擇自己的身份（角色 A 或角色 B）後點擊 **「連線進入卡冊」**。
3. 點擊 **「複製連結」** 傳給另一半；對方打開連結後選擇另一個角色，雙方蓋章、兌換與核銷都會即時同步！
4. 手機瀏覽器點選「分享 → 加入主畫面」即可像原生 App 一樣使用。
