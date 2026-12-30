---
name: unv-explainer/japanese-cache-delay
description: Turn a stiff Japanese memo into an explanation of a visible delay, with a figure the reader can interpret.
tags: [quality]
plugins: ["../../../skills/unv-explainer"]
max_turns: 60
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Bash, Write, Edit]
---

「表示名を変更したのに、プロフィールに前の名前が出るのはなぜ？」と、新しく入ったメンバーに聞かれました。次の社内メモをもとに、図を入れて日本語で短く解説して。作業フォルダに profile.html として保存してください。文章をレビューしたいので、返信にも本文と図のキャプションをそのまま載せてください。

社内メモ

プロフィール画面の表示速度の向上を目的として、API による表示名のキャッシュの利用を行っています。キャッシュの有効期間は取得時点から60秒です。表示名の変更時にはデータベースの更新のみが行われ、キャッシュの削除は実施されません。有効期間の経過後、最初の閲覧時に API によるデータベースからの再取得が行われます。

例として、12時00分00秒に API が「佐藤」を取得し、12時00分40秒に本人が「田中」に変更した場合を考えます。12時00分50秒の閲覧時には「佐藤」、12時01分05秒の閲覧時には「田中」が表示されます。

こうした仕組みの理解は、より良いサービスの提供において重要な役割を果たすと言えるでしょう。
