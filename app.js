/* ProofRoster · Colibri Labs. Plain script for GitHub Pages and file://. */
(() => {
'use strict';
const BASE_URL = "https://blackpirat888.github.io/ProofRoster";
const MAX_ROWS = 5000, MAX_COLS = 50, MAX_BYTES = 5 * 1024 * 1024;
const MAX_URL = 7600, MAX_PROOF = 256 * 1024;
const defaults = {small:10, adult:14, plate:24, invoice:''};

// UI strings only. Never translate roster values or include labels in the revision.
const languages=['en','ru','de','es','zh','ja','ko'];
const knownLang=x=>languages.includes(x);
const localeCode=value=>{
  const code=String(value||'').toLowerCase().replaceAll('_','-');
  if(['zh-cn','zh-hans','zh-sg','zh-hans-cn','zh-hans-sg'].includes(code))return 'zh';
  if(/^de-(de|at|ch|li|lu)$/.test(code))return 'de';
  if(/^es-([a-z]{2}|419)$/.test(code))return 'es';
  if(code==='ja-jp')return 'ja';
  if(code==='ko-kr')return 'ko';
  return knownLang(code)?code:'';
};
let lang='en';
// Translations in languages.slice(2) order: de, es, zh-Hans, ja, ko.
const localWords={
  "Name":["Name","Nombre","姓名","氏名","이름"],
  "Number":["Nummer","Dorsal","号码","背番号","번호"],
  "Size":["Größe","Talla","尺码","サイズ","사이즈"],
  "Role":["Rolle","Función","角色","役割","역할"],
  "Team":["Team","Equipo","队伍","チーム","팀"],
  "Qty":["Menge","Cantidad","数量","数量","수량"],
  "Department":["Abteilung","Departamento","部门","部署","부서"],
  "Fit":["Schnitt","Corte","版型","フィット","핏"],
  "Color":["Farbe","Color","颜色","カラー","색상"],
  "Line 1":["Zeile 1","Línea 1","第1行","1行目","1행"],
  "Line 2":["Zeile 2","Línea 2","第2行","2行目","2행"],
  "Line 3":["Zeile 3","Línea 3","第3行","3行目","3행"],
  "Ignore":["Ignorieren","Ignorar","忽略","除外","제외"],
  "Jersey":["Trikot","Camiseta","球衣","ユニフォーム","유니폼"],
  "Hoodie":["Hoodie","Sudadera","连帽衫","パーカー","후드티"],
  "Plaque":["Plakette","Placa","铭牌","プレート","명판"],
  "T-shirt":["T-Shirt","Camiseta básica","T恤","Tシャツ","티셔츠"],
  "Polo":["Poloshirt","Polo","Polo衫","ポロシャツ","폴로셔츠"],
  "Tank top":["Tanktop","Sin mangas","运动背心","タンクトップ","민소매 셔츠"],
  "Wrestling singlet":["Ringertrikot","Maillot de lucha","摔跤服","レスリングシングレット","레슬링 싱글렛"],
  "Hi-vis vest":["Warnweste","Chaleco reflectante","反光背心","高視認性ベスト","고시인성 조끼"],
  "Work jacket":["Arbeitsjacke","Chaqueta de trabajo","工装夹克","作業ジャケット","작업 재킷"],
  "Hockey jersey":["Eishockeytrikot","Camiseta de hockey","冰球服","アイスホッケージャージ","아이스하키 유니폼"],
  "Merch":["Fanartikel","Artículos promocionales","定制商品","グッズ","굿즈"],
  "Sports":["Sport","Deporte","运动服","スポーツ","스포츠"],
  "Workwear":["Arbeitskleidung","Ropa de trabajo","工作服","作業着","작업복"],
  "Awards":["Auszeichnungen","Premios","奖牌奖品","表彰用品","시상용품"],
  "Code":["Code","Código","代码","コード","코드"],
  "Corner":["Ecke","Esquina","角位","コーナー","코너"],
  "Height":["Körpergröße","Estatura","身高","身長","신장"],
  "Weight, kg":["Gewicht, kg","Peso, kg","体重（kg）","体重（kg）","체중(kg)"],
  "Chest":["Brustaufdruck","Texto del pecho","胸前文字","胸の文字","가슴 문구"],
  "Ink":["Druckfarbe","Tinta","油墨颜色","インク色","잉크 색상"],
  "Print side":["Druckseite","Cara de impresión","印刷面","印刷面","인쇄 면"],
  " pcs":[" Stk."," uds.","件","点","개"],
  "Close":["Schließen","Cerrar","关闭","閉じる","닫기"],
  "Product":["Produkt","Producto","产品","製品","제품"],
  "Light theme":["Helles Design","Tema claro","浅色模式","ライトモード","라이트 모드"],
  "Dark theme":["Dunkles Design","Tema oscuro","深色模式","ダークモード","다크 모드"],
  "Copy manually":["Manuell kopieren","Copiar manualmente","手动复制","手動でコピー","직접 복사"],
  "Total":["Gesamt","Total","合计","合計","합계"],
  "Red":["Rot","Rojo","红色","赤","빨강"],
  "Blue":["Blau","Azul","蓝色","青","파랑"],
  " × pair":[" × Paar"," × par"," × 一对"," × ペア"," × 한 쌍"],
  "Check code":["Code prüfen","Revisar código","检查代码","コードを確認","코드 확인"],
  "Contrast":["Kontrast","Contraste","对比度","コントラスト","대비"],
  "Draft":["Entwurf","Borrador","草稿","下書き","초안"],
  "0 & 00 conflict":["0 und 00","0 y 00 en conflicto","0 与 00 冲突","0と00が混在","0과 00 중복"],
  "League rule":["Ligaregel","Regla de la liga","联赛规则","リーグ規定","리그 규정"],
  "GOST step":["GOST-Stufung","Intervalo GOST","GOST 号差","GOSTの刻み幅","GOST 간격"],
  "Missing zero?":["Null fehlt?","¿Falta un cero?","缺少前导零？","先頭の0が欠落？","앞자리 0 누락?"],
  "Duplicate no.":["Nr. doppelt","Dorsal repetido","号码重复","番号の重複","번호 중복"],
  "Duplicate row":["Zeile doppelt","Fila duplicada","行重复","行の重複","행 중복"],
  "Mixed scripts":["Alphabete gemischt","Alfabetos mixtos","混用字母","異なる文字の混在","문자 혼용"],
  "Too long":["Zu lang","Texto largo","文字过长","文字数超過","길이 초과"],
  "Whitespace":["Leerraum","Espacios","多余空白","空白","공백"],
  "Letter case":["Großschreibung","Mayúsculas","大小写","大文字・小文字","대소문자"],
  "Excel date?":["Excel-Datum?","¿Fecha de Excel?","Excel 日期？","Excelの日付？","Excel 날짜?"],
  "Check size":["Größe prüfen","Revisar talla","检查尺码","サイズを確認","사이즈 확인"],
  "Invalid qty":["Menge prüfen","Revisar cantidad","数量无效","数量エラー","수량 오류"],
  "Missing value":["Wert fehlt","Falta un dato","缺少数据","未入力","값 누락"],
  "Check number":["Nummer prüfen","Revisar dorsal","检查号码","番号を確認","번호 확인"],
  "Clear":["OK","Sin errores","正常","問題なし","정상"],
  "Warnings":["Hinweise","Avisos","警告","警告","경고"],
  "Errors":["Fehler","Errores","错误","エラー","오류"],
  "All rows":["Alle","Todas","全部","全行","전체"],
  "Clear demo":["Demo löschen","Borrar ejemplo","清空示例","サンプルを消去","예시 지우기"],
  "New order":["Neuer Auftrag","Nuevo pedido","新建订单","新規注文","새 주문"],
  "More":["Mehr","Más","更多","その他","더 보기"],
  "Demo orders":["Beispiele","Ejemplos","示例订单","注文サンプル","주문 예시"],
  "Replace the current roster with an example. Undo restores your order.":["Ein Beispiel ersetzt die aktuelle Liste. Mit „Rückgängig“ holen Sie Ihren Auftrag zurück.","El ejemplo sustituirá la lista actual. Puede recuperar el pedido con «Deshacer».","示例将替换当前名单。点击“撤销”即可恢复原订单。","現在の名簿をサンプルに置き換えます。「元に戻す」で元の注文に戻せます。","현재 명단을 예시로 바꿉니다. 실행 취소를 누르면 기존 주문을 복원할 수 있습니다."],
  "Keep your rows. Extra columns stay in the editor as ignored fields.":["Ihre Zeilen bleiben erhalten. Zusätzliche Spalten bleiben im Editor und werden bei der Prüfung ignoriert.","Se conservan las filas. Las columnas adicionales se mantienen en el editor y se omiten en la revisión.","保留现有行。多余的列会留在编辑器中并标为“忽略”。","現在の行は保持されます。余分な列は「除外」として編集画面に残ります。","기존 행은 유지됩니다. 사용하지 않는 열은 편집기에 남아 있지만 검사에서 제외됩니다."],
  "Load demo order":["Beispiel laden","Cargar pedido de ejemplo","加载示例订单","注文サンプルを読み込む","주문 예시 불러오기"],
  "Select product":["Produkt wählen","Elegir producto","选择产品","製品を選択","제품 선택"],
  "Back":["Rückseite","Reverso","背面","背面","뒷면"],
  "Front":["Vorderseite","Anverso","正面","前面","앞면"],
  "Chest emblem":["Brustemblem","Emblema en el pecho","胸前徽标","胸のエンブレム","가슴 엠블럼"],
  "No print on this side":["Kein Druck auf dieser Seite","Sin impresión en esta cara","此面不印刷","この面には印刷しません","이 면에는 인쇄하지 않습니다"],
  "Start typing in the first cell":["Geben Sie Text in die erste Zelle ein","Escriba en la primera celda","请在第一个单元格中输入","最初のセルに入力してください","첫 번째 셀에 입력하세요"],
  "No text":["Kein Text","Sin texto","无文字","文字なし","문구 없음"],
  "Undo":["Rückgängig","Deshacer","撤销","元に戻す","실행 취소"],
  "Order loaded.":["Auftrag geladen.","Pedido cargado.","已加载订单。","注文を読み込みました。","주문을 불러왔습니다."],
  "Demo cleared.":["Demo gelöscht.","Ejemplo borrado.","已清空示例。","サンプルを消去しました。","예시를 지웠습니다."],
  "New order created.":["Neuer Auftrag erstellt.","Nuevo pedido creado.","已创建新订单。","新規注文を作成しました。","새 주문을 만들었습니다."],
  "Over 50 columns. Map columns first.":["Mehr als 50 Spalten. Ordnen Sie zuerst die Spalten zu.","Hay más de 50 columnas. Asigne primero las columnas.","超过 50 列，请先匹配列。","列数が50を超えています。先に列を割り当ててください。","열이 50개를 초과합니다. 먼저 열을 지정하세요."],
  "Product changed. Rows kept.":["Produkt geändert. Die Zeilen wurden übernommen.","Producto cambiado. Se han conservado las filas.","已更换产品并保留原有行。","製品を変更しました。行は保持されています。","제품을 변경했습니다. 기존 행은 유지됩니다."],
  "Undo edit":["Änderung rückgängig machen","Deshacer cambio","撤销编辑","編集を元に戻す","편집 취소"],
  "Normalize text":["Text vereinheitlichen","Normalizar texto","整理文本","文字を整える","텍스트 정리"],
  "Map columns":["Spalten zuordnen","Asignar columnas","匹配列","列の割り当て","열 지정"],
  "Total blanks":["Rohlinge gesamt","Total de piezas base","所需坯件总数","必要な無地製品の総数","필요한 무지 제품 수"],
  "Excluded rows: ":["Ausgeschlossene Zeilen ","Filas excluidas ","已排除的行数 ","除外した行数 ","제외된 행 수 "],
  "Invoice mismatch. Expected ":["Abweichung zur Rechnung. Erwartet ","La cantidad no coincide con la factura. Se esperaban ","数量与发票不符。发票数量 ","請求書と数量が一致しません。請求数 ","청구 수량과 다릅니다. 청구 수량 "],
  ", counted ":[", gezählt ",", se contaron ","，统计数量 ","、集計数 ",", 집계 수량 "],
  "Use HTTPS or open locally":["HTTPS verwenden oder lokal öffnen","Use HTTPS o abra la aplicación localmente","请通过 HTTPS 或本地文件打开","HTTPSまたはローカルファイルで開いてください","HTTPS 또는 로컬 파일로 여세요"],
  "Blank stock breakdown":["Rohlinge nach Größe und Variante","Desglose de piezas base","坯件数量明细","無地製品の内訳","무지 제품 수량 상세"],
  "Surname":["Nachname","Apellido","姓氏","姓","성"],
  "Back text":["Rückentext","Texto de la espalda","背面文字","背面の文字","뒷면 문구"],
  "Status":["Status","Estado","状态","状態","상태"],
  "Row actions":["Zeilenaktionen","Acciones de fila","行操作","行の操作","행 작업"],
  "No rows in this view":["Keine Zeilen in dieser Ansicht","No hay filas en esta vista","当前视图没有数据行","表示する行がありません","표시할 행이 없습니다"],
  "Previous page":["Vorherige Seite","Página anterior","上一页","前のページ","이전 페이지"],
  "Next page":["Nächste Seite","Página siguiente","下一页","次のページ","다음 페이지"],
  "Previous item":["Vorheriger Artikel","Artículo anterior","上一项","前の項目","이전 항목"],
  "Next item":["Nächster Artikel","Artículo siguiente","下一项","次の項目","다음 항목"],
  "Row ":["Zeile ","Fila ","行号 ","行 ","행 "],
  "Use 3 uppercase Latin letters for NOC or 3–4 for a club.":["Verwenden Sie 3 lateinische Großbuchstaben für das NOK oder 3 bis 4 für den Verein.","Use 3 letras latinas mayúsculas para el comité olímpico nacional o entre 3 y 4 para el club.","国家或地区奥委会代码须为 3 个大写拉丁字母，俱乐部代码为 3 至 4 个。","NOCコードは英大文字3文字、クラブコードは3～4文字で入力してください。","국가올림픽위원회 코드는 영문 대문자 3자, 클럽 코드는 3~4자로 입력하세요."],
  "Use Red, Blue or Pair.":["Geben Sie Rot, Blau oder Paar ein.","Escriba Rojo, Azul o Par.","请输入红色、蓝色或一对。","赤、青、ペアのいずれかを入力してください。","빨강, 파랑 또는 한 쌍을 입력하세요."],
  "Check the height range and reconcile any conflicting size entries.":["Prüfen Sie den Bereich für die Körpergröße und gleichen Sie abweichende Größenangaben ab.","Revise el intervalo de estatura y corrija las discrepancias entre las tallas.","请检查身高范围，并核对尺码栏与身高栏中的数值。","身長の範囲を確認し、サイズ欄と身長欄の食い違いを修正してください。","신장 범위와 사이즈에 포함된 신장이 일치하는지 확인하세요."],
  "Use Front, Back or Both.":["Geben Sie Vorderseite, Rückseite oder Beide ein.","Escriba Anverso, Reverso o Ambas.","请输入正面、背面或双面。","前面、背面、両面のいずれかを入力してください。","앞면, 뒷면 또는 양면을 입력하세요."],
  "Unknown color. Use #RRGGBB to see the fabric or print.":["Unbekannte Farbe. Geben Sie die Stoff- oder Druckfarbe im Format #RRGGBB ein.","Color desconocido. Use el formato #RRGGBB para ver el color de la tela o de la tinta.","无法识别颜色。请使用 #RRGGBB 格式预览面料或印刷颜色。","色を認識できません。生地や印刷の色を表示するには #RRGGBB 形式で指定してください。","색상을 인식할 수 없습니다. 원단이나 인쇄 색상을 보려면 #RRGGBB를 사용하세요."],
  "Low simulated contrast. Check a physical sample.":["Geringer Kontrast in der Vorschau. Prüfen Sie ein echtes Muster.","El contraste de la vista previa es bajo. Compruebe una muestra física.","模拟对比度较低，请核对实物样品。","画面上のコントラストが低いため、実物のサンプルで確認してください。","화면의 대비가 낮습니다. 실제 샘플을 확인하세요."],
  "Compare with the original. A spreadsheet may have converted this value to a date.":["Vergleichen Sie den Wert mit dem Original. Das Tabellenprogramm hat ihn möglicherweise in ein Datum umgewandelt.","Compare el valor con el original. Es posible que la hoja de cálculo lo haya convertido en una fecha.","请核对原始数据，电子表格可能将该值转换成了日期。","表計算ソフトが日付に変換した可能性があります。元のデータと照合してください。","원본과 비교하세요. 스프레드시트에서 날짜로 변환되었을 수 있습니다."],
  "The marked letters use a different alphabet. Retype them in the correct script.":["Die markierten Buchstaben stammen aus einem anderen Alphabet. Geben Sie sie im richtigen Alphabet neu ein.","Las letras marcadas pertenecen a otro alfabeto. Vuelva a escribirlas con el alfabeto correcto.","标出的字母来自另一套字母表，请用正确的字母重新输入。","強調された文字は別の文字体系のものです。正しい文字で入力し直してください。","표시된 글자는 다른 문자 체계에 속합니다. 올바른 문자로 다시 입력하세요."],
  "Characters / limit":["Zeichen / Limit","Caracteres / límite","字符数 / 上限","文字数 / 上限","글자 수 / 제한"],
  "UWW § 2.4.2 allows Title Case over 8 letters.":["Bei mehr als 8 Buchstaben erlaubt UWW § 2.4.2 die Großschreibung der Anfangsbuchstaben.","El apartado 2.4.2 de la UWW permite usar mayúsculas iniciales si hay más de 8 letras.","根据 UWW 第 2.4.2 条，超过 8 个字母时可仅将各单词首字母大写。","UWW規則第2.4.2項では、8文字を超える場合は各単語の先頭のみ大文字にできます。","UWW 제2.4.2항은 8자를 넘는 경우 각 단어의 첫 글자만 대문자로 표기하는 것을 허용합니다."],
  "NFHS and NCAA forbid 0 and 00 on the same basketball roster. Rows ":["Nach NFHS und NCAA dürfen 0 und 00 im selben Basketballteam nicht gleichzeitig vorkommen. Zeilen ","La NFHS y la NCAA prohíben usar el 0 y el 00 en un mismo equipo de baloncesto. Filas ","NFHS 和 NCAA 禁止同一篮球队同时使用 0 和 00。相关行号 ","NFHSとNCAAでは同じバスケットボールチームで0と00を併用できません。該当行 ","NFHS와 NCAA 규정상 한 농구팀 명단에 0과 00을 함께 쓸 수 없습니다. 해당 행 "],
  "Number falls outside the selected league rulebook (NFHS digits 0–5 or FIVB 1–20).":["Die Nummer verstößt gegen die gewählte Ligaregel (NFHS nur Ziffern 0–5, FIVB Nummern 1–20).","El dorsal incumple la regla elegida (NFHS admite dígitos del 0 al 5 y FIVB números del 1 al 20).","号码不符合所选联赛规则。NFHS 每位限 0 至 5，FIVB 限 1 至 20。","選択したリーグの番号規定外です。NFHSは各桁が0～5、FIVBは1～20です。","선택한 리그의 번호 규정에 맞지 않습니다. NFHS는 숫자 0~5, FIVB는 1~20을 사용합니다."],
  "Standard GOST dual sizes pair adjacent even numbers (44-46, 48-50, 52-54, 56-58, 60-62).":["GOST-Doppelgrößen kombinieren aufeinanderfolgende gerade Zahlen (44-46, 48-50, 52-54, 56-58, 60-62).","Las tallas dobles GOST combinan números pares consecutivos (44-46, 48-50, 52-54, 56-58, 60-62).","GOST 双号尺码由相邻偶数组成（44-46、48-50、52-54、56-58、60-62）。","GOSTのダブルサイズは隣り合う偶数の組み合わせです（44-46、48-50、52-54、56-58、60-62）。","GOST의 복합 사이즈는 인접한 짝수로 구성됩니다(44-46, 48-50, 52-54, 56-58, 60-62)."],
  "Same number in rows ":["Gleiche Nummer in den Zeilen ","Mismo dorsal en las filas ","号码相同的行 ","同じ番号の行 ","번호가 같은 행 "],
  "Matching rows ":["Identische Zeilen ","Filas idénticas ","内容相同的行 ","内容が一致する行 ","일치하는 행 "],
  "Enter a size such as XS, M, 2XL or 140.":["Geben Sie eine Größe wie XS, M, 2XL oder 140 ein.","Introduzca una talla como XS, M, 2XL o 140.","请输入 XS、M、2XL 或 140 等尺码。","XS、M、2XL、140などのサイズを入力してください。","XS, M, 2XL 또는 140과 같은 사이즈를 입력하세요."],
  "Enter a whole number from 1 to 999999.":["Geben Sie eine ganze Zahl von 1 bis 999999 ein.","Introduzca un número entero entre 1 y 999999.","请输入 1 到 999999 之间的整数。","1～999999の整数を入力してください。","1부터 999999까지의 정수를 입력하세요."],
  "Confirm the number with the client before adding a zero.":["Klären Sie die Nummer mit dem Kunden, bevor Sie eine Null ergänzen.","Confirme el dorsal con el cliente antes de añadir un cero.","补上前导零之前，请先向客户确认号码。","先頭に0を追加する前に、お客様に番号を確認してください。","앞에 0을 추가하기 전에 고객에게 번호를 확인하세요."],
  "Use digits for a jersey number.":["Verwenden Sie für die Trikotnummer nur Ziffern.","Use solo dígitos para el dorsal.","球衣号码请使用数字。","背番号は数字で入力してください。","등번호는 숫자로 입력하세요."],
  "Extra spaces, line breaks or invisible characters.":["Zusätzliche Leerzeichen, Zeilenumbrüche oder unsichtbare Zeichen.","Hay espacios de más, saltos de línea o caracteres invisibles.","存在多余空格、换行符或不可见字符。","余分な空白、改行、または不可視文字があります。","불필요한 공백, 줄바꿈 또는 보이지 않는 문자가 있습니다."],
  "Different capitalization in this column.":["Uneinheitliche Groß- und Kleinschreibung in dieser Spalte.","El uso de mayúsculas y minúsculas varía en esta columna.","此处的大小写与该列其他内容不一致。","この列の他の項目と大文字・小文字の使い方が異なります。","이 열의 다른 항목과 대소문자 표기가 다릅니다."],
  "Fill in the empty field.":["Füllen Sie das leere Feld aus.","Complete el campo vacío.","请填写空白项。","空欄に入力してください。","빈칸을 채우세요."],
  "Apply ":["Übernehmen → ","Aplicar → ","应用 ","適用 ","적용 "],
  "Different kits · allow number":["Andere Trikots · Nummer zulassen","Equipaciones distintas · Permitir dorsal","不同套装，允许使用相同号码","別のユニフォームのため同じ番号を許可","다른 유니폼이므로 같은 번호 허용"],
  "Edit":["Bearbeiten","Editar","编辑","編集","수정"],
  "No issues found in this row.":["In dieser Zeile wurden keine Probleme gefunden.","No se han detectado problemas en esta fila.","此行未发现问题。","この行に問題はありません。","이 행에는 문제가 없습니다."],
  "Delete row":["Zeile löschen","Eliminar fila","删除行","行を削除","행 삭제"],
  "Edit row":["Zeile bearbeiten","Editar fila","编辑行","行を編集","행 수정"],
  "Keep at least one row.":["Mindestens eine Zeile muss erhalten bleiben.","Debe quedar al menos una fila.","请至少保留一行。","少なくとも1行は残してください。","최소 한 행을 남겨 두세요."],
  "Edit row ":["Zeile bearbeiten · ","Editar fila ","编辑行 ","行の編集 ","행 수정 "],
  "Save changes":["Änderungen speichern","Guardar cambios","保存更改","変更を保存","변경 사항 저장"],
  "Order & check rules":["Auftrag und Prüfregeln","Pedido y reglas de revisión","订单与检查规则","注文とチェック条件","주문 및 검사 규칙"],
  "Order name":["Auftragsname","Nombre del pedido","订单名称","注文名","주문명"],
  "4XS–XS · characters":["4XS–XS · Zeichen","4XS–XS · caracteres","4XS–XS 字符数","4XS～XSの文字数","4XS–XS · 글자 수"],
  "Adult · characters":["Erwachsene · Zeichen","Adultos · caracteres","成人款字符数","大人用の文字数","성인용 · 글자 수"],
  "Engraving · per line":["Gravur · pro Zeile","Grabado · por línea","每行雕刻字符数","刻印の1行あたりの文字数","각인 · 한 줄당"],
  "Invoice qty · optional":["Rechnungsmenge · optional","Cantidad facturada · opcional","发票数量（可选）","請求数量（任意）","청구 수량 · 선택 사항"],
  "Limits flag long text. Check actual print width with your production font.":["Die Grenzwerte markieren lange Texte. Prüfen Sie die tatsächliche Druckbreite mit der vorgesehenen Schriftart.","Los límites señalan los textos largos. Compruebe el ancho real de impresión con la tipografía que usará en producción.","超过字符上限时会提示。实际印刷宽度请使用生产字体核对。","上限を超える文字列を検出します。実際の印刷幅は本番のフォントで確認してください。","글자 수가 제한을 넘으면 표시됩니다. 실제 인쇄 너비는 제작용 글꼴로 확인하세요."],
  "League number rules":["Nummernregeln der Liga","Reglas de numeración de la liga","联赛号码规则","リーグの番号規定","리그 번호 규정"],
  "Open (any digits)":["Frei (alle Ziffern)","Libre (cualquier dígito)","不限（仅数字）","制限なし（数字のみ）","제한 없음(모든 숫자)"],
  "NFHS Basketball (digits 0–5, no 0+00)":["NFHS Basketball (Ziffern 0–5, 0 und 00 nicht zusammen)","Baloncesto NFHS (dígitos 0–5, sin combinar 0 y 00)","NFHS 篮球（每位 0 至 5，0 和 00 不可并用）","NFHSバスケットボール（各桁0～5、0と00の併用不可）","NFHS 농구(각 자릿수 0~5, 0과 00 동시 사용 불가)"],
  "FIVB Volleyball (1–20)":["FIVB Volleyball (1–20)","Voleibol FIVB (1–20)","FIVB 排球（1 至 20）","FIVBバレーボール（1～20）","FIVB 배구(1~20)"],
  "Print side for all rows":["Druckseite für alle Zeilen","Cara de impresión para todas las filas","所有行的印刷面","全行の印刷面","모든 행의 인쇄 면"],
  "Keep current settings":["Aktuelle Einstellungen behalten","Mantener los ajustes actuales","保留当前设置","現在の設定を保持","현재 설정 유지"],
  "Both":["Beide","Ambas","双面","両面","양면"],
  "Recheck allowed numbers":["Zugelassene Nummern erneut prüfen","Volver a revisar los dorsales permitidos","重新检查已允许的号码","許可した番号を再確認","허용한 번호 다시 검사"],
  "Save rules":["Regeln speichern","Guardar reglas","保存规则","条件を保存","규칙 저장"],
  "Column limit":["Spaltenlimit","Límite de columnas","已达到列数上限","列数の上限に達しました","열 개수 제한에 도달했습니다"],
  "Trim whitespace and remove hidden line breaks in mapped cells. Case changes apply to names, departments and engraving lines only. Review the result before printing.":["Entfernen Sie überflüssige Leerzeichen und versteckte Zeilenumbrüche aus zugeordneten Zellen. Die Groß- und Kleinschreibung ändert sich nur bei Namen, Abteilungen und Gravurzeilen. Prüfen Sie das Ergebnis vor dem Druck.","Elimine los espacios sobrantes y los saltos de línea ocultos de las celdas asignadas. Los cambios de mayúsculas solo afectan a nombres, departamentos y líneas de grabado. Revise el resultado antes de imprimir.","清除已匹配单元格中的多余空格和隐藏换行符。大小写调整仅用于姓名、部门和雕刻文字。请在印刷前核对结果。","割り当てたセルの余分な空白や隠れた改行を削除します。大文字・小文字の変更は氏名、部署、刻印の行にのみ適用されます。印刷前に結果を確認してください。","지정한 셀의 불필요한 공백과 숨은 줄바꿈을 제거합니다. 대소문자 변경은 이름, 부서, 각인 문구에만 적용됩니다. 인쇄 전에 결과를 확인하세요."],
  "Trim spaces only":["Nur Leerzeichen bereinigen","Solo quitar espacios sobrantes","仅整理空格","空白のみを整理","공백만 정리"],
  "UPPERCASE":["GROSSBUCHSTABEN","MAYÚSCULAS","全部大写","すべて大文字","모두 대문자로"],
  "Title Case":["Wortanfänge groß","Iniciales en mayúscula","单词首字母大写","単語の先頭を大文字に","단어 첫 글자만 대문자로"],
  "First row contains headers":["Erste Zeile enthält Spaltenüberschriften","La primera fila contiene encabezados","首行是表头","1行目を見出しにする","첫 행에 열 제목이 있음"],
  "Ignored columns stay out of client links and approval sheets. With no quantity column, each row counts as one.":["Ignorierte Spalten erscheinen weder im Kundenlink noch im Freigabebogen. Ohne Mengenspalte zählt jede Zeile einmal.","Las columnas ignoradas se excluyen del enlace para el cliente y de la hoja de aprobación. Sin columna de cantidad, cada fila cuenta como una unidad.","忽略的列不会出现在客户链接或确认单中。未匹配数量列时，每行按一件计算。","除外した列は確認リンクと承認用紙に含まれません。数量列がない場合は1行につき1点として集計します。","제외한 열은 고객용 링크와 승인서에 표시되지 않습니다. 수량 열을 지정하지 않으면 한 행을 한 개로 계산합니다."],
  "Check roster":["Liste prüfen","Revisar lista","检查名单","名簿をチェック","명단 검사"],
  "No items below the header.":["Unter der Kopfzeile stehen keine Daten.","No hay datos debajo de los encabezados.","表头下方没有数据。","見出しの下にデータがありません。","열 제목 아래에 항목이 없습니다."],
  "Limit: 5,000 rows.":["Maximal 5.000 Zeilen.","Máximo de 5000 filas.","最多 5,000 行。","上限は5,000行です。","최대 5,000행입니다."],
  "Assign each role only once.":["Weisen Sie jedes Feld nur einmal zu.","Asigne cada campo una sola vez.","同一字段只能匹配一列。","各項目は1列にのみ割り当ててください。","각 항목은 한 열에만 지정하세요."],
  "Required columns: ":["Pflichtspalten ","Columnas obligatorias ","必填列 ","必須の列 ","필수 열 "],
  "Unbalanced or misplaced quotes. Check the source file.":["Anführungszeichen fehlen oder stehen an der falschen Stelle. Prüfen Sie die Quelldatei.","Hay comillas sin cerrar o mal colocadas. Revise el archivo original.","引号不成对或位置有误，请检查源文件。","引用符の対応または位置が正しくありません。元のファイルを確認してください。","따옴표의 개수나 위치가 잘못되었습니다. 원본 파일을 확인하세요."],
  "Limit: 5 MB, 5,000 items and 50 columns.":["Maximal 5 MB, 5.000 Artikel und 50 Spalten.","Máximo de 5 MB, 5000 artículos y 50 columnas.","上限为 5 MB、5,000 条记录、50 列。","上限は5 MB、5,000件、50列です。","최대 5MB, 5,000개 항목, 50열입니다."],
  "No data found.":["Keine Daten gefunden.","No se han encontrado datos.","没有找到数据。","データがありません。","데이터가 없습니다."],
  "Cannot read this table.":["Diese Tabelle kann nicht gelesen werden.","No se puede leer esta tabla.","无法读取此表。","表を読み取れません。","표를 읽을 수 없습니다."],
  "Import":["Importieren","Importar","导入","インポート","가져오기"],
  "Choose a CSV or TSV up to 5 MB.":["Wählen Sie eine CSV- oder TSV-Datei bis 5 MB.","Elija un archivo CSV o TSV de hasta 5 MB.","请选择不超过 5 MB 的 CSV 或 TSV 文件。","5 MB以下のCSVまたはTSVファイルを選んでください。","5MB 이하의 CSV 또는 TSV 파일을 선택하세요."],
  "Could not open the file.":["Die Datei konnte nicht geöffnet werden.","No se pudo abrir el archivo.","无法打开文件。","ファイルを開けませんでした。","파일을 열 수 없습니다."],
  "Paste data":["Daten einfügen","Pegar datos","粘贴数据","データを貼り付け","데이터 붙여넣기"],
  "Copy a range from Excel or Google Sheets, including the headers if available.":["Kopieren Sie einen Bereich aus Excel oder Google Sheets, möglichst mit Spaltenüberschriften.","Copie un rango de Excel o Google Sheets con los encabezados, si los hay.","从 Excel 或 Google 表格复制单元格区域。如有表头，请一并复制。","ExcelまたはGoogle スプレッドシートから、見出しがあれば見出しも含めて範囲をコピーしてください。","Excel 또는 Google 스프레드시트에서 셀 범위를 복사하세요. 열 제목이 있으면 함께 복사하세요."],
  "Import number fields as text in Excel to keep leading zeros.":["Importieren Sie Nummern in Excel als Text, damit führende Nullen erhalten bleiben.","Importe los dorsales como texto en Excel para conservar los ceros iniciales.","为保留前导零，请在 Excel 中将号码列按文本导入。","先頭の0を残すには、Excelで番号列を文字列として取り込んでください。","앞자리 0을 유지하려면 Excel에서 번호 열을 텍스트로 가져오세요."],
  "Text proofs only. Confirm garment colors, type and placement against the final artwork.":["Die Vorschau dient zur Textkontrolle. Prüfen Sie Farben, Schrift und Position anhand der endgültigen Druckvorlage.","La prueba sirve para revisar el texto. Confirme los colores, la tipografía y la posición en el diseño final.","校样仅用于核对文字。服装颜色、字体和位置请以最终设计稿为准。","文字確認用の見本です。生地の色、書体、配置は最終デザインで確認してください。","문구 확인용 시안입니다. 제품 색상, 서체 및 위치는 최종 도안과 대조하세요."],
  "Previous":["Zurück","Anterior","上一页","前へ","이전"],
  "Next":["Weiter","Siguiente","下一页","次へ","다음"],
  "Done":["Fertig","Listo","完成","完了","완료"],
  "Client sign-off":["Druckfreigabe","Aprobación del cliente","客户确认单","お客様承認シート","고객 승인서"],
  "Check every inscription, size and quantity. Images are schematic.":["Prüfen Sie alle Aufschriften, Größen und Mengen. Die Abbildungen sind schematisch.","Revise cada texto, talla y cantidad. Las ilustraciones son orientativas.","请逐一核对文字、尺码和数量。图片仅供参考。","すべての文字、サイズ、数量を確認してください。図は参考用です。","모든 문구, 사이즈 및 수량을 확인하세요. 이미지는 참고용입니다."],
  "Approved for production":["Zur Produktion freigegeben","Aprobado para producción","同意生产","製作を承認します","제작 승인"],
  "Client name":["Kundenname","Nombre del cliente","客户姓名","お客様名","고객명"],
  "Signature":["Unterschrift","Firma","签名","署名","서명"],
  "Date":["Datum","Fecha","日期","日付","날짜"],
  "Anyone with this link can read the roster. Share it only with the intended reviewer.":["Alle Personen mit diesem Link können die Liste lesen. Teilen Sie ihn nur mit der zuständigen Person.","Cualquiera que tenga este enlace podrá leer la lista. Compártalo solo con la persona autorizada para revisarla.","任何持有链接的人都能查看名单。请只分享给指定审核人。","リンクを知っている人は誰でも名簿を閲覧できます。指定の確認担当者にのみ共有してください。","링크를 가진 사람은 누구나 명단을 볼 수 있습니다. 지정된 검토자에게만 공유하세요."],
  "Client proof link":["Freigabelink für den Kunden","Enlace de revisión para el cliente","客户校样链接","お客様用の校正リンク","고객용 시안 링크"],
  "The public link works after deployment. Preview this copy locally below.":["Der öffentliche Link funktioniert nach der Veröffentlichung. Unten können Sie diese Kopie lokal öffnen.","El enlace público funcionará al publicar el sitio. Puede abrir una vista previa local más abajo.","网站发布后，公开链接即可使用。可在下方预览本地副本。","公開リンクはサイトの公開後に利用できます。下のボタンでローカル版を確認できます。","공개 링크는 사이트 배포 후 사용할 수 있습니다. 아래에서 로컬 사본을 미리 보세요."],
  "Preview":["Vorschau","Vista previa","预览","プレビュー","미리보기"],
  "Copy link":["Link kopieren","Copiar enlace","复制链接","リンクをコピー","링크 복사"],
  "Proof link copied":["Freigabelink kopiert","Enlace de revisión copiado","已复制校样链接","校正リンクをコピーしました","시안 링크를 복사했습니다"],
  "Check quantities first":["Zuerst Mengen prüfen","Revise primero las cantidades","请先核对数量","先に数量を確認してください","수량을 먼저 확인하세요"],
  "Check quantities, stock fields and invoice total before review.":["Prüfen Sie vor der Freigabe die Mengen, die Angaben zu den Rohlingen und die Rechnungssumme in Stück.","Antes de solicitar la aprobación, revise las cantidades, los datos de las piezas base y el total de unidades facturadas.","提交审核前，请核对数量、坯件信息和发票总数量。","確認に進む前に数量、無地製品の項目、請求書の合計数量を確認してください。","검토 전에 수량, 무지 제품 정보 및 청구 수량 합계를 확인하세요."],
  "Back to roster":["Zurück zur Liste","Volver a la lista","返回名单","名簿に戻る","명단으로 돌아가기"],
  "Correct corner and print side first.":["Prüfen Sie zuerst die Ecke und die Druckseite.","Corrija primero la esquina y la cara de impresión.","请先修正角位和印刷面。","先にコーナーと印刷面を修正してください。","코너와 인쇄 면을 먼저 수정하세요."],
  "Review flagged rows":["Markierte Zeilen prüfen","Revisar filas marcadas","核对标记行","指摘のある行を確認","표시된 행 확인"],
  "The proof will include the current text exactly as shown. Resolve issues first, or continue if these values are intentional.":["Die Vorschau übernimmt den Text genau wie angezeigt. Beheben Sie die Probleme oder fahren Sie fort, wenn die Werte beabsichtigt sind.","La prueba incluirá el texto tal como aparece. Corrija los problemas o continúe si los valores son intencionados.","校样将按当前显示的文字生成。请先修正问题，若内容无误可继续。","校正には現在表示されている文字がそのまま使われます。指摘を修正するか、意図した内容であれば続行してください。","현재 표시된 문구가 그대로 시안에 포함됩니다. 오류를 수정하거나 의도한 값이면 계속 진행하세요."],
  "Copy proof link":["Freigabelink kopieren","Copiar enlace de revisión","复制校样链接","校正リンクをコピー","시안 링크 복사"],
  "Print / PDF":["Druck / PDF","Imprimir / PDF","打印 / PDF","印刷 / PDF","인쇄 / PDF"],
  "Use an approval sheet":["Freigabebogen verwenden","Usar la hoja de aprobación","使用确认单","承認シートを使用","승인서 사용"],
  "This order exceeds 50 rows or the safe link length. Choose Save as PDF in the print dialog.":["Dieser Auftrag hat mehr als 50 Zeilen oder der Link ist zu lang. Wählen Sie im Druckdialog „Als PDF speichern“.","El pedido supera las 50 filas o el enlace es demasiado largo. Elija «Guardar como PDF» en el cuadro de impresión.","订单超过 50 行或链接过长。请在打印窗口选择“另存为 PDF”。","注文が50行を超えているか、リンクが長すぎます。印刷画面で「PDFに保存」を選択してください。","주문이 50행을 넘거나 링크가 너무 깁니다. 인쇄 창에서 PDF로 저장을 선택하세요."],
  "Cannot prepare proof":["Vorschau nicht verfügbar","No se pudo preparar la prueba","无法生成校样","校正を準備できません","시안을 준비할 수 없습니다"],
  "Use the local files or an HTTPS page in a recent browser.":["Öffnen Sie die lokalen Dateien oder die HTTPS-Seite in einem aktuellen Browser.","Abra los archivos locales o una página HTTPS en un navegador actualizado.","请使用新版浏览器打开本地文件或 HTTPS 页面。","新しいブラウザーでローカルファイルまたはHTTPSページを開いてください。","최신 브라우저에서 로컬 파일 또는 HTTPS 페이지를 여세요."],
  "Row limit reached.":["Zeilenlimit erreicht.","Se ha alcanzado el límite de filas.","已达到行数上限。","行数の上限に達しました。","행 개수 제한에 도달했습니다."],
  "Changes requested. Do not print.":["Änderungen gewünscht. Bitte nicht drucken.","Se solicitan cambios. No imprimir.","需要修改，请勿印刷。","修正が必要です。印刷しないでください。","수정이 필요합니다. 인쇄하지 마세요."],
  "Approved for production.":["Zur Produktion freigegeben.","Aprobado para producción.","已确认，可以生产。","製作を承認します。","제작을 승인합니다."],
  "Order: ":["Auftrag · ","Pedido · ","订单 ","注文名 ","주문명 "],
  "Revision: ":["Version · ","Versión · ","版本码 ","版の確認コード ","버전 코드 "],
  "Checked":["Geprüft","Revisado","已核对","確認済み","확인함"],
  "Cancel edit":["Änderung zurücknehmen","Cancelar cambio","取消修改","修正依頼を取り消す","수정 취소"],
  "Needs edit":["Änderung anfordern","Pedir cambio","要求修改","修正を依頼","수정 요청"],
  "Correction":["Korrektur","Corrección","修改内容","修正内容","수정 내용"],
  "What should change?":["Was soll geändert werden?","¿Qué hay que cambiar?","需要修改什么？","どこを修正しますか？","무엇을 수정해야 하나요?"],
  "reviewed":["geprüft","revisados","项已核对","件を確認済み","검토 완료"],
  "Copy corrections":["Korrekturen kopieren","Copiar correcciones","复制修改意见","修正依頼をコピー","수정 요청 복사"],
  "Copy approval":["Freigabe kopieren","Copiar aprobación","复制确认信息","承認内容をコピー","승인 내용 복사"],
  "Client proof review":["Druckfreigabe durch den Kunden","Revisión de la prueba por el cliente","客户校样确认","お客様用の校正確認","고객 시안 확인"],
  "This proof link is incomplete or invalid. Request a fresh link or PDF from the shop.":["Dieser Freigabelink ist unvollständig oder ungültig. Fordern Sie bei der Druckerei einen neuen Link oder eine PDF-Datei an.","El enlace está incompleto o no es válido. Pida a la imprenta otro enlace o un PDF.","链接不完整或无效。请向印刷商索取新链接或 PDF。","リンクが不完全か無効です。印刷店に新しいリンクまたはPDFを依頼してください。","링크가 불완전하거나 유효하지 않습니다. 업체에 새 링크 또는 PDF를 요청하세요."],
  "Opening proof…":["Vorschau wird geöffnet …","Abriendo la prueba…","正在打开校样…","校正を開いています…","시안을 여는 중…"],
  "Open the complete link from your print shop, including everything after #.":["Öffnen Sie den vollständigen Link Ihrer Druckerei einschließlich aller Zeichen nach dem #.","Abra el enlace completo de la imprenta, incluida toda la parte que sigue a #.","请打开印刷商发来的完整链接，包括 # 后的全部内容。","印刷店から届いたリンクを、# 以降も含めてすべて開いてください。","업체에서 받은 링크의 # 뒤에 있는 내용까지 모두 포함해 여세요."],
  "Check each item or request an edit with a comment. Use the text and size labels for approval. Illustrations show approximate placement only.":["Prüfen Sie jeden Artikel oder fordern Sie eine Änderung mit Kommentar an. Maßgeblich sind die Texte und Größenangaben. Die Abbildungen zeigen nur die ungefähre Position.","Revise cada artículo o solicite un cambio con un comentario. Para aprobar, guíese por el texto y la talla indicados. Las ilustraciones solo muestran la posición aproximada.","请逐项核对，或填写意见要求修改。请以文字和尺码标注为准，图片仅示意大致位置。","各項目を確認するか、コメントで修正を依頼してください。文字とサイズは記載内容を基準にしてください。図はおおよその配置を示しています。","항목별로 확인하거나 댓글로 수정을 요청하세요. 문구와 사이즈는 표시된 값을 기준으로 확인하세요. 이미지는 대략적인 위치만 보여 줍니다."],
  "Share":["Teilen","Compartir","分享","共有","공유"],
  "Send the copied reply to the shop. Closing this tab clears your decisions.":["Senden Sie die kopierte Antwort an die Druckerei. Beim Schließen dieses Tabs gehen Ihre Angaben verloren.","Envíe la respuesta copiada a la imprenta. Al cerrar esta pestaña se borrarán sus decisiones.","请将复制的回复发送给印刷商。关闭此标签页会清除审核记录。","コピーした回答を印刷店に送ってください。タブを閉じると確認内容が消えます。","복사한 답변을 업체에 보내세요. 탭을 닫으면 검토 결과가 사라집니다."],
  "Reply copied. Send it to your print shop.":["Antwort kopiert. Senden Sie sie an die Druckerei.","Respuesta copiada. Envíela a la imprenta.","已复制回复，请发送给印刷商。","回答をコピーしました。印刷店に送ってください。","답변을 복사했습니다. 인쇄 업체에 보내세요."],
  "Less":["Weniger","Menos","收起","折りたたむ","간단히"],
  "All fields":["Alle Felder","Todos los campos","全部字段","全項目","모든 열"],
  "Go back":["Zurück","Volver","返回","戻る","뒤로"],
  "Checked with ProofRoster":["Geprüft mit ProofRoster","Revisado con ProofRoster","已通过 ProofRoster 核对","ProofRosterで確認済み","ProofRoster로 검사함"],
  "Language":["Sprache","Idioma","语言","言語","언어"]
};
const t=(en,ru)=>lang==='en'?en:lang==='ru'?ru:(localWords[en]?.[languages.indexOf(lang)-2]??en);
const fields = {
  name:['Name','Имя'], number:['Number','Номер'], size:['Size','Размер'],
  role:['Role','Роль'], team:['Team','Команда'], qty:['Qty','Кол-во'],
  dept:['Department','Отдел'], fit:['Fit','Крой'], color:['Color','Цвет'],
  line1:['Line 1','Строка 1'], line2:['Line 2','Строка 2'], line3:['Line 3','Строка 3'],
  skip:['Ignore','Пропустить']
};
const templates = {
  team:['name','number','size','role','qty'],
  hoodie:['name','dept','size','fit','color','qty'],
  plate:['line1','line2','line3','qty']
};
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const trim = v => String(v ?? '').replace(/[\u200B\uFEFF]/g,'').replace(/\s+/gu,' ').trim();
const caps = v => trim(v).toUpperCase();
function normalize(v, type) {
  if (type === 'title') return trim(v).toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (_,p,c)=>p+c.toUpperCase());
  return type === 'upper' ? caps(v) : trim(v);
}
const alias = {
  name:'name|player|player name|full name|last name|surname|employee|back name|jersey name|name on back|print name|имя|фамилия|фамилия имя|фио|ф и о|игрок|сотрудник|надпись|имя на спине|фамилия на спине|персонализация',
  number:'no|#|№|number|num|player no|jersey|jersey no|jersey number|player number|shirt number|uniform number|номер|игровой номер|номер игрока|номер на спине|номер формы',
  role:'role|position|captain|роль|амплуа|позиция|капитан|должность',
  team:'team|group|club|squad|команда|клуб|группа|состав',
  size:'size|shirt size|jersey size|apparel size|размер|размер формы|размер изделия|ростовка|размер футболки',
  qty:'quantity|qty|count|pcs|units|amount|шт|количество|кол во|кол|тираж|количество шт',
  dept:'department|dept|division|отдел|подразделение',
  fit:'fit|cut|gender|style|крой|фасон|пол|модель',
  color:'color|colour|shirt color|цвет|цвет изделия',
  line1:'line 1|line1|engraving|engraving 1|engraving line 1|text 1|строка 1|строка1|гравировка|гравировка 1|текст 1|1 строка|первая строка',
  line2:'line 2|line2|engraving 2|engraving line 2|text 2|строка 2|строка2|гравировка 2|текст 2|2 строка|вторая строка',
  line3:'line 3|line3|engraving 3|engraving line 3|text 3|строка 3|строка3|гравировка 3|текст 3|3 строка|третья строка'
};
// New product profiles. Raw input stays available in the workspace.
const original=['team','hoodie','plate'];
const newModes=['tee','tank','wrestle','vest','jacket','polo','hockey'];
const isWork=m=>m==='vest'||m==='jacket';
const isSlim=m=>m==='wrestle'||m==='tank';
const modeLabels={team:['Jersey','Джерси'],hoodie:['Hoodie','Худи'],plate:['Plaque','Плашка'],
  tee:['T-shirt','Футболка'],polo:['Polo','Поло'],tank:['Tank top','Майка'],wrestle:['Wrestling singlet','Борцовское трико'],
  vest:['Hi-vis vest','Жилет СОП'],jacket:['Work jacket','Куртка ИТР'],hockey:['Hockey jersey','Хоккейный свитер']};
const modes=[...newModes,...original];
const groups=[['Merch','Мерч','tee','polo','hoodie'],['Sports','Спорт','team','tank','wrestle','hockey'],['Workwear','Спецодежда','vest','jacket'],['Awards','Награды','plate']];
Object.assign(fields,{noc:['Code','Код'],corner:['Corner','Угол'],height:['Height','Рост'],weight:['Weight, kg','Вес, кг'],badge:['Chest','На груди'],ink:['Ink','Печать'],side:['Print side','Сторона']});
Object.assign(templates,{tee:['name','number','badge','size','fit','color','qty'],polo:['name','badge','size','fit','color','qty'],
  tank:['name','number','size','team','color','qty'],wrestle:['name','noc','weight','size','corner','qty'],
  vest:['name','dept','size','height','qty'],jacket:['name','dept','size','height','qty'],hockey:['name','number','size','role','team','color','qty']});
Object.assign(alias,{noc:'noc|code|код|код страны|код клуба|страна|country|country code|нок',
 corner:'corner|set|угол|комплект|угол комплект',height:'рост|рост см|height|height cm|ростовка см',
 weight:'weight|weight kg|вес|вес кг|весовая категория',badge:'chest|badge|шеврон|на груди|грудь',
 ink:'ink|print color|печать|цвет печати',side:'side|print side|сторона|сторона нанесения'});
alias.dept+='|бригада|служба|текст на спине';
alias.name+='|нагрудный шеврон';
alias.size+='|размер рост|размер и рост';
// Import the localized column names emitted by exportCSV, plus common aliases.
const headerKey=v=>trim(String(v).normalize('NFKC').toLowerCase().replace(/[.,_()/-]/g,' '));
const extraHeaders={
 name:'spieler|spielername|nachname|vorname nachname|vollständiger name|mitarbeiter|rückenname|nombre completo|nombres|apellido|apellidos|nombre y apellidos|jugador|jugadora|deportista|nombre del jugador|nombre en la espalda|empleado|성명|선수명|선수 이름|성|직원명|등판 이름|名前|選手名|姓|フルネーム|お名前|球员姓名|队员|球员|名字|姓名全称|姓氏|员工姓名|姓名拼音',
 number:'rückennummer|rueckennummer|trikotnummer|spieler nr|spielernummer|nr|trikot nr|número|numero|número de camiseta|numero de camiseta|número de jugador|número de dorsal|nº|nro|등번호|선수 번호|유니폼 번호|番号|ゼッケン|選手番号|背号|球衣号码|球员号码|球号|编号',
 size:'groesse|grosse|konfektionsgröße|kleidergröße|trikotgröße|tamaño|tamano|talle|talla de camiseta|크기|치수|옷 사이즈|服のサイズ|号数|尺寸|服装尺码|码数|号型',
 role:'position|funktion|aufgabe|posición|posicion|rol|cargo|funcion|포지션|직책|ポジション|役職|位置|职务',
 team:'mannschaft|verein|gruppe|club|equipo|grupo|plantilla|팀명|소속팀|구단|チーム名|所属チーム|クラブ|球队|队名|团队|组别|球队名称',
 qty:'anzahl|stück|stueck|stückzahl|stk|anz|cant|uds|unidades|piezas|개수|매수|총수량|枚数|個数|点数|件数|个数|数目',
 dept:'bereich|bereichsname|rückentext|abteilung|sección|seccion|área|texto de espalda|texto en la espalda|부서명|소속|뒷면 문구|所属|部門|背面の文字|单位|科室|背面文字',
 fit:'passform|geschlecht|modell|ajuste|modelo|sexo|género|성별|스타일|性別|タイプ|性别|款式',
 color:'stofffarbe|textilfarbe|farbe des stoffes|color de tela|color de la tela|color de prenda|색|원단 색상|色|色名|生地色|面料颜色|色彩',
 noc:'ländercode|land|nok|länderkennung|codigo|código de país|codigo de pais|país|pais|con|국가 코드|국가코드|국가|国コード|国名コード|国|国家代码|国家|地区代码',
 corner:'eckfarbe|mattenecke|ecke set|color de esquina|esquina de lucha|세트|코너 색상|セット|コーナー色|角落|角区|套装',
 height:'körpergröße cm|groesse cm|koerpergroesse|körpergröße in cm|altura|altura cm|estatura cm|키|키 cm|신장 cm|身長 cm|身高 cm|身高 厘米',
 weight:'gewicht|gewicht in kg|peso|peso en kg|체중|몸무게|체중 kg|体重|体重 kg|体重 公斤',
 badge:'brust|brusttext|brustlogo|pecho|escudo|texto frontal|texto del pecho|emblema|가슴|가슴 로고|胸|胸マーク|胸前|胸标|徽章',
 ink:'farbe des drucks|aufdruckfarbe|color de tinta|color de impresión|color de impresion|인쇄 색상|잉크|印刷色|インク|印刷颜色|油墨色',
 side:'seite|druckposition|seite des drucks|lado|lado de impresión|cara de impresion|cara|인쇄면|인쇄 위치|プリント面|印刷位置|印刷侧',
 line1:'gravur|gravur 1|zeile1|gravurzeile 1|text 1|línea1|linea1|linea 1|grabado|grabado 1|texto 1|줄 1|첫째 줄|각인 1|각인|行1|刻印1|刻印|雕刻|第一行|文字1',
 line2:'gravur 2|zeile2|gravurzeile 2|text 2|línea2|linea2|linea 2|grabado 2|texto 2|줄 2|둘째 줄|각인 2|行2|刻印2|第二行|文字2',
 line3:'gravur 3|zeile3|gravurzeile 3|text 3|línea3|linea3|linea 3|grabado 3|texto 3|줄 3|셋째 줄|각인 3|行3|刻印3|第三行|文字3'
};
const headerRoles=new Map();
for(const k of Object.keys(alias)){
  const choices=[...alias[k].split('|'),...localWords[fields[k][0]],...(extraHeaders[k]||'').split('|')];
  for(const value of choices)if(value)headerRoles.set(headerKey(value),k);
}
const sizeText=v=>sizeCode(v).replace(/[‐‑‒–—−]/g,'-').replace(/\s*([/-])\s*/g,'$1');
function dimensions(r) {
  const s=sizeText(r.size), h=sizeText(r.height).replace('/','-');
  const m=/^(\d{2}(?:-\d{2})?)\/(\d{3}(?:[-/]\d{3})?)$/.exec(s);
  const width=m?m[1]:s, inner=m?m[2].replace('/','-'):'', height=h||inner;
  const between=(x,lo,hi)=>{const p=x.split('-').map(Number);return p.length<=2&&p.every(n=>n>=lo&&n<=hi)&&(p.length===1||p[0]<p[1]);};
  const sizeOK=validSize(width)||(/^\d{2}-\d{2}$/.test(width)&&between(width,20,99));
  const heightOK=(!height||(/^\d{2,3}(-\d{2,3})?$/.test(height)&&between(height,80,230)))&&!(h&&inner&&inner!==h);
  return {width,height,inner,sizeOK,heightOK,key:width+(height?'/'+height:'')};
}
function corner(v) {
 const c=caps(v).replace(/\s/g,'');
 if(['PAAR','ROT+BLAU','ROT/BLAU','PAR','ROJO+AZUL','ROJO/AZUL','한쌍','세트','빨강+파랑','빨강/파랑','ペア','セット','赤青','赤+青','赤/青','一对','一套','红蓝','红+蓝','红/蓝','RB','R+B','ПАРА','КОМПЛЕКТ','ОБА','PAIR','SET','RED+BLUE','RED+BLUESET','К+С','КРАСНЫЙ+СИНИЙ','КРАСНЫЙ/СИНИЙ'].includes(c))return 'RB';
 if(['ROT','ROJO','ROJA','빨강','빨간색','홍','홍코너','赤','赤色','赤コーナー','红','红色','红角','R','К','RED','КРАСНЫЙ','КРАСНЫЙУГОЛ'].includes(c))return 'R';
 return ['BLAU','AZUL','파랑','파란색','청','청코너','青','青色','青コーナー','蓝','蓝色','蓝角','B','С','BLUE','СИНИЙ','СИНИЙУГОЛ'].includes(c)?'B':'';
}
function faces(v) {
 const c=caps(v);
 return !c||['BEIDE','BEIDSEITIG','BEIDE SEITEN','AMBAS','AMBOS','AMBAS CARAS','DOBLE CARA','양면','両面','双面','BOTH','FB','ОБЕ','ОБЕ СТОРОНЫ'].includes(c)?'FB':['VORDERSEITE','VORNE','BRUST','ANVERSO','DELANTE','FRENTE','FRONTAL','PECHO','앞면','앞','前面','表面','正面','前','ГРУДЬ','F','FRONT'].includes(c)?'F':['RÜCKSEITE','RUECKSEITE','HINTEN','RÜCKEN','REVERSO','DETRÁS','ATRÁS','ESPALDA','TRASERA','뒷면','뒤','背面','裏面','反面','后面','СПИНА','B','BACK'].includes(c)?'B':'';
}
const palette={
  BLUE:'#2454cb','СИНИЙ':'#2454cb','СИНЯЯ':'#2454cb',NAVY:'#1a3059','ИНДИГО':'#273a94','ТЁМНО-СИНИЙ':'#1a3059',
  BLACK:'#20232e','ЧЁРНЫЙ':'#20232e','ЧЕРНЫЙ':'#20232e',WHITE:'#f4f7fc','БЕЛЫЙ':'#f4f7fc',
  'МЯТА':'#54d6bd','ГРАФИТ':'#374256',GRAPHITE:'#374256','ЗЕЛЁНЫЙ':'#097561',GREEN:'#097561',
  'ЛАЙМ':'#cdf445',LIME:'#cdf445','ЗОЛОТО':'#f2ce70',GOLD:'#f2ce70','КРАСНЫЙ':'#d62945',RED:'#d62945',MINT:'#54d6bd'
};
const localColors={
 BLUE:'BLAU|AZUL|파랑|파란색|청색|青|青色|ブルー|蓝|蓝色',
 RED:'ROT|ROJO|ROJA|빨강|빨간색|적색|赤|赤色|レッド|红|红色',
 NAVY:'DUNKELBLAU|MARINEBLAU|AZUL MARINO|남색|네이비|紺|紺色|ネイビー|藏蓝|藏青|深蓝色',
 BLACK:'SCHWARZ|NEGRO|NEGRA|검정|검은색|검정색|블랙|黒|黒色|ブラック|黑|黑色',
 WHITE:'WEISS|BLANCO|BLANCA|흰색|하양|화이트|白|白色|ホワイト',
 GRAPHITE:'GRAFIT|GRAFITGRAU|GRAFITO|흑연색|그래파이트|グラファイト|石墨色|石墨灰',
 GREEN:'GRÜN|GRUEN|VERDE|초록|초록색|녹색|緑|緑色|グリーン|绿|绿色',
 LIME:'LIMETTE|LIMETTENGRÜN|LIMA|VERDE LIMA|라임|ライム|青柠色|青柠绿', MINT:'MINTGRÜN|MENTA|VERDE MENTA|민트|ミント|薄荷色|薄荷绿'
};
for(const [key,values] of Object.entries(localColors))for(const value of values.split('|'))palette[value]=palette[key];
for(const value of ['ORO','DORADO','DORADA','GOLDFARBEN','금색','金色','ゴールド'])palette[value]=palette['ЗОЛОТО'];
const pigment=v=>{const s=caps(v);return /^#[\dA-F]{6}$/.test(s)?s:Object.hasOwn(palette,s)?palette[s]:'';};
const lightness=h=>[1,3,5].reduce((l,n,i)=>{const x=parseInt(h.slice(n,n+2),16)/255;return l+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);},0);
const cloth=(mode,r,angle)=>mode==='wrestle'?(angle==='R'?'#ce203d':'#1856d9'):pigment(r.color)||(r.color?'#748296':({tee:'#2454cb',polo:'#116c63',tank:'#204bb4',vest:'#d9f62f',jacket:'#294067',hockey:'#173c7a'})[mode]);
const defaultLimits=mode=>({...defaults,...(isSlim(mode)?{small:8,adult:10}:isWork(mode)||mode==='polo'?{small:10,adult:12}:{})});
function example(mode) {
 const title={wrestle:'Алматы · U17',tee:'Vector Run Club',tank:'Astana Hoops',polo:'Forma Coffee',vest:'СеверСтрой · Смена 2',jacket:'Алатау · Служба ИТР',hockey:'ХК Урал · Смена А'}[mode];
 const names=['SULTANOV','KIM','АLIYEV','BAYEV','NURMAGAMBETOV','ORLOV','TAN','ZHAN','SADYKOV','PETROV'];
 const s=['M','S','M','L','XS','M','XL','L','S','M'];
 const w=['74','57','65','79','48','70','92','86','57','74'];
 const staff=['А. НҰРОВ','Д. КИМ','А. СЕЙІТОВ','И. КАРИМОВ','Е. БЕЛОВ','М. ӘЛИЕВ','К. ОРЛОВ','С. БEКОВ','Р. ЖАНОВ','А. СЕРІК'];
 const rows=names.map((a,i)=>{
   if(mode==='wrestle')return [a,i===6?'KZ':'KAZ',w[i],s[i],['Пара','Пара','Синий','Пара','Красный','Пара','Пара','Синий','Красный','Пара'][i],'1'];
   if(isWork(mode))return [staff[i],['ИНЖЕНЕР','МАСТЕР','ГЕОДЕЗИСТ','БРИГАДИР','ОХРАНА','ТЕХНАДЗОР','ЭЛЕКТРИК','МЕХАНИК','МОНТАЖНИК','ПРОРАБ'][i],
     ['48-50','44-46','52-54','48-50','56-58','52-54','48-50','44-46','52-54','48-50'][i],
     ['170-176','170-176','182-188','182-188','182-188','170-176','','170-176','182-188','170-176'][i],i===0||i===2?'2':'1'];
   const name=['MORGAN','LEE','PARК','RIVERA','KIM','HUGHES','DIAZ','GARCIA','CLARK','WILSON'][i];
   if(mode==='hockey')return [name,['91','17','08','29','7','29','44','13','01','88'][i],s[i],['C','','A','','','','','','G',''][i],'УРАЛ',['Синий','Белый','Синий','Тёмно-синий','Синий','Белый','Синий','Синий','Белый','Тёмно-синий'][i],'1'];
   return [name,mode==='polo'?'FORMA':['27','09','18','5','12','08','12','19','11','02'][i],...(mode==='tee'?['VECTOR']:[]),s[i],mode==='tank'?'ASTANA':['Унисекс','Женский','Мужской'][i%3],
     ['Синий','Графит','Белый','Мята','Чёрный','Синий','Синий','Белый','Графит','Чёрный'][(i+(mode==='polo'?3:0))%10],i===5?'3':'1'];
 });
 return {mode,title,rows,roles:[...templates[mode]],headers:[],allowed:[],rules:defaultLimits(mode),demo:true};
}
// v2 changes only the wire representation. The revision still covers the expanded, client-visible model.
const roleCodes=['name','number','size','role','team','qty','dept','fit','color','line1','line2','line3','noc','corner','height','badge','ink','side'];
const modeCodes=['team','hoodie','plate','tee','tank','wrestle','vest','jacket','polo','hockey'];
const needsV2=m=>!original.includes(m[0])||m[2].some(k=>roleCodes.indexOf(k)>11);
function encode2([mode,title,keys,rows]) {
 const columns=keys.map((k,j)=>{
   const values=rows.map(r=>r[j]), dict=[...new Set(values)];
   if(dict.length===1)return values[0];
   const alt=[dict,values.map(x=>dict.indexOf(x))];
   return JSON.stringify(alt).length<JSON.stringify(values).length?alt:values;
 });
 return [modeCodes.indexOf(mode),title,keys.map(k=>roleCodes.indexOf(k)),rows.length,columns];
}
function decode2(w) {
 if(!Array.isArray(w)||w.length!==5)throw Error('invalid');
 const [i,title,ids,n,cols]=w;
 if(!Number.isInteger(i)||typeof title!=='string'||!Number.isInteger(n)||n<1||n>50||!Array.isArray(ids)||ids.length>roleCodes.length||!ids.every(x=>Number.isInteger(x)&&roleCodes[x])||!Array.isArray(cols)||cols.length!==ids.length)throw Error('invalid');
 let budget=MAX_PROOF;
 const rows=Array.from({length:n},(_,j)=>cols.map(c=>{
    let x;
    if(typeof c==='string')x=c;
    else if(Array.isArray(c)&&Array.isArray(c[0])&&c.length===2&&Array.isArray(c[1])&&c[1].length===n&&Number.isInteger(c[1][j]))x=c[0][c[1][j]];
    else if(Array.isArray(c)&&c.length===n)x=c[j];
    if(typeof x!=='string'||(budget-=x.length)<0)throw Error('invalid');
    return x;
 }));
 const m=[modeCodes[i],title,ids.map(k=>roleCodes[k]),rows];
 if(utf8.encode(JSON.stringify(m)).length>MAX_PROOF)throw Error('invalid');
 return m;
}

function mapHeaders(headers) {
  const seen = new Set();
  return headers.map(h => {
    const k = headerRoles.get(headerKey(h));
    if (!k || seen.has(k)) return 'skip';
    seen.add(k);
    return k;
  });
}
function decodeBytes(bytes) {
  try {return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
  catch {return new TextDecoder('windows-1251').decode(bytes);}
}
// Count separators outside quoted fields across logical records.
function delimiter(s) {
  const scores = {'\t':[], ';':[], ',':[]};
  let quoted = false, n = 0;
  for (let i=0; i<s.length && n<12; i++) {
    const ch=s[i];
    if (ch==='"') {
      if (quoted && s[i+1]==='"') i++;
      else quoted=!quoted;
    } else if (!quoted) {
      if (ch==='\n' || (ch==='\r' && s[i+1]!=='\n')) n++;
      else if (Object.hasOwn(scores,ch)) scores[ch][n]=(scores[ch][n]||0)+1;
    }
  }
  const weight = a => a.filter(Boolean).length*1000 + (a[0]||0)*2 + Math.max(0,...a.filter(Boolean));
  return Object.keys(scores).sort((a,b)=>weight(scores[b])-weight(scores[a]))[0];
}
function parseCSV(text, sep) {
  const s = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  sep = sep || delimiter(s);
  const rows = [];
  let line=[], value='', quoted=false, closed=false;
  for (let i=0; i<=s.length; i++) {
    const ch=s[i] ?? '\n';
    if (quoted) {
      if (ch!=='"') value+=ch;
      else if(s[i+1]==='"') {value+='"'; i++;}
      else {quoted=false; closed=true;}
    } else if (ch===sep || ch==='\n') {
      line.push(value); value=''; closed=false;
      if (line.length>MAX_COLS) throw Error('limits');
      if(ch==='\n') {
        if(line.some(v=>v.trim())) rows.push(line);
        if(rows.length>MAX_ROWS+1) throw Error('limits');
        line=[];
      }
    } else if (closed) {
      if(!/\s/.test(ch)) throw Error('quotes');
    } else if(ch==='"' && value==='') quoted=true;
    else value+=ch;
  }
  if(quoted) throw Error('quotes');
  if(!rows.length) throw Error('empty');
  const width=rows.reduce((w,row)=>Math.max(w,row.length),0);
  for(const row of rows) while(row.length<width) row.push('');
  return rows;
}

function foreignLetters(text) {
  const bad=[];
  for(const m of text.matchAll(/\p{L}[\p{L}\p{M}]*/gu)) {
    const latin=[], cyr=[];
    let pos=m.index;
    for (const c of m[0]) {
      if (/\p{Script=Latin}/u.test(c)) latin.push(pos);
      if (/\p{Script=Cyrillic}/u.test(c)) cyr.push(pos);
      pos+=c.length;
    }
    if (latin.length && cyr.length) bad.push(...(latin.length===cyr.length ? [...latin,...cyr] : latin.length>cyr.length ? cyr : latin));
  }
  return bad.sort((a,b)=>a-b);
}
function marked(s, indexes) {
  let start=0, html='';
  for (const i of indexes) {
    const c=String.fromCodePoint(s.codePointAt(i));
    html+=esc(s.slice(start,i))+'<mark>'+esc(c)+'</mark>';
    start=i+c.length;
  }
  return html+esc(s.slice(start));
}
const datePattern=/^(?:\d{1,2}[./-]\d{1,2}(?:[./-]\d{2,4})?|\d{4}-\d{1,2}-\d{1,2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|янв|фев|мар|апр|ма[йя]|ию[нл]|авг|сен|окт|ноя|дек)\p{L}*\.?[- .]\d{1,4}|\d{1,2}[- .](?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|янв|фев|мар|апр|ма[йя]|ию[нл]|авг|сен|окт|ноя|дек)\p{L}*\.?(?: \d{2,4})?)$/iu;
const sizes=['4XS','3XS','2XS','XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL','7XL','8XL','OS'];
function sizeCode(v) {
  return caps(v).normalize('NFKC').replace(/^(EINHEITSGRÖSSE|EINHEITSGROESSE|TALLA ÚNICA|TALLA UNICA|프리|프리사이즈|フリー|フリーサイズ|均码)$/,'OS').replace(/[ХЛМС]/g,c=>({'Х':'X','Л':'L','М':'M','С':'S'}[c]))
    .replace(/^X{2,8}([LS])$/,(_,a)=> (_.length-1)+'X'+a).replace(/^ONE SIZE$/,'OS');
}
const smallSize = v => /^(?:[234]?XS|Y\S+)$/.test(v) || /^\d{2,3}$/.test(v) && +v>=80 && +v<=152;
const validSize = v => sizes.includes(v) || /^Y(?:XS|S|M|L|XL)$/.test(v) || /^\d{2,3}$/.test(v) && +v>=20 && +v<=210;
const validQty = v => /^\d+$/.test(trim(v)) && +trim(v)>0 && +trim(v)<=999999;
const bySize=(a,b)=>{
  const weight=x=>sizes.includes(x)?sizes.indexOf(x):100;
  return weight(a)-weight(b) || a.localeCompare(b,'en',{numeric:true});
};
function asRecord(roles,row) {
  return Object.fromEntries(roles.flatMap((k,j)=> k==='skip'?[]:[[k,row[j]]]));
}
function matrix(records, mode) {
  let total=0, invalid=0;
  const counts=new Map(), groups=new Map();
  for(const r of records) {
    const qty=r.qty===undefined?'1':r.qty;
    if(!validQty(qty)) {invalid++; continue;}
    const q=Number(trim(qty));
    const angles=mode==='wrestle'?corner(r.corner):'-';
    if(!angles||isWork(mode)&&(!dimensions(r).heightOK||!dimensions(r).sizeOK)) {invalid++;continue;}
    for(const tone of angles) {
    const size=isWork(mode)?dimensions(r).key:mode==='plate' && !('size' in r)?'—':sizeCode(r.size)||'?';
    const fit=trim(r.fit)||'—', color=tone==='R'?'R':tone==='B'?'B':trim(r.color)||'—';
    const key=JSON.stringify([caps(fit),caps(color)]);
    if(!groups.has(key)) groups.set(key,{fit,color,counts:new Map(),total:0});
    const group=groups.get(key);
    group.counts.set(size,(group.counts.get(size)||0)+q);
    group.total+=q; total+=q;
    counts.set(size,(counts.get(size)||0)+q);
    }
  }
  return {total,invalid,groups:[...groups.values()],counts:[...counts].sort(([a],[b])=>bySize(a,b))};
}
function inspect({mode,roles,rows,rules=defaults,allowed=[]}) {
  const items=rows.map(row=>asRecord(roles,row));
  const issues=items.map(()=>[]), nums=new Map(), full=new Map();
  const wide=items.some(r=>/^\d{2,}$/.test(trim(r.number))), league=rules.league||'', zeros=new Map();
  const layout=matrix(items,mode);
  const nameFields=roles.filter(k=>['name','line1','line2','line3','dept','badge'].includes(k));
  const caseStyles = new Map();
  for (const k of nameFields) {
    const counts=[0,0,0];
    for (const r of items) {
      const s=trim(r[k]);
      if(s.toUpperCase()!==s.toLowerCase()) counts[s===caps(s)?0:s===s.toLowerCase()?1:2]++;
    }
    caseStyles.set(k,counts.indexOf(Math.max(...counts)));
  }
  const group=(map,key,i)=>{if(!map.has(key)) map.set(key,[]); map.get(key).push(i);};
  items.forEach((r,i)=>{
    const report=(key,field,level='error',extra={})=>issues[i].push({key,field,level,...extra});
    const number=trim(r.number);
    if(number) {
      if(!['tee','polo'].includes(mode))group(nums,JSON.stringify([caps(r.team),caps(number)]),i);
      if((mode==='tank'||league==='nfhs')&&(number==='0'||number==='00')){
        const tk=caps(r.team);if(!zeros.has(tk))zeros.set(tk,{z:[],zz:[]});
        zeros.get(tk)[number==='0'?'z':'zz'].push(i);
      }
      if(league==='nfhs'&&/^\d+$/.test(number)&&!/^(?:0|00|[1-5]|[1-5][0-5])$/.test(number)) report('leagueNum','number','warn');
      else if(league==='fivb'&&/^\d+$/.test(number)&&(+number<1||+number>20||/^0\d/.test(number))) report('leagueNum','number','warn');
      if(!['tee','polo','tank'].includes(mode)&&wide && /^\d$/.test(number)) report('zero','number','warn',{fix:'0'+number});
      else if(!/^\d+$/.test(number) && !datePattern.test(number)) report('badNumber','number');
    } else if((mode==='team'||mode==='hockey') && 'number' in r) report('missing','number');
    group(full,JSON.stringify(Object.values(r).map(caps)),i);
    const size=sizeCode(r.size);
    if(mode==='wrestle'){
      if(!/^[A-Z]{3,4}$/.test(trim(r.noc)))report('code','noc');
      if(!corner(r.corner))report('angle','corner');
    }
    if(newModes.includes(mode)){
      if(!faces(r.side))report('side','side');
      for(const k of ['color','ink'])if(trim(r[k])&&!pigment(r[k]))report('swatch',k,'warn');
      if(r.ink&&pigment(r.ink)){
        const x=lightness(cloth(mode,r,corner(r.corner))),y=lightness(pigment(r.ink));
        if((Math.max(x,y)+.05)/(Math.min(x,y)+.05)<3)report('contrast','ink','warn');
      }
    }
    if(isWork(mode)){
      const dim=dimensions(r);
      if(!dim.sizeOK)report('size','size');
      else if(/^\d{2}-\d{2}$/.test(dim.width)){const [p0,p1]=dim.width.split('-').map(Number);if(p0%2||p1-p0!==2)report('gostStep','size','warn');}
      if(!dim.heightOK)report('height',r.height?'height':'size');
      if(!dim.height&&('height' in r||dim.width.includes('-')))report('height','height' in r?'height':'size','warn');
      if(!trim(r.dept||r.role)&&faces(r.side).includes('B'))report('missing','dept' in r?'dept':'name','warn');
    }else if(mode!=='plate' || 'size' in r) {
      if(!validSize(size)) report('size','size');
      else if(/[^\x00-\x7f]/.test(r.size) || trim(r.size)!==caps(r.size)) report('size','size','error',{fix:size});
    }
    if('qty' in r && !validQty(r.qty)) report('qty','qty');
    if(!trim(r[mode==='plate'?'line1':'name'])) report('missing',mode==='plate'?'line1':'name');
    for (const [k,v] of Object.entries(r)) {
      const s=trim(v);
      if(datePattern.test(s) && k!=='qty'&&!(isWork(mode)&&k==='size'&&dimensions(r).sizeOK)) report('date',k);
      const indexes=foreignLetters(v);
      if(indexes.length && k!=='size') report('mixed',k,'error',{indexes});
      if(v!==s) report('space',k,'warn',{fix:s});
      if(!nameFields.includes(k)) continue;
      const limit=k.startsWith('line')?rules.plate:k==='badge'?10:k==='dept'&&isWork(mode)?(mode==='vest'?12:16):k==='name'?(smallSize(size)?rules.small:rules.adult):0;
      const length=Array.from(s.normalize('NFC')).length;
      if(limit && length>limit) report('long',k,'warn',{limit,length,...(mode==='wrestle'&&k==='name'&&length>8&&s===caps(s)?{fix:normalize(s,'title')}:{})});
      if(s.toUpperCase()!==s.toLowerCase()) {
        const style=s===caps(s)?0:s===s.toLowerCase()?1:2;
        const typical=caseStyles.get(k);
        if(style!==typical) report('case',k,'warn',{fix:typical===0?caps(s):typical===1?s.toLowerCase():normalize(s,'title')});
      }
    }
  });
  const permits=new Set(allowed);
  for (const [key,ids] of nums) if(ids.length>1) {
    const token=JSON.stringify([key,ids.map(i=>[i,items[i].name])]);
    if(!permits.has(token)) for (const i of ids) issues[i].push({key:'duplicate',field:'number',level:'error',ids,token});
  }
  for (const {z,zz} of zeros.values()) if(z.length&&zz.length) {const ids=[...z,...zz].sort((a,b)=>a-b);for(const i of ids)issues[i].push({key:'zeroPair',field:'number',level:'error',ids});}
  for (const ids of full.values()) if(ids.length>1) for(const i of ids) issues[i].push({key:'clone',field:roles.find(k=>k!=='skip'),level:'error',ids});
  const status=issues.map(list=>list.some(x=>x.level==='error')?'error':list.length?'warn':'ok');
  return {items,issues,status,layout,mismatch:rules.invoice!=='' && rules.invoice!=null && Number(rules.invoice)!==layout.total};
}
function proofModel({mode,title,roles,rows}) {
  const keep=roles.map((k,j)=>k==='skip'||k==='weight'?-1:j).filter(j=>j>=0);
  return [mode,trim(title),keep.map(j=>roles[j]),rows.map(r=>keep.map(j=>r[j]))];
}
function checkModel(m) {
  if(!Array.isArray(m) || m.length!==4) throw Error('invalid');
  const [mode,title,roles,rows]=m;
  if (!modes.includes(mode) || typeof title!=='string' || !Array.isArray(roles) ||
      !roles.every(k=>typeof k==='string' && k!=='skip' && k!=='weight' && Object.hasOwn(fields,k)) ||
      new Set(roles).size!==roles.length || !roles.includes(mode==='plate'?'line1':'name') ||
      !Array.isArray(rows) || !rows.length || rows.length>50 ||
      !rows.every(r=>Array.isArray(r) && r.length===roles.length && r.every(s=>typeof s==='string'))) throw Error('invalid');
  if(rows.some(r=>roles.includes('qty') && !validQty(r[roles.indexOf('qty')]))) throw Error('invalid');
  return m;
}
const utf8=new TextEncoder();
async function digest(model) {
  const bytes = await crypto.subtle.digest('SHA-256',utf8.encode(JSON.stringify(model)));
  return Array.from(new Uint8Array(bytes),c=>c.toString(16).padStart(2,'0')).join('').toUpperCase();
}
function code(hash,total) {return 'PROOF-'+hash.slice(0,8)+'-'+total+'PCS';}


// RFC 1951 fallback. Emit fixed codes with LZ77 matches. Read stored, fixed
// and dynamic blocks, including links produced by browsers with native streams.
const lens=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const dists=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
const le=i=>i===28?0:Math.max(0,(i>>2)-1), de=i=>Math.max(0,(i>>1)-1);
const fixed=Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8);
function huffman(widths) {
  const counts=Array(16).fill(0), next=[0], lookup=new Map();
  widths.forEach(n=>{if(n) counts[n]++;});
  for(let n=1;n<=15;n++) {
    next[n]=(next[n-1]+counts[n-1])<<1;
    if(next[n]+counts[n]>1<<n) throw Error('invalid');
  }
  const codes=widths.map((n,i)=>{
    if(!n) return 0;
    const c=next[n]++;
    lookup.set((1<<n)+c,i);
    return c;
  });
  return {lookup,codes};
}
function packRaw(bytes) {
  const out=[], codes=huffman(fixed).codes, seen=new Map();
  let pos=0;
  function put(val,n,reverse=false) {
    for(let i=0;i<n;i++,pos++) {
      const bit=(val>>(reverse?n-1-i:i))&1;
      out[pos>>3]|=bit<<(pos&7);
    }
  }
  const symbol=i=>put(codes[i],fixed[i],true);
  put(3,3);
  for(let i=0;i<bytes.length;) {
    const key=(bytes[i]<<16)|(bytes[i+1]<<8)|bytes[i+2], at=seen.get(key);
    seen.set(key,i);
    let n=0;
    if(at!==undefined && i-at<=32768) while(n<258 && i+n<bytes.length && bytes[at+n]===bytes[i+n]) n++;
    if(n<3) {symbol(bytes[i++]); continue;}
    const d=i-at;
    let l=0,j=0;
    while(lens[l+1]<=n) l++;
    while(dists[j+1]<=d) j++;
    symbol(257+l); put(n-lens[l],le(l)); put(j,5,true); put(d-dists[j],de(j));
    i+=n;
  }
  symbol(256);
  return Uint8Array.from(out);
}
function unpackRaw(bytes) {
  let pos=0,last=0;
  const out=[];
  function bits(n) {
    if(pos+n>bytes.length*8) throw Error('invalid');
    let v=0;
    for(let i=0;i<n;i++,pos++) v|=((bytes[pos>>3]>>(pos&7))&1)<<i;
    return v;
  }
  function read(tree) {
    let c=1;
    for(let i=0;i<15;i++) {
      c=(c<<1)|bits(1);
      if(tree.has(c)) return tree.get(c);
    }
    throw Error('invalid');
  }
  function emit(b) {if(out.length>=MAX_PROOF) throw Error('invalid'); out.push(b);}
  while(!last) {
    last=bits(1);
    const type=bits(2);
    if(type===3) throw Error('invalid');
    if(!type) {
      pos=(pos+7)&~7;
      const n=bits(16);
      if((n^bits(16))!==65535) throw Error('invalid');
      for(let i=0;i<n;i++) emit(bits(8));
      continue;
    }
    let lit=fixed, dist=Array(32).fill(5);
    if(type===2) {
      const a=bits(5)+257,b=bits(5)+1,c=bits(4)+4;
      const order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
      const sizes=Array(19).fill(0);
      for(let i=0;i<c;i++) sizes[order[i]]=bits(3);
      const tree=huffman(sizes).lookup, list=[];
      while(list.length<a+b) {
        const k=read(tree);
        if(k<16) list.push(k);
        else {
          if(k===16 && !list.length) throw Error('invalid');
          const count=k===16?bits(2)+3:k===17?bits(3)+3:bits(7)+11;
          list.push(...Array(count).fill(k===16?list[list.length-1]:0));
        }
      }
      if(list.length!==a+b || !list[256]) throw Error('invalid');
      lit=list.slice(0,a); dist=list.slice(a);
    }
    const lt=huffman(lit).lookup, dt=huffman(dist).lookup;
    while(true) {
      const k=read(lt);
      if(k<256) emit(k);
      else if(k===256) break;
      else {
        const l=k-257;
        if(l>=lens.length) throw Error('invalid');
        const n=lens[l]+bits(le(l)), j=read(dt);
        if(j>=dists.length) throw Error('invalid');
        const back=dists[j]+bits(de(j));
        if(back>out.length) throw Error('invalid');
        for(let i=0;i<n;i++) emit(out[out.length-back]);
      }
    }
  }
  if(Math.ceil(pos/8)!==bytes.length) throw Error('invalid');
  return Uint8Array.from(out);
}
async function transform(bytes,unpack) {
  let stream;
  try {stream=unpack?new DecompressionStream('deflate-raw'):new CompressionStream('deflate-raw');}
  catch {return unpack?unpackRaw(bytes):packRaw(bytes);}
  const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const chunks=[];
  let length=0;
  for(;;) {
    const {value,done}=await reader.read();
    if(done) break;
    length+=value.length;
    if(length>MAX_PROOF) {await reader.cancel(); throw Error(unpack?'invalid':'pdf');}
    chunks.push(value);
  }
  const result=new Uint8Array(length);
  let offset=0;
  for(const chunk of chunks) {result.set(chunk,offset);offset+=chunk.length;}
  return result;
}
async function makeLink(m,lang='en') {
  lang=localeCode(lang)||'en';
  if(m[3].length>50) throw Error('pdf');
  checkModel(m);
  const modern=needsV2(m);
  if(modern && utf8.encode(JSON.stringify(m)).length>MAX_PROOF)throw Error('pdf');
  const data=utf8.encode(JSON.stringify([lang,modern?encode2(m):m]));
  if(data.length>MAX_PROOF) throw Error('pdf');
  const packed=await transform(data,false);
  if(packed.length>MAX_URL) throw Error('pdf');
  const payload=btoa(String.fromCharCode(...packed)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const url=BASE_URL+'/proof/#'+(modern?'v2.':'v1.')+(await digest(m)).slice(0,16)+'.'+payload;
  if(url.length>MAX_URL) throw Error('pdf');
  return url;
}
async function readLink(fragment) {
  if(fragment.length>MAX_URL) throw Error('invalid');
  const modern=fragment.startsWith('#v2.');
  const parts=/^#v[12]\.([A-F0-9]{16})\.([A-Za-z0-9_-]+)$/.exec(fragment);
  if(!parts) throw Error('invalid');
  const raw=atob(parts[2].replace(/-/g,'+').replace(/_/g,'/'));
  const data=await transform(Uint8Array.from(raw,c=>c.charCodeAt(0)),true);
  const [language,wire]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
  const model=modern?decode2(wire):wire;
  if(needsV2(checkModel(model))!==modern)throw Error('invalid');
  const hash=await digest(checkModel(model));
  if(hash.slice(0,16)!==parts[1] || !knownLang(language)) throw Error('invalid');
  return {language,model,hash};
}

function demo(mode) {
  if(newModes.includes(mode))return example(mode);
  const title={team:'Northside FC',hoodie:'Forma Studio',plate:'Summit Awards'}[mode];
  let rows;
  if(mode==='team') {
    const names=['MILLER','IVАNOV','ANDERSON','WILSON','HARRIS','CHRISTOPHERSON','DAVIS','BROWN','LEWIS','SMITH','KIM','PARKER','TAYLOR','MARTIN','WALKER','WHITE','JONES','GARCIA'];
    const nums='07 12 10 5 10 21 00 18 14 11 23 02 15 06 19 01 09 17'.split(' ');
    const sz='M L S M XL XS M L S M XS L XL M S L M S'.split(' ');
    rows=names.map((name,i)=>[name,nums[i],sz[i],i===0?'Captain':i===6?'Keeper':'','1']);
  } else if(mode==='hoodie') {
    rows=['A. Cooper','M. Young','E. Green','R.  Bell','A. Wu','L. Gray','K. King','J. Lin','S. Taylor','I. Park','N. Smith','M. Cole'].map((name,i)=>
      [name,['Design','Sales','Product'][i%3],['M','XL','ХЛ','L','XS','S'][i%6],['Unisex','Women','Men'][i%3],i%2?'Navy':'Blue','2']);
  } else {
    rows=Array.from({length:15},(_,i)=>[['Design','Research','Engineering'][i%3],['First Place','Runner-up','Finalist','Mentor','Jury'][Math.floor(i/3)],'Summit 2027','1']);
    rows[1][1]='Outstanding Technical Achievement';
    rows[4][1]='Runner-up\n ';
    rows[6][0]='Dеsign';
  }
  return {title,mode,roles:templates[mode].slice(),rows,headers:[],allowed:[],rules:{...defaults},demo:true};
}


// Original vector templates. Every instance owns its gradients and clipping paths.
let serial=0;
const digitPaths=[
 'M8 0H34L42 8V60L34 68H8L0 60V8ZM13 12V56H29V12Z',
 'M4 9L18 0H29V56H39V68H4V56H15V16L4 21Z',
 'M0 8L8 0H34L42 8V32L13 51V56H42V68H0V44L29 25V12H13V22H0Z',
 'M0 0H42V28L36 34L42 40V60L34 68H8L0 60V48H13V56H29V40H13V28H29V12H0Z',
 'M0 0H13V36H26V0H39V36H43V48H39V68H26V48H0Z',
 'M0 0H42V12H13V26H34L42 34V60L34 68H8L0 60V49H13V56H29V38H0Z',
 'M8 0H34L42 8V20H29V12H13V27H34L42 35V60L34 68H8L0 60V8ZM13 39V56H29V39Z',
 'M0 0H42V12L20 68H6L28 12H12V22H0Z',
 'M8 0H34L42 8V28L36 34L42 40V60L34 68H8L0 60V40L6 34L0 28V8ZM13 12V28H29V12ZM13 40V56H29V40Z',
 'M8 0H34L42 8V60L34 68H8L0 60V49H13V56H29V41H8L0 33V8ZM13 12V29H29V12Z'
];
// 300×268. Each proof uses a unique paint server and a bounded display label.
// The original, unabridged strings appear in HTML below the illustration.
const printWidth=(v,size,latinFactor)=>{
 const chars=Array.from(v.normalize('NFC'));
 const wide=chars.filter(c=>/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff01-\uff60]/u.test(c)).length;
 return size*((chars.length-wide)*latinFactor+wide);
};
function art(mode,r,face='B',requested='') {
 if(!newModes.includes(mode))return classicArt(mode,r);
 const front=face==='F', red=corner(r.corner)==='R'||(corner(r.corner)==='RB'&&requested==='R');
 const c=cloth(mode,r,red?'R':'B'), ink=pigment(r.ink)||(lightness(c)>.29?'#101c2b':'#fff');
 const id='pt'+(++serial), path=(d,f,extra='')=>'<path d="'+d+'" fill="'+f+'" '+extra+'/>';
 const seam=(d,w=1,clr='#fff',o=.4)=>path(d,'none','stroke="'+clr+'" stroke-width="'+w+'" opacity="'+o+'"');
 const text=(v,y,s,w,x=150,col=ink)=>{
   const a=Array.from(trim(v)), short=a.length>19?a.slice(0,18).join('')+'…':a.join('');
   if(!short||!faces(r.side).includes(face))return '';
   return '<text x="'+x+'" y="'+y+'" fill="'+col+'" font-family="Arial,sans-serif" font-weight="900" text-anchor="middle" font-size="'+s+'" textLength="'+Math.min(w,Math.ceil(printWidth(short,s,.67)))+'" lengthAdjust="spacingAndGlyphs">'+esc(short)+'</text>';
 };
 const twin=d=>d+'<g transform="translate(300)scale(-1 1)">'+d+'</g>';
 const base='url(#'+id+')', dark='#08172f', paper='#f1f6ff';
 let d='',layers='',letters='';
 if(mode==='wrestle') {
   d='M94 16L125 10Q150 '+(front?'115':'53')+' 175 10L206 16Q189 77 218 102L208 156L222 239L162 251L150 197L138 251L78 239L92 156L82 102Q111 77 94 16Z';
   const edge=red?'#fc3a46':'#49baff';
   layers=twin(path('M82 102L116 153L98 220L81 224L92 156Z',dark)+path('M86 119L111 156L92 203L102 156Z',edge)+seam('M99 17Q115 77 86 103M142 206L134 239L80 228',1.4,paper,.7))+
   twin(path('M81 221L142 234L138 251L78 239Z',edge))+
   path('M82 102H218L214 121H86Z',edge)+seam('M82 102H218M86 121H214M78 239L138 251M162 251L222 239',2,paper,.8)+
   seam('M121 12Q150 '+(front?'128':'70')+' 179 12',3,edge,1)+
   path('M125 143L150 152L175 143L150 157ZM131 154L150 162L169 154L150 167Z',paper,'opacity=".28"');
   layers+='<text x="204" y="115" fill="'+dark+'" font-family="Arial,sans-serif" font-weight="900" font-size="11" text-anchor="middle">'+(red?'R':'B')+'</text>';
   if(front)layers+=path('M172 73H190V84H172Z',paper)+path('M174 75H188V82H174Z',c);
   else letters=text(r.name,63,16,92)+text(r.noc,88,21,66);
 } else if(mode==='tank') {
   d='M91 20L122 11Q150 '+(front?'101':'54')+' 178 11L209 20Q197 83 229 99L222 243Q150 256 78 243L71 99Q103 83 91 20Z';
   layers=twin(path('M71 99L93 121L94 221L78 243Z',dark)+seam('M96 20Q107 87 75 101L87 121L89 213L78 237',4,ink,.9)+seam('M99 21Q112 86 81 102',1.3,ink,.8))+
    seam('M119 13Q150 '+(front?'113':'65')+' 181 13M79 236Q150 248 221 236',4,ink,.9)+seam('M80 228Q150 240 220 228',1.4,ink,.9);
   letters=text(front?r.team:r.name,front?102:83,19,101)+text(r.number,front?170:182,front?63:99,109);
 } else if(mode==='tee'||mode==='polo') {
   d='M111 15Q150 25 189 15L236 33Q254 43 284 97L242 120L224 95L228 240Q150 252 72 240L76 95L58 120L16 97Q46 43 64 33Z';
   layers=twin(path('M76 95L64 43L60 112L72 100L74 201L89 155Z',dark,'opacity=".18"')+seam('M64 34Q76 50 76 95M21 91L61 113',1.2)+seam('M24 87L64 109',1,dark,.24))+
     seam('M72 234Q150 246 228 234M74 230Q150 242 226 230',1,paper,.35);
   if(mode==='polo'){
     layers+=path(front?'M108 16L122 6H178L192 16L179 51L156 36L150 71L144 36L121 51Z':'M108 16L122 6H178L192 16L184 36Q150 42 116 36Z',dark)+
       (front?seam('M150 37V77',10,dark,.9)+seam('M125 8L150 37L175 8M150 51v3m0 8v3',2,paper,.85):seam('M76 58H224'));
   }else layers+=path('M110 15Q150 24 190 15Q150 '+(front?'78':'48')+' 110 15Z',dark,'opacity=".54"')+seam('M107 17Q150 '+(front?'88':'59')+' 193 17',5,dark,.44)+seam('M104 19Q150 '+(front?'95':'66')+' 196 19',1.5);
   layers+=twin(path('M73 233L88 182L82 224L96 203L87 236Z',dark,'opacity=".11"'));
   letters=front?text(r.badge,89,11,55,187):text(r.name,r.number?90:103,22,136)+text(r.number,181,89,129);
 } else if(mode==='vest') {
   d='M72 29L119 10Q150 '+(front?'134':'48')+' 181 10L228 29Q207 86 243 108L237 239Q150 251 63 239L57 108Q93 86 72 29Z';
   layers=twin(path('M81 26L100 18L111 141H91Z','#cad5df')+seam('M74 28Q94 86 58 109',4,dark,.9))+
    path('M59 137H241L240 156H60ZM61 184H239L238 203H62Z','#c5d0db')+
    seam('M60 141H240M62 188H238',3,paper,.95)+seam('M63 238Q150 251 237 238',5,dark,.9)+seam('M117 11Q150 '+(front?'139':'52')+' 183 11',4,dark,.9);
   if(front)layers+=seam('M150 72V242',7,dark,1)+seam('M150 72V242',1.2,paper)+path('M158 92H194V107H158Z',dark);
   letters=front?text(r.name,102,7,33,176,paper):text(r.dept||r.role,87,14,76)+text(r.role&&r.dept?r.role:'',106,12,76);
 } else if(mode==='hockey') {
   d='M104 16Q150 28 196 16L250 37L288 134L253 150L232 104L230 238Q150 250 70 238L68 104L47 150L12 134L50 37Z';
   const stripe=lightness(c)>.5?dark:paper, cap=/^(?:C|К|CAPTAIN|KAPITÄN|KAPITAEN|КАПИТАН|주장|主将|キャプテン|队长)/i.test(trim(r.role))?'C':/^(?:A|А|ALT|SUBCAPITÁN|SUBCAPITAN|SUBCAPITANA|VIZEKAPITÄN|АССИСТЕНТ|부주장|副主将|副キャプテン|アシスタントキャプテン|副队长)/i.test(trim(r.role))?'A':'';
   layers=path('M50 37L104 16Q150 28 196 16L250 37L234 62H66Z',dark,'opacity=".65"')+
     twin(path('M22 109L57 125L53 135L18 119Z',stripe)+seam('M25 102L60 118',3,stripe,.85)+seam('M66 62L68 104',1.5,paper,.5))+
     path('M70 212Q150 224 230 212L230 224Q150 236 70 224Z',stripe)+seam('M70 205Q150 217 230 205',3,stripe,.85)+
     (front?path('M124 18L150 56L176 18Q150 27 124 18Z',dark)+seam('M124 18L150 56L176 18',3,stripe,.95)+seam('M143 38H157M145 45H155',1.8,paper,.9):seam('M66 62H234',2,stripe,.8));
   const arm=trim(r.number)?text(r.number,94,18,30,43)+text(r.number,94,18,30,257):'';
   letters=arm+(front?text(r.team||r.badge,142,22,124)+(cap?text(cap,88,20,20,196):''):text(r.name,82,19,128)+text(r.number,174,78,122));
 } else {
   d='M105 29L113 9H187L195 29L237 43L258 60L283 225L243 234L226 140L228 245H72L74 140L57 234L17 225L42 60L63 43Z';
   layers=path('M45 59L105 29L113 9H187L195 29L255 59L225 70H75Z',dark)+
   twin(path('M42 60L73 70L66 157L53 220L19 214Z',dark,'opacity=".53"')+path('M35 103L69 111L67 125L32 117ZM18 214L59 222L57 234L17 225Z','#c6d4e0')+seam('M74 71V140M100 174L84 208',2))+
   path('M74 134H226V150H74Z','#bdccdc')+seam('M73 71H227M75 137H225M74 233H226',2)+seam('M107 27Q150 40 193 27',2);
   if(front)layers+=seam('M150 32V245',6,dark,1)+seam('M150 32V245',1,paper,.8)+twin(path('M85 98H135V122L110 130L85 122Z',dark)+seam('M85 105H135'))+path('M165 78H216V94H165Z',paper);
   letters=front?text(r.name,89,9,46,190,dark):text(r.dept||r.role,99,17,132)+text(r.role&&r.dept?r.role:'',119,13,126);
 }
 return '<svg class="art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 268" role="img" aria-label="'+t(...modeLabels[mode])+' '+(front?t('Front','Грудь'):t('Back','Спина'))+'"><defs><linearGradient id="'+id+'"><stop stop-color="'+dark+'"/><stop offset=".27" stop-color="'+c+'"/><stop offset=".54" stop-color="'+c+'"/><stop offset=".8" stop-color="'+c+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient></defs>'+path(d,c)+path(d,base,'opacity=".44" stroke="#8192aa" stroke-width="1.5"')+layers+letters+'</svg>';
}

function classicArt(mode,r) {
  const u='v'+(++serial), ref=k=>'url(#'+u+k+')';
  const name=trim(mode==='plate'?r.line1:r.name), num=trim(r.number);
  const label=(v,y,size,w,fill='#fff',weight=800)=>{
    const value=trim(v);
    if(!value) return '';
    const space=Math.min(w,printWidth(value,size,.64));
    return '<text x="150" y="'+y+'" text-anchor="middle" font-family="Arial, sans-serif" font-weight="'+weight+'" font-size="'+size+'" fill="'+fill+'" textLength="'+space+'" lengthAdjust="spacingAndGlyphs">'+esc(value)+'</text>';
  };
  const grad=(id,colors,vertical=false)=>'<linearGradient id="'+u+id+'" '+(vertical?'x2="0%" y2="100%"':'')+'>'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const wrap=(defs,body)=>'<svg class="art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 268" aria-hidden="true"><defs>'+defs+'</defs>'+body+'</svg>';
  if(mode==='plate') {
    const steel=grad('s',['#8ca6c9','#eaf2ff','#abc1d9','#f4f8ff','#9baecd']);
    return wrap(steel+grad('p',['#22426f','#0d1f40'],true),
      '<rect x="16" y="44" rx="10" width="268" height="188" fill="#233858"/><rect x="16" y="38" rx="10" width="268" height="188" fill="'+ref('s')+'"/><rect x="22" y="44" rx="7" width="256" height="176" fill="'+ref('p')+'"/><rect x="32" y="54" rx="3" width="236" height="156" stroke="#aec2e4" fill="none"/>'+
      [[42,64],[258,64],[42,200],[258,200]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+ref('s')+'"/>').join('')+
      '<path d="M124 80h17m18 0h17M150 73l6 7-6 7-6-7Z" fill="none" stroke="#8abfff" stroke-width="2"/>'+
      label(name,119,23,207)+label(r.line2,148,17,207,'#e0f2fe',600)+label(r.line3,179,14,207,'#bed5f6',500));
  }
  const shirt='M119 14Q150 23 181 14L232 31Q244 35 251 50L285 110Q267 124 236 132L223 108L227 246Q151 259 73 246L77 108L64 132Q33 124 15 110L49 50Q56 35 68 31Z';
  const hoodie='M117 18L183 18L232 38Q245 42 250 66L280 225L243 234L223 127L228 246Q150 257 72 246L77 127L57 234L20 225L50 66Q55 42 68 38Z';
  const hood=mode==='hoodie', outline=hood?hoodie:shirt;
  const dark=/navy|black|ч[её]рн|графит/i.test(r.color);
  const defs=grad('base',dark?['#152342','#304776','#132043']:['#174dd2','#245bf2','#103cb7'],true)+
    grad('fold',['#081e5c','#3478ee','#082d9e','#2e71ed','#2b68f1','#1742a8','#4487ff','#0a226b'])+
    grad('collar',['#0b2875','#1b47bc','#061d62'])+
    '<pattern id="'+u+'mesh" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#001843" opacity=".34"/></pattern>'+
    '<clipPath id="'+u+'clip"><path d="'+outline+'"/></clipPath>';
  const side='<path d="M76 31Q97 64 77 108L71 245L92 251L85 169L93 100Q102 65 76 31" fill="#071f71" opacity=".52"/>'+
    '<path d="M75 111L82 96L81 172L86 246L76 247Z" fill="#09246c" opacity=".76"/>'+
    '<path d="M79 108L83 101L83 183L79 171Z" fill="#a0ddff"/>'+
    '<path d="M69 27Q87 53 75 109L57 71L36 54Z" fill="#488bff" opacity=".2"/>'+
    '<path d="M73 28Q91 49 77 108M75 117L45 71L71 128" fill="none" stroke="#092576" opacity=".48"/>'+
    '<path d="M110 15L54 34L41 53L60 43L118 22Z" fill="#f6fbff"/><path d="M106 26L56 44L48 53L112 29Z" fill="#d5eaff"/>'+
    (hood?'<path d="M20 220L57 228L53 247L17 239Z" fill="#081c57"/>':
    '<path d="M12 105Q35 120 69 125L63 138L11 117Z" fill="#09276d"/><path d="M17 105Q40 118 68 124M22 97Q43 109 72 116" stroke="#f5faff" stroke-width="4" fill="none"/>')+
    '<path d="M86 146L103 207L91 188L94 242L86 235ZM91 230L126 235L94 236Z" fill="#031d68" opacity=".23"/>';
  const pattern=Array.from({length:13},(_,i)=>'<path d="M70 '+(i*15+20)+'l80 38 80-38" stroke="#a1ccff" stroke-width="6" fill="none" opacity=".068"/>').join('');
  const neck=hood?'<path d="M99 53Q94 19 114 11Q150 0 186 11Q206 19 201 53L181 87L150 102L119 87Z" fill="'+ref('fold')+'" stroke="#0e3284" stroke-width="2"/><path d="M104 46Q150 61 196 46L150 95Z" fill="#0b2d7c" opacity=".44"/>':
    '<path d="M115 13Q150 2 185 13L190 25Q150 41 110 25Z" fill="'+ref('collar')+'"/><path d="M117 14Q150 5 183 14L181 19Q150 14 119 19Z" fill="#061b55"/><path d="M112 22Q150 36 188 22" stroke="#ecf8ff" stroke-width="3" fill="none"/>';
  let ink=label(name,hood?137:79,hood?22:21,130);
  if(hood) ink+=label(r.dept,162,15,125,'#cde4ff',600);
  if(!hood && /^\d{1,3}$/.test(num)) {
    const w=num.length*50-8, scale=Math.min(1.36,126/w);
    ink+='<g transform="translate('+(150-w*scale/2)+' 95) scale('+scale+')" fill-rule="evenodd">'+
      Array.from(num,(c,i)=>'<g transform="translate('+i*50+' 0)"><path d="'+digitPaths[c]+'" fill="#f8fbff" stroke="#092d91" stroke-width="3"/><path d="'+digitPaths[c]+'" fill="#fff" stroke="#fff" stroke-width=".6"/></g>').join('')+'</g>';
  } else if(num) ink+=label(num,hood?208:157,hood?36:40,124);
  if(trim(r.size)) {
    ink+='<rect x="135" y="213" width="30" height="17" rx="3" fill="#082867" opacity=".7"/>'+label(r.size,225,11,25,'#fff',700);
  }
  return wrap(defs,'<g clip-path="'+ref('clip')+'"><path d="'+outline+'" fill="'+ref('base')+'"/>'+
    '<path d="'+outline+'" fill="'+ref('fold')+'" opacity=".45"/>'+pattern+side+
    '<g transform="translate(300 0) scale(-1 1)">'+side+'</g><path d="M70 235Q150 246 230 235V265H70Z" fill="#082b88" opacity=".52"/><path d="M72 239Q150 251 228 239" fill="none" stroke="#90bfff" stroke-dasharray="2 1" opacity=".6"/>'+
    '<path d="'+outline+'" fill="'+ref('mesh')+'"/></g><path d="'+outline+'" stroke="#0c3198" stroke-width=".65" fill="none"/>'+neck+ink);
}
const core={BASE_URL,templates,fields,defaults,normalize,mapHeaders,decodeBytes,parseCSV,foreignLetters,marked,
  matrix,dimensions,corner,faces,modeLabels,newModes,inspect,proofModel,digest,code,packRaw,unpackRaw,makeLink,readLink,demo,art,asRecord};
if(typeof document==='undefined') {globalThis.ProofRoster=core;return;}


const paths={
  draft:'M4 12h16',
  tee:'M8 3q4 5 8 0l6 4-2 5-3-1v10H7V11l-3 1-2-5Z',
  tank:'M6 3h3q3 7 6 0h3q-1 6 1.5 7.5V21H4.5V10.5Q7 9 6 3ZM5 18h14',
  wrestle:'M6.5 3H10q2 7 4 0h3.5q-.5 5 1.5 7l-1.5 4 2 6-6 1-1.5-5-1.5 5-6-1 2-6L5 10q2-2 1.5-7ZM6 11h12',
  vest:'M8 3l4 7 4-7 3 2q-2 5 2 7v9H3v-9q4-2 2-7ZM12 10v11M3 13h18M3 17h18',
  polo:'M8 3h8l6 4-2 5-3-1v10H7V11l-3 1-2-5ZM8 3l4 6 4-6M12 9v3',
  jacket:'M9 3h6l1 2 4 2 2 12-3 1-2-7v8H7v-8L5 20l-3-1L4 7l4-2ZM12 5v16M7 10h10',
  hockey:'M8 3h8l6 4 1 6-3 1-2-4v11H6V10l-2 4-3-1 1-6ZM6 17h12M9 3l3 4 3-4',
  shield:'M12 2l8 3v6q0 7-8 11Q4 18 4 11V5Z M8.5 11.5l2.5 2.5 4.8-5',
  moon:'M20.8 14A9 9 0 0110 3.2 9 9 0 1020.8 14Z',
  sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  paste:'M8 5H6a2 2 0 00-2 2v13a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 2h6l1 5H8ZM8 12h8M8 16h6',
  upload:'M12 16V3M7 8l5-5 5 5M4 14v5a2 2 0 002 2h12a2 2 0 002-2v-5',
  download:'M12 3v13M7 11l5 5 5-5M4 15v4a2 2 0 002 2h12a2 2 0 002-2v-4',
  sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M11 6a2 2 0 11-4 0 2 2 0 014 0M17 12a2 2 0 11-4 0 2 2 0 014 0M13 18a2 2 0 11-4 0 2 2 0 014 0',
  printer:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6ZM17 11h1',
  link:'M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-2 2M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l2-2',
  plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18L18 6',
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  eye:'M2 12Q12-4 22 12 12 28 2 12ZM15.2 12a3.2 3.2 0 11-6.4 0 3.2 3.2 0 016.4 0',
  layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  expand:'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6',
  left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',
  team:'M8 3Q12 9 16 3l6 4-2 5-3-1v10H7V11l-3 1-2-5Z M9 10h2v6m2-6h2l-1 6',
  hoodie:'M8 6Q7 1 12 2q5-1 4 4l4 3 2 10-4 1-1-6v8H7v-8l-1 6-4-1L4 9ZM8 6l4 4 4-4M10 16h4l1 3H9Z',
  plate:'M18 9a6 6 0 11-12 0 6 6 0 0112 0ZM8 14L6 22l6-3 6 3-2-8M10 9l1.5 1.5L14 8',
  error:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M12 7.5v5m0 3v.5',
  warn:'M10.3 4Q12 1 13.7 4l8 14q1.3 2.5-1.7 2.5H4q-3 0-1.7-2.5ZM12 9v4m0 3v.3',
  ok:'M21 12a9 9 0 11-18 0 9 9 0 0118 0M8 12l3 3 5-6',
  check:'M5 12l4 4L19 6',
  edit:'M4 16L16 4q2-2 4 0t0 4L8 20l-5 1ZM14 6l4 4',
  columns:'M3 4h18v16H3ZM9 4v16M15 4v16',
  wand:'M3 18l12-12 3 3L6 21ZM12 9l3 3M6 2v6M3 5h6M19 14v6m-3-3h6M19 2v3m-1.5-1.5h3',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  undo:'M3 11l6-6M3 11l6 6M3 11h11q7 0 7 8',copy:'M9 9h12v12H9ZM5 15H3V3h12v2',
  row:'M4 5h16M4 12h16M4 19h16',more:'M5 12h.2M12 12h.2M19 12h.2',
  send:'M3 3l18 9-18 9 3-9ZM6 12h15'
};
function icon(k) {
  return '<svg class="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.4:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
}
const $=sel=>document.querySelector(sel), $$=sel=>Array.from(document.querySelectorAll(sel));
const page=document.body.dataset.page, modal=$('#modal');
const storePref=(key,v)=>{try{if(v) localStorage.setItem('pr-'+key,v);return localStorage.getItem('pr-'+key);}catch{return null;}};
const staticLang=localeCode(document.documentElement.dataset.staticLang);
const rootPrefix=document.documentElement.dataset.root||(page==='app'||page==='gallery'?'./':'../');
const htmlLangCode=c=>c==='zh'?'zh-Hans':c;
const studioRelHref=c=>c==='en'?rootPrefix+'index.html':rootPrefix+c+'/index.html';
const langParam=()=>localeCode(new URLSearchParams(location.search).get('lang'));
lang=staticLang||langParam()||localeCode(storePref('lang'))||'en';
let dark=storePref('theme')!=='light',toastTimer;

const field=k=>t(...fields[k]);
const modeName=k=>t(...modeLabels[k]);
const units=q=>q+t(' pcs',' шт.');
const tool=(action,ico,name,more='')=>'<button type="button" class="tool" data-act="'+action+'" title="'+esc(name)+'" aria-label="'+esc(name)+'" '+more+'>'+icon(ico)+'</button>';
const btn=(action,label,ico='',style='')=>'<button type="button" class="btn '+style+'" data-act="'+action+'">'+(ico?icon(ico):'')+label+'</button>';
function toast(v) {
  clearTimeout(toastTimer);
  (modal.open?modal:document.body).append($('#toast'));
  $('#toast').textContent=v; $('#toast').hidden=false;
  toastTimer=setTimeout(()=>$('#toast').hidden=true,3900);
}
modal?.addEventListener('close',()=>{
  const notice=$('#toast');
  if(notice && notice.parentNode===modal) document.body.append(notice);
});
function show(title,html,wide=false) {
  if(modal.contains($('#toast'))) document.body.append($('#toast'));
  modal.className=wide?'wide':'';
  modal.innerHTML='<div class="modaltop"><h2 id="modalTitle">'+esc(title)+'</h2>'+tool('close','close',t('Close','Закрыть'))+'</div><div class="modalbody">'+html+'</div>';
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function bind(action,fn) {
  const el=modal.querySelector('[data-act="'+action+'"]');
  if(el) el.onclick=fn;
}
modal?.addEventListener('click',e=>{if(e.target.closest('[data-act="close"]')) modal.close();});
const footer=html=>'<div class="modalfoot">'+html+'</div>';
const option=(k,label,current)=>'<option value="'+esc(k)+'" '+(k===current?'selected':'')+'>'+esc(label)+'</option>';
const selectMode=mode=>'<label>'+t('Product','Тип изделия')+'<select id="mode">'+modes.map(k=>option(k,modeName(k),mode)).join('')+'</select></label>';
function theme() {
  if(!$('#theme')) return;
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('#theme').innerHTML=icon(dark?'sun':'moon');
  $('#theme').title=dark?t('Light theme','Светлая тема'):t('Dark theme','Тёмная тема');
  $('#theme').setAttribute('aria-label',$('#theme').title);
}
function language() {
  document.documentElement.lang=htmlLangCode(lang);
  if($('title')?.dataset?.[lang]) document.title=$('title').dataset[lang];
  const desc=$('meta[name="description"]');
  if(desc?.dataset?.[lang]) desc.content=desc.dataset[lang];
  if(page==='gallery') {
    const selected=' span[lang="'+lang+'"]';
    $$('article .set > div').forEach(view=>{
      const product=view.closest('article').querySelector('strong'+selected);
      const side=view.querySelector('small'+selected);
      if(product&&side) view.querySelector('svg').setAttribute('aria-label',product.textContent+' · '+side.textContent);
    });
  }
  $$('#language [data-lang]').forEach(el=>{
    const active=el.dataset.lang===lang;
    if(el.tagName==='A') {
      if(active) el.setAttribute('aria-current','page');
      else el.removeAttribute('aria-current');
    } else {
      el.setAttribute('aria-pressed',String(active));
    }
  });
  if($('#language')) $('#language').setAttribute('aria-label',t('Language','Язык'));
  $$('a[data-local]').forEach(a=>{
    const raw=a.dataset.origHref||(a.dataset.origHref=a.getAttribute('href')||'');
    if(page!=='app' && /^(?:\.\.\/)?index\.html(?:\?sample=([^#]+))?(#.*)?$/.test(raw)) {
      const m=raw.match(/^(?:\.\.\/)?index\.html(\?sample=[^#]+)?(#.*)?$/);
      a.setAttribute('href',studioRelHref(lang)+(m[1]||'')+(m[2]||''));
      return;
    }
    if(staticLang && /^\.\/index\.html(#.*)?$/.test(raw)) return;
    const url=new URL(raw,location.href);
    url.searchParams.set('lang',lang);
    a.href=url.href;
  });
  theme();
}
$$('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
if($('#theme')) $('#theme').onclick=()=>{dark=!dark;storePref('theme',dark?'dark':'light');theme();};
const languageButtons=$$('#language [data-lang]');
function selectLanguage(code){
  if(!knownLang(code))return;
  lang=code;
  storePref('lang',lang);
  if(!staticLang){
    try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);}catch{}
  }
  language();
  if(page==='app') render();
  if(page==='proof') renderReview();
}
languageButtons.forEach((button,i)=>{
  button.addEventListener('click',e=>{
    const code=button.dataset.lang;
    storePref('lang',code);
    if(button.tagName==='A' && staticLang) {
      if(code===staticLang) e.preventDefault();
      return;
    }
    if(button.tagName==='A') e.preventDefault();
    selectLanguage(code);
  });
  button.addEventListener('keydown',event=>{
    if(event.isComposing||event.altKey||event.ctrlKey||event.metaKey)return;
    const last=languageButtons.length-1;
    const nav={ArrowLeft:i===0?last:i-1,ArrowRight:i===last?0:i+1,Home:0,End:last};
    if(!Object.hasOwn(nav,event.key))return;
    event.preventDefault();
    const next=languageButtons[nav[event.key]];
    next.focus();
    next.click();
  });
});
language();
async function copyText(value,success) {
  try {await navigator.clipboard.writeText(value); toast(success);return true;}
  catch {
    const a=document.createElement('textarea');
    (modal.open?modal:document.body).append(a);
    a.value=value;a.select();
    let ok=false;
    try {ok=document.execCommand('copy');} catch {}
    a.remove();
    if(ok) {toast(success);return true;}
    show(t('Copy manually','Скопируйте вручную'),'<textarea id="manual" rows="7" readonly>'+esc(value)+'</textarea>');
    $('#manual').select();
    return false;
  }
}
function stockTable(m) {
  if(m.counts.length>6){
    const data=m.groups.flatMap(g=>Array.from(g.counts.entries()).map(([k,n])=>[g.fit,g.color,k,n]));
    return '<div class="overflow"><table class="matrix"><thead><tr>'+[field('fit'),field('color'),field('size'),field('qty')].map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+
    data.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'<tr><th colspan="3">'+t('Total','Итого')+'</th><td>'+m.total+'</td></tr></tbody></table></div>';
  }
  const split=m.groups.some(g=>g.fit!=='—'||g.color!=='—');
  return '<div class="overflow"><table class="matrix"><thead><tr>'+(split?'<th>'+field('fit')+'</th><th>'+field('color')+'</th>':'')+
    m.counts.map(([s])=>'<th>'+esc(s)+'</th>').join('')+'<th>'+t('Total','Итого')+'</th></tr></thead><tbody>'+
    (split?m.groups.map(g=>'<tr><td>'+esc(g.fit)+'</td><td>'+esc(g.color==='R'?t('Red','Красный'):g.color==='B'?t('Blue','Синий'):g.color)+'</td>'+m.counts.map(([s])=>'<td>'+(g.counts.get(s)||'·')+'</td>').join('')+'<td>'+g.total+'</td></tr>').join(''):'')+
    '<tr>'+(split?'<th colspan="2">'+t('Total','Итого')+'</th>':'')+m.counts.map(([,v])=>'<td>'+v+'</td>').join('')+'<td>'+m.total+'</td></tr></tbody></table></div>';
}
function summary(m) {
  return m.counts.map(([s,n])=>esc(s)+' × '+n).join('  ·  ');
}
function details(r) {
  return Object.entries(r).filter(([k,v])=>trim(v) && !['name','line1','qty','weight'].includes(k))
    .map(([k,v])=>'<span><small>'+field(k)+'</small> '+esc(v)+'</span>').join('');
}
function card(mode,r,i,extra='') {
  const mult=mode==='wrestle'&&corner(r.corner)==='RB'?2:1;
  const amount=Number(r.qty??1)*mult;
  return '<article class="proofcard"><div class="cardpic">'+printViews(mode,r)+'<b class="index">#'+(i+1)+'</b><b class="quantity">× '+esc(amount)+'</b></div><div class="carddata"><h3>'+esc(r.name||r.line1||'—')+'</h3><div class="details">'+details(r)+(mult===2?'<span>'+esc(r.qty??'1')+t(' × pair',' × пара')+'</span>':'')+'</div>'+extra+'</div></article>';

}


const labels={
  code:['Check code','Код страны'],angle:['Corner','Угол'],height:['Height','Ростовка'],side:['Print side','Сторона'],
  swatch:['Color','Цвет'],contrast:['Contrast','Контраст'],draft:['Draft','Черновик'],
  zeroPair:['0 & 00 conflict','0 и 00 вместе'],leagueNum:['League rule','Регламент лиги'],gostStep:['GOST step','Шаг ГОСТ'],
  zero:['Missing zero?','Пропал ноль?'],duplicate:['Duplicate no.','Дубль номера'],clone:['Duplicate row','Дубль строки'],
  mixed:['Mixed scripts','Алфавиты'],long:['Too long','Длинная строка'],space:['Whitespace','Пробелы'],
  case:['Letter case','Регистр'],date:['Excel date?','Дата Excel?'],size:['Check size','Размер'],
  qty:['Invalid qty','Количество'],missing:['Missing value','Нет значения'],badNumber:['Check number','Номер'],
  ok:['Clear','Чисто'],warn:['Warnings','Внимание'],error:['Errors','Ошибки'],all:['All rows','Все строки']
};
const label=k=>t(...labels[k]);
const start=new URLSearchParams(location.search).get('sample');
let fullGrid=false, job=demo(modes.includes(start)?start:'team'), result, active=0, filter='all', offset=0, historyStack=[], hashTicket=0;
let side='B',angle='B';
const blank=()=>job.rows.length===1&&job.rows[0].every((v,j)=>!v||job.roles[j]==='qty'&&v==='1');
function updateLabel(){
 $('#demoTag').hidden=!job.demo;
 const b=$('#fresh');
 b.innerHTML=job.demo?icon('close')+t('Clear demo','Очистить демо'):icon('plus')+t('New order','Новый заказ');
 b.hidden=!job.demo&&blank();
}
function swatch(key,val){
 const tones=key==='corner'?[...corner(val)].map(k=>k==='B'?'#4285ff':'#fa536b'):['color','ink'].includes(key)&&pigment(val)?[pigment(val)]:[];
 return tones.length?'<i class="tones">'+tones.map(c=>'<i style="background:'+c+'"></i>').join('')+'</i>':'';
}
function chooseBar(){
 const list=['tee','tank','wrestle','team','vest','jacket'];
 if(!list.includes(job.mode))list[5]=job.mode;
 $('#samples').innerHTML='<span>'+t('Product','Изделие')+'</span>'+
   list.map(k=>'<button class="quick" data-mode="'+k+'" aria-pressed="'+(job.mode===k)+'">'+icon(k)+modeName(k)+'</button>').join('')+
   '<button id="moreTypes">'+t('More','Ещё')+icon('down')+'</button>'+
   '<button id="mobileType">'+icon(job.mode)+modeName(job.mode)+icon('down')+'</button>'+
   '<button id="showDemos">'+icon('grid')+t('Demo orders','Демо-примеры')+'</button>';
}
function openPicker(samples){
 const msg=samples?t('Replace the current roster with an example. Undo restores your order.','Пример заменит текущий список. Кнопка «Отменить» вернёт ваш заказ.'):t('Keep your rows. Extra columns stay in the editor as ignored fields.','Строки сохранятся. Лишние столбцы останутся в таблице с пометкой «Пропустить».');
 show(samples?t('Load demo order','Загрузить демо-пример'):t('Select product','Выберите изделие'),
 '<p class="fine">'+msg+'</p><div class="catalog">'+groups.map(([en,ru,...keys])=>'<section><h3>'+t(en,ru)+'</h3><div>'+keys.map(k=>{
 const q=demo(k), r=asRecord(q.roles,q.rows[0]);
 return '<button data-type="'+k+'" aria-pressed="'+(!samples&&job.mode===k)+'">'+art(k,r)+'<strong>'+modeName(k)+'</strong>'+(samples?'<small>'+esc(q.title)+' · '+q.rows.length+'</small>':'')+'</button>';}).join('')+'</div></section>').join('')+'</div>',true);
 $$('[data-type]').forEach(b=>b.onclick=()=>{modal.close();const k=b.dataset.type;if(samples)replaceJob(demo(k));else changeMode(k);});
}
function drawProduct(r){
 const modern=newModes.includes(job.mode), set=job.mode==='wrestle'&&corner(r.corner)==='RB';
 const toggle=(attr,opts,now)=>'<div class="switch">'+opts.map(([k,label])=>'<button data-'+attr+'="'+k+'" aria-pressed="'+(now===k)+'">'+label+'</button>').join('')+'</div>';
 $('#views').hidden=!modern;
 $('#views').innerHTML=modern?toggle('face',[['B',t('Back','Спина')],['F',t('Front','Грудь')]],side)
 +(set?toggle('angle',[['B',swatch('corner','B')+t('Blue','Синий')],['R',swatch('corner','R')+t('Red','Красный')]],angle):''):'';
 const tag=(r.size?esc(r.size):'')+(isWork(job.mode)&&r.height&&!dimensions(r).inner?'<br>'+esc(r.height):'');
 const cap=side==='F'&&modern?[isWork(job.mode)?r.name:job.mode==='tank'||job.mode==='hockey'?r.team||r.badge:job.mode==='wrestle'?t('Chest emblem','Место для эмблемы'):r.badge,(job.mode==='tank'||job.mode==='hockey')&&r.number?'#'+r.number:'',job.mode==='hockey'?r.role:''].filter(Boolean):[trim(r.name||r.line1),r.number?'#'+r.number:'',r.noc,isWork(job.mode)?r.dept:''].filter(Boolean);
 $('#canvas').innerHTML=art(job.mode,r,side,angle)+(tag?'<span class="corner">'+tag+'</span>':'')+
 '<div class="canvastext">'+(modern&&!faces(r.side).includes(side)?t('No print on this side','Без нанесения на этой стороне'):cap.map(esc).join(' <span>·</span> ')||(blank()?t('Start typing in the first cell','Введите данные в первую ячейку'):t('No text','Без текста')))+'</div>';
}
function printViews(mode,r){
 if(!newModes.includes(mode))return art(mode,r);
 const parts=faces(r.side)||'FB', angles=mode==='wrestle'?(corner(r.corner)||'B'):'B';
 return '<div class="proofViews">'+[...angles].flatMap(a=>[...parts].reverse().map(f=>'<div>'+art(mode,r,f,a)+'<small>'+(mode==='wrestle'?(a==='B'?t('Blue','Синий'):t('Red','Красный'))+' · ':'')+(f==='F'?t('Front','Грудь'):t('Back','Спина'))+'</small></div>')).join('')+'</div>';
}

const perPage=60;
function save(dirty=true) {
  historyStack.push(JSON.stringify({job,active,filter,offset,side,angle}));
  while(historyStack.length>1&&(historyStack.length>15||historyStack.reduce((n,v)=>n+v.length,0)>12500000))historyStack.shift();
  if(dirty){job.demo=false;$('#toast').hidden=true;}
}
function undo() {
  if(!historyStack.length)return;
  ({job,active,filter,offset,side,angle}=JSON.parse(historyStack.pop()));
  $('#toast').hidden=true;
  render();
}
function undoNotice(msg){
  toast(msg+'  ');
  const b=document.createElement('button');
  b.textContent=t('Undo','Отменить');b.onclick=undo;
  $('#toast').append(b);
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,8200);
}
function replaceJob(next,action){
  save(false);job=next;active=offset=0;filter='all';side=angle='B';render();
  $('#scroll').scrollTop=$('#scroll').scrollLeft=0;
  undoNotice(action||t('Order loaded.','Заказ загружен.'));
}
function emptyJob(mode){
  const roles=templates[mode].slice();
  return {title:t('New order','Новый заказ'),mode,roles,rows:[roles.map(k=>k==='qty'?'1':'')],headers:[],allowed:[],rules:defaultLimits(mode),demo:false};
}
function startBlank(){
  replaceJob(emptyJob(job.mode),job.demo?t('Demo cleared.','Демо очищено.'):t('New order created.','Создан новый заказ.'));
  $('#grid input')?.focus({preventScroll:true});
}
function changeMode(mode,source=job){
  if(mode===job.mode)return;
  if(blank()){replaceJob(emptyJob(mode));$('#grid input')?.focus({preventScroll:true});return;}
  const needed=templates[mode].slice(), roles=source.roles;
  const optional={tee:['ink','side'],polo:['ink','side'],tank:['ink','side','fit'],wrestle:['fit','side'],vest:['color','ink','fit','role','side'],jacket:['color','ink','fit','role','side'],hockey:['ink','side','fit','badge'],team:['team']};
  for(const k of optional[mode]||[])if(roles.includes(k)||source.hiddenKeys?.includes(k))needed.push(k);
  const indices=needed.map(k=>{
    let index=roles.indexOf(k);
    if(index<0&&(k==='name'||k==='line1'))index=roles.indexOf(k==='name'?'line1':'name');
    if(index<0)index=roles.findIndex((role,j)=>role==='skip'&&source.hiddenKeys?.[j]===k);
    return index;
  });
  const extra=roles.map((_,j)=>j).filter(j=>!indices.includes(j));
  if(needed.length+extra.length>MAX_COLS)return toast(t('Over 50 columns. Map columns first.','Больше 50 столбцов. Сначала назначьте поля.'));
  const rows=source.rows.map(row=>[...indices.map((j,n)=>j<0?(needed[n]==='qty'?'1':''):row[j]),...extra.map(j=>row[j])]);
  const headers=[...needed.map(field),...extra.map(j=>source.headers[j]||field(roles[j]))];
  const hiddenKeys=[...needed.map(()=>null),...extra.map(j=>roles[j]==='skip'?source.hiddenKeys?.[j]:roles[j])];
  replaceJob({...source,mode,roles:needed.concat(extra.map(()=>'skip')),rows,headers,hiddenKeys,allowed:[],rules:{...defaultLimits(mode),invoice:source.rules.invoice}},t('Product changed. Rows kept.','Изделие изменено. Строки сохранены.'));
}

const idsFor=k=>result.status.flatMap((s,i)=>k==='all'||k===s?[i]:[]);
function refresh() {
  result=inspect(job);
  const m=result.layout;
  const empty=blank();
  if(empty){result.status=['draft'];result.issues=[[]];m.total=0;m.counts=[];m.invalid=0;m.groups=[];}
  $('#share').disabled=$('#print').disabled=$('#gallery').disabled=$('#export').disabled=$('#expand').disabled=empty;
  updateLabel();
  $('#filters').innerHTML=['all','error','warn','ok'].map(k=>
    '<button class="filter '+k+'" data-filter="'+k+'" aria-pressed="'+(filter===k)+'">'+
    (k==='all'?'':icon(k))+label(k)+' <b>'+(empty?0:idsFor(k).length)+'</b></button>').join('');
  $('#tools').innerHTML=(job.mode==='team' && job.roles.join()===templates.team.join()?'<button class="textbtn morecols" data-act="morecols">'+t(fullGrid?'Less':'All fields',fullGrid?'Свернуть':'Все поля')+'</button>':'')+tool('undo','undo',t('Undo edit','Отменить правку'),historyStack.length?'':'disabled')+
    tool('normalize','wand',t('Normalize text','Очистить текст'))+tool('mapping','columns',t('Map columns','Назначить столбцы'));
  $('#breakdown').innerHTML='<div class="sizes '+(isWork(job.mode)?'worksize':'')+'">'+m.counts.map(([s,n])=>'<div><span>'+esc(s)+'</span><b>'+n+'</b></div>').join('')+
    '</div>'+ (job.mode==='wrestle'&&!empty?'<div class="split">'+['B','R'].map(k=>swatch('corner',k)+t(k==='B'?'Blue':'Red',k==='B'?'Синий':'Красный')+' <b>'+m.groups.filter(g=>g.color===k).reduce((n,g)=>n+g.total,0)+'</b>').join('')+'</div>':'')+'<div class="total">'+t('Total blanks','Всего заготовок')+' <strong>'+units(m.total)+'</strong></div>'+
    (m.invalid?'<p class="error">'+t('Excluded rows: ','Исключено строк с ошибками: ')+m.invalid+'</p>':'');
  $('#notice').innerHTML=result.mismatch?'<div class="alert error">'+icon('error')+t('Invoice mismatch. Expected ','Расхождение со счётом. Ожидалось ')+esc(job.rules.invoice)+t(', counted ', ', в списке ')+units(m.total)+'</div>':'';
  $('#cardCount').textContent='('+(empty?0:job.rows.length)+')';
  const ticket=++hashTicket;
  $('#revision').textContent=empty?'':'…';if(empty)return;
  digest(proofModel(job)).then(hash=>{
    if(hashTicket===ticket) $('#revision').textContent=code(hash,m.total);
  }).catch(()=>{$('#revision').textContent=t('Use HTTPS or open locally','Откройте через HTTPS или локально');});
}
function render() {
  active=Math.max(0,Math.min(active,job.rows.length-1));
  chooseBar();
  $('#rename').innerHTML=esc(job.title)+icon('edit');
  $('#demoTag').hidden=!job.demo;
  $('#expand').title=t('Blank stock breakdown','Сводка по заготовкам');
  $('#expand').setAttribute('aria-label',$('#expand').title);
  refresh(); grid(); preview();
}
function cellData(i,j) {
  const list=result.issues[i].filter(x=>x.field===job.roles[j]);
  const mixed=list.find(x=>x.indexes);
  const v=job.rows[i][j];
  return {
    style:list.some(x=>x.level==='error')?'error':list.length?'warn':'',
    html:swatch(job.roles[j],v)+(mixed?marked(v,mixed.indexes):esc(v))
  };
}
function badge(i) {
  const s=result.status[i], list=result.issues[i];
  const first=list.find(x=>x.level===s);
  return '<button aria-label="'+esc(label(first?.key||s))+'" class="badge '+s+'" data-issue="'+i+'">'+icon(s)+esc(label(first?.key||s))+(list.length>1?' +'+(list.length-1):'')+'</button>';
}
function grid() {
  const ids=idsFor(filter);
  if(offset>=ids.length) offset=Math.max(0,Math.floor((ids.length-1)/perPage)*perPage);
  const visible=ids.slice(offset,offset+perPage);
  $('#grid').classList.toggle('compact',!fullGrid && job.mode==='team' && job.roles.join()===templates.team.join());
  $('#grid').innerHTML='<thead><tr><th>#</th>'+job.roles.map((k,j)=>
    '<th class="col-'+k+'"><button data-map="'+j+'">'+esc(k==='skip'?job.headers[j]||field(k):k==='name'&&job.mode==='wrestle'?t('Surname','Фамилия'):k==='dept'&&isWork(job.mode)?t('Back text','На спине'):field(k))+icon('down')+'</button></th>').join('')+
    '<th class="flag">'+t('Status','Статус')+'</th><th></th></tr></thead><tbody>'+
    (visible.length?visible.map(i=>'<tr data-i="'+i+'" class="'+(i===active?'selected':'')+'"><td><button class="rowid" data-pick="'+i+'">'+String(i+1).padStart(2,'0')+'</button></td>'+
      job.rows[i].map((v,j)=>{
        const d=cellData(i,j), k=job.roles[j];
        return '<td class="cell col-'+k+' '+d.style+'"><div><span aria-hidden="true">'+d.html+'</span><input data-j="'+j+'" spellcheck="false" autocomplete="off" aria-label="'+esc(field(k))+' '+(i+1)+'" value="'+esc(v.replace(/[\r\n]/g,' '))+'"></div></td>';
      }).join('')+'<td class="status">'+badge(i)+'</td><td>'+tool('row','more',t('Row actions','Действия со строкой')+' '+(i+1))+'</td></tr>').join(''):
      '<tr><td class="empty" colspan="'+(job.roles.length+3)+'">'+t('No rows in this view','Нет строк в этом разделе')+'</td></tr>')+'</tbody>';
  $('#pager').innerHTML=ids.length>perPage?tool('prevPage','left',t('Previous page','Предыдущая страница'),!offset?'disabled':'')+
    (offset+1)+'–'+(offset+visible.length)+' / '+ids.length+tool('nextPage','right',t('Next page','Следующая страница'),offset+perPage>=ids.length?'disabled':''):'';
}
function preview() {
  const r=result.items[active];
  $('#stepper').innerHTML=tool('prev','left',t('Previous item','Предыдущее изделие'))+
    '<span>'+(active+1)+' / '+job.rows.length+'</span>'+tool('next','right',t('Next item','Следующее изделие'));
  if(blank())$('#stepper').innerHTML='';
  drawProduct(r);
  $$('#grid tr[data-i]').forEach(tr=>tr.classList.toggle('selected',+tr.dataset.i===active));
}
function pick(i,scroll=false) {
  active=i;
  if(scroll) {
    if(!idsFor(filter).includes(i)) {filter='all';refresh();}
    offset=Math.floor(idsFor(filter).indexOf(i)/perPage)*perPage; grid();
    const line=$('#grid tr[data-i="'+i+'"]');
    if(line) {
      const sc=$('#scroll'), rect=line.getBoundingClientRect(), b=sc.getBoundingClientRect();
      if(rect.bottom>b.bottom || rect.top<b.top+44) sc.scrollTop+=rect.top-b.top-70;
    }
  }
  preview();
}
function editIssue(i) {
  if(blank())return editRow(i);
  active=i;preview();
  const r=result.items[i], list=result.issues[i];
  show(t('Row ','Строка ')+(i+1)+' · '+(r.name||r.line1||'—'),
    (list.length?list.map((x,n)=>{
      const v=r[x.field];
      const explanations={
        code:t('Use 3 uppercase Latin letters for NOC or 3–4 for a club.','Введите 3 заглавные латинские буквы для НОК или 3–4 для клуба.'),
        angle:t('Use Red, Blue or Pair.','Укажите Красный, Синий или Пара.'),
        height:t('Check the height range and reconcile any conflicting size entries.','Уточните рост, например 170–176. Сверьте рост в составном размере и отдельном столбце.'),
        side:t('Use Front, Back or Both.','Введите Грудь, Спина или Обе.'),
        swatch:t('Unknown color. Use #RRGGBB to see the fabric or print.','Цвет не распознан. Для предпросмотра укажите #RRGGBB.'),
        contrast:t('Low simulated contrast. Check a physical sample.','Слабый контраст на экране. Проверьте образец ткани и краски.'),
        date:t('Compare with the original. A spreadsheet may have converted this value to a date.','Сверьте с оригиналом. Возможно, Excel превратил значение в дату.'),
        mixed:t('The marked letters use a different alphabet. Retype them in the correct script.','Выделенные буквы набраны в другом алфавите. Введите их заново в нужной раскладке.'),
        long:t('Characters / limit','Символов / лимит')+' · '+x.length+' / '+x.limit+(job.mode==='wrestle'&&x.field==='name'?' · '+t('UWW § 2.4.2 allows Title Case over 8 letters.','По UWW § 2.4.2 длиннее 8 букв допускается строчными с заглавной.'):''),
        zeroPair:t('NFHS and NCAA forbid 0 and 00 on the same basketball roster. Rows ','По правилам NFHS и NCAA нельзя заявлять 0 и 00 в одном составе. Строки '),
        leagueNum:t('Number falls outside the selected league rulebook (NFHS digits 0–5 or FIVB 1–20).','Номер выходит за рамки выбранного регламента лиги (NFHS цифры 0–5 или FIVB 1–20).'),
        gostStep:t('Standard GOST dual sizes pair adjacent even numbers (44-46, 48-50, 52-54, 56-58, 60-62).','Сдвоенные размеры по ГОСТ идут чётными парами с шагом 2 (44-46, 48-50, 52-54, 56-58, 60-62).'),
        duplicate:t('Same number in rows ','Одинаковый номер в строках '),
        clone:t('Matching rows ','Совпадающие строки '),
        size:t('Enter a size such as XS, M, 2XL or 140.','Укажите размер, например XS, M, 2XL или 140.'),
        qty:t('Enter a whole number from 1 to 999999.','Укажите целое число от 1 до 999999.'),
        zero:t('Confirm the number with the client before adding a zero.','Уточните номер у клиента, прежде чем вернуть ноль.'),
        badNumber:t('Use digits for a jersey number.','Укажите игровой номер цифрами.'),
        space:t('Extra spaces, line breaks or invisible characters.','Лишние пробелы, переносы или невидимые символы.'),
        case:t('Different capitalization in this column.','Регистр отличается от других строк в столбце.'),
        missing:t('Fill in the empty field.','Заполните пустое поле.')
      };
      return '<section class="finding"><strong class="'+x.level+'">'+icon(x.level)+label(x.key)+' · '+field(x.field)+'</strong>'+
        '<p class="value">'+(x.indexes?marked(v,x.indexes):esc(v))+'</p><p>'+explanations[x.key]+(x.ids?x.ids.map(k=>k+1).join(', '):'')+'</p>'+
        (x.fix!==undefined?btn('fix'+n,t('Apply ','Исправить на ')+esc(x.fix),'check','main'):'')+
        (x.token?btn('allow'+n,t('Different kits · allow number','Разные комплекты · разрешить'),'check'):'')+
        btn('cell'+n,t('Edit','Изменить'),'edit','bare')+'</section>';
    }).join(''):'<p class="ok">'+t('No issues found in this row.','Замечаний по этой строке нет.')+'</p>')+
    footer(btn('remove',t('Delete row','Удалить строку'),'trash','danger')+btn('rowedit',t('Edit row','Изменить строку'),'edit')));
  list.forEach((x,n)=>{
    bind('fix'+n,()=>{save();job.rows[i][job.roles.indexOf(x.field)]=x.fix;modal.close();render();});
    bind('allow'+n,()=>{save();job.allowed.push(x.token);modal.close();render();});
    bind('cell'+n,()=>editRow(i,x.field));
  });
  bind('remove',()=>{
    if(job.rows.length===1){toast(t('Keep at least one row.','Нужна хотя бы одна строка.'));return;}
    modal.close();save();job.rows.splice(i,1);active=Math.min(i,job.rows.length-1);render();
  });
  bind('rowedit',()=>editRow(i));
}
function editRow(i,focus) {
  show(t('Edit row ','Изменить строку ')+(i+1),'<div class="formpair">'+job.rows[i].map((v,j)=>
    '<label>'+esc(job.roles[j]==='skip'?job.headers[j]||field('skip'):field(job.roles[j]))+'<textarea rows="2" data-value="'+j+'">'+esc(v)+'</textarea></label>').join('')+'</div>'+
    footer(btn('update',t('Save changes','Сохранить'),'check','main')));
  if(focus) modal.querySelector('[data-value="'+job.roles.indexOf(focus)+'"]').focus();
  bind('update',()=>{save();job.rows[i]=$$('[data-value]').map(el=>el.value); modal.close();render();});
}
function rules(rename=false) {
  const d=job.rules;
  const number=(key,txt)=>'<label>'+txt+'<input type="number" min="1" step="1" id="'+key+'" value="'+esc(d[key])+'"></label>';
  show(t('Order & check rules','Заказ и правила проверки'),
    '<div class="formpair"><label>'+t('Order name','Название заказа')+'<input id="order" maxlength="140" value="'+esc(job.title)+'"></label>'+selectMode(job.mode)+
    number('small',t('4XS–XS · characters','4XS–XS · символов'))+number('adult',t('Adult · characters','Взрослые · символов'))+
    number('plate',t('Engraving · per line','Гравировка · на строку'))+number('invoice',t('Invoice qty · optional','По счёту · необязательно'))+'</div>'+
    '<p class="fine">'+t('Limits flag long text. Check actual print width with your production font.','Лимиты отмечают длинные строки. Проверьте ширину в макете с производственным шрифтом.')+'</p>'+
    (['team','tank','hockey'].includes(job.mode)?'<label>'+t('League number rules','Регламент номеров лиги')+'<select id="league">'+
       [['',t('Open (any digits)','Свободный (любые цифры)')],['nfhs',t('NFHS Basketball (digits 0–5, no 0+00)','Баскетбол NFHS (цифры 0–5, без 0+00)')],['fivb',t('FIVB Volleyball (1–20)','Волейбол FIVB (1–20)')]].map(([k,v])=>option(k,v,d.league||'')).join('')+'</select></label>':'')+
    (newModes.includes(job.mode)?'<label>'+t('Print side for all rows','Сторона нанесения для всего заказа')+'<select id="printSide">'+
       [['',t('Keep current settings','Оставить как есть')],['FB',t('Both','Обе')],['B',t('Back','Спина')],['F',t('Front','Грудь')]].map(([k,v])=>option(k,v,'')).join('')+'</select></label>':'')+
    (job.allowed.length?'<label class="row"><input type="checkbox" id="resetAllowed">'+t('Recheck allowed numbers','Проверить разрешённые дубли заново')+'</label>':'')+
    footer(btn('apply',t('Save rules','Сохранить'),'check','main')));
  if(rename) $('#order').select();
  bind('apply',()=>{
    const next={};
    for(const k of ['small','adult','plate','invoice']) {
      const el=$('#'+k);
      if(!(k==='invoice' && !el.value) && !(Number.isSafeInteger(+el.value)&&+el.value>0)) {el.focus();return;}
      next[k]=el.value===''?'':+el.value;
    }
    if($('#league')?.value) next.league=$('#league').value;
    if(!trim($('#order').value)) {$('#order').focus();return;}
    const update={...job,title:trim($('#order').value),rules:next,mode:$('#mode').value,allowed:$('#resetAllowed')?.checked?[]:job.allowed};
    if(update.mode!==job.mode) {modal.close();return changeMode(update.mode,update);}
    const f=$('#printSide')?.value;
    if(f&&!blank()){
      if(!job.roles.includes('side')&&job.roles.length>=MAX_COLS)return toast(t('Column limit','Достигнут лимит столбцов'));
      update.roles=job.roles.slice();
      if(!update.roles.includes('side'))update.roles.push('side');
      update.rows=job.rows.map(a=>{const row=a.slice();row[update.roles.indexOf('side')]=f;return row;});
    }
    save();job=update;job.demo=false;modal.close();render();
  });
}
function normalizeDialog() {
  show(t('Normalize text','Очистка текста'),'<p>'+t('Trim whitespace and remove hidden line breaks in mapped cells. Case changes apply to names, departments and engraving lines only. Review the result before printing.','Уберём лишние пробелы и скрытые переносы в выбранных столбцах. Регистр изменится только у имён, отделов и строк гравировки. Проверьте результат перед печатью.')+'</p>'+
    '<div class="stack">'+btn('space',t('Trim spaces only','Только пробелы'))+btn('upper',t('UPPERCASE','ВЕРХНИЙ РЕГИСТР'))+btn('title',t('Title Case','С Заглавной Буквы'))+'</div>');
  for(const type of ['space','upper','title']) bind(type,()=>{
    save();
    job.rows=job.rows.map(row=>row.map((v,j)=>job.roles[j]==='skip'?v:normalize(v,['name','dept','line1','line2','line3'].includes(job.roles[j])?type:'space')));
    modal.close();render();
  });
}


function mapping(raw=null,focus=null,source=job,title='') {
  const auto=raw?mapHeaders(raw[0]):source.roles;
  const hasHeader=raw && raw.length>1 && auto.some(k=>k!=='skip');
  const mode=raw && hasHeader?(auto.includes('corner')||auto.includes('noc')?'wrestle':auto.includes('height')?(isWork(source.mode)?source.mode:'jacket'):auto.includes('line1')?'plate':newModes.includes(source.mode)?source.mode:auto.includes('number')||auto.includes('team')?'team':auto.includes('dept')||auto.includes('fit')||auto.includes('color')?'hoodie':auto.includes('size') && source.mode==='plate'?'team':source.mode):source.mode;
  let roles=auto.slice();
  const width=roles.length;
  show(t('Map columns','Назначение столбцов'),
    '<div class="formpair">'+selectMode(mode)+(raw?'<label>'+t('Order name','Название заказа')+'<input id="order" maxlength="140" value="'+esc(title)+'"></label>':'')+'</div>'+
    (raw?'<label class="row"><input type="checkbox" id="headers" '+(hasHeader?'checked':'')+'>'+t('First row contains headers','Первая строка содержит заголовки')+'</label>':'')+
    '<p class="fine">'+t('Ignored columns stay out of client links and approval sheets. With no quantity column, each row counts as one.','Пропущенные столбцы не попадут в ссылку и печатный лист. Без столбца количества каждая строка считается одной единицей.')+'</p>'+
    '<div id="maps"></div><p class="error" id="mappingError" role="alert"></p>'+
    footer(btn('mapSave',t('Check roster','Проверить тираж'),'check','main')));
  function draw(reset=false) {
    const h=raw?$('#headers').checked:false, m=$('#mode').value;
    if(raw && reset) roles=h?auto.slice():raw[0].map((_,j)=>templates[m][j]||'skip');
    if(raw && !h && m==='team') {
      if(width===2) roles=['name','size'];
      if(width===4 && raw.every(row=>validQty(row[3]))) roles=['name','number','size','qty'];
    }
    if(m==='plate' && !roles.includes('line1')) roles=roles.map(k=>k==='name'?'line1':k);
    if(m!=='plate' && !roles.includes('name')) roles=roles.map(k=>k==='line1'?'name':k);
    $('#maps').innerHTML=roles.map((k,j)=>{
      const colTitle=raw?(h?raw[0][j]:'#'+(j+1)):(source.headers[j]||field(source.roles[j]));
      const sample=(raw?raw[h?1:0]:source.rows[0])?.[j]||'—';
      return '<label class="map"><span>'+esc(colTitle)+'<small>'+esc(sample.slice(0,70))+'</small></span><select data-col="'+j+'">'+
       Object.keys(fields).map(f=>option(f,field(f),k)).join('')+'</select></label>';
    }).join('');
    $$('[data-col]').forEach(el=>el.onchange=()=>{roles[+el.dataset.col]=el.value;});
  }
  draw(!!raw);
  if(raw) $('#headers').onchange=()=>draw(true);
  $('#mode').onchange=()=>draw(!!raw && !$('#headers').checked);
  if(focus!=null) $('[data-col="'+focus+'"]').focus();
  bind('mapSave',()=>{
    const mode=$('#mode').value, h=raw && $('#headers').checked;
    const cols=roles.filter(k=>k!=='skip'), need=mode==='plate'?['line1']:mode==='wrestle'?['name','size','noc','corner']:['name','size'];
    const rows=raw?(h?raw.slice(1):raw):source.rows;
    const fail=s=>$('#mappingError').textContent=s;
    if(!rows.length) return fail(t('No items below the header.','Под заголовком нет данных.'));
    if(rows.length>MAX_ROWS) return fail(t('Limit: 5,000 rows.','Лимит — 5 000 строк.'));
    if(new Set(cols).size!==cols.length) return fail(t('Assign each role only once.','Каждую роль можно выбрать только один раз.'));
    if(!need.every(k=>cols.includes(k))) return fail(t('Required columns: ','Обязательные поля: ')+need.map(field).join(', '));
    const next={...source,mode,roles,rows,allowed:[],demo:false};
    if(raw) {
      next.hiddenKeys=[];next.demo=false;next.headers=h?raw[0]:roles.map((_,j)=>'#'+(j+1));
      next.title=trim($('#order').value)||t('New order','Новый заказ');next.rules={...(mode===source.mode?source.rules:defaultLimits(mode)),invoice:''};
      replaceJob(next);
    } else {save();job=next;filter='all';render();}
    modal.close();
  });
}
function importText(s,title) {
  try {
    if(utf8.encode(s).length>MAX_BYTES) throw Error('limits');
    mapping(parseCSV(s),null,job,title||t('New order','Новый заказ'));
  } catch(e) {
    const messages={quotes:t('Unbalanced or misplaced quotes. Check the source file.','Проверьте кавычки в исходной таблице.'),limits:t('Limit: 5 MB, 5,000 items and 50 columns.','Лимит — 5 МБ, 5 000 строк и 50 столбцов.'),empty:t('No data found.','Нет данных.')};
    const msg=messages[e.message]||t('Cannot read this table.','Не удалось прочитать таблицу.');
    if(modal.open && $('#pasteError')) $('#pasteError').textContent=msg;
    else show(t('Import','Импорт'),'<p>'+msg+'</p>');
  }
}
async function importFile(f) {
  if(!f) return;
  if(!/\.(csv|tsv)$/i.test(f.name) || f.size>MAX_BYTES) return toast(t('Choose a CSV or TSV up to 5 MB.','Выберите CSV или TSV до 5 МБ.'));
  try {importText(decodeBytes(new Uint8Array(await f.arrayBuffer())),f.name.replace(/\.\w+$/,''));}
  catch {toast(t('Could not open the file.','Не удалось открыть файл.'));}
}
function pasteDialog() {
  show(t('Paste data','Вставить данные'),'<p>'+t('Copy a range from Excel or Google Sheets, including the headers if available.','Скопируйте диапазон из Excel или Google Таблиц вместе с заголовками, если они есть.')+'</p>'+
    '<textarea id="pasted" autofocus rows="8" placeholder="Ctrl + V / ⌘ + V"></textarea><p class="error" id="pasteError" role="alert"></p>'+
    footer(btn('parse',t('Map columns','Назначить столбцы'),'right','main')));
  $('#pasted').focus();bind('parse',()=>importText($('#pasted').value));
}
function exportCSV() {
  // Escape formula-like values when the CSV is opened by spreadsheet software.
  const quote=v=>'"'+(/^\s*[=+@-]/.test(v)?"'":'')+v.replace(/"/g,'""')+'"';
  const headers=job.roles.map((k,j)=>k==='skip'?job.headers[j]||field(k):field(k));
  const csv=[headers,...job.rows].map(row=>row.map(quote).join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
  a.download=job.title.replace(/[^\p{L}\d_-]+/gu,'-')+'-checked.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  toast(t('Import number fields as text in Excel to keep leading zeros.','Чтобы сохранить нули, импортируйте в Excel столбец номеров как текст.'));
}
function gallery(start=0) {
  const end=Math.min(start+60,job.rows.length);
  show(job.title+' · '+units(result.layout.total),'<p class="fine">'+t('Text proofs only. Confirm garment colors, type and placement against the final artwork.','Карточки для сверки текста. Согласуйте цвета изделия, шрифт и расположение по итоговому макету.')+'</p>'+
    '<div class="cards">'+result.items.slice(start,end).map((r,n)=>card(job.mode,r,start+n)).join('')+'</div>'+
    footer((start?btn('previous',t('Previous','Назад'),'left'):'')+(end<job.rows.length?btn('more',t('Next','Далее'),'right'):'')+btn('close',t('Done','Готово'),'check','main')),true);
  bind('previous',()=>gallery(start-60));bind('more',()=>gallery(end));
}
async function createSheet() {
  const model=proofModel(job), m=result.layout;
  const revision=code(await digest(model),m.total);
  const paper=$('#paper');
  paper.innerHTML='<header><div><b>ProofRoster · '+t('Client sign-off','Лист согласования')+'</b><h1>'+esc(model[1])+'</h1></div><div><b>'+revision+'</b><p>'+modeName(model[0])+' · '+units(m.total)+'</p></div></header>'+
    stockTable(m)+'<p>'+t('Check every inscription, size and quantity. Images are schematic.','Сверьте надписи, размеры и количество. Изображения условные.')+'</p>'+
    '<div class="cards">'+model[3].map((r,i)=>card(model[0],asRecord(model[2],r),i)).join('')+'</div>'+
    '<div class="sign"><b>'+t('Approved for production','Тираж утверждён в производство')+' · '+revision+'</b><div>'+t('Client name','Заказчик')+' ____________________ &nbsp; '+t('Signature','Подпись')+' ______________ &nbsp; '+t('Date','Дата')+' ____________</div>'+
    '<small>'+t('Checked with ProofRoster','Проверено в ProofRoster')+' · '+BASE_URL.replace('https://','')+'/</small></div>';
  if(modal.open) modal.close();
  window.print();
}
const privacy=()=>t('Anyone with this link can read the roster. Share it only with the intended reviewer.','По ссылке можно прочитать весь тираж. Передайте её только ответственному за согласование.');
async function sendLink() {
  const url=await makeLink(proofModel(job),lang);
  const local=location.protocol==='file:';
  const testHref=new URL(rootPrefix+'proof/index.html',location.href).href+url.slice(url.indexOf('#'));
  show(t('Client proof link','Ссылка для клиента'),'<p>'+privacy()+'</p><textarea rows="3" id="url" readonly>'+esc(url)+'</textarea>'+
    (local?'<p class="fine">'+t('The public link works after deployment. Preview this copy locally below.','Публичная ссылка заработает после выкладки сайта. Ниже можно открыть локальную копию.')+'</p>':'')+
    footer('<a class="btn" href="'+esc(testHref)+'" target="_blank" rel="noopener noreferrer">'+icon('eye')+t('Preview','Открыть')+'</a>'+btn('recopy',t('Copy link','Скопировать'),'copy','main')));
  const copy=()=>copyText(url,t('Proof link copied','Ссылка скопирована'));
  bind('recopy',copy);if(!local)await copy();
}
async function deliver(type,confirmed=false) {
  const errors=idsFor('error').length, warns=idsFor('warn').length;
  if(blank()||result.layout.invalid || result.mismatch) {
    show(t('Check quantities first','Сверьте количество'),'<p>'+t('Check quantities, stock fields and invoice total before review.','Заполните заказ и сверьте количество, размер, рост и угол со счётом до согласования.')+'</p>'+footer(btn('close',t('Back to roster','К списку'))));
    return;
  }
  if(result.issues.some(issues=>issues.some(x=>['angle','side'].includes(x.key)))){
    toast(t('Correct corner and print side first.','Проверьте угол и сторону нанесения.'));return;
  }
  if(!confirmed && (errors || warns)) {
    show(t('Review flagged rows','Проверьте отмеченные строки'),'<p>'+label('error')+' · '+errors+' &nbsp; '+label('warn')+' · '+warns+'</p><p>'+
      t('The proof will include the current text exactly as shown. Resolve issues first, or continue if these values are intentional.','В карточки попадут текущие значения. Исправьте ошибки или продолжите, если данные указаны верно.')+'</p>'+
      (type==='link'?'<p class="fine">'+privacy()+'</p>':'')+footer(btn('close',t('Go back','Назад'))+btn('continue',type==='link'?t('Copy proof link','Скопировать ссылку'):t('Print / PDF','Печать / PDF'),type==='link'?'link':'printer','main')));
    bind('continue',()=>deliver(type,true));return;
  }
  try {
    if(type==='link') await sendLink();
    else await createSheet();
  } catch(e) {
    if(e.message==='pdf') {
      show(t('Use an approval sheet','Используйте лист согласования'),'<p>'+t('This order exceeds 50 rows or the safe link length. Choose Save as PDF in the print dialog.','Больше 50 строк или ссылка слишком длинная. Выберите «Сохранить как PDF» в окне печати.')+'</p>'+footer(btn('toPrint',t('Print / PDF','Печать / PDF'),'printer','main')));
      bind('toPrint',()=>deliver('pdf',true));
    } else show(t('Cannot prepare proof','Не удалось подготовить карточки'),'<p>'+t('Use the local files or an HTTPS page in a recent browser.','Откройте локальные файлы или HTTPS-страницу в современном браузере.')+'</p>');
  }
}
function workspace() {
  // In-page navigation must not reload a local, unsaved order.
  $$('a[data-local]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const url=new URL(a.href);
    if(url.pathname!==location.pathname && url.pathname!==new URL('./index.html',location.href).pathname) return;
    e.preventDefault();
    if(url.hash==='#pricing') $('#pricing').scrollIntoView();
    else window.scrollTo(0,0);
  }));
  $('#grid').addEventListener('focusin',e=>{
    const tr=e.target.closest('tr[data-i]');
    if(!tr || +tr.dataset.i>=job.rows.length) return;
    if(e.target.matches('input')) e.target.dataset.started='';
    pick(+tr.dataset.i);
  });
  $('#grid').addEventListener('input',e=>{
    const input=e.target, tr=input.closest('tr'), i=+tr.dataset.i, j=+input.dataset.j;
    if(!input.dataset.started) {save();input.dataset.started='1';}
    job.rows[i][j]=input.value;
    refresh();preview();
    for(const line of $$('#grid tr[data-i]')) {
      const n=+line.dataset.i;
      line.querySelector('.status').innerHTML=badge(n);
      line.querySelectorAll('td.cell').forEach((td,k)=>{
        const d=cellData(n,k);td.className='cell col-'+job.roles[k]+' '+d.style;
        td.querySelector('span').innerHTML=d.html;
      });
    }
  });
  $('#grid').addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229)return; // Enter may confirm an IME candidate.
    if(e.key==='Enter' && e.target.matches('input')) {
      const row=e.target.closest('tr').nextElementSibling;
      if(filter!=='all') {e.target.blur();grid();}
      else if(row) row.querySelector('input[data-j="'+e.target.dataset.j+'"]').focus();
      else e.target.blur();
    }
  });
  $('#grid').addEventListener('focusout',e=>{
    if(filter!=='all' && e.target.dataset.started && result.status[+e.target.closest('tr').dataset.i]!==filter)
      setTimeout(()=>{if(!$('#grid').contains(document.activeElement)) grid();},160);
  });
  $('#desk').addEventListener('click',e=>{
    const target=e.target.closest('button');
    if(!target) return;
    const d=target.dataset;
    if(d.filter) {
      filter=d.filter;offset=0;refresh();
      const filtered=idsFor(filter);
      if(filtered.length && !filtered.slice(0,perPage).includes(active)) active=filtered[0];
      grid();preview();$('#scroll').scrollTop=0;
    }
    if(d.map!=null) mapping(null,+d.map);
    if(d.issue!=null) editIssue(+d.issue);
    if(d.pick!=null) pick(+d.pick);
    const handler={
      undo,morecols:()=>{fullGrid=!fullGrid;refresh();grid();$('#scroll').scrollLeft=0;},normalize:normalizeDialog,mapping:()=>mapping(),row:()=>editIssue(+target.closest('tr').dataset.i),
      prev:()=>pick((active+job.rows.length-1)%job.rows.length,true),next:()=>pick((active+1)%job.rows.length,true),
      prevPage:()=>{offset-=perPage;grid();$('#scroll').scrollTop=0;},
      nextPage:()=>{offset+=perPage;grid();$('#scroll').scrollTop=0;}
    }[d.act];
    if(handler) handler();
  });
  $('#add').onclick=()=>{
    if(job.rows.length>=MAX_ROWS) return toast(t('Row limit reached.','Достигнут лимит строк.'));
    save();job.rows.push(job.roles.map(k=>k==='qty'?'1':''));
    active=job.rows.length-1;filter='all';offset=Math.floor(active/perPage)*perPage;
    render();$('#scroll').scrollTop=$('#scroll').scrollHeight;
    $('#grid .selected input').focus();
  };
  $('#rules').onclick=()=>rules();$('#rename').onclick=()=>rules(true);
  $('#gallery').onclick=()=>gallery();
  $('#expand').onclick=()=>show(t('Blank stock breakdown','Сводка по заготовкам'),stockTable(result.layout)+'<p>'+units(result.layout.total)+'</p>',true);
  $('#export').onclick=exportCSV;
  $('#print').onclick=()=>deliver('pdf');$('#share').onclick=()=>deliver('link');
  $('#samples').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.mode)return changeMode(b.dataset.mode);
    openPicker(b.id==='showDemos');
  };
  $('#fresh').onclick=()=>startBlank();
  $('#views').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.face)side=b.dataset.face;
    if(b.dataset.angle)angle=b.dataset.angle;
    preview();
  };
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229)return; // Enter may confirm an IME candidate.
    if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&(e.code==='KeyZ'||e.key==='z')&&!modal.open&&
      (!e.target.matches('input,textarea')||blank())){e.preventDefault();undo();}
  });
  $('#paste').onclick=pasteDialog;$('#import').onclick=()=>$('#file').click();
  $('#file').onchange=e=>{importFile(e.target.files[0]);e.target.value='';};
  document.addEventListener('paste',e=>{
    if(modal.open) return;
    const v=e.clipboardData.getData('text/plain');
    if(e.target.matches?.('input,textarea') && !/[\t\n]/.test(v.trim())) return;
    if(v){e.preventDefault();importText(v);}
  });
  document.addEventListener('dragover',e=>{e.preventDefault();if(!modal.open) $('#drop').hidden=false;});
  document.addEventListener('dragleave',e=>{if(!e.relatedTarget) $('#drop').hidden=true;});
  document.addEventListener('drop',e=>{e.preventDefault();$('#drop').hidden=true;if(!modal.open) importFile(e.dataTransfer.files[0]);});
  window.addEventListener('afterprint',()=>$('#paper').replaceChildren());
  render();
}


// Client-only review. Decisions are kept in memory for this tab.
let review=null, reviewError=false, reviewSeq=0;
async function loadReview() {
  const seq=++reviewSeq;
  review=null;reviewError=false;
  renderReview();
  if(!location.hash) return;
  try {
    const {language:linkLang,model,hash}=await readLink(location.hash);
    if(seq!==reviewSeq) return;
    if(!knownLang(langParam())) {lang=linkLang;language();}
    const [mode,title,roles,rows]=model;
    const items=rows.map(r=>asRecord(roles,r)), layout=matrix(items,mode);
    review={items,title,mode,layout,revision:code(hash,layout.total),states:items.map(()=>({ok:false,edit:false,comment:''}))};
  } catch {if(seq!==reviewSeq) return;reviewError=true;}
  renderReview();
}
function reply() {
  const {title,layout,revision,states,items}=review;
  const revisions=states.flatMap((s,i)=>s.edit?['#'+(i+1)+' · '+trim(items[i].name||items[i].line1)+
    (items[i].number?' №'+trim(items[i].number):'')+' — '+trim(s.comment)]:[]);
  const sizes=layout.counts.filter(([k])=>k!=='—').map(([k,v])=>k+': '+v).join(', ');
  return [(revisions.length?t('Changes requested. Do not print.','Нужны правки. Не печатать.'):t('Approved for production.','Тираж утверждён в печать.')),
    t('Order: ','Заказ: ')+title+' · '+units(layout.total)+(sizes?' ('+sizes+')':''),
    t('Revision: ','Код ревизии списка: ')+revision,...revisions].join('\n');
}
function decision(i) {
  const s=review.states[i];
  return '<div class="decision"><label class="row"><input type="checkbox" data-ok="'+i+'" '+(s.ok?'checked':'')+'>'+t('Checked','Проверено')+'</label>'+
    '<button class="textbtn" data-change="'+i+'" aria-pressed="'+s.edit+'">'+icon(s.edit?'close':'edit')+
    (s.edit?t('Cancel edit','Отменить'):t('Needs edit','Нужна правка'))+'</button></div>'+
    '<textarea rows="3" maxlength="600" aria-label="'+t('Correction','Правка')+' '+(i+1)+'" data-note="'+i+'" placeholder="'+t('What should change?','Что исправить?')+'" '+(s.edit?'':'hidden')+'>'+esc(s.comment)+'</textarea>';
}
function reviewProgress() {
  const {states}=review;
  const done=states.filter(s=>s.ok || s.edit && trim(s.comment)).length, changes=states.some(s=>s.edit);
  $('#progress').textContent=done+' / '+states.length+' '+t('reviewed','проверено');
  $('#meter').value=done;
  $('#answer').disabled=done!==states.length;
  $('#answer').textContent=changes?t('Copy corrections','Скопировать правки'):t('Copy approval','Скопировать подтверждение');
  if($('#send')) $('#send').disabled=done!==states.length;
  $('#reply').hidden=done!==states.length;
  $('#reply').textContent=done===states.length?reply():'';
}
function renderReview() {
  const main=$('#review');
  if(!review) {
    const bad=reviewError;
    main.innerHTML='<div class="panel info"><h1>'+t('Client proof review','Согласование тиража')+'</h1><p>'+
      (bad?t('This proof link is incomplete or invalid. Request a fresh link or PDF from the shop.','Ссылка неполная или повреждена. Попросите цех прислать новую ссылку или PDF.'):
        location.hash?t('Opening proof…','Открываем тираж…'):t('Open the complete link from your print shop, including everything after #.','Откройте полную ссылку от цеха, включая часть после #.'))+
      '</p><a class="btn" href="'+studioRelHref(lang)+'">ProofRoster</a></div>';
    return;
  }
  const {items,title,revision,layout,mode}=review;
  main.innerHTML='<section class="panel info"><b class="stamp">'+revision+'</b><h1>'+esc(title)+'</h1><h2>'+modeName(mode)+' · '+units(layout.total)+'</h2><p>'+
    t('Check each item or request an edit with a comment. Use the text and size labels for approval. Illustrations show approximate placement only.','Отметьте каждую проверенную позицию или укажите правку в комментарии. Сверяйте текст и размеры по подписям. Изображения схематичные.')+'</p>'+
    stockTable(layout)+'</section><div class="cards">'+items.map((r,i)=>card(mode,r,i,decision(i))).join('')+'</div>'+
    '<pre id="reply" hidden></pre><div class="answerbar panel"><div><b id="progress" aria-live="polite"></b><progress id="meter" max="'+items.length+'"></progress></div><div class="row">'+
    '<button id="answer" class="btn main" disabled></button>'+(navigator.share?'<button id="send" class="btn" disabled aria-label="'+t('Share','Отправить')+'">'+icon('send')+'</button>':'')+'</div></div>'+
    '<p class="fine">'+t('Send the copied reply to the shop. Closing this tab clears your decisions.','Передайте скопированный ответ в цех. При закрытии вкладки отметки пропадут.')+'</p>';
  const rerender=i=>{
    const body=$$('.carddata')[i];
    body.querySelector('.decision').remove();body.querySelector('textarea').remove();
    body.insertAdjacentHTML('beforeend',decision(i));reviewProgress();
  };
  main.onchange=e=>{
    if(e.target.dataset.ok===undefined) return;
    const i=+e.target.dataset.ok,s=review.states[i];
    s.ok=e.target.checked;s.edit=false;rerender(i);
  };
  main.onclick=e=>{
    const b=e.target.closest('[data-change]');if(!b)return;
    const i=+b.dataset.change,s=review.states[i];s.edit=!s.edit;s.ok=false;rerender(i);
    if(s.edit) $('[data-note="'+i+'"]').focus();
  };
  main.oninput=e=>{
    if(e.target.dataset.note===undefined)return;
    review.states[+e.target.dataset.note].comment=e.target.value;reviewProgress();
  };
  $('#answer').onclick=()=>copyText(reply(),t('Reply copied. Send it to your print shop.','Ответ скопирован. Отправьте его в цех.'));
  if($('#send')) $('#send').onclick=async()=>{
    try{await navigator.share({text:reply()});}catch(e){if(e.name!=='AbortError') $('#answer').click();}
  };
  reviewProgress();
}
if(page==='app') workspace();
if(page==='proof') {window.addEventListener('hashchange',loadReview);loadReview();}
})();
