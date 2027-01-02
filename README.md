# YUKIN PHOTO LAYOUT 1.4.25

写真家向けのテンプレートベースのフォトレイアウト PWA。旧アプリ YUKIN PHOTO FRAME とは独立したアプリです。

## 設置
1. ZIPを展開し、index.html・style.css・app.js・start.js・templates.js・sw.js・manifest.webmanifest・アイコン・fonts/を**同じディレクトリ構成のまま**PHOTO LAYOUT用のGitHubリポジトリへ。
2. GitHub Pagesで公開する（既存PHOTO FRAMEのリポジトリを上書きしない）。
3. iPhoneのSafariでそのURLを開き、共有メニューから「ホーム画面に追加」。
4. 初回オンライン起動でPWAのファイルをキャッシュ。写真は各セッションで読み込む。
   
画像処理・保存・プリセットはクライアント側のみ。サーバーへの画像アップロードなし。iPhoneの場合は「画像の保存」から共有メニューを開き「画像を保存」を選択できます（共有非対応環境では画像の長押しまたはダウンロード）。

## 現在の機能
- BASIC / MOSAIC / LAYER / ART の77種類（16 / 23 / 22 / 16）
- 写真の複数読み込み、入れ替え、コマ内のクロップ、ピンチ・回転、コマの直接移動・リサイズ・削除・並べ替え
- 9種の定型比率と自由比率、外余白、写真間余白、枠線
- 背景色・別写真背景・明るさ・彩度・ぼかし・オーバーレイ
- 全画面テキスト編集（初期0個）、複数テキスト、縦書き、フォント、回転、影、色、透明度、行間、文字間隔
- 全画面サイン編集（内蔵・独自画像）・レイヤー表示・取り消し・やり直し・プリセット・JSONバックアップ
- JPEG / PNG、長辺1920・3840・7680px・オリジナル、または1・5・10・20MB・オリジナルの容量指定

## v1.4.25
- 全画面のコマ追加パネルの「白い四角」を「図形を追加」に改名。従来通り初期は白の四角形として追加し、新規写真と区別。フレームメニューで切り抜き形状（長方形・角丸・円・楕円）と塗りつぶし色を変更できる。
- 図形の「フレーム」メニューに黒・白の即時選択ボタンと黒→白のグラデーションの明るさバー（0〜100%、1%刻み）を追加。ドラッグ中もプレビュー・色見本・数値を更新。50%は#808080。ダブルタップ／数値タップで白へ戻る。従来の任意の色を選べる色見本も残し、既存プリセットの色を変更せず保持。色は従来と同じsolidColorに保存し、写真や背景、フレーム線、図形の透明度は独立して維持。
- サイン全画面編集の「回転」を「位置」に統合。位置メニューで従来のサイン位置の選択、自由配置時の左右・上下位置、全配置で回転角を調整。縦持ち時は3本のバーをコンパクトな1行表示にする。「サイズ」は独立したまま。回転の0°／±90°／±180°吸着や直接操作は維持。
- 既存の41項目の回帰テストと追加の1項目（図形／サイン統合）のテストに合格。グレーの中間値・端点、色見本同期、出力画素と透明度、履歴、既存のカラー・プリセット、サイン位置／回転、メニュー開閉を検証。iPhone実機の表示・タッチ操作は未確認。
- フォント、アイコン、プリセット保存形式の変更なし。

## v1.4.24
- 写真内テキストの実線枠の左右端（縦書きでは上下端）をドラッグして折り返し幅を調整。2か所に小さな操作ハンドルを表示し、その辺全体を操作できる。反対側の辺を基準に幅を変更し、文字サイズ・回転角・入力原文を維持。狭めると自動改行、広げると再結合する。手動改行も維持。英字は可能な限り単語単位、日本語は文字単位で折り返す。
- テキストのドラッグ移動時に、他の表示中テキストの左右端・上下端・中心、および作品の端・中心へ吸着。画面上7px以内で吸着、約10pxを超えると解除。コマ編集と同色のピンクのガイド線を操作中のみ表示。回転したテキストも外接矩形で揃える。非表示・透明度0のテキストは吸着対象外。
- 折り返し幅は出力の横幅に対する割合 wrapWidth で保持（0は自動）。初期・旧プリセットの長文は作品の該当方向96%を上限に自然幅で折り返し、明示的に幅を変えた場合は幅を保存。縦書きは行方向の長さを調整する。2本指の拡大縮小では設定幅も比例調整。履歴・複製・プリセット・出力に対応し、プレビューと保存の改行位置は共通尺度の文字計測で揃える。
- 編集用のハンドル・ガイドは通常プレビュー、保存画像に含めない。既存のキーボード表示中のツール非表示や回転吸着は維持。フォント・アイコンファイルは変更なし。
- 40項目の従来テストと新しい折り返し・吸着テストに合格。左右、縦書き、回転、倍率100%/200%、入力原文、手動改行、吸着・解除、取り消し・戻る・進む、プリセット、出力描画を検証。ブラウザ実行環境の制約によりiPhone実機でのタッチ操作は未確認。

## v1.4.23
- 写真内テキストの入力欄にフォーカスしている間は、下部の調整ツール列と取消／完了／戻る／進む／追加／複製／削除の列を非表示にし、残った画面をプレビューに使用。入力終了（フォーカス解除、またはキーボード表示後のvisualViewport復帰）で自動復帰。テキスト候補タブ・入力欄・倍率を維持。
- 写真内テキスト、写真のコマ内回転、コマの回転、サインの回転スライダーに0°／±90°／±180°の吸着を追加。対象角との差3°以内で吸着し、5°を超えて動かすと解除。キーボードでの微調整は1°単位を維持。
- テキスト、写真のコマ内回転、サインの2本指回転も同じ吸着を適用。1本指移動・回転を伴わない拡大縮小では元の角度を保持。コマモードの2本指は従来通りプレビュー操作、コマ回転はスライダー。履歴・プリセット・出力は吸着後の角度を使用。
- フォント・アイコンファイル・プリセット形式の変更なし。
- 40項目の自動テストに合格。フォーカス・キーボード閉鎖時の復帰、4種のスライダー、3種の2本指回転、吸着・解除・履歴・初期化・精密キー調整を確認。iPhone実機のキーボードとタッチ操作は未確認。

## v1.4.22
- 写真・コマの全画面編集の下部メニュー「形状」を「フレーム」に改名（位置／コマ／フレーム／透明度／余白・枠線）。丸アイコン、均等なボタン幅を維持し、文字サイズで1行に収める。
- 切り抜き形状、フレーム色・太さ、図形の塗りつぶし色など既存の操作と設定内容は変更しない。プリセット、フォント、アイコンファイルも変更なし。
- 39項目の自動テストに合格。新名称、丸アイコン、順序、開閉操作、設定の保持を確認。iPhone実機の表示は未確認。

## v1.4.21
- 写真・コマの全画面編集のリセットアイコンを通常編集ページの丸矢印と同一のSVGに統一。ボタンの幅・文字・リセットの対象は変更なし。
- 選択中の写真・コマは位置／コマ／入替の全モードで従来の水色・太さの実線に統一。形状に沿った枠とリサイズハンドルは維持。テキスト・サインの実線、操作ガイド、保存画像は変更しない。
- フォント・アイコンファイル・プリセット形式の変更なし。
- 38項目の自動テストに合格。通常編集と全画面リセットSVGの完全一致、3操作モード×4形状の選択枠、実画素の連続性、通常プレビューと出力画像に枠が入らないことを確認。iPhone実機未確認。

## v1.4.20
- 全画面の写真・コマ編集に「余白・枠線」を集約。外側余白、写真間の余白、写真枠線、枠線色を作品全体に適用。通常編集画面の同項目を廃止。
- 「揃え」を丸矢印付きの「リセット」に改名。選択中の写真の位置・拡大・回転のみを初期値に戻す（コマ形状・大きさ・配置や他の写真は保持）。
- ボタンの幅は均等のまま、長いラベルを文字サイズで1行に収める。全画面編集の余白・枠線も再タップで開閉でき、初期は閉じる。
- フォント・アイコン・プリセットの保存形式は変更なし。
- Node VM/Canvas・DOM模擬で37項目の回帰テストに合格。余白変更とリセットの履歴、取消・完了、図形／未選択時の全体余白変更を確認。ブラウザ実行環境およびiPhone実機での文字表示・タッチ操作は未確認。

## 1.4.19 — 重なり順、調整パネルの開閉、写真・図形の追加
- 写真・コマ編集を開いた直後は下部の位置／コマ／形状／透明度をすべて閉じる。同じ項目を再タップで閉じ、別項目は切替。上の位置／コマ／入替のチェックは下の調整パネルと独立。縦横とも閉じた分だけプレビューを広く使用。
- 「前面」「背面」ボタンを廃止。コマ番号のボタンを350ms長押しして左右にドラッグ＆ドロップ（マウスはドラッグ可）。左が背面、右が前面。長押し前の横スワイプは一覧のスクロール。端で自動スクロール。コマ番号、写真、形状、クロップ、座標はそのまま。stackOrder を別途保持し、通常／準備／全画面プレビュー、当たり判定、保存、履歴とプリセットに反映。従来のデータは番号順。
- 下部の「＋追加」から読み込み済みの写真を選ぶ、新規写真を複数読み込む、白い四角を追加する。既存のレイアウトを再構成せず、中央・最前面に自由配置のコマとして追加。追加時は直接操作をコマに切替、下の調整パネルは閉じたまま。写真は元画像の縦横比、白い四角は出力上で正方形を初期値とし、コマ・形状・透明度で調整可能。図形は塗りつぶし色も変更でき、テキストの下に描画する。写真間余白で既存コマの形状を変えず、図形は全体の写真枠線を引き継がない。写真の入替先やExif元にはならない。
- 通常編集の写真枚数変更は従来通りBASIC／準備時の写真レイアウトを使用。図形は残し、写真レイアウトを再構成したときは図形を前面へ移す。プリセットには図形と重なり順を保存し、準備時に図形分の写真を要求しない。写真1（番号順の最初の写真コマ）のExifを維持し、重なり順や図形では変更しない。写真1の差し替え・入替には従う。写真1が未配置・非表示・Exifなしの場合は従来通り補完しない。
- Node VM/Canvas・DOM模擬でコマの重なりの実画素、Exif、通常／全画面、長押し、履歴、追加・取消、プリセット、既存機能の回帰を検証。iPhone実機未確認。フォント・アイコンは変更なし。

## 1.4.18 — 写真・コマ編集の直接操作と位置合わせ
- 左上の「写真・コマ編集」見出しに代えて、位置／コマ／入替のチェック付きモード切替を配置（初期は位置、同時に1つのみ）。右側のプレビュー倍率操作は維持。写真内テキスト・サインの見出しとツールは変更しない。下部の「写真」タブ・「＋自由配置」およびコマの自由移動チェックを廃止。写真追加・変更は通常編集画面の写真パネルを使用。下部の調整ツールは位置／コマ／形状／透明度の4つ。コマの数値調整・前面／背面・表示・揃え・削除は維持。
- 位置：写真のコマ内移動（回転したコマの座標にも対応）、ピンチによる写真の拡大縮小、2本指回転。コマ：コマの内側ドラッグでコマ全体を移動、四隅／辺の中央に8つのスモーキーブルーのハンドルを表示。四隅をドラッグすると対角を固定したまま物理的な縦横比を維持して拡縮する。左右／上下の辺は幅／高さのみ変更（真円は辺でも真円を維持）。回転済みのコマにも対応。コマ・入替の2本指操作はプレビュー倍率・パンとして扱う。
- コマ移動・サイズ変更中に、他の可視コマの外接境界（上下左右および中心）・作品全体の中心と端へスナップ。吸着は約7 CSS px、解除は約10 CSS px。角リサイズでは対角アンカーと縦横比を優先し、可能な軸に吸着する。ピンクの縦横ガイドは操作中だけ、ハンドルはコマモードだけ表示。保存画像、通常プレビューには描画しない。直接移動開始時に現在の表示上の写真間隔を基準化し、無関係なコマが動かないようにする。後から全体の間隔を変更すると基準との差分を反映。基準とコマの数値を履歴・プリセットに保存。
- 入替：写真を350ms長押ししてドラッグするとゴーストと移動先枠を表示。別コマへドロップしたときのみ写真IDを入替（コマ形状・座標・装飾・個別の設定を維持）。短いスワイプ、キャンセル、無効な配置先、モード変更での誤入替を防止。戻る・進む、完了・取消、ジェスチャーキャンセルに対応。
- Node VM/Canvas・DOM模擬でUI、スナップと解除、縦横比、回転・真円、非ゼロ余白、履歴・プリセット、長押しの実タイマー、キャンセル、既存の回帰テストを確認。ローカルChromiumの実行ファイルがなく実ブラウザテストは開始できなかった。iPhone実機未確認。Service Worker更新、フォント・アイコンは変更なし。

## 1.4.17 — コマのフレーム色と太さ
- 写真・コマ編集の「形状」の「フレーム」を「フレーム色」に改名し、なし／白／黒の3択にする。初期値はなし。白・黒を選んだコマだけ「フレームの太さ」を表示し、出力画像の短辺に対して0.1〜5.0%、0.1%刻み、初期値1.7%（ダブルタップで復帰）。色を切り替えたり一時的に「なし」にしても太さは保持する。
- 各コマ独立の内側実線フレーム。切り抜き形状に沿ってプレビュー・保存画像へ同じ比率で反映し、コマの配置は変えない。白・黒の個別フレームは全体の「余白・枠線」より優先し、「なし」は全体枠線の設定を使用する。
- プリセットに太さを保存する。従来の白枠は白、アンティーク風／点線風は白、フィルム風は黒へ適用時に変換する（旧フレームの太さを初期値として引き継ぐ。元の装飾模様・色は維持しない）。旧バックアップも読める。レイアウト側でフレームを初期設定しない仕様を維持。
- Node VM/CanvasでUI、色と太さの実画素、楕円、コマごとの独立、履歴・リセット、プリセットと旧版互換、全既存回帰テストを確認。iPhone実機未確認。フォント・アイコン変更なし。更新用ZIPはルート7ファイル。

## 1.4.16 — 写真・コマ編集の位置メニュー統合
- 写真・コマ編集の「拡大」「位置」「回転」を「位置」に集約し、左右位置・上下位置・回転・拡大の4本のバーと左右／上下反転を同じパネルに配置。写真・コマ編集を開いた時の初期タブも位置にする。ツールバーは写真・位置・コマ・形状・透明度の5項目。
- 縦向きの位置・コマの調整バーはラベル、バー、数値を横1行にまとめ、1行約28px、ネイティブスライダーの高さ26px。コマの位置2本、幅・高さ、回転の計5本と自由移動のチェック、前面／背面を維持。狭い画面ではパネル内を縦スクロール可能。横向き、テキスト、サイン、通常画面のバーは従来の配置を維持する。
- 各バーの設定値、初期化（ダブルタップ）、履歴、ジェスチャー、プリセット、出力は従来仕様を維持。更新用ZIPはルート7ファイル、フォント・アイコン変更なし。

## 1.4.15 — レイアウト既定の写真枠を廃止
- 全77テンプレートの既定の写真枠線を0%、各コマのフレームを「なし」に統一。もともと白枠・アンティーク風枠・細枠を持っていた7種も枠なしにする。円形・角丸・レイアウト座標・背景と余白は変更しない。
- 写真・コマ編集の「形状」から手動でフレームを指定できる。全体の「余白・枠線」も従来通り使用可能。保存済みのプリセットに含まれる枠線は意図して保存したものとして維持。
- 「ワイド2段・細枠」を「ワイド2段」に改名（IDは維持）。更新用ZIPはルート7ファイル、フォント・アイコン変更なし。

## 1.4.14 — 写真1のExif情報を保存画像へ引き継ぐ
- 「保存形式と出力解像度」に「Exif情報を保持する」を追加（初期ON）。現在のレイアウトの1番の配置写真が対象。入れ替えに追従し、背景や他の写真の情報は使わない。1番が空欄・非表示、または対応するExif情報がない場合は情報を追加せず保存する。
- メーカー・カメラ・レンズ・撮影日時・焦点距離・F値・シャッター速度・ISOなどの撮影情報を選択的に保持。GPS、製造番号、MakerNote、サムネイル等は引き継がない。出力サイズを記録し、向きは正立に設定。元のExifブロックはそのままコピーしない。
- JPEG／PNGの書き出しに対応。容量指定時もExif込みの上限を守る。プリセットでON/OFFを保存でき、旧プリセットではON。元画像のExifは保存時のみ読み取り、編集時の画像処理負荷を増やさない。
- JPEG／PNG／WebP、一般的なHEIC／HEIFのExif読み取りに対応。破損や未対応形式、写真選択時点でメタデータが削除されている場合は保持せず保存。アプリ内の画像保存前のファイルへの埋め込みは検証済み。iPhoneの共有・写真アプリでのメタデータ保持は実機未確認。
- 更新用ZIPはルート7ファイル。フォント・アイコンに変更なし。

## 1.4.13 — 既定の写真間隔を持つレイアウトの余白調整
- LAYER／ARTでも写真間の余白がプレビュー・保存画像に反映される。0%はテンプレート本来の間隔、正の値は広げ、負の値は狭める。
- 既存の配置座標は変更せず、隣り合うコマの向かい合う辺を調節する。元の間隔を超える拡張を抑え、真円を維持する。元から重なったコマの重なりは独立の間隔とは扱わない。
- BASIC／MOSAICは従来の0〜10%。マイナス値は全面分割では0%として表示・描画し、自由配置へ戻ると保持した値を使用する。
- ダブルタップで0%へ復帰。履歴・プリセット・全画面表示・ヒット判定・書き出しも共通の計算を使用。
- 更新用ZIPはルート7ファイル。フォント・アイコンに変更なし。

## 1.4.12 — スクロール最上端と安全領域の修正
- 通常編集画面の最上端でiPhone PWAのステータスバーに小型ヘッダー・「新規作成」が隠れる現象に対応。通常編集の上余白・固定プレビューのsticky上端をsafe-area-inset-topに揃え、左・右・横持ちの安全領域も確保する。安全領域に背景色を置き、スクロール中の内容がステータスバー下へにじまないようにする。安全領域が0の端末では従来サイズを維持。
- コンパクト化の判定は固定プレビューの実際の表示上端に合わせる。大きなヘッダーを取り除いた際のスクロール補正は文書座標で計算し、ブラウザ自身のスクロール補正がある場合は二重補正しない。スクロール最上端・バウンス中に再度押し戻さない。最上端での小型ヘッダー維持、新規作成時の大きなヘッダー復帰、横持ち設定パネルの独立スクロールを維持。閉じるボタンの表示位置調整も安全領域を考慮。
- ユーザー提供の画面録画で不具合の症状を確認。DOM/Canvas模擬テストで59pxの安全領域、0pxの安全領域、スクロール上端・負のバウンス、アンカーによる自動補正、横持ちおよび既存のプリセット・77レイアウト等の回帰テスト合格。iPhone実機のWebKitでの再現・修正版の動作確認は未実施。
- v1.4.11までの機能・保存済みプリセットを維持。Service Workerを1.4.12に更新。更新用ZIPはルート7ファイルのみ、フォント・アイコンは変更なし。

## 1.4.11 — デザインプリセットの保存・管理
- 編集画面のデザインプリセットをPHOTO FRAMEの構成に統一。保存済みプリセットはプルダウン選択で即時適用（従来の写真・背景画像などを保持する適用処理とUndo/Redoを維持）。
- 初期閉状態の「保存・管理」にプリセット名入力、現在の設定で名前を付けて保存、名前変更・削除、バックアップ・復元、並べ替えを集約。名前は1〜80文字。同名保存は確認後に上書き、名前変更時の重複は拒否。上下矢印で順序を変更し「プリセットを使用」の準備画面にも反映。保存・管理とデザインプリセットの双方に個別の閉じるボタンを置く。
- 保存時の「保存完了」通知、各管理操作の結果表示、削除・復元時の確認を追加。旧バージョンと同じlocalStorageキー・{version:1,presets:[{name,data}]}形式を維持。既存プリセットは移行操作不要。復元は同じ名前だけ上書きし、他の設定を保持（旧版で同名が複数ある場合は順番に照合して保持）。PHOTO FRAMEとは異なるデータ形式なので相互のバックアップ読み込みは対象外。
- 写真や背景画像、独自サイン・フォントファイル自体をプリセットに含めない従来仕様を維持。青〜ピンクの配色とプリセットパネルの位置はLAYOUTのまま。準備画面からプリセットを使用した場合は編集画面でも選択中の名前を表示。
- DOM/Canvas模擬テストで旧保存形式、即時適用、Undo/Redo、名前入力、同名上書き、名前変更、削除、順序、重複の維持、復元の確認・不正ファイル・容量不足、準備画面との共有を検証。既存の全77種および各機能の回帰テスト合格。実機iPhone・Safariでの確認は未実施。
- Service Workerを1.4.11に更新。更新用ZIPはルート7ファイルのみ、フォントフォルダ・アイコンは変更不要。

## 1.4.10 — 準備画面のタップ操作修正
- 写真から始める準備2/2の出力比率・編集画面へボタン、カテゴリ・テンプレート・戻る・プレビューツールは、iOSで合成clickが発生しない場合にも短いネイティブtouchendで操作可能に。長押し・移動・スクロール・複数指・キャンセルは発火させず、合成clickとの二重実行を抑止。マウス／キーボードのclickも同じ処理経路で有効。
- 通常準備プレビューも全画面と同じネイティブタッチ経路に変更。プレビュー由来の操作だけを消費し、別のボタンを操作する際は残存ジェスチャーを解除。全画面解除・画面再描画・リサイズ時に操作ロック状態を同期する。
- 準備画面の再描画・全画面終了・編集への移行時は不要なCanvasのバッキングストアを明示解放。プレビューの割り当てエラー時は縮小して再試行し、それでも失敗した場合は通知して準備操作が続けられるようにする。画像データ・書き出し解像度は維持。
- 出力比率全10種、写真2枚＋背景1枚の横並びレイアウト、タップで編集画面へ・比率／写真順／背景の保持、重複クリック・スクロール等の誤発火防止、疑似Canvas割り当て失敗と残存ロックからの復帰、他の準備経路をDOM模擬テスト。既存回帰も合格。実機のSafariでの不具合再現・動作確認は未実施。
- フォント・機能・デザインは維持。Service Workerを1.4.10に更新。v1.4.9からの更新用ZIPはルート7ファイルのみで、既存のfonts/は変更・削除不要。新規設置用PWA ZIPには正風毛筆3書体とライセンスも含む。

## 1.4.9 — 写真内テキストの日本語フォント6書体追加
- フォトフレーム v3.11.32 と共通のキー・ファイルを使用。アームド・レモン（armedlemon）、あんずもじ2020（anzu2020）、ふい字（huiji）は再配布を避けるため、同梱せず正規入手したファイルを「日本語フォント登録」または全画面テキストの書体設定から登録する。登録データは端末内IndexedDB（yukin-local-fonts / fonts）に保存。既存の9書体は維持。登録済み行は隠れ、全12書体の登録後に登録メニューも隠れる。同じオリジン・ストレージを共有できる場合のみFRAMEの登録データを共用できる。
- 正風毛筆 ExtraLight（200）、Regular（400）、Bold（700）はMasaFont v2.1の公式未改変WOFF2とOFLライセンスを同梱（fonts/、計約21.2MB）。PWAキャッシュ対象・使用時のみフォントをロード。プレビューと保存で同一の書体を使用し、保存時にロード完了を待機。新規の端末登録書体を未登録のまま使用した場合は保存前に登録を求める。プリセットやバックアップにフォントファイルそのものは含めない。
- 追加フォントの出典・OFL著作権表記・全文を「フォントライセンス」に追記。従来のフォントは変更なし。
- 更新時はZIP内の7つのルートファイルに加え、fonts/内の4ファイルを同じ階層でアップロード。既存fonts/は削除不要。Service Workerを1.4.9に更新。
- JS構文、実フォントのCanvas描画と3書体の描画差、プレビューと書き出しのピクセル一致、端末内登録・復元（模擬）、既存全回帰テストに合格。iPhone実機未確認。

## 1.4.8 — サイン選択枠とサイズ拡張
- 全画面サイン編集で選択中のサイン枠を破線から写真内テキストと同じ実線に変更。色・太さは従来通り。内蔵サインと読み込んだサイン画像の両方に適用する。写真コマの選択枠は変更せず、通常プレビュー・書き出しに編集用の選択枠は描画しない。
- サインサイズの最大値を60%から100%（出力作品の横幅）に拡張。サイズバー・サイン自体のピンチを共通上限とし、最小3%・初期15%・0.1%刻み・ダブルタップリセットは維持する。自動の左右位置では大きなサインの水平余白を必要な分だけ縮め、100%で左右いっぱいに収まる。自由位置・回転によっては作品外にはみ出す場合がある。
- テキスト、写真コマ、その他編集・保存・ライセンスは変更なし。Service Workerを1.4.8に更新。既存回帰・サイン枠の描画、100%へのピンチ拡大、15%復帰、プリセット、書き出しと通常プレビューの一致を検証し合格。iPhone実機未確認。

## 1.4.7 — フォントライセンスの表示
- 「保存形式と出力解像度」と「画像の保存」の間に、PHOTO FRAMEと同様の枠なし「フォントライセンス」折りたたみ項目を追加。黒い三角マークと見出しをタップして開閉する。初回および新規作品の編集開始時は閉じた状態。長い本文の末尾にも既存の「閉じる」ボタンを設置。
- READMEに同梱していた12書体の著作権表記・ライセンス全文（SIL OFL 1.1／Apache 2.0）をそのままHTMLに内蔵し、オフラインでも閲覧可能。等幅書体と折り返しで横にはみ出さないようにする。READMEのライセンスも引き続き維持。
- その他の表示・レイアウト・画像処理・保存・フォント選択は変更なし。Service Workerを1.4.7に更新。DOM模擬テスト、全回帰、HTMLから復元したライセンス全文とREADMEの一致の確認に合格。iPhone実機の表示・操作は未確認。

## 1.4.6 — 写真だけの全画面プレビュー
- 準備画面（写真／レイアウト／プリセット先行の各経路）と通常編集画面の全画面プレビューを、黒背景（#111）と作品のみの表示に統一。ツールバー、倍率表示、閉じるボタンを非表示ではなく撤去し、出力比率を保持して安全領域に最大フィットする。通常のプレビューツールバーと各種全画面編集画面は変更しない。
- 作品または周囲の黒い領域を短く1回タップすると解除。ダブルタップと区別するため約350ms待機し、2回タップで100%に復帰。長押し（約350ms）からのドラッグでコマ間の写真を交換・移動し、2本指のピンチで100〜500%に拡大、拡大中はスワイプでパン。移動・複数指・長押し・タッチ取消はタップ解除を発生させない。
- 両プレビューを固定オーバーレイとして表示し、終了時に操作ロックを解除。iPhoneのネイティブTouch Eventsを利用し、疑似クリックやページ拡大を抑止する。Escapeでも解除可能。通常の倍率・配置・背景・履歴を保持し、再度全画面に入ると100%。全画面での入れ替えは解除後も保持し、通常の戻る／進むで編集可能。
- Service Workerを1.4.6に更新。全77テンプレート・既存編集および保存の回帰、タップ終了の実タイマー・ダブルタップ・長押し・ピンチ・パン・取消・繰り返し開閉の模擬テストに合格。iPhone実機での表示・操作は未確認。

## 1.4.5 — 準備画面の全画面プレビュー終了不具合対策
- 準備画面の全画面プレビューをネイティブdialogから独立した固定オーバーレイへ変更。×を押すと同期的に非表示にして準備画面の操作ロックを解除する。ネイティブdialogのcloseイベントに依存しない。
- ×ボタンとツールバーを固定DOMにし、配置変更・戻る／進む・プレビュー再描画で作り直さない。×は直接クリック、iOSタッチ終了のフォールバック、Escapeキーで終了できる。タッチ終了時は背後への誤タップを抑止。
- 写真から／レイアウトから／プリセットからの準備画面すべてで同じ動作。写真・背景・配置・履歴・通常プレビュー倍率を保持。全画面の拡大、ピンチ、長押し入れ替えも維持。全画面の再起動時は100%。
- 通常編集の全画面プレビューと他の編集・保存機能は変更しない。

## 1.4.4 — 設定項目の閉じるボタン
- PHOTO FRAMEと共通の小型グレーの「閉じる」ボタンを、通常編集の開閉式設定7項目（写真、レイアウト、余白・枠線、背景デザイン、デザインプリセット、日本語フォント登録、保存形式と出力解像度）の右下に追加。開いている時だけ表示。
- 押した項目だけを折りたたむ。画像・各設定値・履歴は変更しない。見出しが画面外や固定プレビューの背後に隠れる場合はスクロール位置を補正。横持ちの独立スクロール設定欄にも対応。
- 全画面編集の完了・取消など、既存の操作は維持。

## 1.4.3 — ヘッダーの簡素化
- 通常・コンパクトヘッダーの「？」を削除し、「新規作成」だけを残す。
- 使い方のダイアログは削除。埋め込みフォントのライセンス本文はREADME末尾に移し、同梱を維持する。
- v1.4.2のスクロール時コンパクト化・バージョン表示・新規作成の動き、その他の編集機能は変更しない。

## 1.4.2 — 編集画面のコンパクトヘッダー
- PHOTO FRAME v3.11.31 と同様、通常編集開始時は従来の大きなタイトルを表示。縦方向にスクロールしタイトルが画面外になると、固定プレビューの上の小型「YUKIN PHOTO LAYOUT · Ver. 1.4.2」に一度だけ切り替わる。上端に戻ってもコンパクト表示を維持。
- プレビューの上に水色〜ピンクのグラデーションライン。新規作成・ヘルプは元のボタンを小型ヘッダー側に移し、引き続き利用可能。
- 大きなヘッダーが消えた分のスクロール位置を補正。準備画面・全画面編集の仕様は変更なし。新規作品の通常編集開始時は大きなヘッダーへ戻す。横持ちの独立スクロール画面では自動折り畳みしない。
- v1.4.1 の修正をすべて含む。フォント追加アップロード不要。

## 1.4.1 — テキスト編集・フォント・保存設定の統一
- 全画面の下部操作列に「完了｜戻る」と「進む｜追加など」の間の仕切りを追加。テキスト選択枠は水色の実線に変更（写真・サインの選択枠は従来通り）。書体の調整欄は文字方向、書体の順。セレクトの見た目・UIデザインはLAYOUTを維持。
- PHOTO FRAME v3.11.31に埋め込まれている12書体すべてをstyle.cssに埋め込み、選択時・起動時に明示的に読み込み、Canvasを再描画。書き出しも書体読み込み完了後に描画する。フォントファイルやfontsフォルダはアップロード不要。既存の外部ファイルがリポジトリに残っていても使用しない。
- PHOTO FRAMEと同じ日本語フォント登録（コロた Light・テソロジー・ぐにゃりフォント・かきなぐり・うめぼし雑メモ・Mochiy Pop One・Yusei Magic・Zen Kurenaido・WDXL Lubrifont JPN）の9書体。同じオリジン・ストレージ領域からIndexedDBの yukin-local-fonts / fonts を読み込み、共有可能な環境では登録済み書体を利用。未登録は書体選択欄に表示、全画面の登録ボタンまたは通常の日本語フォント登録メニューで手持ちの書体を選ぶ。登録したデータは端末内に保存。別PWAのストレージが分離されている場合は再登録が必要。端末フォントや文字の収録範囲によりフォールバックする場合がある。
- 通常編集の「レイヤー・装飾」を削除。各全画面編集でコマの前面・背面、表示・削除、テキスト・サインの調整は維持。
- 保存形式と出力解像度はPHOTO FRAMEに合わせて「長辺ピクセル」1920 / 3840 / 7680px / オリジナル、または「ファイルサイズ」1 / 5 / 10 / 20MB / オリジナル。初期値は3840px・JPEG。JPEG/PNGのみ。容量制限では1MB=1,000,000bytes、JPEGは画質調整を先に行い、必要に応じて解像度を縮小。PNGは解像度を縮小。オリジナルは作品に実際に使用する表示中の写真（写真背景を含む）の最大長辺を使用し、出力比率は変えない。旧プリセットの数値解像度は最も近い新設定に移行し、WebPはJPEGに移行。容量制限有効時はプレビューの寸法が書き出し時の上限となり、実寸は保存時に確定。
- 最下部は「画像の保存」1ボタンのみ。iPhoneでネイティブ共有メニューを開き「画像を保存」を選択する。生成後に直接共有できない場合は共有メニューを開くボタンを1回タップ。共有非対応環境では保存用画像の長押しまたはダウンロード。保存用の一時画像はダイアログ終了時に解放。原画像・編集履歴・プリセットは維持。
- Service Worker 1.4.1。主要7ファイルを一括更新。以前の書体ファイル・fontsフォルダはそのままでよい。

## 1.4.0 — 写真内テキスト・サインの全画面編集
- 通常編集画面の「写真内テキスト」「サイン」はタップで直接それぞれの全画面編集を開く。通常プレビュー上の既存テキスト・サインをタップしても対応する全画面へ移動する。
- 新規作成時はテキスト0個。空のテキスト枠は表示しない。「追加」「入力」で作成、既存テキストは選択・複製・削除でき、空の入力は完了時に除去する。旧プリセットの空枠も除去する。
- PHOTO FRAMEの操作に合わせたダークツールバー（入力・書体・色・サイズ・位置・太さ・字間・行間・影・表示・揃え）の操作体系。テキストの直接ドラッグ、ピンチ、二指回転、ダブルタップ入力、プレビュー100〜500%と独立した編集履歴、取消・完了・戻る・進むに対応。
- PHOTO FRAMEに収録されたゆーきんの透過サインを内蔵。サイン未指定時に編集を開くと右下に自動表示する。取消で復元できる。白・黒・自動（背景の明るさに応じて選択）、サイズ・回転・位置・透明度、定位置や自由配置を調整可能。独自画像を読み込むと直ちにプレビューに反映し、不透明画像は元の色を使用する。独自画像自体はプリセットに含めない。内蔵サインの設定は保存可能。
- Layoutではテキスト・サインを作品全体の上に置く。FRAME固有のフレーム内外配置とは異なる。画面幅を超えないツールバー、横画面、セーフエリア、入力時のビューポート高さに配慮。FRAMEから追加した書体2ファイル（YFjersey.ttf・YFshadows2.ttf）はルートに置く。端末に依存する書体はフォールバックする場合がある。
- 主要7ファイルと追加書体2ファイルを一括更新。既存fontsフォルダ・アイコン・manifestは変更なし。Service Worker 1.4.0。

## 1.3.4 — 写真・コマの編集を全画面に統一
- 通常編集画面の「写真・コマの編集」メニューを削除。作品プレビューをタップして、従来の全画面編集に入る。背景部分をタップした場合も全画面に入り、非表示・空のコマや自由配置の追加へアクセスできる。
- 全画面の「写真」で候補写真から選択・差し替え・コマ間の交換。「コマ」で前面・背面、コマ選択列の「＋ 自由配置」で自由コマを追加。既存の拡大・位置・回転・形状・透明度・表示・削除も維持。取消・戻る・進むに対応。
- その他のレイアウト・準備画面・保存設定は従来通り。主要7ファイルを同時更新。フォント・アイコンは更新不要。

## 1.3.3 — 編集画面の全画面プレビューで写真入れ替え
- 通常編集画面から開いた全画面プレビューでも、写真を約350ms長押しして他のコマへドラッグすると配置を交換する。空きコマへの移動にも対応。ドラッグ中は写真の縮小表示と移動元・移動先の枠を表示し、コマ外で離すとキャンセル。
- 通常画面と同じ配置履歴を使い、全画面を閉じると変更が通常画面に反映される。戻る・進むに対応（通常画面の既存ボタン）。コマの形状、クロップ設定、背景、テキスト、出力比率その他の設定は保持。
- 100〜500%のピンチ拡大とパンは長押しと区別し、拡大中も表示位置に合わせてコマを判定。倍率表示のタップ・プレビューのダブルタップで100%に戻す。閉じるボタンは従来通り。通常・全画面の倍率は別々に管理。準備画面の全画面入れ替えは既存仕様を維持。
- iOS向けのTouch Eventsと画面ズーム抑制を全画面にも適用。その他の機能・素材は変更なし。主要7ファイルを同時更新。

## 1.3.2 — 出力比率の順序を統一
- 準備画面（写真先行・レイアウト先行）と編集画面をPHOTO FRAMEと同じ順序に統一：9:16 / 2:3 / 3:4 / 4:5 / 1:1 / 5:4 / 4:3 / 3:2 / 16:9 / 自由。
- 5:4を追加。新規作成の初期値は4:5のまま。保存済みプリセットの比率は保持。その他の機能は変更しない。

## 1.3.1 — 編集画面の写真一覧・枚数変更
- 写真メニューは横スクロールのサムネイル一覧。元画像の縦横比を保持し、左上×で候補から削除、右上の配置番号／＋で配置解除・再追加、左下の背景ボタンで背景指定・解除。最後の点線＋タイルで複数写真を読み込む。通常の写真本体タップによるコマ指定も維持。
- 準備で読み込んだ未配置の写真も編集画面で利用できる。配置写真と読み込み済み候補を区別し、配置を解除した写真は一覧に残す。背景写真は原則として配置枚数に含めず、右上＋で兼用できる。
- 写真一覧から配置枚数を増減すると、同じ枚数のBASICレイアウトに自動変更。1枚は全面配置、カタログ外の枚数は等分割を生成する。0枚は背景だけ表示。準備時の枚数へ戻ると、準備時に選択したレイアウト（プリセットのコマ形状・配置も含む）を復元。現在の写真の順序・比率・余白・背景・テキスト・出力設定は保持する。元のコマ設定を復元するため、仮のBASICで調整した個別コマ設定は引き継がない場合がある。
- 「写真」「レイアウト」は準備完了時に閉じて表示。レイアウト一覧は該当デザインをすべて表示し、表示件数を切り替えるボタンを廃止。
- Undo/Redoに対応。既存プリセットの形式・77テンプレート・軽量化・フォント・アイコン・保存仕様は維持。主要7ファイルを同時更新。

## 1.3.0 — 編集負荷軽減・画面幅の安定化・プリセットから開始
- 読み込み時に長辺1800px以下の編集用画像を作成し、元ファイルは保持する。サムネイルは長辺360px以下をキャッシュ。保存時は縮小前の元画像を1枚ずつ読み直し、設定された出力解像度で描画する。
- 調整バーと編集ジェスチャーによる再描画は画面更新に合わせてまとめ、全画面編集では通常画面を同時に描画しない。全画面プレビューの拡大・移動は再描画せず表示変換する。
- 自由比率の数値入力を含むモバイル入力欄の文字を16px以上にし、iOSのフォーカス時拡大を抑制。各入力欄やグリッドを画面幅内に収め、横はみ出しを防止する。
- 新規作成の3番目に「プリセットを使用」を追加。保存済みプリセットを選び、登録されたコマ数の写真を選ぶ。出力比率、配置、クロップ、余白、枠線、背景設定、文字、書き出し設定を保持。写真・背景画像・サイン画像自体は従来どおりプリセットに含めない。背景写真は準備画面で新たに選ぶ。
- フォント・アイコンは変更なし。主要7ファイルを同時に更新してください。

## 1.2.3 — 写真先行の背景選択
- 写真から始める準備画面ではサムネイル左下の「背景」で指定・解除する。配置に使っていた写真を背景だけに変更した場合、背景を解除・切り替えると元の配置位置に戻す（配置上限内、明示的な選択解除を除く）。同じ写真を背景と配置に使いたい場合は写真自体をタップ。
- 写真一覧の順序を読み込み順で固定し、変更時の位置移動を防ぐ。番号は実際の配置順を表示。背景選択ボタンは小型のままタップ範囲を広げ、選択中をピンク色とチェックで示す。
- 仮プレビューでは背景が分かりやすい余白（外8%、間2%）を一時的に設ける。正式テンプレート・書き出しの余白設定は従来どおり。背景指定をレイアウト選択画面にも表示し、編集画面に引き継ぐ。
- 既存のレイアウト先行の選択上限、77種類のテンプレート、通常編集の操作と保存は変更なし。

## 1.2.2 — 通常編集プレビューのジェスチャー
- 通常編集画面のプレビューで、写真を約350ms長押しして別のコマへドラッグすると写真が交換される。空きコマへ移動でき、戻る・進むに対応する。コマ位置・形状・各コマの設定は今までの「入れ替え」と同じく維持。
- 2本指のピンチでプレビューだけ100〜500%に拡大。拡大後は1本指のドラッグで表示位置を移動。倍率バーと数値表示は連動、100%への復帰で中央に戻る。短いタップの個別編集と写真選択からの配置は維持する。
- 固定された通常プレビュー枠の中で拡大・移動し、iPhoneのブラウザによる拡大や文字選択を抑止。プレビュー外の通常スクロールは維持する。
- 準備画面、全画面テキスト・写真編集、テンプレート・写真の出力は変更なし。主要7ファイルを同時更新する。

## 1.2.1 — 準備画面のプレビュー・スクロール修正
- 100%プレビューは固定された表示枠に縦横比を保って収める。画像の内在サイズで枠や写真一覧が広がらないようにした。
- 縦持ちではプレビューを画面高の33%以下、かつ準備領域の48%以下（最大285px）に制限。横持ちでは左右に分離。写真・レイアウト一覧だけを縦スクロールする。
- 写真追加・削除・配置変更時に一覧のスクロール位置を保持。画面回転・表示領域の変化時に収め直す。全画面・拡大・長押し移動の機能は維持。
- CSSとJSを同一バージョンのURLで読み込み、オフラインキャッシュを更新。主要ファイルはすべて同時に上書きし、ホーム画面のアプリを閉じて再度開く。
- テンプレート77種類、ジャンル分類、真円の仕様は1.2.0から変更なし。

## 1.2.0 — レイアウトの4ジャンル化・真円コマ
- 「すべて / BASIC / MOSAIC / LAYER / ART」に統一。写真先行・レイアウト先行・編集画面に共通適用。すべての一覧はジャンル順、各ジャンル内は枚数順。
- BASIC（16種）: 等分割のみ。「シネマ5段」を「均等5段」に改名・移動。均等6段・均等7段・均等5列・均等6列・均等7列を追加。
- MOSAIC（23種）: 旧CINEMAとMOSAICを統合。大小のコマが背景なしで全面を埋めるレイアウトを8種追加。旧7分割は不均等なためここへ移動。
- LAYER（22種）: 旧LAYERとGALLERYを統合。背景が見える整列配置。横並び2・3・4枚、中央大、大小3枚、4枚グリッドなど10種追加。
- ART（16種）: 旧ARTとEDITORIALを統合。背景が見える非対称・大小・重なり・真円のレイアウトを10種追加。既存センターオーバーレイとサークルフレームは背景が見えるよう主写真を少し内側へ移動。
- 旧「オーバルフレーム」を「サークルフレーム」に変更し、旧ラウンドコラージュも真円に。円形は出力のピクセル座標で縦横を同じ直径にするため、任意の出力比率で真円を維持。編集時は「切り抜き形状」で「楕円」を選び、幅・高さを個別に調整可能。
- 旧44種のIDを保持。既存プリセットは保存済みの形状・位置を維持する。背景写真は従来どおり任意指定（背景色でも使用可能）。
- 1.1.3からは差分ZIPの6ファイル（index.html、templates.js、app.js、start.js、sw.js、README.md）の上書きで更新。フォント・アイコンの更新不要。
- 全77種の描画、グループ・コマ枚数、等分割・不均等分割の幾何、全出力比率の真円、楕円切替、既存履歴・書き出しをNode VM/Canvasで検証。実ブラウザとiPhone実機は未検証。

## 1.1.3 — 写真から始めるときの仮レイアウト
- 写真先行の最初の写真選択画面にも固定プレビューを表示。配置写真1〜9枚に合うシンプルな仮コマ割りを自動表示し、選択・追加・削除に追従。
- 仮レイアウト上で長押しドラッグして写真を交換。初期化、戻る・進む、100〜500%拡大、全画面、ピンチ・パンを利用できる。
- 背景写真は配置枚数と別扱い。写真をすべて外した場合もプレビューと履歴操作を維持する。
- 仮の出力比率は初期4:5。正式な比率とレイアウトは次の画面で選択。前の画面に戻ると仮配置で操作でき、配置枚数が同じなら選んだ正式レイアウトを保持する。並べ替えた写真の順番と背景は正式レイアウト・編集画面に引き継ぐ。
- 従来のレイアウト44種類、レイアウト先行、編集・書き出しは変更なし。iPhone実機の操作は未検証。
- 1.1.2からは差分ZIPの4ファイル（index.html、start.js、sw.js、README.md）の上書きで更新。フォント・アイコンは更新不要。

## 1.1.2 — プレビューから直接配置を変更
- 編集画面と同じ初期化・戻る・進む・全画面ボタン、100〜500%の拡大バーを準備画面に追加。倍率表示タップ・バーのダブルタップで100%に戻す。
- プレビューのコマを長押しして別のコマにドロップすると、写真を交換。空コマへも移動可能。サムネイルの長押し並べ替えは廃止。
- 全画面でも同じコマ操作、ピンチズーム・パン。配置変更を戻る・進むで操作。
- 初期化は現在選択している写真と背景を残して読み込み順へ戻す。履歴は準備ステップ内で管理。
- 写真の縦横比ラベルを削除し、「背景」ボタンを写真内左下へ小型化。元の縦横比を維持。写真先行にも共通。
- 1.1.1からは差分ZIPの6ファイル（index.html、style.css、app.js、start.js、sw.js、README.md）の上書きで更新。フォント・アイコンは更新不要。
- Node VM/Canvasでコマ操作・履歴・倍率・画像描画を検証。iPhone実機でのジェスチャー・表示は未確認。

## 1.1.1 — 写真選択の操作をシンプルに
- 説明文・重複した配置数・コマ比率一覧を削除。写真選択画面はプレビュー、ヘッダー、下部の進行ボタンを固定し、写真一覧だけスクロール。
- 小型ヘッダーと不透明背景、ステータスバーの内側へのスクロールを防止。
- 一覧の末尾の＋タイルから一括追加。各写真の左上の×で読み込んだ写真を削除（端末内の原本には影響なし）。
- 配置済み写真を長押し（約0.35秒）して他の配置済み写真へドラッグし、配置順を変更。配置番号とプレビューを更新。通常のタップ・スクロールは維持。
- 背景ボタンを「背景」に短縮、選択時「背景 ✓」、再タップで解除。背景兼用と配置枚数制限は維持。
- 写真先行の写真選択画面も同じシンプルなギャラリーに統一。
- 1.1.0から更新する場合、差分ZIPの5ファイル（index.html、style.css、start.js、sw.js、README.md）を上書き。フォント・アイコンは更新不要。
- Node VM / Canvasの操作ロジック・書き出し回帰テスト済み。iPhone実機での長押し・ヘッダー描画は未確認。

## 1.1.0 — 新規作成
- 起動時に「写真から始める」「レイアウトから始める」を選択。
- 写真から始める場合は、複数写真を一括読み込み → 配置する写真と背景を指定 → 出力比率・枚数に合うレイアウトを選択 → 編集。
- レイアウトから始める場合は、出力比率・カテゴリー・配置枚数・レイアウトを選択 → 複数写真を一括読み込み → 指定枚数の写真と任意の背景を選択 → 編集。
- 読み込んだ写真は元の縦横比を保つサムネイルで表示。番号で配置順、ボタンで順番を調整。
- 背景は配置写真の枚数に含めない。背景に指定すると配置一覧から一旦外れ、写真を再タップすると背景と配置の両方に使える。
- レイアウト先行時は配置枠と同数の写真が揃わないと編集へ進めない。超過写真は候補に留まり、作品に含まれない。iOS標準の選択画面そのものは変更できず、選択上限は読み込み後にアプリ内で適用。
- 1〜9枚のすべてに対応するため7分割・8分割を追加（全44種類）。
- 背景写真を全画面のコマ割りに指定した場合は、背景が見えるよう外側余白を初期2%にする（編集で変更可能）。
- 編集画面の「新規作成」で起動時の選択に戻れる。新規作成前に作品を書き出してください。読み込んだ画像は端末内のみ。
- 既存のテキスト・写真編集・保存・共有・プリセットを維持。Service Worker更新。GitHubへの更新はZIP内のファイル一式を上書き（start.jsも追加）。

## 注意
初版はiPhone実機未検証。高画素画像を大量に読み込むと端末メモリを消費するので、必要に応じて出力解像度を下げる。プリセットは写真やサイン自体を保存しない。アプリを閉じる前に出力する。
装飾フレームは簡易形状。AI被写体切り抜き、EXIF抽出・表示、PHOTO FRAMEの全フォント/操作の完全移植は未実装。Safariの共有・ピンチ・ホーム画面追加は実機確認予定。

## 1.0.1
- すべての調整バーをダブルタップで既定値に戻せるように統一。コマ位置・寸法は選択レイアウトの初期値。
- 保存・共有を設定一覧の一番下に移動。
- 戻る・進む、初期化、全画面プレビューのアイコンをPHOTO FRAMEのデザインと統一。全画面編集にも同じ戻る・進むアイコンを使用。

## 埋め込みフォントのライセンス

```text
Boogaloo
Copyright (c) 2011, John Vargas Beltran (www.johnvargasbeltran.com|john.vargasbeltran@gmail.com), with Reserved Font Name "Boogaloo".
This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: http://scripts.sil.org/OFL
http://scripts.sil.org/OFL

Coiny
Copyright (c) 2015, Marcelo Magalhaes
Copyright (c) 2015, Marcelo Magalhães (<www.marcelomagalhaes.net|marcelommp@gmail.com>),
with Reserved Font Name Coiny Regular.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
http://scripts.sil.org/OFL

Schoolbell
Copyright (c) 2010 by Font Diner, Inc. All rights reserved.
Licensed under the Apache License, Version 2.0
http://www.apache.org/licenses/LICENSE-2.0

ShadowsIntoLightTwo
Copyright (c) 2012, Kimberly Geswein.
This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is copied below, and is also available with a FAQ at: http://scripts.sil.org/
http://scripts.sil.org/OFL

BebasNeue-Regular.ttf
Copyright 2019 The Bebas Neue Project Authors (https://github.com/dharmatype/Bebas-Neue)


Jersey20Charted-Regular.ttf
Copyright 2023 The Soft Type Project Authors (https://github.com/scfried/soft-type-jersey)


Zeyada-Regular.ttf
Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com)
Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com)



ShadowsIntoLight-Regular.ttf
Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com)
Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com)



ReenieBeanie-Regular.ttf
Copyright (c) 2010 Typeco. All rights reserved.
Copyright (c) 2010, James Grieshaber (www.typeco.com),
with Reserved Font Name Reenie Beanie.


Bangers-Regular.ttf
Copyright 2010 The Bangers Project Authors (https://github.com/googlefonts/bangers)


DSEG14Modern-Regular.ttf
Created by Keshikan
with FontForge 2.0 (http://fontforge.sf.net)
Copyright (c) 2018, keshikan (http://www.keshikan.net),
with Reserved Font Name "DSEG".



AbrilFatface-Regular(2).ttf
Copyright (c) 2011, Copyright (c) 2011, TypeTogether (www.type-together.com), with Reserved Font Names "Abril" and "Abril Fatface"


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide development of collaborative font projects, to support the font creation efforts of academic and linguistic communities, and to provide a free and open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and redistributed freely as long as they are not sold by themselves. The fonts, including any derivative works, can be bundled, embedded, redistributed and/or sold with any software provided that any reserved names are not used by derivative works. The fonts and derivatives, however, cannot be released under any other type of license. The requirement for fonts to remain under this license does not apply to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright Holder(s) under this license and clearly marked as such. This may include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the copyright statement(s).

"Original Version" refers to the collection of Font Software components as distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting, or substituting -- in part or in whole -- any of the components of the Original Version, by changing formats or by porting the Font Software to a new environment.

"Author" refers to any designer, engineer, programmer, technical writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled, redistributed and/or sold with any software, provided that each copy contains the above copyright notice and this license. These can be included either as stand-alone text files, human-readable headers or in the appropriate machine-readable metadata fields within text or binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font Name(s) unless explicit written permission is granted by the corresponding Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font Software shall not be used to promote, endorse or advertise any Modified Version, except to acknowledge the contribution(s) of the Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole, must be distributed entirely under this license, and must not be distributed under any other license. The requirement for fonts to remain under this license does not apply to any document created using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM OTHER DEALINGS IN THE FONT SOFTWARE.

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

MasaFont (正風毛筆) version 2.1
Source: https://github.com/max32002/masafont/tree/2.1
Upstream copyright (font name record 0): KouzanAoyagi / 青柳衡山

Copyright (c) 2020, Chun yu Yao (<URL|email>),
with Reserved Font Name KouzanBrushFontGyousyo.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

追加フォント（端末内登録・フォントファイルの同梱なし）
アームド・レモン： https://vector.co.jp/soft/dl/data/writing/se334877.html
あんずもじ2020： https://apricot.ciao.jp/site3-7.html
ふい字： https://vector.co.jp/soft/dl/data/writing/se337659.html
正規配布元で入手したファイルを、各利用規約に従い端末内で登録してください。フォントファイルを第三者へ配布しないでください。作品公開時の条件も各規約を確認してください。


```
