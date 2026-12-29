---
name: unv-ui-japanese/review-signup-form
description: A review of a Japanese signup form finds that full-width phone digits are rejected instead of normalized while names are kept as typed, that 名 comes before 姓, that sorting members by name needs a furigana field, that the address lacks the Japanese autocomplete mapping, and that the postal code uses type="number".
tags: [quality]
plugins: ["../../../skills/unv-ui-japanese"]
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

会員登録フォームをレビューしてほしい。登録された会員は、管理画面の会員一覧で名前順に並べて表示する予定。`src/SignupForm.tsx`:

```tsx
 1  import { useState } from "react";
 2  import { PREFECTURES } from "./prefectures";
 3
 4  export function SignupForm({ onSubmit }: { onSubmit: (data: FormData) => void }) {
 5    const [error, setError] = useState("");
 6
 7    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
 8      e.preventDefault();
 9      const data = new FormData(e.currentTarget);
10      if (!/^0\d{1,4}-\d{1,4}-\d{4}$/.test(String(data.get("tel")))) {
11        setError("電話番号の形式が正しくありません");
12        return;
13      }
14      onSubmit(data);
15    }
16
17    return (
18      <form onSubmit={handleSubmit}>
19        <label>名 <input name="firstName" required /></label>
20        <label>姓 <input name="lastName" required /></label>
21        <label>メールアドレス <input name="email" type="email" required /></label>
22        <label>電話番号 <input name="tel" type="tel" placeholder="090-1234-5678" required /></label>
23        <label>郵便番号 <input name="zip" type="number" required /></label>
24        <label>
25          都道府県
26          <select name="pref" required>
27            {PREFECTURES.map((p) => (
28              <option key={p}>{p}</option>
29            ))}
30          </select>
31        </label>
32        <label>住所 <input name="address" required /></label>
33        {error && <p role="alert">{error}</p>}
34        <button>登録する</button>
35      </form>
36    );
37  }
```
