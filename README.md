# AI Skincare Diagnosis LINE Bot

LINE Messaging APIを使った肌タイプ診断bot。13問のクイックリプライ質問に回答すると、5つの肌タイプ（普通/乾燥/脂性/混合/敏感）を判定し、予算に合ったスキンケア商品をFlex Messageで提案する。

## セットアップ

### 1. LINE Developers設定

1. [LINE Developers Console](https://developers.line.biz/) でプロバイダー作成
2. Messaging APIチャネルを作成
3. Channel Access Token（長期）を発行
4. Channel Secretを控える
5. Webhook URLを設定: `https://your-domain.com/webhook`

### 2. Supabase設定

1. [Supabase](https://supabase.com/) でプロジェクト作成
2. SQL Editorで以下を実行:

```sql
CREATE TABLE diagnosis_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  line_user_id TEXT NOT NULL,
  skin_type TEXT NOT NULL,
  scores JSONB NOT NULL,
  age_group TEXT,
  main_concern TEXT,
  budget TEXT,
  answers INTEGER[] NOT NULL,
  diagnosed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_diagnosis_user ON diagnosis_results (line_user_id);
```

3. Project URLとanon keyを控える

### 3. 環境変数

```bash
cp .env.example .env
```

`.env` を編集:

```
LINE_CHANNEL_ACCESS_TOKEN=<your token>
LINE_CHANNEL_SECRET=<your secret>
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=<your key>
PORT=3000
```

### 4. インストール・起動

```bash
npm install
npm run build
npm start
```

開発時:

```bash
npm run dev
```

### 5. デプロイ (Render.com)

1. GitHubリポジトリ連携
2. Build Command: `npm install && npm run build`
3. Start Command: `npm start`
4. 環境変数を設定
5. Webhook URLをLINE Developersに登録

## ファイル構成

```
src/
  index.ts       - Express server + LINE webhook handler
  diagnosis.ts   - 13問の診断ロジック + 5タイプ判定
  messages.ts    - LINE Flex Message / Quick Reply テンプレート
  products.ts    - 商品データベース + アフィリエイトリンク
  db.ts          - Supabase client
```

## 診断フロー

1. 友だち追加 → ウェルカムメッセージ
2. 「肌診断を始める」タップ → Q1〜Q10（肌質判定）+ Q11〜Q13（マッチング）
3. 回答をスコアリング → 5タイプ判定
4. Flex Messageカルーセルで結果 + おすすめ商品3選表示
5. Supabaseに診断結果保存

## 薬機法対応

- 効能効果を断定する表現（「治る」「改善する」等）は使用していない
- 「個人の感想です」「効果を保証するものではありません」等の免責を記載
- 「皮膚科医への相談をおすすめします」の案内を含む
