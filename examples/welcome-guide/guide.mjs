// The built-in guide: the common questions a newcomer asks, answered at once, without a model. This text is also all
// the model is given as its knowledge, so there is one copy of each fact. The facts are the live site's
// (check-guide.mjs tells when a page no longer says them). Button names are the ones the meeting page shows in that
// language. Each answer fits one chat message.

export const LANGS = ['en', 'de', 'es', 'ru', 'zh'];
export const MAX_ANSWER = 320;

// Patterns run on a normalised line: lower case, no bot name, no greeting, no accents (and ё as е). Earlier topics win.
export const TOPICS = [
  {
    id: 'bot',
    a: {
      en: "Yes, I'm a bot: a program, not a person. Ask me about GifOS here in chat.",
      de: 'Ja, ich bin ein Bot: ein Programm, kein Mensch. Frag mich hier im Chat zu GifOS.',
      es: 'Sí, soy un bot: un programa, no una persona. Pregúntame sobre GifOS aquí en el chat.',
      ru: 'Да, я бот: программа, а не человек. Спрашивайте меня о GifOS здесь, в чате.',
      zh: '是的，我是机器人：一个程序，不是真人。关于 GifOS 的问题，直接在聊天里问我就好。',
    },
    q: {
      en: [/^(are|r) (you|u) (a |an )?(real( person)?|bot|robot|human|person|ai|machine)\b/, /^is this a (bot|robot)\b/, /^who are (you|u)$/],
      de: [/^bist du (ein(e)? )?(bot|roboter|mensch|echt|ki)\b/],
      es: [/^(eres|es usted) (un |una )?(bot|robot|persona|humano|real|ia)\b/],
      ru: [/^(ты|вы) (бот|робот|человек|настоящ|живой)/],
      zh: [/^你是(机器人|真人|人吗|ai)/],
    },
    k: /\b(bot|robot|roboter)\b|бот|机器人/,
  },
  {
    id: 'who',
    a: {
      en: 'GifOS is made by Crowd Concepts, Inc., in California, USA, and it is open source. Questions: support@gifos.app',
      de: 'GifOS wird von Crowd Concepts, Inc. in Kalifornien (USA) entwickelt und ist Open Source. Fragen: support@gifos.app',
      es: 'GifOS es obra de Crowd Concepts, Inc., en California (EE. UU.), y es de código abierto. Preguntas: support@gifos.app',
      ru: 'GifOS делает компания Crowd Concepts, Inc. (Калифорния, США), код открыт. Вопросы: support@gifos.app',
      zh: 'GifOS 由美国加利福尼亚州的 Crowd Concepts, Inc. 开发，代码开源。问题请发到 support@gifos.app',
    },
    q: {
      en: [/^who (made|makes|built|created|runs|owns|develops|is behind)\b.*(gifos|this|it)\b/, /^who('s| is) behind\b/, /^(what|which) company\b/, /\bopen.?source\b/],
      de: [/^wer (hat|steckt|macht|betreibt|entwickelt)\b.*(gifos|das|dies|hinter)/, /^von wem ist\b/, /^welche firma\b/],
      es: [/^quien(es)? (hizo|hace|creo|desarrolla|esta detras|hay detras|es el creador)/, /^de quien es\b/, /^que empresa\b/],
      ru: [/^кто (сделал|делает|создал|разработал|разрабатывает|стоит за|владеет|автор)/, /^чей это\b/, /^(какая|что за) компани/],
      zh: [/谁(做|开发|创建|创造|运营)/, /哪(家|个)公司/],
    },
    k: /\b(company|made|owner|firma|empresa)\b|компани|公司|开发/,
  },
  {
    id: 'translate',
    a: {
      en: 'GifOS can translate into English only: install Whisper, then tick "Translate everything to English" in Settings, and your captions and transcript show English. It happens on your own device.',
      de: 'GifOS übersetzt nur ins Englische: Installiere Whisper und hake in den Einstellungen „Alles ins Englische übersetzen“ an, dann zeigen deine Untertitel und dein Transkript Englisch. Das passiert auf deinem eigenen Gerät.',
      es: 'GifOS solo traduce al inglés: instala Whisper y marca «Traducir todo al inglés» en Ajustes; tus subtítulos y tu transcripción saldrán en inglés. Todo ocurre en tu propio dispositivo.',
      ru: 'GifOS переводит только на английский: установите Whisper и включите в настройках «Переводить всё на английский» — субтитры и расшифровка будут на английском. Всё происходит на вашем устройстве.',
      zh: 'GifOS 目前只能翻译成英文：安装 Whisper，然后在“设置”里勾选“全部翻译成英文”，你的字幕和文字记录就显示英文。翻译在你自己的设备上完成。',
    },
    q: {
      en: [/\btranslat(e|es|ed|ion|or|ing)\b/],
      de: [/(uebersetz|ubersetz|dolmetsch)/],
      es: [/(traduc|traduz)/],
      ru: [/(перевод(ит|ить|чик)?( |$)|переведет|перевести)/],
      zh: [/翻译/],
    },
    k: /translat|uebersetz|traduc|перевод|翻译/,
  },
  {
    id: 'record',
    a: {
      en: 'Anyone can record on their own device (Alt+R). Alt+K shows captions and Alt+T the transcript, which you can download. The chat is gone when everyone leaves.',
      de: 'Jeder kann auf dem eigenen Gerät aufnehmen (Alt+R). Alt+K zeigt Untertitel, Alt+T das Transkript zum Herunterladen. Der Chat ist weg, wenn alle gegangen sind.',
      es: 'Cualquiera puede grabar en su propio dispositivo (Alt+R). Alt+K muestra subtítulos y Alt+T la transcripción, que puedes descargar. El chat desaparece cuando todos se van.',
      ru: 'Любой участник может записывать на своё устройство (Alt+R). Alt+K — субтитры, Alt+T — расшифровка, её можно скачать. Чат исчезает, когда все уходят.',
      zh: '任何人都可以在自己的设备上录制（Alt+R）。Alt+K 显示字幕，Alt+T 打开可下载的文字记录。所有人离开后，聊天内容即消失。',
    },
    q: {
      en: [/^(can|how)\b.*\b(record|recording|transcript|captions|subtitles)\b/, /^(is|are) (there|this|it|the (meeting|call))\b.*\b(recorded|recording|captions|transcript|subtitles)\b/],
      de: [/^(kann|wie|wird|gibt)\b.*(aufnehm|aufnahme|aufgezeichnet|transkript|untertitel|mitschnitt)/],
      es: [/^(puedo|como|se|hay)\b.*(grab|transcripcion|subtitulos)/],
      ru: [/^(можно|как|есть|ведется|записывается)\b.*(запис|расшифровк|субтитр)/, /(встреч|звонок).*записыва/],
      zh: [/(录(制|音|像|屏)|字幕|文字记录)/],
    },
    k: /record|transcript|caption|aufnahme|untertitel|grabar|subtitul|запис|субтитр|录|字幕/,
  },
  {
    id: 'screen',
    a: {
      en: 'Press Share screen in the bottom bar (under More on a narrow screen) or Alt+S, then pick a tab, window or screen. In a hosted meeting the host may need to allow it. Most phone browsers cannot share a screen.',
      de: 'Drücke unten auf Bildschirm (auf schmalen Displays unter Mehr) oder Alt+S und wähle Tab, Fenster oder Bildschirm. In geleiteten Besprechungen muss die Leitung es eventuell erlauben. Die meisten Handy-Browser können das nicht.',
      es: 'Pulsa Pantalla en la barra inferior (en pantallas estrechas, en Más) o Alt+S y elige pestaña, ventana o pantalla. En reuniones con anfitrión, puede que deba permitirlo. La mayoría de navegadores móviles no pueden.',
      ru: 'Нажмите «Показать экран» внизу (на узком экране — в «Ещё») или Alt+S и выберите вкладку, окно или экран. Во встрече с ведущим может понадобиться его разрешение. Большинство мобильных браузеров это не умеют.',
      zh: '点底部栏的“共享屏幕”（窄屏时在“更多”里），或按 Alt+S，然后选择标签页、窗口或整个屏幕。有主持人的会议可能需要主持人允许。多数手机浏览器不支持屏幕共享。',
    },
    q: {
      en: [/\b(share|sharing|show)\b.*\bscreen\b/, /\bscreen ?shar(e|ing)\b/],
      de: [/bildschirm.*(teilen|freigeben|zeigen|uebertragen)/, /(teile|teilt|teilen).*bildschirm/, /bildschirmfreigabe/],
      es: [/(compart|mostr|muestr).*pantalla/],
      ru: [/(показ|демонстр|расшар|подел).*экран/],
      zh: [/(共享|分享|投)(一下|我的|自己的)?屏幕/, /屏幕(共享|分享)/],
    },
    k: /screen|bildschirm|pantalla|экран|屏幕/,
  },
  {
    id: 'password',
    a: {
      en: 'Alt+L opens Room password. In an open meeting everyone inside can set it; in a hosted meeting the host does. A host password is shown once and never stored, so it cannot be recovered. Never type a password into the chat.',
      de: 'Alt+L öffnet das Raum-Passwort. In offenen Besprechungen kann jeder drinnen es setzen, in geleiteten die Leitung. Ein Leitungs-Passwort wird nur einmal gezeigt, nie gespeichert und ist nicht wiederherstellbar. Nie im Chat posten.',
      es: 'Alt+L abre Contraseña de la sala. En una reunión abierta puede ponerla cualquiera que esté dentro; con anfitrión, la pone el anfitrión. La clave de anfitrión se muestra una vez, no se guarda y no se puede recuperar. No la escribas en el chat.',
      ru: 'Alt+L открывает «Пароль комнаты». В открытой встрече его может задать любой участник, во встрече с ведущим — ведущий. Пароль ведущего показывают один раз, нигде не хранят и восстановить нельзя. Не пишите пароли в чат.',
      zh: '按 Alt+L 打开“房间密码”。开放会议中，房间里的任何人都能设置；有主持人的会议由主持人设置。主持人密码只显示一次、不会被保存，丢失后无法找回。请不要把密码发到聊天里。',
    },
    q: {
      en: [/\bpass ?(word|code)s?\b/, /\b(can|how)\b.*\block\b.*\b(room|meeting|call)\b/],
      de: [/passwor(t|ter)|kennwort/, /(raum|besprechung|meeting).*(absperren|abschliessen|sperren)/],
      es: [/contrasena|clave de (la )?(sala|reunion)/, /bloquear.*(sala|reunion)/],
      ru: [/парол/, /(закрыть|запереть).*(комнат|встреч)/],
      zh: [/密码/, /锁(定|住)?(房间|会议)/],
    },
    k: /pass ?word|passwort|kennwort|contrasena|парол|密码/,
  },
  {
    id: 'privacy',
    a: {
      en: 'Meetings are end-to-end encrypted between the people in them; our servers only introduce people. Firewalls are no problem, still end-to-end encrypted. In an open meeting anyone with the link can join unless a room password is set. https://gifos.app/privacy',
      de: 'Besprechungen sind Ende-zu-Ende-verschlüsselt; unsere Server stellen nur die Verbindung her. Das geht auch durch Firewalls, weiterhin Ende-zu-Ende-verschlüsselt. Offene Räume kann ohne Raum-Passwort jeder mit dem Link betreten. https://gifos.app/privacy',
      es: 'Las reuniones van cifradas de extremo a extremo; nuestros servidores solo presentan a las personas. Atraviesan cortafuegos, aún cifradas de extremo a extremo. En una reunión abierta entra quien tenga el enlace si no hay contraseña. https://gifos.app/privacy',
      ru: 'Встречи защищены сквозным шифрованием; наши серверы только знакомят участников. Через файрволы связь проходит с тем же сквозным шифрованием. В открытую встречу без пароля войдёт любой, у кого есть ссылка. https://gifos.app/privacy',
      zh: '会议在参与者之间端到端加密，我们的服务器只负责让大家互相连接。遇到防火墙也能接通，仍然端到端加密。开放会议如果没有设置房间密码，拿到链接的人都能加入。https://gifos.app/privacy',
    },
    q: {
      en: [/^(is|are|how)\b.*\b(private|privacy|encrypt\w*|secure|safe)\b/, /\b(end.to.end|e2ee?|encrypted|encryption)\b/, /^(do|does|can)\b.*\b(you|gifos|anyone|someone|people|they)\b.*\b(see|hear|listen|store|keep|collect|spy|track)\b.*\b(my|our|data|calls?|video|meetings?)\b/, /^(can|do|does) (gifos|anyone|someone|people|they|strangers)\b.*\b(see|hear|spy on|listen to|track) (me|us)\b/, /\bfirewalls?\b/],
      de: [/(privat|verschluessel|verschlusselt|sicher|datenschutz)/],
      es: [/(privad|privacidad|cifrad|encriptad|segur)/],
      ru: [/(приватн|конфиденциальн|шифр|безопасн|прослушив)/],
      zh: [/(隐私|加密|安全|私密吗|监听|偷看|偷听)/],
    },
    k: /priva|encrypt|secure|safe|verschl|datenschutz|sicher|cifrad|segur|шифр|безопасн|приватн|隐私|加密|安全/,
  },
  {
    id: 'remove',
    a: {
      en: 'Tap Vote, then Vote out of room. In a hosted meeting the host can mute, blur or remove people. If someone is in danger, contact your local emergency services.',
      de: 'Tippe auf Abstimmung, dann „Aus dem Raum wählen“. In geleiteten Besprechungen kann die Leitung stummschalten, weichzeichnen oder entfernen. Ist jemand in Gefahr, ruf den örtlichen Notdienst.',
      es: 'Toca Votar y luego «Sacar de la sala». En reuniones con anfitrión, puede silenciar, desenfocar o expulsar. Si alguien está en peligro, llama a los servicios de emergencia locales.',
      ru: 'Нажмите «Голосование», затем «Из комнаты». Во встрече с ведущим он может выключить звук, размыть видео или удалить участника. Если кому-то угрожает опасность, звоните в местную экстренную службу.',
      zh: '点“投票”，再选“投票移出房间”。有主持人的会议中，主持人可以静音、模糊或移出参与者。如果有人处于危险中，请联系当地的紧急服务。',
    },
    q: {
      en: [/\b(kick|remove|ban|block|report|vote ?out|mute)\b.*\b(someone|somebody|a person|people|user|troll|him|her|them)\b/, /\b(someone|somebody)\b.*\b(rude|abus\w+|harass\w+|bother\w+|offensive)\b/],
      de: [/(rauswerfen|entfernen|blockieren|sperren|melden|kicken|stummschalten).*(jemand|person|troll)/, /(jemand|person|troll).*(rauswerfen|entfernen|blockieren|sperren|melden|kicken|stummschalten|belaestigt|beleidigt)/],
      es: [/(expulsar|echar|sacar|bloquear|silenciar|denunciar).*(alguien|persona|troll)/, /alguien.*(molesta|insulta|acosa)/],
      ru: [/(выгнать|удалить|забанить|заблокировать|пожаловаться).*(кого|человека|участник|тролл)/, /кто.?то.*(груб|оскорбля|мешает)/],
      zh: [/(踢|移出|举报|屏蔽|静音)(掉)?(某人|别人|捣乱|骚扰|这个人)/, /有人(骂|骚扰|捣乱)/],
    },
    k: /kick|remove|troll|rude|abus|rauswerf|expulsar|выгнать|移出|骚扰/,
  },
  {
    id: 'blur',
    a: {
      en: 'Everyone joins muted with the camera off. Press the camera button or Alt+V to choose Max blur, Min blur, No blur or video off. A room without a password may keep video blurred.',
      de: 'Alle kommen stumm und ohne Kamera rein. Mit der Kamera-Taste oder Alt+V wählst du Maximal unscharf, Wenig unscharf, Aus (kein Weichzeichnen) oder Video aus. Ohne Raum-Passwort kann Video weichgezeichnet bleiben.',
      es: 'Todos entran en silencio y con la cámara apagada. Con el botón de cámara o Alt+V eliges desenfoque máximo, mínimo, sin desenfoque o video apagado. En una sala sin contraseña el video puede verse desenfocado.',
      ru: 'Все входят с выключенными микрофоном и камерой. Кнопка камеры или Alt+V: макс. размытие, мин. размытие, без размытия или видео выкл. В комнате без пароля видео может оставаться размытым.',
      zh: '每个人进入时都是静音、摄像头关闭的。点摄像头按钮或按 Alt+V，可选择最大模糊、最小模糊、不模糊或关闭视频。没有房间密码时，视频可能仍保持模糊。',
    },
    q: {
      en: [/\bblur(r?ed|ry|ring)?\b/, /\b(turn|switch) (on|off) (my )?(camera|video|mic)\b/, /^(how|why|do)\b.*\b(camera|webcam)\b/],
      de: [/(unscharf|verschwommen|weichzeich)/, /kamera.*(an|aus|einschalten|ausschalten)/],
      es: [/(desenfo|borros)/, /(como|por que).*camara/],
      ru: [/(размыт|замыл|мутн)/, /(как|почему).*камер/],
      zh: [/(模糊|打开摄像头|关(闭)?摄像头|开摄像头)/],
    },
    k: /blur|camera|webcam|unscharf|kamera|desenfo|camara|размыт|камер|模糊|摄像头/,
  },
  {
    id: 'stage',
    a: {
      en: 'The Stage is the spot everyone sees and hears (Alt+G). Raise your hand with Alt+H. When a welcome bot brings you up, talk, then say "thanks" to go back to your row.',
      de: 'Die Bühne ist der Platz, den alle sehen und hören (Alt+G). Mit Alt+H hebst du die Hand. Holt dich ein Begrüßungs-Bot nach oben, sprich und sag dann „thanks“, um in deine Reihe zurückzugehen.',
      es: 'El escenario es el lugar que todos ven y oyen (Alt+G). Levanta la mano con Alt+H. Cuando un bot de bienvenida te suba, habla y luego di «thanks» para volver a tu fila.',
      ru: 'Сцена — это место, которое видят и слышат все (Alt+G). Поднимите руку: Alt+H. Когда бот-встречающий позовёт вас, говорите, а затем скажите «thanks», чтобы вернуться в свой ряд.',
      zh: '舞台是所有人都能看到、听到的位置（Alt+G）。按 Alt+H 举手。欢迎机器人把你请上台后就可以发言，说完说一声“thanks”回到自己的座位排。',
    },
    q: {
      en: [/\b(raise|raising) (my |your |a )?hand\b/, /^(what|how|who|where)\b.*\bstage\b/],
      de: [/hand (heben|hebe|melden)/, /^(was|wie|wer)\b.*buehne|^(was|wie|wer)\b.*buhne/],
      es: [/(levant|alz).*mano/, /^(que|como|quien)\b.*escenario/],
      ru: [/(поднять|поднима).*рук/, /^(что|как|кто)\b.*сцен/],
      zh: [/举手/, /舞台(是什么|怎么)/, /(怎么|如何)上台/],
    },
    k: /stage|hand|buhne|escenario|mano|сцен|рук|舞台|举手/,
  },
  {
    id: 'size',
    a: {
      en: 'Open meetings have no seat cap and are free. Hosted meetings are free for up to 5 people; $2 a month takes up to 20, and $5 a month has no people limit. https://gifos.app/subscription',
      de: 'Offene Besprechungen haben keine Platzgrenze und sind kostenlos. Geleitete sind bis 5 Personen kostenlos; 2 $ im Monat für bis zu 20, 5 $ im Monat ohne Grenze. https://gifos.app/subscription',
      es: 'Las reuniones abiertas no tienen límite de plazas y son gratis. Con anfitrión son gratis hasta 5 personas; 2 $ al mes hasta 20 y 5 $ al mes sin límite. https://gifos.app/subscription',
      ru: 'В открытых встречах нет ограничения по местам, и они бесплатны. С ведущим — бесплатно до 5 человек; $2 в месяц — до 20, $5 в месяц — без ограничения. https://gifos.app/subscription',
      zh: '开放会议没有人数上限，而且免费。有主持人的会议 5 人以内免费；每月 2 美元最多 20 人，每月 5 美元不限人数。https://gifos.app/subscription',
    },
    q: {
      en: [/\bhow many (people|persons|participants|users|guests)\b/, /\b(people|participant|seat|size) (limit|cap)\b/, /\b(maximum|max) (number of )?(people|participants)\b/, /\bwith \d{2,} (people|participants)\b/],
      de: [/wie ?viele (leute|personen|teilnehmer|menschen)/, /teilnehmer(grenze|limit|zahl)/],
      es: [/cuant(a|o)s (personas|participantes)/, /limite de (personas|participantes)/],
      ru: [/сколько (человек|людей|участников)/, /(лимит|ограничение).*(участник|людей|человек)/],
      zh: [/(多少|几个)人/, /人数(上限|限制)/],
    },
    k: /how many|limit|wie viele|cuantas|сколько (человек|людей)|人数/,
  },
  {
    id: 'invite',
    a: {
      en: 'Press Invite (or Alt+I) and send the link. Whoever opens it joins in their browser, with nothing to install.',
      de: 'Drücke auf Einladen (oder Alt+I) und schick den Link. Wer ihn öffnet, ist im Browser dabei, ohne etwas zu installieren.',
      es: 'Pulsa Invitar (o Alt+I) y envía el enlace. Quien lo abra entra desde su navegador, sin instalar nada.',
      ru: 'Нажмите «Пригласить» (или Alt+I) и отправьте ссылку. Кто её откроет, войдёт прямо из браузера, без установки.',
      zh: '点“邀请”（或按 Alt+I），把链接发给对方。对方打开链接就能在浏览器里加入，无需安装任何东西。',
    },
    q: {
      en: [/\binvit(e|ing|ation)\b/, /\bhow (do|can) (i|we)\b.*\b(add|bring|send)\b.*\b(friend|people|someone|link)/],
      de: [/einlad/, /\b(lade|laden|laedt|ladt)\b.*\bein$/],
      es: [/invit/],
      ru: [/приглас|приглаш/],
      zh: [/邀请|拉(人|朋友)进/],
    },
    k: /invit|einlad|link|enlace|приглас|приглаш|ссылк|邀请|链接/,
  },
  {
    id: 'apps',
    a: {
      en: 'Android and iPhone apps are coming. Today the meeting link works in Chrome and Safari on your phone, with nothing to install.',
      de: 'Apps für Android und iPhone kommen noch. Heute funktioniert der Besprechungs-Link auf dem Handy in Chrome und Safari, ohne Installation.',
      es: 'Las apps para Android y iPhone están por llegar. Hoy el enlace de la reunión funciona en Chrome y Safari en tu teléfono, sin instalar nada.',
      ru: 'Приложения для Android и iPhone ещё впереди. Сейчас ссылка на встречу открывается в Chrome и Safari на телефоне, ничего устанавливать не нужно.',
      zh: 'Android 和 iPhone 应用即将推出。现在用手机上的 Chrome 或 Safari 打开会议链接就能用，无需安装。',
    },
    q: {
      en: [/\b(android|iphone|ipad|ios|mobile|phone)\b.*\bapp\b/, /\bapp\b.*\b(android|iphone|ipad|ios|mobile|phone|store|play ?store)\b/, /^(is there|do you have|got)\b.*\ban? app\b/, /\b(on|from) (my |a )?(phone|mobile|iphone|android|ipad)\b/],
      de: [/(android|iphone|ipad|handy|telefon|smartphone).*(app\b)?/, /gibt es.*\bapp\b/],
      es: [/(android|iphone|ipad|movil|telefono|celular)/, /hay.*\b(app|aplicacion)\b/],
      ru: [/(android|андроид|iphone|айфон|ipad|телефон|смартфон|мобильн)/, /есть.*приложени/],
      zh: [/(安卓|苹果手机|iphone|ipad|手机)/, /有.*(app|应用|软件)吗/],
    },
    k: /android|iphone|phone|mobile|app\b|handy|movil|телефон|приложени|手机|应用/,
  },
  {
    id: 'install',
    a: {
      en: 'No install needed: it runs in your browser, such as Chrome or Safari, on a computer or a phone. Just open the link; no sign-up, no email, no password.',
      de: 'Keine Installation nötig: Es läuft im Browser, z. B. Chrome oder Safari, auf Computer oder Handy. Einfach den Link öffnen: keine Anmeldung, keine E-Mail, kein Passwort.',
      es: 'No hay que instalar nada: funciona en el navegador, como Chrome o Safari, en ordenador o teléfono. Solo abre el enlace: sin registro, sin correo y sin contraseña.',
      ru: 'Ничего устанавливать не нужно: всё работает в браузере (например, Chrome или Safari) на компьютере или телефоне. Просто откройте ссылку: без регистрации, почты и пароля.',
      zh: '不用安装：在电脑或手机的浏览器（如 Chrome 或 Safari）里直接使用。打开链接即可，无需注册、邮箱或密码。',
    },
    q: {
      en: [/\b(install|download)(ing|ed)?\b/, /\b(do|must|should) (i|we|you)\b.*\b(sign ?up|register)\b/, /\b(which|what) browser/, /\b(do|need)\b.*\b(an? )?account\b/],
      de: [/(installier|herunterlad|runterlad|download|registrier|anmelden)/, /welche[rn]? browser/],
      es: [/(instal|descarg|registr)/, /que navegador/],
      ru: [/(устанавлива|установ|скача|скачив|регистр)/, /какой браузер/],
      zh: [/(安装|下载|注册|什么浏览器|哪个浏览器)/],
    },
    k: /install|download|browser|sign up|registr|instal|descarg|установ|скача|安装|下载|浏览器/,
  },
  {
    id: 'free',
    a: {
      en: 'Yes: open meetings are free at any size, and hosted meetings are free for up to 5 people. Paid plans, from $1 for four hours, add bigger hosted meetings, video through firewalls and more. https://gifos.app/subscription',
      de: 'Ja: Offene Besprechungen sind in jeder Größe kostenlos, geleitete bis 5 Personen. Bezahlpläne (ab 1 $ für vier Stunden) bringen größere geleitete Besprechungen, Video durch Firewalls und mehr. https://gifos.app/subscription',
      es: 'Sí: las reuniones abiertas son gratis con cualquier número de personas y las de anfitrión hasta 5. Los planes de pago, desde 1 $ por cuatro horas, añaden reuniones más grandes, video a través de cortafuegos y más. https://gifos.app/subscription',
      ru: 'Да: открытые встречи бесплатны при любом числе людей, встречи с ведущим — до 5 человек. Платные планы (от $1 за четыре часа) дают больше мест, видео через файрволы и другое. https://gifos.app/subscription',
      zh: '是的：开放会议不限人数免费，有主持人的会议 5 人以内免费。付费套餐（4 小时 1 美元起）可开更大的主持会议、穿透防火墙传视频等。https://gifos.app/subscription',
    },
    q: {
      en: [/^(is|are)\b.*\bfree\b/, /\bfree\?*$/, /\bhow much\b.*\b(cost|is it|is this|pay)\b|\bhow much is (it|this|gifos)\b/, /\bwhat does (it|this|gifos) cost\b/, /^((what|whats|what's) (is |are )?)?(the |your )?(price|prices|pricing|cost)\b( of (it|this|gifos))?$/, /^(do|does|will)\b.*\b(pay|cost|charge|subscription)\b/],
      de: [/(kostenlos|gratis|umsonst)/, /(was|wie ?viel) kostet/, /\b(preis|preise|kosten)\b/],
      es: [/\bgratis\b|gratuit/, /cuanto (cuesta|vale)/, /\bprecios?\b/, /hay que pagar/],
      ru: [/бесплатн|платн/, /сколько (стоит|это стоит)/, /\bцен[аыу]/, /надо ли платить/],
      zh: [/免费|收费|多少钱|价格|要钱吗|付费/],
    },
    k: /free|price|cost|pay|plan|kostenlos|preis|gratis|precio|бесплатн|стоит|цен|免费|价格|钱/,
  },
  {
    id: 'start',
    a: {
      en: "Open https://gifos.app/meet, pick a room name and you're in; then send the link to others. For a meeting you control, choose Host a private meeting.",
      de: 'Öffne https://gifos.app/meet, wähle einen Raumnamen, und du bist drin; dann schick den Link weiter. Für eine Besprechung, die du leitest, wähle „Private Besprechung leiten“.',
      es: 'Abre https://gifos.app/meet, elige un nombre de sala y ya estás dentro; luego envía el enlace. Para una reunión que tú controles, elige «Dirigir una reunión privada».',
      ru: 'Откройте https://gifos.app/meet, придумайте название комнаты — и вы внутри; затем отправьте ссылку. Чтобы управлять встречей самому, выберите «Провести частную встречу».',
      zh: '打开 https://gifos.app/meet，起一个房间名就进去了，再把链接发给别人。想自己掌控会议，请选择“主持私密会议”。',
    },
    q: {
      en: [/\b(start|create|make|host|set ?up|open)(ing)?\b.*\b(meeting|room|call|conference)\b/, /\b(my own) (meeting|room)\b/],
      de: [/(starte|erstelle|eroeffne|eroffne|mache|anlegen|erstellen|starten|leiten|aufmachen).*(besprechung|meeting|raum|konferenz|anruf)/, /(besprechung|meeting|raum|konferenz).*(starten|erstellen|eroeffnen|eroffnen|anlegen|aufmachen|leiten)/, /eigene[nrs]? (raum|meeting|besprechung)/],
      es: [/(inici|cre|hac|hag|abr|empez|empiez|organiz|monta).*(reunion|sala|llamada|videollamada)/],
      ru: [/(созда|начать|начну|начина|открыть|организовать|провести|запустить|сделать).*(встреч|комнат|звонок|конференц)/],
      zh: [/(发起|创建|开|建|组织|主持)(一个|个|一场|场|我的|自己的)?(私密)?(会议|房间|通话)/],
    },
    k: /meeting|room|besprechung|raum|reunion|sala|встреч|комнат|会议|房间/,
  },
  {
    id: 'what',
    a: {
      en: 'GifOS is a free, open-source web computer where every app is a GIF file, with video meetings built in (you are in one). It runs in your browser: nothing to install, no sign-up. https://gifos.app/about',
      de: 'GifOS ist ein kostenloser Open-Source-Computer im Web, in dem jede App eine GIF-Datei ist, mit eingebauten Videobesprechungen (du bist gerade in einer). Läuft im Browser: nichts installieren, keine Anmeldung. https://gifos.app/about',
      es: 'GifOS es un ordenador web gratuito y de código abierto donde cada app es un archivo GIF, con videorreuniones incluidas (estás en una). Funciona en el navegador: sin instalar nada y sin registro. https://gifos.app/about',
      ru: 'GifOS — бесплатный веб-компьютер с открытым кодом, где каждое приложение — это GIF-файл, со встроенными видеовстречами (вы сейчас на одной). Работает в браузере: без установки и регистрации. https://gifos.app/about',
      zh: 'GifOS 是一个免费开源的网页电脑，每个应用都是一个 GIF 文件，内置视频会议（你现在就在会议里）。直接在浏览器中运行，无需安装、无需注册。https://gifos.app/about',
    },
    q: {
      en: [/^(what is|what's|whats|wtf is) (gifos|gif os|this( (place|site|app|thing|website|room|meeting))?|it)( exactly| all about| about)?$/, /^what (exactly |the heck )is (gifos|this( (place|site|app))?)$/, /^what (does|can) (gifos|this( (site|app))?) do$/, /^what can (i|you|we) do (here|with (gifos|this|it))$/, /^(tell me|explain)( to me)?( more)?( about)? (gifos|gif os|this( (place|site|app))?)$/, /^(what|how) (is|does) gifos( work)?$/, /^how does (this|it|gifos) work$/],
      de: [/^was (ist|macht|kann) (gifos|gif os|das|dies|das hier|diese (seite|app))( denn| hier| eigentlich| genau)?$/, /^(erklaere?|erklar|erzaehl|erzahl)( mir)?( mal)?( was)?( ueber| uber)? gifos( ist)?$/, /^wie funktioniert (gifos|das)( hier)?$/, /^was kann (ich|man) hier (machen|tun)$/],
      es: [/^que es (gifos|gif os|esto|este sitio|esta (app|pagina|web))( exactamente)?$/, /^(que hace|para que sirve) (gifos|esto)$/, /^(explicame|cuentame)( que es| sobre)? gifos$/, /^como funciona (gifos|esto)$/, /^que puedo hacer (aqui|con (gifos|esto))$/],
      ru: [/^(что|чтo) (такое|это за|делает) ?(gifos|гифос|это|тут|здесь|этот сайт)?( такое)?$/, /^что это( такое| за (сайт|приложение|штука))?$/, /^(расскажи|объясни)( мне)?( о| про)? (gifos|гифос)$/, /^как (работает|устроен) (gifos|это|гифос)$/, /^что (тут|здесь) можно делать$/, /^что такое gifos$/],
      zh: [/^(请问)?(gifos|这|这个|这里)(到底)?是(什么|啥|干嘛的|做什么的)(东西|网站|应用)?(呢|啊|呀)?$/, /^(什么是|介绍一下)gifos$/, /^gifos怎么用$/, /^这里(能|可以)(做什么|干什么|干嘛)$/],
    },
    k: /gifos|гифос/,
  },
];

const byId = new Map(TOPICS.map((t) => [t.id, t]));

export function normalize(text, names = []) {
  let t = String(text || '').slice(0, 1000).normalize('NFC').toLowerCase()
    .replace(/[áàâ]/g, 'a').replace(/[éèê]/g, 'e').replace(/[íìî]/g, 'i').replace(/[óòô]/g, 'o').replace(/[úùû]/g, 'u')
    .replace(/ñ/g, 'n').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/ё/g, 'е')
    .replace(/[’‘]/g, "'").replace(/[¿¡]/g, ' ');
  const hello = /^\s*(hi|hello|hey|hallo|hola|привет|здравствуйте|你好|您好)( there| everyone| all| zusammen| a todos| всем)?[\s,!.，！。]+/u;
  t = t.replace(hello, '');
  for (const n of [...names, 'bot', 'guide'].filter(Boolean)) {
    const esc = String(n).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // the name as an address at the start or the end ("Mia, ...", "..., Mia?"), never a word inside the question
    t = t.replace(new RegExp('^\\s*(@)?' + esc + '\\s*[,:!.\\-]*\\s*(?=\\S)', 'u'), '').replace(new RegExp('\\s*,\\s*(@)?' + esc + '(?=\\s*[?？!.]*\\s*$)', 'u'), '')
      .replace(new RegExp('(?<=[?？])\\s*(@)?' + esc + '[\\s!.]*$', 'u'), '');
  }
  return t.replace(hello, '')
    .replace(/^\s*(so|and|also|ok|okay|um|und|y|а|и|please|bitte|por favor|пожалуйста|请问)[\s,，]+/u, '')
    .replace(/[\s,]+(please|pls|bitte|por favor|пожалуйста)(?=[\s?？!.]*$)/u, '')
    .replace(/[?？!！.。…\s]+$/u, '').replace(/\s+/g, ' ').trim();
}

// The topic a short question is about, and the language it was asked in; null: ask the model.
// Long lines and lines with two sentences are left to the model: a guide entry would answer only part of them.
export function match(text, names = []) {
  const t = normalize(text, names);
  if (!t || t.length > 90 || t.split(' ').length > 15 || /[?？。！!] *\S/.test(t)) return null;
  const script = scriptOf(t);
  const langs = script ? [script] : ['en', 'de', 'es'];
  // a Latin line: its own words say which language's patterns to try first
  if (!script) { const d = detectLang(text); langs.splice(langs.indexOf(d), 1); langs.unshift(d); }
  for (const topic of TOPICS) {
    for (const lang of langs) if (topic.q[lang].some((re) => re.test(t))) return { id: topic.id, lang };
  }
  return null;
}

function scriptOf(t) {
  if (/\p{Script=Cyrillic}/u.test(t)) return 'ru';
  if (/\p{Script=Han}/u.test(t) && !/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(t)) return 'zh';
  return null;
}

const DE = /\b(ich|ist|das|wie|was|wer|ein|eine|einen|kann|muss|gibt|nicht|und|der|die|du|kostet|kostenlos|hier)\b|[äöüß]/i;
const ES = /[¿¡ñ]|\b(que|qué|como|cómo|es|el|la|los|las|una|un|puedo|hay|gratis|cuanto|cuánto|quien|quién|para|esto|necesito|reunion|reunión)\b/i;
export function detectLang(text) {
  const t = String(text || '');
  const s = scriptOf(t);
  if (s) return s;
  const n = (re) => (t.match(new RegExp(re.source, 'gi')) || []).length;
  const de = n(DE), es = n(ES);
  if (de > es) return 'de';
  if (es > 0 && es > de) return 'es';
  return 'en';
}

export function answer(id, lang = 'en') {
  const t = byId.get(id);
  return t ? t.a[lang] || t.a.en : null;
}

// The entry nearest a line the model should have answered, or null when the line names no subject we know.
export function closest(text, names = []) {
  const m = match(text, names);
  if (m) return m.id;
  const t = normalize(text, names);
  let best = null, score = 0;
  for (const topic of TOPICS) {
    const n = (t.match(new RegExp(topic.k.source, 'gu')) || []).length;
    // "gifos" is in most lines: it wins only when nothing else is named
    const s = n && topic.id === 'what' ? 0.5 : n;
    if (s > score) { best = topic.id; score = s; }
  }
  return best;
}

export function knowledgeText() {
  return TOPICS.map((t) => `[${t.id}] ${t.a.en}`).join('\n');
}
