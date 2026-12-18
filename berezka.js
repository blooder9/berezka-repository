// ==UserScript==
// @name         Сортировка заказа Берёзка
// @namespace    https://github.com/blooder9/my
// @version      3.142
// @description  Сортировка товаров заказа и аккуратное тёмное оформление страниц wms.berezka.cy. Рассчитано на телефон.
// @match        https://wms.berezka.cy/*
// @run-at       document-start
// @grant        GM_setValue
// @updateURL    https://raw.githubusercontent.com/blooder9/berezka-repository/main/berezka.js
// @downloadURL  https://raw.githubusercontent.com/blooder9/berezka-repository/main/berezka.js
// ==/UserScript==
(function bzMain() {
  'use strict';
  if (window.__bzSort) { return; }
  window.__bzSort = 1;
  // Поколение скрипта: после перехода без перезагрузки старый экземпляр «умирает» и не трогает новую страницу.
  var GEN = window.__bzGen = (window.__bzGen || 0) + 1;
  function dead() { return window.__bzGen !== GEN; }
  function tmo(fn, ms) { return window.setTimeout(function () { if (!dead()) { fn(); } }, ms); }
  function wl(ev, fn, o) { window.addEventListener(ev, function () { if (!dead()) { return fn.apply(this, arguments); } }, o); }
  function dl(ev, fn, o) { document.addEventListener(ev, function () { if (!dead()) { return fn.apply(this, arguments); } }, o); }

  var SKEY = 'bz-sort-v3', LKEY = 'bz-last-order';
  // Палитра: графит и тёплое золото.
  // Две темы: тёмная и светлая. Цвета лежат в CSS-переменных, переключение — одним атрибутом.
  var PALS = {
    dark: { bg: '#0b0d10', bar: '#0f1216', s1: '#12151a', s2: '#1a1e25', line: '#262b33', tx: '#eceae4', mu: '#8e939c', gold: '#d6b36a', gold2: '#e8cd92', fg: '#1a1406', err: '#e58a84',
            ln2: '#2d333c', ln3: '#343a44', ln4: '#3a414c', t2: '#aab1bb', dim: '#5b616b', dim2: '#4b515b', act: '#1f1a10', tr: '#1d1416', ta: '#1e1912', tg: '#111d17', tb: '#121a25', grad: 'linear-gradient(180deg,#e8cd92,#d6b36a 55%,#c29d54)', dk1: '#2e2f35', dk2: '#101114', dkfg: '#ffffff', dkmu: '#a9abb3', ac: '#16171a', acfg: '#ffffff', trk: '#2f3038', pf: '#f2f2f5', pt: '#0f1013' },
    dashdark: { bg: '#0f1013', bar: '#17181c', s1: '#1b1c21', s2: '#272830', line: '#2b2c33', tx: '#f2f2f5', mu: '#8f919a', gold: '#ff5a26', gold2: '#f2f2f5', fg: '#ffffff', err: '#ff6b5e',
                ln2: '#33343c', ln3: '#3d3e47', ln4: '#474853', t2: '#b9bbc3', dim: '#4b4c55', dim2: '#6a6c76', act: '#2a211c', tr: '#2a1a1a', ta: '#2a2218', tg: '#17261e', tb: '#171f2e', grad: 'linear-gradient(180deg,#ff6a38,#f4490f)', dk1: '#2c2d34', dk2: '#1e1f24', dkfg: '#ffffff', dkmu: '#9c9ea7', ac: '#ff5a26', acfg: '#ffffff', trk: '#2f3038', pf: '#f2f2f5', pt: '#0f1013' },
    dashlight: { bg: '#eceef3', bar: '#ffffff', s1: '#ffffff', s2: '#eaecf2', line: '#e0e3ea', tx: '#16171a', mu: '#6a6d78', gold: '#ff5a26', gold2: '#16171a', fg: '#ffffff', err: '#d9402f',
                 ln2: '#d6d9e1', ln3: '#c8ccd6', ln4: '#b6bbc8', t2: '#4a4d57', dim: '#b0b4c0', dim2: '#8d919d', act: '#f6ebe4', tr: '#fde5e3', ta: '#fdefd9', tg: '#e0f4e8', tb: '#e0ecfb', grad: 'linear-gradient(180deg,#ff6a38,#f4490f)', dk1: '#2c2d34', dk2: '#1e1f24', dkfg: '#ffffff', dkmu: '#9c9ea7', ac: '#16171a', acfg: '#ffffff', trk: '#e0e3ea', pf: '#16171a', pt: '#ffffff' }
  };
  var P = {};
  Object.keys(PALS.dark).forEach(function (k) { P[k] = 'var(--bz-' + k + ')'; });
  var VER = '3.142';
  // Словарь «WMS-артикул -> реальная ссылка на картинку на berezka.cy», собран скрейпингом каталога сайта.
  // Первый приоритет при загрузке картинки в bzPicLoad(); формула «00+артикул» остаётся запасным вариантом
  // для товаров, которых ещё нет в этом словаре (выгрузка каталога продолжается, словарь будет расти).
  var PICMAP_SRC = "{\"800126604\":\"https://berezka.cy/images/berezka/bakalar-desitka-050lt.jpg\",\"800126825\":\"https://berezka.cy/images/berezka/800126825_1.png\",\"800126664\":\"https://berezka.cy/images/berezka/800126664_1.png\",\"800126662\":\"https://berezka.cy/images/berezka/800126662_1.png\",\"800126665\":\"https://berezka.cy/images/berezka/800126665_1.png\",\"800126663\":\"https://berezka.cy/images/berezka/800126663_1.png\",\"64516\":\"https://berezka.cy/images/berezka/0064516_1.png\",\"800126661\":\"https://berezka.cy/images/berezka/800126661_1.png\",\"800126660\":\"https://berezka.cy/images/berezka/800126660_1.png\",\"800126659\":\"https://berezka.cy/images/berezka/800126659_1.png\",\"800126658\":\"https://berezka.cy/images/berezka/800126658_1.png\",\"800126432\":\"https://berezka.cy/images/berezka/800126432_1.png\",\"800126401\":\"https://berezka.cy/images/berezka/800126401_1.png\",\"800126359\":\"https://berezka.cy/images/berezka/800126359_1.png\",\"800126362\":\"https://berezka.cy/images/berezka/800126362_1.png\",\"800126358\":\"https://berezka.cy/images/berezka/800126358_1.png\",\"800126355\":\"https://berezka.cy/images/berezka/800126355_1.png\",\"800126356\":\"https://berezka.cy/images/berezka/800126356_1.png\",\"800126354\":\"https://berezka.cy/images/berezka/800126354_1.png\",\"800126357\":\"https://berezka.cy/images/berezka/800126357_1.png\",\"64413\":\"https://berezka.cy/images/berezka/0064413_1.jpg\",\"64412\":\"https://berezka.cy/images/berezka/0064412_1.jpg\",\"64411\":\"https://berezka.cy/images/berezka/0064411_1.jpg\",\"64254\":\"https://berezka.cy/images/berezka/0064254_1.jpg\",\"64252\":\"https://berezka.cy/images/berezka/0064252_1.jpeg\",\"64253\":\"https://berezka.cy/images/berezka/0064253_1.jpeg\",\"64251\":\"https://berezka.cy/images/berezka/0064251_1.jpeg\",\"711531\":\"https://berezka.cy/images/berezka/0711531_1.jpg\",\"76232\":\"https://berezka.cy/images/berezka/0076232_1_1192.jpeg\",\"64206\":\"https://berezka.cy/images/berezka/0064206_1.jpg\",\"64204\":\"https://berezka.cy/images/berezka/0064204_1.jpg\",\"80017541\":\"https://berezka.cy/images/berezka/80017541_1.JPG\",\"64313\":\"https://berezka.cy/images/berezka/0064313_1 (1).jpg\",\"64009\":\"https://berezka.cy/images/berezka/0064009_1.JPG\",\"64423\":\"https://berezka.cy/images/berezka/0064423_1.png\",\"800126361\":\"https://berezka.cy/images/berezka/800126361_1.png\",\"64503\":\"https://berezka.cy/images/berezka/0064503_1.jpg\",\"64256\":\"https://berezka.cy/images/berezka/0064256_1.jpg\",\"64501\":\"https://berezka.cy/images/berezka/0064501_1.jpg\",\"64010\":\"https://berezka.cy/images/berezka/0064010_1.JPG\",\"64422\":\"https://berezka.cy/images/berezka/0064422_1.png\",\"64502\":\"https://berezka.cy/images/berezka/0064502_1_2426.jpg\",\"800126094\":\"https://berezka.cy/images/berezka/800126094_1.jpg\",\"64420\":\"https://berezka.cy/images/berezka/0064420_1.jpg\",\"64419\":\"https://berezka.cy/images/berezka/0064419_1.jpg\",\"64418\":\"https://berezka.cy/images/berezka/0064418_1.jpg\",\"800126091\":\"https://berezka.cy/images/berezka/800126091_1.jpg\",\"800126093\":\"https://berezka.cy/images/berezka/800126093_1.jpg\",\"800126090\":\"https://berezka.cy/images/berezka/800126090_1.jpg\",\"800126092\":\"https://berezka.cy/images/berezka/800126092_1.jpg\",\"800126089\":\"https://berezka.cy/images/berezka/800126089_1.jpg\",\"64205\":\"https://berezka.cy/images/berezka/0064205_1.jpg\",\"64103\":\"https://berezka.cy/images/berezka/0064103_1.JPG\",\"64311\":\"https://berezka.cy/images/berezka/0064311_1.JPG\",\"64104\":\"https://berezka.cy/images/berezka/0064104_1.JPG\",\"64181\":\"https://berezka.cy/images/berezka/0064181_1.JPG\",\"68466\":\"https://berezka.cy/images/berezka/0068466_1.jpg\",\"68465\":\"https://berezka.cy/images/berezka/0068465_1.jpg\",\"67554\":\"https://berezka.cy/images/berezka/0067554_1.jpg\",\"68464\":\"https://berezka.cy/images/berezka/0068464_1.png\",\"67555\":\"https://berezka.cy/images/berezka/0067555_1.jpg\",\"68463\":\"https://berezka.cy/images/berezka/0068463_1.jpg\",\"68460\":\"https://berezka.cy/images/berezka/0068460_1.jpg\",\"68305\":\"https://berezka.cy/images/berezka/0068305_1.jpg\",\"68306\":\"https://berezka.cy/images/berezka/67fcf29e560e3b1822f8b11c.jpg\",\"68304\":\"https://berezka.cy/images/berezka/0068304_1.JPG\",\"68303\":\"https://berezka.cy/images/berezka/0068303_1.JPG\",\"68302\":\"https://berezka.cy/images/berezka/0068302_1.JPG\",\"68301\":\"https://berezka.cy/images/berezka/0068301_1.JPG\",\"68457\":\"https://berezka.cy/images/berezka/0068457_1.JPG\",\"68458\":\"https://berezka.cy/images/berezka/0068458_1.JPG\",\"68459\":\"https://berezka.cy/images/berezka/0068459_1.JPG\",\"68821\":\"https://berezka.cy/images/berezka/0068821_1.JPG\",\"68820\":\"https://berezka.cy/images/berezka/0068820_1.JPG\",\"68807\":\"https://berezka.cy/images/berezka/photo_2024-11-22_09-24-27.jpg\",\"68805\":\"https://berezka.cy/images/berezka/0068805_1.JPG\",\"69605\":\"https://berezka.cy/images/berezka/0069605_2.jpg\",\"69607\":\"https://berezka.cy/images/berezka/0069607_1.jpg\",\"69614\":\"https://berezka.cy/images/berezka/0069614_1.jpeg\",\"69606\":\"https://berezka.cy/images/berezka/0069606_1.jpg\",\"64046\":\"https://berezka.cy/images/berezka/0064046_1.jpg\",\"69405\":\"https://berezka.cy/images/berezka/0069405_1.jpg\",\"69403\":\"https://berezka.cy/images/berezka/0069403_1.jpeg\",\"64043\":\"https://berezka.cy/images/berezka/0064043_1.JPG\",\"69303\":\"https://berezka.cy/images/berezka/0069303_1.JPG\",\"68354\":\"https://berezka.cy/images/berezka/photo_2024-10-28_13-28-59.jpg\",\"68353\":\"https://berezka.cy/images/berezka/0068353_1.JPG\",\"68352\":\"https://berezka.cy/images/berezka/0068352_1.JPG\",\"68351\":\"https://berezka.cy/images/berezka/0068351_1.JPG\",\"69711\":\"https://berezka.cy/images/berezka/2024-05-16 11.33.24.jpg\",\"67973\":\"https://berezka.cy/images/berezka/0069793_1.jpg\",\"67974\":\"https://berezka.cy/images/berezka/0067974_1.jpg\",\"67976\":\"https://berezka.cy/images/berezka/0067976_1.jpg\",\"67454\":\"https://berezka.cy/images/berezka/0067454_1.jpg\",\"67452\":\"https://berezka.cy/images/berezka/0067452_1.jpg\",\"68803\":\"https://berezka.cy/images/berezka/0068803_1.JPG\",\"67925\":\"https://berezka.cy/images/berezka/0067925_1.jpg\",\"67715\":\"https://berezka.cy/images/berezka/0067715_1.jpg\",\"67714\":\"https://berezka.cy/images/berezka/0067714_1.jpg\",\"67015\":\"https://berezka.cy/images/berezka/0067015_1.jpg\",\"69404\":\"https://berezka.cy/images/berezka/0069404_1.jpg\",\"69302\":\"https://berezka.cy/images/berezka/0069302_1.JPG\",\"67873\":\"https://berezka.cy/images/berezka/0067873_1.jpg\",\"67874\":\"https://berezka.cy/images/berezka/0067874_1.jpg\",\"67923\":\"https://berezka.cy/images/berezka/0067923_1.jpg\",\"67011\":\"https://berezka.cy/images/berezka/0067011_1.jpg\",\"67871\":\"https://berezka.cy/images/berezka/0067871_1.jpg\",\"67837\":\"https://berezka.cy/images/berezka/0067837_1.jpg\",\"67836\":\"https://berezka.cy/images/berezka/0067836_1.jpg\",\"67835\":\"https://berezka.cy/images/berezka/0067835_1.jpg\",\"67834\":\"https://berezka.cy/images/berezka/0067834_1.jpg\",\"67833\":\"https://berezka.cy/images/berezka/0067833_1.jpg\",\"67805\":\"https://berezka.cy/images/berezka/0067805_1.jpg\",\"67804\":\"https://berezka.cy/images/berezka/0067804_1.jpg\",\"67803\":\"https://berezka.cy/images/berezka/0067803_1.jpg\",\"67355\":\"https://berezka.cy/images/berezka/0067355_1.jpg\",\"67353\":\"https://berezka.cy/images/berezka/0067353_1.jpg\",\"67507\":\"https://berezka.cy/images/berezka/0067507_1.jpg\",\"67305\":\"https://berezka.cy/images/berezka/0067305_1.jpg\",\"67303\":\"https://berezka.cy/images/berezka/0067303_1.jpg\",\"67304\":\"https://berezka.cy/images/berezka/0067304_1.jpg\",\"67059\":\"https://berezka.cy/images/berezka/0067059_1.jpg\",\"67155\":\"https://berezka.cy/images/berezka/0067155_1_2706.jpg\",\"667405\":\"https://berezka.cy/images/berezka/0667405_1_2263.jpg\",\"667403\":\"https://berezka.cy/images/berezka/0667403_1_9437.jpg\",\"667209\":\"https://berezka.cy/images/berezka/67816cfaef6a465fdb02b06a-pica (1).png\",\"67702\":\"https://berezka.cy/images/berezka/photo_2024-12-06_14-29-48.jpg\",\"667223\":\"https://berezka.cy/images/berezka/5240162797986374955.jpg\",\"67007\":\"https://berezka.cy/images/berezka/0067007_1.JPG\",\"67006\":\"https://berezka.cy/images/berezka/0067006_1.JPG\",\"67005\":\"https://berezka.cy/images/berezka/0067005_1.JPG\",\"67054\":\"https://berezka.cy/images/berezka/0067054_1.JPG\",\"67103\":\"https://berezka.cy/images/berezka/0067103_1.JPG\",\"67354\":\"https://berezka.cy/images/berezka/0067354_1.jpg\",\"67751\":\"https://berezka.cy/images/berezka/0067751_1.JPG\",\"67754\":\"https://berezka.cy/images/berezka/0067754_1.JPG\",\"67010\":\"https://berezka.cy/images/berezka/0067010_1.jpg\",\"67204\":\"https://berezka.cy/images/berezka/0067204_1.JPG\",\"67151\":\"https://berezka.cy/images/berezka/0067151_1_3362.jpg\",\"67412\":\"https://berezka.cy/images/berezka/0067412_1.JPG\",\"67512\":\"https://berezka.cy/images/berezka/0067512_1.JPG\",\"67408\":\"https://berezka.cy/images/berezka/0067408_1.JPG\",\"67404\":\"https://berezka.cy/images/berezka/0067404_1.JPG\",\"67407\":\"https://berezka.cy/images/berezka/0067407_1.JPG\",\"67403\":\"https://berezka.cy/images/berezka/0067403_1.JPG\",\"67406\":\"https://berezka.cy/images/berezka/0067406_1.JPG\",\"67405\":\"https://berezka.cy/images/berezka/0067405_1.JPG\",\"67017\":\"https://berezka.cy/images/berezka/0067017_1.jpg\",\"67016\":\"https://berezka.cy/images/berezka/0067016_1.jpg\",\"67972\":\"https://berezka.cy/images/berezka/0069792_1.jpg\",\"67451\":\"https://berezka.cy/images/berezka/0067451_1.jpg\",\"67713\":\"https://berezka.cy/images/berezka/0067713_1.jpg\",\"67014\":\"https://berezka.cy/images/berezka/0067014_1.jpg\",\"67012\":\"https://berezka.cy/images/berezka/0067012_1.jpg\",\"67013\":\"https://berezka.cy/images/berezka/0067013_1.jpg\",\"67924\":\"https://berezka.cy/images/berezka/0067924_1.jpg\",\"67872\":\"https://berezka.cy/images/berezka/0067872_1.jpg\",\"67838\":\"https://berezka.cy/images/berezka/0067838_1.jpg\",\"67832\":\"https://berezka.cy/images/berezka/0067832_1.jpg\",\"67831\":\"https://berezka.cy/images/berezka/0067831_1.jpg\",\"67802\":\"https://berezka.cy/images/berezka/0067802_1.jpg\",\"67801\":\"https://berezka.cy/images/berezka/0067801_1.jpg\",\"67352\":\"https://berezka.cy/images/berezka/0067352_1.jpg\",\"67351\":\"https://berezka.cy/images/berezka/0067351_1.jpg\",\"67302\":\"https://berezka.cy/images/berezka/0067302_1.jpeg\",\"67301\":\"https://berezka.cy/images/berezka/0067301_1.jpg\",\"67256\":\"https://berezka.cy/images/berezka/0067256_1.jpg\",\"67255\":\"https://berezka.cy/images/berezka/0067255_1_5793.jpg\",\"67503\":\"https://berezka.cy/images/berezka/0067503_1.JPG\",\"67254\":\"https://berezka.cy/images/berezka/0067254_1_5533.jpg\",\"67156\":\"https://berezka.cy/images/berezka/0067156_1.jpg\",\"667404\":\"https://berezka.cy/images/berezka/0667404_1_2306.jpg\",\"67712\":\"https://berezka.cy/images/berezka/2024-05-17 23.24.18.jpg\",\"67202\":\"https://berezka.cy/images/berezka/67202.jpg\",\"667220\":\"https://berezka.cy/images/berezka/6677220.jpg\",\"667221\":\"https://berezka.cy/images/berezka/667221.jpg\",\"67052\":\"https://berezka.cy/images/berezka/0067052_1.JPG\",\"67101\":\"https://berezka.cy/images/berezka/0067101_1.JPG\",\"67752\":\"https://berezka.cy/images/berezka/0067752_1.JPG\",\"67701\":\"https://berezka.cy/images/berezka/0067701_1.JPG\",\"67501\":\"https://berezka.cy/images/berezka/0067501_1.JPG\",\"67001\":\"https://berezka.cy/images/berezka/0067001_1.JPG\",\"67753\":\"https://berezka.cy/images/berezka/0067753_1.JPG\",\"667208\":\"https://berezka.cy/images/berezka/0667208_1.JPG\",\"67509\":\"https://berezka.cy/images/berezka/0067509_1.JPG\",\"67977\":\"https://berezka.cy/images/berezka/0067977_1.jpg\",\"67975\":\"https://berezka.cy/images/berezka/0067975_1.jpg\",\"67453\":\"https://berezka.cy/images/berezka/0067453_1.jpg\",\"67106\":\"https://berezka.cy/images/berezka/0067106_1.jpg\",\"67356\":\"https://berezka.cy/images/berezka/0067356_1.jpg\",\"67102\":\"https://berezka.cy/images/berezka/0067102_1.JPG\",\"667210\":\"https://berezka.cy/images/berezka/0667210_1.JPG\",\"69718\":\"https://berezka.cy/images/berezka/0069718_1.jpg\",\"69717\":\"https://berezka.cy/images/berezka/0069717_1.jpg\",\"2001044\":\"https://berezka.cy/images/berezka/2001044_1_2166.png\",\"2001043\":\"https://berezka.cy/images/berezka/2001043_1.png\",\"2001040\":\"https://berezka.cy/images/berezka/2001040_1.png\",\"2001041\":\"https://berezka.cy/images/berezka/2001041_1.png\",\"2001038\":\"https://berezka.cy/images/berezka/2001038_1.png\",\"2001039\":\"https://berezka.cy/images/berezka/2001039_1.png\",\"2001037\":\"https://berezka.cy/images/berezka/2001037_1.png\",\"2001036\":\"https://berezka.cy/images/berezka/2001036_1.png\",\"67971\":\"https://berezka.cy/images/berezka/0067971_1.jpg\",\"2001016\":\"https://berezka.cy/images/berezka/2001016_1.png\",\"8000202\":\"https://berezka.cy/images/berezka/8000202_1.jpg\",\"67922\":\"https://berezka.cy/images/berezka/0067922_1.jpg\",\"67055\":\"https://berezka.cy/images/berezka/0067055_1.JPG\",\"2001042\":\"https://berezka.cy/images/berezka/2001042_1.png\",\"67253\":\"https://berezka.cy/images/berezka/0067253_1_9064.jpg\",\"69716\":\"https://berezka.cy/images/berezka/0069716_1.jpg\",\"67921\":\"https://berezka.cy/images/berezka/0067921_1.jpg\",\"67157\":\"https://berezka.cy/images/berezka/0067157_1_9432.jpg\",\"67154\":\"https://berezka.cy/images/berezka/0067154_1_9941.jpg\",\"67153\":\"https://berezka.cy/images/berezka/0067153_1_5914.jpg\",\"667408\":\"https://berezka.cy/images/berezka/0667408_1_1146.jpg\",\"667407\":\"https://berezka.cy/images/berezka/0667407_1_6918.jpg\",\"69705\":\"https://berezka.cy/images/berezka/0069705_1.JPG\",\"69702\":\"https://berezka.cy/images/berezka/0069702_1.JPG\",\"69751\":\"https://berezka.cy/images/berezka/0069751_1.JPG\",\"67257\":\"https://berezka.cy/images/berezka/0067257_1.jpg\",\"8000117\":\"https://berezka.cy/images/berezka/8000117_1.JPG\",\"69706\":\"https://berezka.cy/images/berezka/0069706_1.JPG\",\"69704\":\"https://berezka.cy/images/berezka/0069704_1.JPG\",\"69701\":\"https://berezka.cy/images/berezka/0069701_1.JPG\",\"67252\":\"https://berezka.cy/images/berezka/0067252_1_4315.jpg\",\"2974\":\"https://berezka.cy/images/berezka/0002974_1.jpg\",\"2934\":\"https://berezka.cy/images/berezka/0002934_1.jpg\",\"2811\":\"https://berezka.cy/images/berezka/0002811_1.jpg\",\"2933\":\"https://berezka.cy/images/berezka/0002933_1.jpg\",\"2973\":\"https://berezka.cy/images/berezka/0002973_1.JPG\",\"2901\":\"https://berezka.cy/images/berezka/0002901_1.JPG\",\"2914\":\"https://berezka.cy/images/berezka/0002914_1.JPG\",\"2904\":\"https://berezka.cy/images/berezka/0002904_1.JPG\",\"2900\":\"https://berezka.cy/images/berezka/0002900_1.JPG\",\"2907\":\"https://berezka.cy/images/berezka/0002907_1.JPG\",\"89802\":\"https://berezka.cy/images/berezka/0089802_1.JPG\",\"89801\":\"https://berezka.cy/images/berezka/0089801_1.JPG\",\"2951\":\"https://berezka.cy/images/berezka/0002951_1.jpg\",\"2903\":\"https://berezka.cy/images/berezka/0002903_1.JPG\",\"2910\":\"https://berezka.cy/images/berezka/0002910_1.JPG\",\"8000116\":\"https://berezka.cy/images/berezka/8000116_1.JPG\",\"2971\":\"https://berezka.cy/images/berezka/0002971_1.JPG\",\"2915\":\"https://berezka.cy/images/berezka/0002912_1.JPG\",\"2931\":\"https://berezka.cy/images/berezka/0002931_1.jpg\",\"2875\":\"https://berezka.cy/images/berezka/0002875_1.png\",\"2874\":\"https://berezka.cy/images/berezka/0002874_1.png\",\"2913\":\"https://berezka.cy/images/berezka/0002913_1.JPG\",\"80005\":\"https://berezka.cy/images/berezka/0080005_1.png\",\"84705\":\"https://berezka.cy/images/berezka/0084705_1.jpg\",\"80004\":\"https://berezka.cy/images/berezka/0080004_1.png\",\"84700\":\"https://berezka.cy/images/berezka/0084700_1.JPG\",\"84704\":\"https://berezka.cy/images/berezka/0084704_1.jpg\",\"80003\":\"https://berezka.cy/images/berezka/0080003_1.JPG\",\"84701\":\"https://berezka.cy/images/berezka/0084701_1.JPG\",\"76002\":\"https://berezka.cy/images/berezka/0076002_1.JPG\",\"76003\":\"https://berezka.cy/images/berezka/0076003_1.JPG\",\"21703\":\"https://berezka.cy/images/berezka/0021703_1.jpg\",\"31131\":\"https://berezka.cy/images/berezka/0031131_1.png\",\"616009\":\"https://berezka.cy/images/berezka/0616009_1.png\",\"616010\":\"https://berezka.cy/images/berezka/0616010_1.png\",\"616008\":\"https://berezka.cy/images/berezka/0616008_1.png\",\"16007\":\"https://berezka.cy/images/berezka/0016007_1.jpg\",\"16004\":\"https://berezka.cy/images/berezka/0016004_1.jpg\",\"16002\":\"https://berezka.cy/images/berezka/0016002_1.JPG\",\"16003\":\"https://berezka.cy/images/berezka/0016003_1.JPG\",\"616003\":\"https://berezka.cy/images/berezka/0616003_1.JPG\",\"31263\":\"https://berezka.cy/images/berezka/0031263_1.png\",\"31275\":\"https://berezka.cy/images/berezka/0031275_1.png\",\"31262\":\"https://berezka.cy/images/berezka/0031262_1.png\",\"31274\":\"https://berezka.cy/images/berezka/0031274_1.png\",\"31273\":\"https://berezka.cy/images/berezka/0031273_1.png\",\"31272\":\"https://berezka.cy/images/berezka/0031272_1.png\",\"31259\":\"https://berezka.cy/images/berezka/0031259_1.png\",\"31271\":\"https://berezka.cy/images/berezka/0031271_1.png\",\"31258\":\"https://berezka.cy/images/berezka/0031258_1.jpg\",\"11273\":\"https://berezka.cy/images/berezka/0011273_1.jpg\",\"31307\":\"https://berezka.cy/images/berezka/0031307_1.jpg\",\"11272\":\"https://berezka.cy/images/berezka/0011272_1.jpg\",\"31365\":\"https://berezka.cy/images/berezka/0031365_1.jpg\",\"11271\":\"https://berezka.cy/images/berezka/0011271_10.jpg\",\"616002\":\"https://berezka.cy/images/berezka/0616002_1.jpg\",\"31363\":\"https://berezka.cy/images/berezka/0031363_1.jpg\",\"31207\":\"https://berezka.cy/images/berezka/0031207_1_8755.jpg\",\"31303\":\"https://berezka.cy/images/berezka/0031303_1.jpg\",\"31360\":\"https://berezka.cy/images/berezka/0031360_1.jpg\",\"31061\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"31152\":\"https://berezka.cy/images/berezka/0031152_1.JPG\",\"31151\":\"https://berezka.cy/images/berezka/0031151_1.JPG\",\"8101\":\"https://berezka.cy/images/berezka/0008101_1.JPG\",\"31254\":\"https://berezka.cy/images/berezka/0031254_1.JPG\",\"31358\":\"https://berezka.cy/images/berezka/0031358_1.JPG\",\"31353\":\"https://berezka.cy/images/berezka/0031353_1.JPG\",\"31351\":\"https://berezka.cy/images/berezka/0031351_1.JPG\",\"31205\":\"https://berezka.cy/images/berezka/0031205_1.JPG\",\"31176\":\"https://berezka.cy/images/berezka/0031176_1.JPG\",\"31354\":\"https://berezka.cy/images/berezka/0031354_1.JPG\",\"31364\":\"https://berezka.cy/images/berezka/0031364_1.jpg\",\"15354\":\"https://berezka.cy/images/berezka/0015354_1.jpg\",\"31132\":\"https://berezka.cy/images/berezka/0031132_1.png\",\"31256\":\"https://berezka.cy/images/berezka/0031256_1.JPG\",\"15353\":\"https://berezka.cy/images/berezka/0015353_1.jpg\",\"31352\":\"https://berezka.cy/images/berezka/0031355_1.JPG\",\"31056\":\"https://berezka.cy/images/berezka/0031056_1.JPG\",\"34224\":\"https://berezka.cy/images/berezka/0034224_1.JPG\",\"31091\":\"https://berezka.cy/images/berezka/0031091_1.JPG\",\"31305\":\"https://berezka.cy/images/berezka/0031305_1.jpg\",\"31306\":\"https://berezka.cy/images/berezka/0031306_1.jpg\",\"31201\":\"https://berezka.cy/images/berezka/0031201_1.JPG\",\"31095\":\"https://berezka.cy/images/berezka/0031095_1.JPG\",\"31096\":\"https://berezka.cy/images/berezka/0031096_1.JPG\",\"31202\":\"https://berezka.cy/images/berezka/0031202_1.JPG\",\"31122\":\"https://berezka.cy/images/berezka/0031122_1.JPG\",\"30053\":\"https://berezka.cy/images/berezka/5240162797986375043.jpg\",\"30052\":\"https://berezka.cy/images/berezka/5240162797986375049.jpg\",\"30051\":\"https://berezka.cy/images/berezka/5240162797986375066.jpg\",\"31302\":\"https://berezka.cy/images/berezka/0031302_1.JPG\",\"30003\":\"https://berezka.cy/images/berezka/2024-07-24 10.55.57.jpg\",\"30002\":\"https://berezka.cy/images/berezka/2024-07-24 10.55.45.jpg\",\"30106\":\"https://berezka.cy/images/berezka/0030106_1.JPG\",\"31357\":\"https://berezka.cy/images/berezka/0031357_1.jpeg\",\"31301\":\"https://berezka.cy/images/berezka/0031301_1.JPG\",\"30102\":\"https://berezka.cy/images/berezka/0030102_1.JPG\",\"708102\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"708101\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"30104\":\"https://berezka.cy/images/berezka/0030104_1.JPG\",\"41532\":\"https://berezka.cy/images/berezka/0041532_1.png\",\"41533\":\"https://berezka.cy/images/berezka/0041533_1.png\",\"41531\":\"https://berezka.cy/images/berezka/0041531_1.png\",\"800126689\":\"https://berezka.cy/images/berezka/800126689_1.png\",\"800126688\":\"https://berezka.cy/images/berezka/800126688_1.png\",\"800126687\":\"https://berezka.cy/images/berezka/800126687_1.png\",\"800126685\":\"https://berezka.cy/images/berezka/800126685_1.png\",\"41511\":\"https://berezka.cy/images/berezka/0041511_1.jpg\",\"41510\":\"https://berezka.cy/images/berezka/0041510_1.jpg\",\"41256\":\"https://berezka.cy/images/berezka/0041256_1.jpg\",\"30001\":\"https://berezka.cy/images/berezka/0030001_1.JPG\",\"41458\":\"https://berezka.cy/images/berezka/0041458_1.jpg\",\"41208\":\"https://berezka.cy/images/berezka/0041208_1.jpg\",\"41205\":\"https://berezka.cy/images/berezka/0041205_1.jpg\",\"41457\":\"https://berezka.cy/images/berezka/0041457_1.jpg\",\"41454\":\"https://berezka.cy/images/berezka/0041454_1.JPG\",\"41506\":\"https://berezka.cy/images/berezka/0041506_1.JPG\",\"41504\":\"https://berezka.cy/images/berezka/0041504_1.JPG\",\"62442\":\"https://berezka.cy/images/berezka/0062442_1.jpg\",\"41509\":\"https://berezka.cy/images/berezka/6731eead427fa23e782a7040.jpg\",\"62441\":\"https://berezka.cy/images/berezka/0062441_1.jpg\",\"62440\":\"https://berezka.cy/images/berezka/0062440_1.jpg\",\"62439\":\"https://berezka.cy/images/berezka/0062439_1.jpg\",\"800126684\":\"https://berezka.cy/images/berezka/800126684_1.png\",\"55104\":\"https://berezka.cy/images/berezka/0055104_1.JPG\",\"55106\":\"https://berezka.cy/images/berezka/0055106_1.JPG\",\"30501\":\"https://berezka.cy/images/berezka/0030501_1.png\",\"55105\":\"https://berezka.cy/images/berezka/0055105_1.JPG\",\"800126680\":\"https://berezka.cy/images/berezka/800126680_1.png\",\"41014\":\"https://berezka.cy/images/berezka/0041014_1.jpg\",\"41016\":\"https://berezka.cy/images/berezka/0041016_1.png\",\"9271\":\"https://berezka.cy/images/berezka/0009271_1.jpg\",\"9272\":\"https://berezka.cy/images/berezka/0009272_1.jpg\",\"41254\":\"https://berezka.cy/images/berezka/0041254_1.jpg\",\"41255\":\"https://berezka.cy/images/berezka/0041255_1.jpg\",\"41453\":\"https://berezka.cy/images/berezka/0041453_1.JPG\",\"41252\":\"https://berezka.cy/images/berezka/0041252_1.jpg\",\"41118\":\"https://berezka.cy/images/berezka/0041118_1.jpg\",\"41251\":\"https://berezka.cy/images/berezka/0041251_1.jpg\",\"41116\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"41653\":\"https://berezka.cy/images/berezka/0041653_1.jpg\",\"41105\":\"https://berezka.cy/images/berezka/0041105_1.JPG\",\"41115\":\"https://berezka.cy/images/berezka/photo_2024-11-21_14-18-03.jpg\",\"9201\":\"https://berezka.cy/images/berezka/0009201_1.JPG\",\"41009\":\"https://berezka.cy/images/berezka/0041009_1.JPG\",\"41108\":\"https://berezka.cy/images/berezka/0041108_1.JPG\",\"41304\":\"https://berezka.cy/images/berezka/0041304_1.JPG\",\"41003\":\"https://berezka.cy/images/berezka/0041003_1.JPG\",\"9515\":\"https://berezka.cy/images/berezka/0009515_1.jpg\",\"9514\":\"https://berezka.cy/images/berezka/0009514_1.jpg\",\"9512\":\"https://berezka.cy/images/berezka/0009512_1.jpg\",\"9511\":\"https://berezka.cy/images/berezka/0009511_1.jpg\",\"9513\":\"https://berezka.cy/images/berezka/0009513_1.png\",\"9569\":\"https://berezka.cy/images/berezka/0009569_1.png\",\"800126683\":\"https://berezka.cy/images/berezka/800126683_1.png\",\"9571\":\"https://berezka.cy/images/berezka/0009571_1.png\",\"800126682\":\"https://berezka.cy/images/berezka/800126682_1.png\",\"800126681\":\"https://berezka.cy/images/berezka/800126681_1.png\",\"7557\":\"https://berezka.cy/images/berezka/0007557_1_1127.jpg\",\"7558\":\"https://berezka.cy/images/berezka/0007558_1.jpg\",\"9276\":\"https://berezka.cy/images/berezka/0009276_1.png\",\"9275\":\"https://berezka.cy/images/berezka/0009275_1.jpg\",\"41015\":\"https://berezka.cy/images/berezka/0041015_1.jpg\",\"41253\":\"https://berezka.cy/images/berezka/0041253_1.jpg\",\"41117\":\"https://berezka.cy/images/berezka/0041117_1.jpg\",\"702201\":\"https://berezka.cy/images/berezka/0702201_1.jpg\",\"702205\":\"https://berezka.cy/images/berezka/0702205_1.jpg\",\"702204\":\"https://berezka.cy/images/berezka/0702204_1_8109.jpg\",\"41152\":\"https://berezka.cy/images/berezka/photo_2024-11-11_10-39-43.jpg\",\"41521\":\"https://berezka.cy/images/berezka/0041521_1.JPG\",\"41651\":\"https://berezka.cy/images/berezka/0041651_1.JPG\",\"41652\":\"https://berezka.cy/images/berezka/0041652_1.JPG\",\"41308\":\"https://berezka.cy/images/berezka/0041308_1.JPG\",\"41004\":\"https://berezka.cy/images/berezka/0041004_1.JPG\",\"41307\":\"https://berezka.cy/images/berezka/0041307_1.JPG\",\"41151\":\"https://berezka.cy/images/berezka/0041151_1.JPG\",\"41705\":\"https://berezka.cy/images/berezka/2024-08-11 00.25.42.jpg\",\"41102\":\"https://berezka.cy/images/berezka/0041102_1.JPG\",\"41101\":\"https://berezka.cy/images/berezka/0041101_1.JPG\",\"41111\":\"https://berezka.cy/images/berezka/0041111_1.JPG\",\"9552\":\"https://berezka.cy/images/berezka/0009552_1.JPG\",\"9554\":\"https://berezka.cy/images/berezka/9554 2.jpg\",\"9551\":\"https://berezka.cy/images/berezka/0009551_1.JPG\",\"8000808\":\"https://berezka.cy/images/berezka/6888c8a70a5bea5e99dd0469.jpg\",\"105367\":\"https://berezka.cy/images/berezka/\\u0433\\u043e\\u043b\\u0443\\u0431\\u0430\\u044f.jpg\",\"41112\":\"https://berezka.cy/images/berezka/0041112_1.JPG\",\"105369\":\"https://berezka.cy/images/berezka/\\u0437\\u0435\\u043b\\u0435\\u043d\\u0430\\u044f.jpg\",\"105368\":\"https://berezka.cy/images/berezka/\\u0447\\u0435\\u0440\\u043d\\u0430\\u044f.jpg\",\"8000802\":\"https://berezka.cy/images/berezka/6888c5f956788e28e97941ba_7879.jpg\",\"8000801\":\"https://berezka.cy/images/berezka/6888c5f956788e28e97941ba_3204.jpg\",\"105352\":\"https://berezka.cy/images/berezka/0105352_1_4245.jpg\",\"105305\":\"https://berezka.cy/images/berezka/photo_2024-11-11_11-14-20.jpg\",\"105304\":\"https://berezka.cy/images/berezka/photo_2024-11-11_10-50-27.jpg\",\"105375\":\"https://berezka.cy/images/berezka/0105375_1.JPG\",\"104503\":\"https://berezka.cy/images/berezka/0104503_1.JPG\",\"105301\":\"https://berezka.cy/images/berezka/0105301_1.JPG\",\"105365\":\"https://berezka.cy/images/berezka/0105365_1.JPG\",\"105338\":\"https://berezka.cy/images/berezka/0105338.jpg\",\"105361\":\"https://berezka.cy/images/berezka/0105361_1.JPG\",\"105371\":\"https://berezka.cy/images/berezka/0105371_1.JPG\",\"105355\":\"https://berezka.cy/images/berezka/0105355_1.JPG\",\"105360\":\"https://berezka.cy/images/berezka/0105360_1.JPG\",\"105359\":\"https://berezka.cy/images/berezka/0105359_1.JPG\",\"105358\":\"https://berezka.cy/images/berezka/0105358_1.JPG\",\"105356\":\"https://berezka.cy/images/berezka/0105356_1.JPG\",\"105357\":\"https://berezka.cy/images/berezka/0105357_1.JPG\",\"105372\":\"https://berezka.cy/images/berezka/0105372_1.JPG\",\"105354\":\"https://berezka.cy/images/berezka/0105354_1.JPG\",\"105353\":\"https://berezka.cy/images/berezka/0105353_1.JPG\",\"105362\":\"https://berezka.cy/images/berezka/0105362_1.JPG\",\"105363\":\"https://berezka.cy/images/berezka/0105363_1.JPG\",\"105337\":\"https://berezka.cy/images/berezka/0105337_1.JPG\",\"105321\":\"https://berezka.cy/images/berezka/0105321_1.JPG\",\"105323\":\"https://berezka.cy/images/berezka/0105323_1.JPG\",\"105320\":\"https://berezka.cy/images/berezka/0105320_1.JPG\",\"105319\":\"https://berezka.cy/images/berezka/0105319_1.JPG\",\"105619\":\"https://berezka.cy/images/berezka/0105619_1.JPG\",\"105620\":\"https://berezka.cy/images/berezka/0105620_1.JPG\",\"105606\":\"https://berezka.cy/images/berezka/0105606_1.JPG\",\"105608\":\"https://berezka.cy/images/berezka/0105608_1.JPG\",\"105607\":\"https://berezka.cy/images/berezka/0105607_1.JPG\",\"104006\":\"https://berezka.cy/images/berezka/0104006_1.JPG\",\"105609\":\"https://berezka.cy/images/berezka/0105609_1.JPG\",\"8000807\":\"https://berezka.cy/images/berezka/6888c79156788e28e97941c5_9019.jpg\",\"8000803\":\"https://berezka.cy/images/berezka/6888c6fe56788e28e97941c4.jpg\",\"105317\":\"https://berezka.cy/images/berezka/0105317_1.JPG\",\"105318\":\"https://berezka.cy/images/berezka/0105318_1.JPG\",\"105306\":\"https://berezka.cy/images/berezka/photo_2024-11-11_11-04-27.jpg\",\"105617\":\"https://berezka.cy/images/berezka/0105617_1.JPG\",\"105618\":\"https://berezka.cy/images/berezka/0105618_1.JPG\",\"105616\":\"https://berezka.cy/images/berezka/0105616_1.JPG\",\"105615\":\"https://berezka.cy/images/berezka/0105615_1.JPG\",\"105501\":\"https://berezka.cy/images/berezka/0105501_1.JPG\",\"105505\":\"https://berezka.cy/images/berezka/0105505_1.JPG\",\"105610\":\"https://berezka.cy/images/berezka/0105610_1.JPG\",\"105612\":\"https://berezka.cy/images/berezka/0105612_1.JPG\",\"105611\":\"https://berezka.cy/images/berezka/0105611_1.JPG\",\"800125698\":\"https://berezka.cy/images/berezka/800125698_1.png\",\"80017713\":\"https://berezka.cy/images/berezka/691f27ed765a8ef53e41dc7a.jpg\",\"8000346\":\"https://berezka.cy/images/berezka/8000346_1.png\",\"91006\":\"https://berezka.cy/images/berezka/0091006_1.JPG\",\"1721\":\"https://berezka.cy/images/berezka/0001721_1.jpg\",\"1722\":\"https://berezka.cy/images/berezka/0001722_1.jpg\",\"1723\":\"https://berezka.cy/images/berezka/0001723_1.jpg\",\"1724\":\"https://berezka.cy/images/berezka/0001724_1.jpg\",\"1715\":\"https://berezka.cy/images/berezka/0001715_1.jpg\",\"2866\":\"https://berezka.cy/images/berezka/0002866_1.png\",\"2864\":\"https://berezka.cy/images/berezka/0002864_1.png\",\"2865\":\"https://berezka.cy/images/berezka/0002865_1.png\",\"2863\":\"https://berezka.cy/images/berezka/0002863_1.png\",\"541\":\"https://berezka.cy/images/berezka/0000541_1_9867.jpg\",\"800126232\":\"https://berezka.cy/images/berezka/800126232_1.png\",\"800126230\":\"https://berezka.cy/images/berezka/800126230_1.png\",\"800125553\":\"https://berezka.cy/images/berezka/800125553_1.png\",\"800126231\":\"https://berezka.cy/images/berezka/800126231_1.png\",\"8000513\":\"https://berezka.cy/images/berezka/6825d5f7aaa4c60da76f8aad (1).png\",\"8000335\":\"https://berezka.cy/images/berezka/8000335_1.png\",\"8000464\":\"https://berezka.cy/images/berezka/8000464_1.png\",\"800125897\":\"https://berezka.cy/images/berezka/67fcb8a5a5e969e222b35841 (1).jpg\",\"153\":\"https://berezka.cy/images/berezka/0000153_1.png\",\"800125939\":\"https://berezka.cy/images/berezka/684bc811d93d4d6526059f61.jpg\",\"2873\":\"https://berezka.cy/images/berezka/0002873_1.png\",\"2872\":\"https://berezka.cy/images/berezka/0002872_1.png\",\"800125628\":\"https://berezka.cy/images/berezka/photo_2024-11-08_12-04-10.jpg\",\"800125669\":\"https://berezka.cy/images/berezka/photo_2024-11-08_12-03-51.jpg\",\"800125668\":\"https://berezka.cy/images/berezka/photo_2024-11-08_12-03-57.jpg\",\"2802\":\"https://berezka.cy/images/berezka/0002802_1.JPG\",\"800126174\":\"https://berezka.cy/images/berezka/800126174_1.jpeg\",\"800126123\":\"https://berezka.cy/images/berezka/800126174_1_5660.jpeg\",\"800126175\":\"https://berezka.cy/images/berezka/800126175_1.png\",\"800126104\":\"https://berezka.cy/images/berezka/8001302_1.JPG\",\"800126458\":\"https://berezka.cy/images/berezka/800126458_1.png\",\"800126639\":\"https://berezka.cy/images/berezka/800126639_1.png\",\"800125986\":\"https://berezka.cy/images/berezka/800125986_1.png\",\"800126403\":\"https://berezka.cy/images/berezka/800126403_1.png\",\"8000271\":\"https://berezka.cy/images/berezka/8000271_1.png\",\"800125868\":\"https://berezka.cy/images/berezka/800125868_1.png\",\"8001360\":\"https://berezka.cy/images/berezka/8001360_1.png\",\"8001048\":\"https://berezka.cy/images/berezka/8001048_1.jpeg\",\"800125989\":\"https://berezka.cy/images/berezka/800125989_1.jpeg\",\"800126629\":\"https://berezka.cy/images/berezka/800126629_1.png\",\"800126799\":\"https://berezka.cy/images/berezka/800126799_1.png\",\"81\":\"https://berezka.cy/images/berezka/800125989_1.png\",\"800126008\":\"https://berezka.cy/images/berezka/800126008_1.png\",\"84\":\"https://berezka.cy/images/berezka/0000084_1.png\",\"800126816\":\"https://berezka.cy/images/berezka/800126816_1.png\",\"800125632\":\"https://berezka.cy/images/berezka/6828b2cc26ab3aa0d18e9411 (1).png\",\"800125633\":\"https://berezka.cy/images/berezka/6828b31b26ab3aa0d18e9412 (1).png\",\"800125984\":\"https://berezka.cy/images/berezka/6828b55a8a57ca1457e50a48 (1).png\",\"800126106\":\"https://berezka.cy/images/berezka/800126106_1.jpeg\",\"800126108\":\"https://berezka.cy/images/berezka/800126108_1.png\",\"800125892\":\"https://berezka.cy/images/berezka/6828b43c26ab3aa0d18e9414 (1).png\",\"800125987\":\"https://berezka.cy/images/berezka/684ab6e0c485169ac19ba74f (1).png\",\"80017525\":\"https://berezka.cy/images/berezka/80017525_1.png\",\"800126619\":\"https://berezka.cy/images/berezka/800126619_1.jpeg\",\"800126781\":\"https://berezka.cy/images/berezka/800126781_1.png\",\"800126761\":\"https://berezka.cy/images/berezka/800126781_1_4029.png\",\"800126785\":\"https://berezka.cy/images/berezka/800126781_1_4646.png\",\"800126854\":\"https://berezka.cy/images/berezka/800126854_1.png\",\"80017709\":\"https://berezka.cy/images/berezka/80017709_1_1937.png\",\"80017711\":\"https://berezka.cy/images/berezka/80017711_1_8277.png\",\"800126610\":\"https://berezka.cy/images/berezka/800126610_1.png\",\"80017715\":\"https://berezka.cy/images/berezka/80017715_1_8219.png\",\"800126556\":\"https://berezka.cy/images/berezka/800126556_1.png\",\"800126611\":\"https://berezka.cy/images/berezka/800126611_1.jpeg\",\"800126787\":\"https://berezka.cy/images/berezka/800126787_1.png\",\"91004\":\"https://berezka.cy/images/berezka/0091004_1_3892.png\",\"91007\":\"https://berezka.cy/images/berezka/0091007_1.png\",\"8000351\":\"https://berezka.cy/images/berezka/8000351_1.png\",\"800126750\":\"https://berezka.cy/images/berezka/800126750_1.png\",\"800126793\":\"https://berezka.cy/images/berezka/800126793_1.png\",\"8000311\":\"https://berezka.cy/images/berezka/8000311_1.png\",\"8000291\":\"https://berezka.cy/images/berezka/8000291_1.JPG\",\"8000437\":\"https://berezka.cy/images/berezka/8000437_1.JPG\",\"8000290\":\"https://berezka.cy/images/berezka/8000290_1.JPG\",\"8000307\":\"https://berezka.cy/images/berezka/8000307_1.JPG\",\"8001241\":\"https://berezka.cy/images/berezka/8001241_1.JPG\",\"8000295\":\"https://berezka.cy/images/berezka/8000295_1.JPG\",\"8001383\":\"https://berezka.cy/images/berezka/8001383_1.JPG\",\"800125563\":\"https://berezka.cy/images/berezka/0089101_1.JPG\",\"800125559\":\"https://berezka.cy/images/berezka/0089002_1.JPG\",\"800125560\":\"https://berezka.cy/images/berezka/0091127_1.JPG\",\"800125562\":\"https://berezka.cy/images/berezka/800125562_1_4464.png\",\"800125567\":\"https://berezka.cy/images/berezka/0089126_1.JPG\",\"800125565\":\"https://berezka.cy/images/berezka/0089010_1.JPG\",\"800125561\":\"https://berezka.cy/images/berezka/0089220_1.JPG\",\"800125566\":\"https://berezka.cy/images/berezka/8000261_1.JPG\",\"800125744\":\"https://berezka.cy/images/berezka/2024-08-06 12.08.54.jpg\",\"800125747\":\"https://berezka.cy/images/berezka/2024-08-06 12.13.20.jpg\",\"800125738\":\"https://berezka.cy/images/berezka/60eee8ab-8097-4035-afb3-ccebb6d13bfc.jpeg\",\"800126554\":\"https://berezka.cy/images/berezka/800126554_1.png\",\"800125741\":\"https://berezka.cy/images/berezka/800125741_1.png\",\"800125745\":\"https://berezka.cy/images/berezka/ed04954b-dc68-489e-aa11-3228de2ee8f9.jpeg\",\"800125742\":\"https://berezka.cy/images/berezka/800125742_1.png\",\"800125555\":\"https://berezka.cy/images/berezka/a8b106ca-c31c-4f75-959b-df6d581f3a34.jpeg\",\"800125740\":\"https://berezka.cy/images/berezka/699a3691-eb26-49d3-a605-8ddc35d18daf.jpeg\",\"800125749\":\"https://berezka.cy/images/berezka/68d1335a4936d9abdb516fe9_6385.jpg\",\"800125748\":\"https://berezka.cy/images/berezka/0800060_1.JPG\",\"800037\":\"https://berezka.cy/images/berezka/6731f298427fa23e782a70b3.jpg\",\"8000292\":\"https://berezka.cy/images/berezka/6731f298427fa23e782a70b8.jpg\",\"8001570\":\"https://berezka.cy/images/berezka/6731f298427fa23e782a70b0.jpg\",\"8001300\":\"https://berezka.cy/images/berezka/6731f298427fa23e782a70b1.jpg\",\"800125691\":\"https://berezka.cy/images/berezka/67a358d77713962ce2e918ae.jpg\",\"800125812\":\"https://berezka.cy/images/berezka/67a358f22e5c0e1f3c626163.jpg\",\"800049\":\"https://berezka.cy/images/berezka/67a363372e5c0e1f3c626175.jpg\",\"8000564\":\"https://berezka.cy/images/berezka/800564.jpg\",\"8000308\":\"https://berezka.cy/images/berezka/8000308.jpg\",\"800125810\":\"https://berezka.cy/images/berezka/4d39ca4c-159d-420b-a83a-720f08b16253.jpeg\",\"800125811\":\"https://berezka.cy/images/berezka/4f235c25-9e72-4d35-95d4-dddd9d2cd4eb.jpeg\",\"8001313\":\"https://berezka.cy/images/berezka/67a396af479c320b744ef1b2.jpg\",\"800092\":\"https://berezka.cy/images/berezka/6731f298427fa23e782a70af.jpg\",\"800091\":\"https://berezka.cy/images/berezka/6731f298427fa23e782a70ae (1).jpg\",\"800093\":\"https://berezka.cy/images/berezka/68d17b50c387ad431bfc844c_1876.jpg\",\"800125813\":\"https://berezka.cy/images/berezka/67e539746c1f285b14dcbb42 (1).jpg\",\"800126060\":\"https://berezka.cy/images/berezka/67a386153cbcbb5116a40a3f_1175.jpg\",\"53\":\"https://berezka.cy/images/berezka/67b496f604d30738d749f212-1_8712.jpg\",\"1728\":\"https://berezka.cy/images/berezka/0001728_1.jpg\",\"1727\":\"https://berezka.cy/images/berezka/67c0c8eeca21df22e0c8a0d3.jpg\",\"8001802\":\"https://berezka.cy/images/berezka/5249471688628888479.jpg\",\"800125758\":\"https://berezka.cy/images/berezka/5249471688628888479_9949.jpg\",\"8001803\":\"https://berezka.cy/images/berezka/8001806_1.JPG\",\"8001804\":\"https://berezka.cy/images/berezka/8001804_1.JPG\",\"8001805\":\"https://berezka.cy/images/berezka/8001805_1.JPG\",\"80017668\":\"https://berezka.cy/images/berezka/2024-07-11 01.12.46.jpg\",\"80017706\":\"https://berezka.cy/images/berezka/2024-07-11 01.12.28.jpg\",\"800126584\":\"https://berezka.cy/images/berezka/800126584_1.png\",\"18178\":\"https://berezka.cy/images/berezka/0018178_1.png\",\"18707\":\"https://berezka.cy/images/berezka/0018707_1.png\",\"18287\":\"https://berezka.cy/images/berezka/0018287_1.jpg\",\"18286\":\"https://berezka.cy/images/berezka/0018286_1.jpg\",\"18285\":\"https://berezka.cy/images/berezka/0018285_1.jpg\",\"18284\":\"https://berezka.cy/images/berezka/0018284_1.jpg\",\"18283\":\"https://berezka.cy/images/berezka/0018283_1 (2).jpg\",\"18159\":\"https://berezka.cy/images/berezka/0018159_1.jpg\",\"18157\":\"https://berezka.cy/images/berezka/0018157_1.jpg\",\"18156\":\"https://berezka.cy/images/berezka/0018156_1.jpg\",\"18354\":\"https://berezka.cy/images/berezka/0018354_1.jpg\",\"18353\":\"https://berezka.cy/images/berezka/0018353_1.jpg\",\"18352\":\"https://berezka.cy/images/berezka/0018352_1.jpg\",\"18706\":\"https://berezka.cy/images/berezka/0018706_1.jpg\",\"18705\":\"https://berezka.cy/images/berezka/0018705_1_3558.jpg\",\"18703\":\"https://berezka.cy/images/berezka/0018703_1.jpg\",\"18702\":\"https://berezka.cy/images/berezka/0018702_1.jpg\",\"18701\":\"https://berezka.cy/images/berezka/0018701_1.jpg\",\"18275\":\"https://berezka.cy/images/berezka/0018275_1.jpg\",\"8000450\":\"https://berezka.cy/images/berezka/67b49a588b08e2436d66fabd (1).jpg\",\"18441\":\"https://berezka.cy/images/berezka/0018441_1.JPG\",\"18429\":\"https://berezka.cy/images/berezka/0018429_1.JPG\",\"18437\":\"https://berezka.cy/images/berezka/0018437_1.JPG\",\"18440\":\"https://berezka.cy/images/berezka/0018440_1.JPG\",\"18428\":\"https://berezka.cy/images/berezka/0018428_1.JPG\",\"18153\":\"https://berezka.cy/images/berezka/672e0bf9dc7d184f54aa1316 (1).jpg\",\"18155\":\"https://berezka.cy/images/berezka/0018155_1.JPG\",\"18151\":\"https://berezka.cy/images/berezka/0018151_1.JPG\",\"80017682\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"18252\":\"https://berezka.cy/images/berezka/0018252_1.JPG\",\"18251\":\"https://berezka.cy/images/berezka/0018251_1.JPG\",\"18431\":\"https://berezka.cy/images/berezka/0018431_1.JPG\",\"8000451\":\"https://berezka.cy/images/berezka/67b499dfd8150d51786fe032 (2).jpg\",\"8000452\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"17410\":\"https://berezka.cy/images/berezka/0017410_1.png\",\"17409\":\"https://berezka.cy/images/berezka/0017409_1.png\",\"17402\":\"https://berezka.cy/images/berezka/0017402_1.png\",\"17401\":\"https://berezka.cy/images/berezka/0017401_1.png\",\"18161\":\"https://berezka.cy/images/berezka/0018161_1.jpg\",\"18160\":\"https://berezka.cy/images/berezka/0018160_1.jpg\",\"18158\":\"https://berezka.cy/images/berezka/0018158_1.jpg\",\"18508\":\"https://berezka.cy/images/berezka/0018508_1.jpg\",\"704053\":\"https://berezka.cy/images/berezka/photo_2024-11-11_12-16-01.jpg\",\"704052\":\"https://berezka.cy/images/berezka/photo_2024-11-11_12-06-10.jpg\",\"704051\":\"https://berezka.cy/images/berezka/photo_2024-11-11_12-16-41.jpg\",\"17188\":\"https://berezka.cy/images/berezka/0017188_1.JPG\",\"18405\":\"https://berezka.cy/images/berezka/0018405_1.JPG\",\"18406\":\"https://berezka.cy/images/berezka/0018406_1.JPG\",\"18222\":\"https://berezka.cy/images/berezka/0018222_1.JPG\",\"18453\":\"https://berezka.cy/images/berezka/0018453_1.jpg\",\"2008018\":\"https://berezka.cy/images/berezka/2008018_1.jpg\",\"2008017\":\"https://berezka.cy/images/berezka/2008017_1.jpg\",\"17405\":\"https://berezka.cy/images/berezka/0017405_1.png\",\"17404\":\"https://berezka.cy/images/berezka/0017404_1.png\",\"17403\":\"https://berezka.cy/images/berezka/0017403_1.png\",\"17315\":\"https://berezka.cy/images/berezka/0017315_1.jpg\",\"17314\":\"https://berezka.cy/images/berezka/0017314_1.jpg\",\"17303\":\"https://berezka.cy/images/berezka/0017303_1.jpg\",\"17302\":\"https://berezka.cy/images/berezka/0017302_1.jpg\",\"17301\":\"https://berezka.cy/images/berezka/0017301_1.jpg\",\"18444\":\"https://berezka.cy/images/berezka/0018444_1.jpg\",\"18602\":\"https://berezka.cy/images/berezka/18602 .jpg\",\"18601\":\"https://berezka.cy/images/berezka/18601.jpg\",\"780726\":\"https://berezka.cy/images/berezka/0780726_1.png\",\"780725\":\"https://berezka.cy/images/berezka/0780725_1.png\",\"780724\":\"https://berezka.cy/images/berezka/0780724_1.png\",\"780723\":\"https://berezka.cy/images/berezka/0780723_1.png\",\"18173\":\"https://berezka.cy/images/berezka/0018173_1.jpg\",\"18212\":\"https://berezka.cy/images/berezka/photo_2024-11-20_11-46-54.jpg\",\"18174\":\"https://berezka.cy/images/berezka/0018174_1.JPG\",\"17183\":\"https://berezka.cy/images/berezka/0017183_1.JPG\",\"17181\":\"https://berezka.cy/images/berezka/0017181_1.JPG\",\"780718\":\"https://berezka.cy/images/berezka/0780718_1.JPG\",\"17182\":\"https://berezka.cy/images/berezka/0017182_1.JPG\",\"18432\":\"https://berezka.cy/images/berezka/0018432_1.JPG\",\"17313\":\"https://berezka.cy/images/berezka/0017313_1.jpg\",\"17312\":\"https://berezka.cy/images/berezka/0017312_1.jpg\",\"704056\":\"https://berezka.cy/images/berezka/0704056_1.jpg\",\"704054\":\"https://berezka.cy/images/berezka/0704054_1_9897.jpg\",\"17194\":\"https://berezka.cy/images/berezka/0017194_1.jpg\",\"17165\":\"https://berezka.cy/images/berezka/2024-06-06 11.37.33.jpg\",\"18424\":\"https://berezka.cy/images/berezka/0018424_1.JPG\",\"18443\":\"https://berezka.cy/images/berezka/0018443_1.JPG\",\"18442\":\"https://berezka.cy/images/berezka/0018442_1.JPG\",\"17322\":\"https://berezka.cy/images/berezka/0017322_1.jpg\",\"18177\":\"https://berezka.cy/images/berezka/0018177_1.jpg\",\"18403\":\"https://berezka.cy/images/berezka/0018403_1.JPG\",\"8000779\":\"https://berezka.cy/images/berezka/8000779_1.JPG\",\"800040\":\"https://berezka.cy/images/berezka/0800040_1.JPG\",\"8000778\":\"https://berezka.cy/images/berezka/8000778_1.JPG\",\"2008028\":\"https://berezka.cy/images/berezka/2008028_1.jpg\",\"2008027\":\"https://berezka.cy/images/berezka/2008027_1.png\",\"2008026\":\"https://berezka.cy/images/berezka/2008026_1.jpg\",\"2008025\":\"https://berezka.cy/images/berezka/2008025_1.jpg\",\"2008024\":\"https://berezka.cy/images/berezka/2008024_1.jpg\",\"2008023\":\"https://berezka.cy/images/berezka/2008023_1.jpg\",\"2008022\":\"https://berezka.cy/images/berezka/2008022_1.jpg\",\"2008021\":\"https://berezka.cy/images/berezka/2008021_1.jpg\",\"2008020\":\"https://berezka.cy/images/berezka/2008020_1.jpg\",\"2008019\":\"https://berezka.cy/images/berezka/2008019_1.jpg\",\"2008016\":\"https://berezka.cy/images/berezka/2008016_1.jpg\",\"2008015\":\"https://berezka.cy/images/berezka/2008015_1.jpg\",\"2008014\":\"https://berezka.cy/images/berezka/2008014_1.jpg\",\"2008013\":\"https://berezka.cy/images/berezka/2008013_1.jpg\",\"2008012\":\"https://berezka.cy/images/berezka/2008012_1.jpg\",\"2008011\":\"https://berezka.cy/images/berezka/2008011_1.jpg\",\"2008010\":\"https://berezka.cy/images/berezka/2008010_1.jpg\",\"2008009\":\"https://berezka.cy/images/berezka/2008009_1.jpg\",\"2008008\":\"https://berezka.cy/images/berezka/2008008_1.jpg\",\"2008006\":\"https://berezka.cy/images/berezka/2008006_1.jpg\",\"2008007\":\"https://berezka.cy/images/berezka/2008007_1.jpg\",\"2008005\":\"https://berezka.cy/images/berezka/2008005_1.jpg\",\"2008004\":\"https://berezka.cy/images/berezka/2008004_1.jpg\",\"2008003\":\"https://berezka.cy/images/berezka/2008003_1.jpg\",\"2008002\":\"https://berezka.cy/images/berezka/2008002_1.jpg\",\"2008001\":\"https://berezka.cy/images/berezka/2008001_1.jpg\",\"17321\":\"https://berezka.cy/images/berezka/0017321_1.png\",\"17320\":\"https://berezka.cy/images/berezka/0017320_1.png\",\"17319\":\"https://berezka.cy/images/berezka/0017319_1.png\",\"17318\":\"https://berezka.cy/images/berezka/0017318_1.png\",\"17419\":\"https://berezka.cy/images/berezka/0017419_1.png\",\"17418\":\"https://berezka.cy/images/berezka/0017418_1.png\",\"17416\":\"https://berezka.cy/images/berezka/0017416_1.png\",\"17417\":\"https://berezka.cy/images/berezka/0017417_1.png\",\"17415\":\"https://berezka.cy/images/berezka/0017415_1.png\",\"17414\":\"https://berezka.cy/images/berezka/0017414_1.png\",\"17413\":\"https://berezka.cy/images/berezka/0017413_1.png\",\"17412\":\"https://berezka.cy/images/berezka/0017412_1.png\",\"17411\":\"https://berezka.cy/images/berezka/0017411_1.png\",\"17317\":\"https://berezka.cy/images/berezka/0017317_1.jpg\",\"17316\":\"https://berezka.cy/images/berezka/0017316_1.jpg\",\"17311\":\"https://berezka.cy/images/berezka/0017311_1.jpg\",\"17310\":\"https://berezka.cy/images/berezka/0017310_1.jpg\",\"17309\":\"https://berezka.cy/images/berezka/0017309_1.jpg\",\"17308\":\"https://berezka.cy/images/berezka/0017308_1.jpg\",\"17307\":\"https://berezka.cy/images/berezka/0017307_1.jpg\",\"17306\":\"https://berezka.cy/images/berezka/0017306_1.jpg\",\"17305\":\"https://berezka.cy/images/berezka/0017305_1.jpg\",\"17304\":\"https://berezka.cy/images/berezka/0017304_1.jpeg\",\"18448\":\"https://berezka.cy/images/berezka/0018448_1.jpg\",\"18447\":\"https://berezka.cy/images/berezka/0018447_1.jpg\",\"18446\":\"https://berezka.cy/images/berezka/0018446_1.jpg\",\"18445\":\"https://berezka.cy/images/berezka/0018445_1.jpg\",\"18414\":\"https://berezka.cy/images/berezka/0018414_1.JPG\",\"18413\":\"https://berezka.cy/images/berezka/0018413_1.JPG\",\"18412\":\"https://berezka.cy/images/berezka/0018412_1.jpg\",\"18411\":\"https://berezka.cy/images/berezka/0018411_1.JPG\",\"4462\":\"https://berezka.cy/images/berezka/0004462_1.png\",\"4461\":\"https://berezka.cy/images/berezka/0004461_1.png\",\"4643\":\"https://berezka.cy/images/berezka/0004643_1.jpg\",\"4642\":\"https://berezka.cy/images/berezka/0004642_1.jpg\",\"4641\":\"https://berezka.cy/images/berezka/0004641_1.jpg\",\"4460\":\"https://berezka.cy/images/berezka/0004460_1.jpg\",\"4459\":\"https://berezka.cy/images/berezka/0004459_1.jpg\",\"4458\":\"https://berezka.cy/images/berezka/0004458_1.jpg\",\"4457\":\"https://berezka.cy/images/berezka/0004457_1.jpg\",\"4456\":\"https://berezka.cy/images/berezka/0004456_1.jpg\",\"4631\":\"https://berezka.cy/images/berezka/0004631_1.jpg\",\"4455\":\"https://berezka.cy/images/berezka/0004455_1.jpg\",\"4422\":\"https://berezka.cy/images/berezka/0004422_1.JPG\",\"4453\":\"https://berezka.cy/images/berezka/0004453_1.JPG\",\"4451\":\"https://berezka.cy/images/berezka/0004451_1.JPG\",\"4407\":\"https://berezka.cy/images/berezka/0004407_1.JPG\",\"4406\":\"https://berezka.cy/images/berezka/0004406_1.JPG\",\"4403\":\"https://berezka.cy/images/berezka/0004403_1.JPG\",\"4402\":\"https://berezka.cy/images/berezka/0004402_1.JPG\",\"4401\":\"https://berezka.cy/images/berezka/0004401_1.JPG\",\"98895\":\"https://berezka.cy/images/berezka/0098895_1.JPG\",\"98894\":\"https://berezka.cy/images/berezka/0098894_1.JPG\",\"98893\":\"https://berezka.cy/images/berezka/0098893_1.JPG\",\"98887\":\"https://berezka.cy/images/berezka/0098887_1.JPG\",\"96501\":\"https://berezka.cy/images/berezka/0096501_1.JPG\",\"96502\":\"https://berezka.cy/images/berezka/0096502_1.JPG\",\"102506\":\"https://berezka.cy/images/berezka/0102506_1.JPG\",\"102501\":\"https://berezka.cy/images/berezka/0102501_1.JPG\",\"102509\":\"https://berezka.cy/images/berezka/0102509_1.JPG\",\"8001619\":\"https://berezka.cy/images/berezka/8001619_1.JPG\",\"1800\":\"https://berezka.cy/images/berezka/0001800_1.png\",\"1799\":\"https://berezka.cy/images/berezka/0001799_1.png\",\"1796\":\"https://berezka.cy/images/berezka/0001796_1.png\",\"1795\":\"https://berezka.cy/images/berezka/0001795_1.png\",\"900966\":\"https://berezka.cy/images/berezka/0900966-1.jpg\",\"900965\":\"https://berezka.cy/images/berezka/0900965_1.jpg\",\"4336\":\"https://berezka.cy/images/berezka/0004336_1.png\",\"4335\":\"https://berezka.cy/images/berezka/0004335_1.png\",\"4214\":\"https://berezka.cy/images/berezka/0004214_1.jpg\",\"4213\":\"https://berezka.cy/images/berezka/0004213_1.png\",\"4212\":\"https://berezka.cy/images/berezka/0004212_1.png\",\"4211\":\"https://berezka.cy/images/berezka/0004211_1.png\",\"900844\":\"https://berezka.cy/images/berezka/0900844_1.png\",\"4609\":\"https://berezka.cy/images/berezka/0004609_1.png\",\"4374\":\"https://berezka.cy/images/berezka/0004374_1.png\",\"4170\":\"https://berezka.cy/images/berezka/0004170_1.png\",\"4190\":\"https://berezka.cy/images/berezka/0004189_1_1885.png\",\"4189\":\"https://berezka.cy/images/berezka/0004189_1.png\",\"4173\":\"https://berezka.cy/images/berezka/0004173_1.png\",\"4172\":\"https://berezka.cy/images/berezka/0004172_1.png\",\"4171\":\"https://berezka.cy/images/berezka/0004171_1.png\",\"4169\":\"https://berezka.cy/images/berezka/0004169_1.png\",\"4168\":\"https://berezka.cy/images/berezka/0004168_1.png\",\"4210\":\"https://berezka.cy/images/berezka/0004210_1.png\",\"4209\":\"https://berezka.cy/images/berezka/0004209_1.png\",\"4208\":\"https://berezka.cy/images/berezka/0004208_1.png\",\"4207\":\"https://berezka.cy/images/berezka/0004207_1.png\",\"4206\":\"https://berezka.cy/images/berezka/0004206_1.png\",\"4205\":\"https://berezka.cy/images/berezka/0004205_1.png\",\"4204\":\"https://berezka.cy/images/berezka/0004204_1.png\",\"4163\":\"https://berezka.cy/images/berezka/0004163_1.png\",\"4162\":\"https://berezka.cy/images/berezka/0004162_1.png\",\"4161\":\"https://berezka.cy/images/berezka/0004161_1.png\",\"4334\":\"https://berezka.cy/images/berezka/0004334_1.png\",\"4370\":\"https://berezka.cy/images/berezka/0004370_1.jpg\",\"4192\":\"https://berezka.cy/images/berezka/0004192_1.jpg\",\"4333\":\"https://berezka.cy/images/berezka/0004333_1.jpg\",\"4369\":\"https://berezka.cy/images/berezka/0004369_1.jpg\",\"4368\":\"https://berezka.cy/images/berezka/0004368_1.jpg\",\"4367\":\"https://berezka.cy/images/berezka/0004367_1.jpg\",\"4366\":\"https://berezka.cy/images/berezka/0004366_1.jpg\",\"800126002\":\"https://berezka.cy/images/berezka/68ac3730fd1627f0fa885014.jpg\",\"4326\":\"https://berezka.cy/images/berezka/0004326_1.jpg\",\"4325\":\"https://berezka.cy/images/berezka/0004325_1.jpg\",\"4399\":\"https://berezka.cy/images/berezka/0004399_1.jpg\",\"4362\":\"https://berezka.cy/images/berezka/0004362_1.JPG\",\"4318\":\"https://berezka.cy/images/berezka/0004318_1.JPG\",\"4308\":\"https://berezka.cy/images/berezka/0004308_1.JPG\",\"4302\":\"https://berezka.cy/images/berezka/0004302_1.JPG\",\"4191\":\"https://berezka.cy/images/berezka/0004191_1.JPG\",\"4309\":\"https://berezka.cy/images/berezka/0004309_1.JPG\",\"4314\":\"https://berezka.cy/images/berezka/0004314_1.JPG\",\"4306\":\"https://berezka.cy/images/berezka/0004306_1.JPG\",\"4301\":\"https://berezka.cy/images/berezka/0004301_1.JPG\",\"4305\":\"https://berezka.cy/images/berezka/0004305_1.JPG\",\"4327\":\"https://berezka.cy/images/berezka/0004327_1.JPG\",\"4310\":\"https://berezka.cy/images/berezka/0004310_1.JPG\",\"4312\":\"https://berezka.cy/images/berezka/0004312_1.JPG\",\"4304\":\"https://berezka.cy/images/berezka/0004304_1.JPG\",\"4166\":\"https://berezka.cy/images/berezka/0004166_1.png\",\"4165\":\"https://berezka.cy/images/berezka/0004165_1.png\",\"4164\":\"https://berezka.cy/images/berezka/0004164_1.png\",\"4316\":\"https://berezka.cy/images/berezka/0004316_1.JPG\",\"4313\":\"https://berezka.cy/images/berezka/0004313_1.JPG\",\"3256\":\"https://berezka.cy/images/berezka/0003256_1.png\",\"900912\":\"https://berezka.cy/images/berezka/0900912_1.png\",\"4203\":\"https://berezka.cy/images/berezka/0004203_1.png\",\"4202\":\"https://berezka.cy/images/berezka/0004202_1.png\",\"4201\":\"https://berezka.cy/images/berezka/0004201_1.png\",\"3263\":\"https://berezka.cy/images/berezka/0003263_1.png\",\"3262\":\"https://berezka.cy/images/berezka/0003262_1.png\",\"3261\":\"https://berezka.cy/images/berezka/0003261_1.png\",\"92521\":\"https://berezka.cy/images/berezka/0092521_1.jpg\",\"92519\":\"https://berezka.cy/images/berezka/0092519_1.jpg\",\"92518\":\"https://berezka.cy/images/berezka/0092518_1.jpg\",\"92517\":\"https://berezka.cy/images/berezka/0092517_1.jpg\",\"92516\":\"https://berezka.cy/images/berezka/0092516_1.jpg\",\"92515\":\"https://berezka.cy/images/berezka/0092515_1.jpg\",\"92514\":\"https://berezka.cy/images/berezka/0092514_1.jpg\",\"92513\":\"https://berezka.cy/images/berezka/0092513_1.jpg\",\"3252\":\"https://berezka.cy/images/berezka/0003252_1.jpg\",\"3251\":\"https://berezka.cy/images/berezka/0003251_1.jpg\",\"3216\":\"https://berezka.cy/images/berezka/0003216_1.jpg\",\"3215\":\"https://berezka.cy/images/berezka/0003215_1_9397.jpg\",\"3213\":\"https://berezka.cy/images/berezka/0003213_1.JPG\",\"3212\":\"https://berezka.cy/images/berezka/0003212_1.JPG\",\"3214\":\"https://berezka.cy/images/berezka/0003211_1.JPG\",\"2354\":\"https://berezka.cy/images/berezka/0002354_1.jpg\",\"2352\":\"https://berezka.cy/images/berezka/0002352_1.jpg\",\"2368\":\"https://berezka.cy/images/berezka/0002368_1.png\",\"2367\":\"https://berezka.cy/images/berezka/0002367_1.png\",\"2351\":\"https://berezka.cy/images/berezka/0002351_1.JPG\",\"2302\":\"https://berezka.cy/images/berezka/0002302_1.JPG\",\"2304\":\"https://berezka.cy/images/berezka/0002304_1.JPG\",\"2307\":\"https://berezka.cy/images/berezka/0002307_1.JPG\",\"2357\":\"https://berezka.cy/images/berezka/0002357_1.JPG\",\"8001325\":\"https://berezka.cy/images/berezka/2024-07-11 01.12.58.jpg\",\"2358\":\"https://berezka.cy/images/berezka/0002358_1.JPG\",\"2308\":\"https://berezka.cy/images/berezka/0002308_1.JPG\",\"2356\":\"https://berezka.cy/images/berezka/0002356_1.JPG\",\"2301\":\"https://berezka.cy/images/berezka/0002301_1.JPG\",\"2303\":\"https://berezka.cy/images/berezka/0002303_1.JPG\",\"2355\":\"https://berezka.cy/images/berezka/0002355_1.JPG\",\"2353\":\"https://berezka.cy/images/berezka/0002353_1.JPG\",\"2360\":\"https://berezka.cy/images/berezka/0002360_1.JPG\",\"2359\":\"https://berezka.cy/images/berezka/0002359_1.JPG\",\"2325\":\"https://berezka.cy/images/berezka/0002325_1.JPG\",\"2324\":\"https://berezka.cy/images/berezka/0002324_1.JPG\",\"2321\":\"https://berezka.cy/images/berezka/0002321_1.JPG\",\"2323\":\"https://berezka.cy/images/berezka/0002323_1.JPG\",\"2322\":\"https://berezka.cy/images/berezka/0002322_1.JPG\",\"2503\":\"https://berezka.cy/images/berezka/0002503_1.jpg\",\"2502\":\"https://berezka.cy/images/berezka/0002502_1.jpg\",\"82121\":\"https://berezka.cy/images/berezka/0082121_1.jpg\",\"800125953\":\"https://berezka.cy/images/berezka/682e2fe09468da7f3c3f49c7.png\",\"800125952\":\"https://berezka.cy/images/berezka/682e2fd19468da7f3c3f49c6.png\",\"800125951\":\"https://berezka.cy/images/berezka/682e2d92d60ab6df1fc1e24b.png\",\"800125950\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"800125949\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"800125948\":\"https://berezka.cy/images/berezka/682e2d832d64249a40d4808e.png\",\"704211\":\"https://berezka.cy/images/berezka/0704211_1.jpg\",\"800126710\":\"https://berezka.cy/images/berezka/800126710_1.png\",\"800126709\":\"https://berezka.cy/images/berezka/800126709_1.png\",\"800126708\":\"https://berezka.cy/images/berezka/800126708_1.png\",\"800126707\":\"https://berezka.cy/images/berezka/800126707_1.png\",\"800125900\":\"https://berezka.cy/images/berezka/800125900_1.jpg\",\"800126012\":\"https://berezka.cy/images/berezka/686e98b32493465afc08c7fa.jpg\",\"238\":\"https://berezka.cy/images/berezka/686e912c835c67d7c2ee6c1f.jpg\",\"800126013\":\"https://berezka.cy/images/berezka/686e8fbd2493465afc08c7ea.jpg\",\"270\":\"https://berezka.cy/images/berezka/686e8f19835c67d7c2ee6c1e_6590.jpg\",\"800125779\":\"https://berezka.cy/images/berezka/67a35aed7713962ce2e918bb (1) (1).png\",\"707505\":\"https://berezka.cy/images/berezka/0707505_1.jpg\",\"800125780\":\"https://berezka.cy/images/berezka/8001010_1.JPG\",\"8001009\":\"https://berezka.cy/images/berezka/5249471688628888490.jpg\",\"900100\":\"https://berezka.cy/images/berezka/8001009_1.jpeg\",\"800125692\":\"https://berezka.cy/images/berezka/8001034_1.JPG\",\"80017717\":\"https://berezka.cy/images/berezka/5249471688628888498.jpg\",\"8001011\":\"https://berezka.cy/images/berezka/6ae48dc86bc964bf3bf8ff59 (1).png\",\"8001058\":\"https://berezka.cy/images/berezka/8001058_1.JPG\",\"80017543\":\"https://berezka.cy/images/berezka/8001001_1.JPG\",\"80017575\":\"https://berezka.cy/images/berezka/5249471688628888496.jpg\",\"900094\":\"https://berezka.cy/images/berezka/5249471688628888494.jpg\",\"8000339\":\"https://berezka.cy/images/berezka/8001002_1.JPG\",\"8001625\":\"https://berezka.cy/images/berezka/67a609217713962ce2e91e33 (1).png\",\"264\":\"https://berezka.cy/images/berezka/0000264_1.jpeg\",\"800125993\":\"https://berezka.cy/images/berezka/0000235_1.JPG\",\"900122\":\"https://berezka.cy/images/berezka/67a35a992e5c0e1f3c626169 (1).png\",\"800125781\":\"https://berezka.cy/images/berezka/67a35acb7713962ce2e918ba (1).png\",\"235\":\"https://berezka.cy/images/berezka/apricots-white-background_824544-19 (1).jpg\",\"800126711\":\"https://berezka.cy/images/berezka/800126711_1.png\",\"703502\":\"https://berezka.cy/images/berezka/685924d478f5622c39ff87c9.jpg\",\"900007\":\"https://berezka.cy/images/berezka/5249471688628888488.jpg\",\"8001038\":\"https://berezka.cy/images/berezka/8001038_1.JPG\",\"8001178\":\"https://berezka.cy/images/berezka/8001008_1.JPG\",\"8001039\":\"https://berezka.cy/images/berezka/8001039_1.JPG\",\"25012\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"25203\":\"https://berezka.cy/images/berezka/0025203_1.jpg\",\"26006\":\"https://berezka.cy/images/berezka/0026006_1.JPG\",\"26005\":\"https://berezka.cy/images/berezka/0026005_1.JPG\",\"25035\":\"https://berezka.cy/images/berezka/0025035_1.JPG\",\"25036\":\"https://berezka.cy/images/berezka/0025036_1.JPG\",\"25025\":\"https://berezka.cy/images/berezka/0025025_1.JPG\",\"25028\":\"https://berezka.cy/images/berezka/0025028_1.JPG\",\"25002\":\"https://berezka.cy/images/berezka/0025002_1.JPG\",\"25039\":\"https://berezka.cy/images/berezka/0025039_1.JPG\",\"21508\":\"https://berezka.cy/images/berezka/0021508_1.JPG\",\"21702\":\"https://berezka.cy/images/berezka/0021702_1.jpg\",\"21701\":\"https://berezka.cy/images/berezka/0021701_1_8305.jpg\",\"25020\":\"https://berezka.cy/images/berezka/0025020_1.JPG\",\"25034\":\"https://berezka.cy/images/berezka/0025034_1.JPG\",\"21504\":\"https://berezka.cy/images/berezka/0021504_1.JPG\",\"21503\":\"https://berezka.cy/images/berezka/0021503_1.JPG\",\"26042\":\"https://berezka.cy/images/berezka/0026042_1.png\",\"21520\":\"https://berezka.cy/images/berezka/0021520_1.png\",\"26035\":\"https://berezka.cy/images/berezka/0026035_1_7680.png\",\"26034\":\"https://berezka.cy/images/berezka/0026034_1.png\",\"26027\":\"https://berezka.cy/images/berezka/0026027_1_4406.jpg\",\"25009\":\"https://berezka.cy/images/berezka/photo_2024-11-15_11-38-33.jpg\",\"26021\":\"https://berezka.cy/images/berezka/6dffaf26-1687-4770-bac9-36181f198c70.jpeg\",\"26008\":\"https://berezka.cy/images/berezka/0026008_1.JPG\",\"25017\":\"https://berezka.cy/images/berezka/0025017_1.JPG\",\"25022\":\"https://berezka.cy/images/berezka/0025022_1.JPG\",\"25019\":\"https://berezka.cy/images/berezka/0025019_1.JPG\",\"25201\":\"https://berezka.cy/images/berezka/0025201_1.JPG\",\"25038\":\"https://berezka.cy/images/berezka/0025038_1.JPG\",\"25018\":\"https://berezka.cy/images/berezka/0025018_1.JPG\",\"25016\":\"https://berezka.cy/images/berezka/0025016_1.JPG\",\"25033\":\"https://berezka.cy/images/berezka/0025033_1.JPG\",\"26040\":\"https://berezka.cy/images/berezka/0026040_1.png\",\"25060\":\"https://berezka.cy/images/berezka/0025060_1.jpg\",\"22015\":\"https://berezka.cy/images/berezka/0022015_1.jpg\",\"22014\":\"https://berezka.cy/images/berezka/0022014_1.jpg\",\"22013\":\"https://berezka.cy/images/berezka/022013_1.jpg\",\"22012\":\"https://berezka.cy/images/berezka/0022012_1.jpg\",\"22011\":\"https://berezka.cy/images/berezka/0022011_1.jpg\",\"25059\":\"https://berezka.cy/images/berezka/0025059_1.png\",\"25058\":\"https://berezka.cy/images/berezka/0025058_1.png\",\"26033\":\"https://berezka.cy/images/berezka/0026033_1.jpg\",\"26032\":\"https://berezka.cy/images/berezka/0026032_1.jpg\",\"21519\":\"https://berezka.cy/images/berezka/0021519_1.jpg\",\"21518\":\"https://berezka.cy/images/berezka/0021518_1.jpg\",\"21517\":\"https://berezka.cy/images/berezka/0021517_1.jpg\",\"21516\":\"https://berezka.cy/images/berezka/0021516_1.jpg\",\"21515\":\"https://berezka.cy/images/berezka/0021515_1.jpg\",\"25057\":\"https://berezka.cy/images/berezka/0025057_1.jpg\",\"26030\":\"https://berezka.cy/images/berezka/0026030_1.jpg\",\"26029\":\"https://berezka.cy/images/berezka/0026029_1.jpg\",\"26028\":\"https://berezka.cy/images/berezka/0026028_1.jpg\",\"16006\":\"https://berezka.cy/images/berezka/0016006_1.jpg\",\"21514\":\"https://berezka.cy/images/berezka/0021514_1.jpg\",\"21509\":\"https://berezka.cy/images/berezka/0021509_1_2596.jpg\",\"26020\":\"https://berezka.cy/images/berezka/5246835308853584008.jpg\",\"26014\":\"https://berezka.cy/images/berezka/0026014_1.JPG\",\"26012\":\"https://berezka.cy/images/berezka/0026012_1.JPG\",\"26010\":\"https://berezka.cy/images/berezka/0026010_1.JPG\",\"21513\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"25047\":\"https://berezka.cy/images/berezka/0025047_1.JPG\",\"25048\":\"https://berezka.cy/images/berezka/0025048_1.JPG\",\"25049\":\"https://berezka.cy/images/berezka/0025049_1.JPG\",\"25051\":\"https://berezka.cy/images/berezka/0025051_1.JPG\",\"26031\":\"https://berezka.cy/images/berezka/0026031_1.jpg\",\"25251\":\"https://berezka.cy/images/berezka/0025251_1.jpg\",\"26026\":\"https://berezka.cy/images/berezka/0026026_1_9697.jpg\",\"25011\":\"https://berezka.cy/images/berezka/0025011_1.jpg\",\"26007\":\"https://berezka.cy/images/berezka/0026007_1.JPG\",\"26003\":\"https://berezka.cy/images/berezka/0026003_1.JPG\",\"26002\":\"https://berezka.cy/images/berezka/0026002_1.JPG\",\"26001\":\"https://berezka.cy/images/berezka/0026001_1.JPG\",\"25007\":\"https://berezka.cy/images/berezka/0025007_1.JPG\",\"25006\":\"https://berezka.cy/images/berezka/0025006_1.JPG\",\"25003\":\"https://berezka.cy/images/berezka/0025003_1.JPG\",\"25032\":\"https://berezka.cy/images/berezka/0025032_1.JPG\",\"25024\":\"https://berezka.cy/images/berezka/0025024_1.JPG\",\"25010\":\"https://berezka.cy/images/berezka/0025010_1.JPG\",\"15107\":\"https://berezka.cy/images/berezka/0015107_1.png\",\"15228\":\"https://berezka.cy/images/berezka/0015228_1.png\",\"15227\":\"https://berezka.cy/images/berezka/0015227_1_5928.png\",\"15226\":\"https://berezka.cy/images/berezka/0015226_1.png\",\"1556\":\"https://berezka.cy/images/berezka/0001556_1.jpg\",\"1555\":\"https://berezka.cy/images/berezka/0001555_2.jpg\",\"15106\":\"https://berezka.cy/images/berezka/0015106_1.jpg\",\"15105\":\"https://berezka.cy/images/berezka/0015105_1.jpg\",\"15224\":\"https://berezka.cy/images/berezka/0015224_1.jpg\",\"15223\":\"https://berezka.cy/images/berezka/0015223_1.jpg\",\"15461\":\"https://berezka.cy/images/berezka/0015461_1.jpg\",\"15460\":\"https://berezka.cy/images/berezka/0015460_1.jpg\",\"15459\":\"https://berezka.cy/images/berezka/0015459_1.jpg\",\"15458\":\"https://berezka.cy/images/berezka/0015458_1.jpg\",\"15457\":\"https://berezka.cy/images/berezka/0015457_1.jpg\",\"15455\":\"https://berezka.cy/images/berezka/0015455_1.jpg\",\"15104\":\"https://berezka.cy/images/berezka/0015104_1.jpg\",\"15101\":\"https://berezka.cy/images/berezka/0015101_1.jpeg\",\"15453\":\"https://berezka.cy/images/berezka/0015453_1.JPG\",\"15452\":\"https://berezka.cy/images/berezka/0015452_1.JPG\",\"15451\":\"https://berezka.cy/images/berezka/0015451_1.JPG\",\"15206\":\"https://berezka.cy/images/berezka/0015206_1.JPG\",\"15208\":\"https://berezka.cy/images/berezka/678167d04110e83ad078f607.jpg\",\"15454\":\"https://berezka.cy/images/berezka/0015454_1.JPG\",\"14222\":\"https://berezka.cy/images/berezka/0014222_1.JPG\",\"15207\":\"https://berezka.cy/images/berezka/0015207_1.JPG\",\"15200\":\"https://berezka.cy/images/berezka/0015200_1.JPG\",\"15204\":\"https://berezka.cy/images/berezka/0015204_1.JPG\",\"15205\":\"https://berezka.cy/images/berezka/0015205_1.JPG\",\"15405\":\"https://berezka.cy/images/berezka/0015405_1.JPG\",\"15403\":\"https://berezka.cy/images/berezka/0015403_1.JPG\",\"15401\":\"https://berezka.cy/images/berezka/0015401_1.JPG\",\"15202\":\"https://berezka.cy/images/berezka/0015202_1.JPG\",\"15203\":\"https://berezka.cy/images/berezka/0015203_1.JPG\",\"7241\":\"https://berezka.cy/images/berezka/0007241._1jpg.jpg\",\"15462\":\"https://berezka.cy/images/berezka/0015462_1.jpg\",\"15103\":\"https://berezka.cy/images/berezka/0015103_1.jpg\",\"15102\":\"https://berezka.cy/images/berezka/0015102_1.jpg\",\"15218\":\"https://berezka.cy/images/berezka/0015218_1.JPG\",\"15215\":\"https://berezka.cy/images/berezka/0015215_1.JPG\",\"15213\":\"https://berezka.cy/images/berezka/0015213_1.JPG\",\"15212\":\"https://berezka.cy/images/berezka/0015212_1.JPG\",\"7242\":\"https://berezka.cy/images/berezka/0007242_1.jpg\",\"7519\":\"https://berezka.cy/images/berezka/0007519_1.png\",\"7662\":\"https://berezka.cy/images/berezka/0007662_1.png\",\"7514\":\"https://berezka.cy/images/berezka/0007514_1.jpg\",\"7513\":\"https://berezka.cy/images/berezka/0007513_1.jpg\",\"7512\":\"https://berezka.cy/images/berezka/0007512_1.jpg\",\"31366\":\"https://berezka.cy/images/berezka/0031366_1.jpg\",\"15225\":\"https://berezka.cy/images/berezka/0015225_1.png\",\"15231\":\"https://berezka.cy/images/berezka/0015231_1.jpg\",\"15232\":\"https://berezka.cy/images/berezka/0015232_1.jpg\",\"1575\":\"https://berezka.cy/images/berezka/0001575_1.png\",\"7382\":\"https://berezka.cy/images/berezka/0007382_1.jpg\",\"7381\":\"https://berezka.cy/images/berezka/0007381_1.jpg\",\"1554\":\"https://berezka.cy/images/berezka/0001554_1.jpg\",\"1553\":\"https://berezka.cy/images/berezka/0001553_1.jpg\",\"7351\":\"https://berezka.cy/images/berezka/0007351_1.JPG\",\"7353\":\"https://berezka.cy/images/berezka/0007353_1.JPG\",\"7355\":\"https://berezka.cy/images/berezka/0007355_1.JPG\",\"14115\":\"https://berezka.cy/images/berezka/0014115_1.JPG\",\"14002\":\"https://berezka.cy/images/berezka/0014002_1.jpg\",\"7656\":\"https://berezka.cy/images/berezka/0007656_1.jpg\",\"7655\":\"https://berezka.cy/images/berezka/0007655_1.jpg\",\"7654\":\"https://berezka.cy/images/berezka/0007654_1.jpg\",\"7651\":\"https://berezka.cy/images/berezka/0007651_1.jpg\",\"7653\":\"https://berezka.cy/images/berezka/0007653_1.jpg\",\"7652\":\"https://berezka.cy/images/berezka/0007652_1.jpg\",\"7614\":\"https://berezka.cy/images/berezka/0007614_1.jpg\",\"7613\":\"https://berezka.cy/images/berezka/0007613_1.jpg\",\"7612\":\"https://berezka.cy/images/berezka/0007612_1.jpg\",\"7611\":\"https://berezka.cy/images/berezka/0007611_1.jpg\",\"8609\":\"https://berezka.cy/images/berezka/0008609_1.jpg\",\"8608\":\"https://berezka.cy/images/berezka/0008608_1.jpg\",\"8607\":\"https://berezka.cy/images/berezka/0008607_1.jpg\",\"14051\":\"https://berezka.cy/images/berezka/0014051_1.jpg\",\"7507\":\"https://berezka.cy/images/berezka/0007507_1.jpg\",\"7506\":\"https://berezka.cy/images/berezka/0007506_1.jpg\",\"7505\":\"https://berezka.cy/images/berezka/0007505_1.jpg\",\"7504\":\"https://berezka.cy/images/berezka/0007504_1.jpg\",\"7503\":\"https://berezka.cy/images/berezka/0007503_1.jpg\",\"8603\":\"https://berezka.cy/images/berezka/0008603_1.jpg\",\"8604\":\"https://berezka.cy/images/berezka/0008604_1_6208.jpg\",\"8209\":\"https://berezka.cy/images/berezka/0008209_1.jpg\",\"8203\":\"https://berezka.cy/images/berezka/0008203_1.jpg\",\"8202\":\"https://berezka.cy/images/berezka/0008202_1.jpg\",\"8201\":\"https://berezka.cy/images/berezka/0008201_1.jpg\",\"8208\":\"https://berezka.cy/images/berezka/8208_1.jpg\",\"8207\":\"https://berezka.cy/images/berezka/0008207_1.jpg\",\"8206\":\"https://berezka.cy/images/berezka/0008206_1.jpg\",\"8205\":\"https://berezka.cy/images/berezka/0008205_1.jpg\",\"8204\":\"https://berezka.cy/images/berezka/0008204_1.jpg\",\"14000\":\"https://berezka.cy/images/berezka/0014000_1.JPG\",\"7004\":\"https://berezka.cy/images/berezka/0007004_1.JPG\",\"7021\":\"https://berezka.cy/images/berezka/0007021_1.JPG\",\"8601\":\"https://berezka.cy/images/berezka/0008601_1.JPG\",\"14050\":\"https://berezka.cy/images/berezka/0014050_1.JPG\",\"7003\":\"https://berezka.cy/images/berezka/0007003_1.JPG\",\"7007\":\"https://berezka.cy/images/berezka/0007007_1.JPG\",\"7002\":\"https://berezka.cy/images/berezka/0007002_1.JPG\",\"7008\":\"https://berezka.cy/images/berezka/0007008_1.JPG\",\"7009\":\"https://berezka.cy/images/berezka/0007009_1.JPG\",\"8114\":\"https://berezka.cy/images/berezka/0008114_1.png\",\"8113\":\"https://berezka.cy/images/berezka/0008113_1.png\",\"8112\":\"https://berezka.cy/images/berezka/0008112_1.png\",\"14003\":\"https://berezka.cy/images/berezka/0014003_1.png\",\"1577\":\"https://berezka.cy/images/berezka/0001576_1.png\",\"1576\":\"https://berezka.cy/images/berezka/0001576_1_7339.png\",\"1574\":\"https://berezka.cy/images/berezka/0001574_1.png\",\"1543\":\"https://berezka.cy/images/berezka/0001543_1.png\",\"1542\":\"https://berezka.cy/images/berezka/0001542_1.png\",\"1541\":\"https://berezka.cy/images/berezka/0001541_1.png\",\"1539\":\"https://berezka.cy/images/berezka/0001539_1.png\",\"11184\":\"https://berezka.cy/images/berezka/0011184_1.jpg\",\"800126119\":\"https://berezka.cy/images/berezka/800126119_1.jpg\",\"706307\":\"https://berezka.cy/images/berezka/0706307_1.jpg\",\"706303\":\"https://berezka.cy/images/berezka/0706303_1.jpg\",\"706301\":\"https://berezka.cy/images/berezka/0706301_1.jpg\",\"11223\":\"https://berezka.cy/images/berezka/0001532_1.jfif\",\"11222\":\"https://berezka.cy/images/berezka/2024-07-19-11-28-34_4738.jpg\",\"11221\":\"https://berezka.cy/images/berezka/0014083_1.jpg\",\"11194\":\"https://berezka.cy/images/berezka/2024-07-19 11.28.34.jpg\",\"11193\":\"https://berezka.cy/images/berezka/2024-07-30 01.19.07.jpg\",\"11192\":\"https://berezka.cy/images/berezka/2024-07-19 11.28.29.jpg\",\"11191\":\"https://berezka.cy/images/berezka/2024-07-19 11.28.23.jpg\",\"14065\":\"https://berezka.cy/images/berezka/0014065_1.JPG\",\"11181\":\"https://berezka.cy/images/berezka/0011181_1.JPG\",\"11182\":\"https://berezka.cy/images/berezka/0011182_1.JPG\",\"11183\":\"https://berezka.cy/images/berezka/0011183_1.JPG\",\"14347\":\"https://berezka.cy/images/berezka/0014347_1.JPG\",\"1532\":\"https://berezka.cy/images/berezka/0001532_1.JPG\",\"7553\":\"https://berezka.cy/images/berezka/0007553_1.jpg\",\"7554\":\"https://berezka.cy/images/berezka/0007554_1.jpg\",\"7551\":\"https://berezka.cy/images/berezka/0007551_1.jpg\",\"7552\":\"https://berezka.cy/images/berezka/0007552_1.jpg\",\"7502\":\"https://berezka.cy/images/berezka/0007502_1.jpg\",\"7501\":\"https://berezka.cy/images/berezka/0007501_1.jpg\",\"7556\":\"https://berezka.cy/images/berezka/0007556_1.jpg\",\"7555\":\"https://berezka.cy/images/berezka/0007555_1.jpg\",\"7511\":\"https://berezka.cy/images/berezka/0007511_1.jpg\",\"7510\":\"https://berezka.cy/images/berezka/0007510_1.jpg\",\"7509\":\"https://berezka.cy/images/berezka/0007509_1.jpg\",\"7508\":\"https://berezka.cy/images/berezka/0007508_1.jpg\",\"31362\":\"https://berezka.cy/images/berezka/0031362_1.jpg\",\"7406\":\"https://berezka.cy/images/berezka/0007406_1.JPG\",\"7401\":\"https://berezka.cy/images/berezka/0007401_1.JPG\",\"10505\":\"https://berezka.cy/images/berezka/0010505_1.JPG\",\"10504\":\"https://berezka.cy/images/berezka/0010504_1.JPG\",\"1601\":\"https://berezka.cy/images/berezka/0001601_1.JPG\",\"7047\":\"https://berezka.cy/images/berezka/2024-07-30 03.00.10.jpg\",\"7045\":\"https://berezka.cy/images/berezka/0007045_1.JPG\",\"7103\":\"https://berezka.cy/images/berezka/0007103_1.jpg\",\"7102\":\"https://berezka.cy/images/berezka/0007102_1.JPG\",\"92482\":\"https://berezka.cy/images/berezka/0092482_1.png\",\"92481\":\"https://berezka.cy/images/berezka/0092481_1.png\",\"7252\":\"https://berezka.cy/images/berezka/0007252_1.png\",\"7251\":\"https://berezka.cy/images/berezka/0007251_1.png\",\"7661\":\"https://berezka.cy/images/berezka/0007661_1.png\",\"7660\":\"https://berezka.cy/images/berezka/0007660_1.png\",\"7659\":\"https://berezka.cy/images/berezka/0007659_1.png\",\"7658\":\"https://berezka.cy/images/berezka/0007658_1.png\",\"7657\":\"https://berezka.cy/images/berezka/0007657_1.png\",\"7383\":\"https://berezka.cy/images/berezka/0007383_1.jpg\",\"7605\":\"https://berezka.cy/images/berezka/0007605_1.jpg\",\"7604\":\"https://berezka.cy/images/berezka/0007604_1.jpg\",\"7603\":\"https://berezka.cy/images/berezka/0007603_1.jpg\",\"7602\":\"https://berezka.cy/images/berezka/0007602_1.jpg\",\"7601\":\"https://berezka.cy/images/berezka/0007601_1.jpg\",\"7518\":\"https://berezka.cy/images/berezka/0007518_1.jpg\",\"7517\":\"https://berezka.cy/images/berezka/0007517_1.jpg\",\"7516\":\"https://berezka.cy/images/berezka/0007516_1.jpg\",\"7515\":\"https://berezka.cy/images/berezka/0007515_1.jpg\",\"7205\":\"https://berezka.cy/images/berezka/5240162797986375072.jpg\",\"7217\":\"https://berezka.cy/images/berezka/0007217_1.JPG\",\"7216\":\"https://berezka.cy/images/berezka/0007216_1.JPG\",\"7213\":\"https://berezka.cy/images/berezka/0007213_1.JPG\",\"7203\":\"https://berezka.cy/images/berezka/0007203_1.JPG\",\"800126669\":\"https://berezka.cy/images/berezka/800126669_1_4580.png\",\"64515\":\"https://berezka.cy/images/berezka/0064515_1.jpg\",\"64421\":\"https://berezka.cy/images/berezka/0064421_1.jpg\",\"76234\":\"https://berezka.cy/images/berezka/67f7b915c3eb91e8bea1e31f (2).jpg\",\"64255\":\"https://berezka.cy/images/berezka/0064255_1.jpg\",\"60361\":\"https://berezka.cy/images/berezka/0060361_1.JPG\",\"60103\":\"https://berezka.cy/images/berezka/0060103_1.JPG\",\"64306\":\"https://berezka.cy/images/berezka/0064306_1.JPG\",\"60160\":\"https://berezka.cy/images/berezka/0060160_1.JPG\",\"60159\":\"https://berezka.cy/images/berezka/0060159_1.JPG\",\"60158\":\"https://berezka.cy/images/berezka/0060158_1.JPG\",\"60102\":\"https://berezka.cy/images/berezka/0060102_1.JPG\",\"64307\":\"https://berezka.cy/images/berezka/0064307_1.JPG\",\"60101\":\"https://berezka.cy/images/berezka/0060101_1.JPG\",\"64152\":\"https://berezka.cy/images/berezka/0064152_1.JPG\",\"60486\":\"https://berezka.cy/images/berezka/0060486_1.png\",\"60485\":\"https://berezka.cy/images/berezka/0060485_1.png\",\"60484\":\"https://berezka.cy/images/berezka/0060484_1.png\",\"60483\":\"https://berezka.cy/images/berezka/0060483_1.png\",\"60482\":\"https://berezka.cy/images/berezka/0060482_1.png\",\"60481\":\"https://berezka.cy/images/berezka/0060481_1.png\",\"800126668\":\"https://berezka.cy/images/berezka/800126668_1.png\",\"800126667\":\"https://berezka.cy/images/berezka/800126667_1.png\",\"800126666\":\"https://berezka.cy/images/berezka/800126666_1.png\",\"64425\":\"https://berezka.cy/images/berezka/0064425_1.png\",\"61231\":\"https://berezka.cy/images/berezka/61231_1.jpg\",\"61230\":\"https://berezka.cy/images/berezka/61230_1.jpg\",\"61229\":\"https://berezka.cy/images/berezka/0061229_1.png\",\"61228\":\"https://berezka.cy/images/berezka/0061228_1.jpg\",\"61227\":\"https://berezka.cy/images/berezka/0061227_1.jpg\",\"61226\":\"https://berezka.cy/images/berezka/0061226_1.png\",\"61225\":\"https://berezka.cy/images/berezka/0061225_1.png\",\"61224\":\"https://berezka.cy/images/berezka/61224_1.jpg\",\"61223\":\"https://berezka.cy/images/berezka/61223_1.jpg\",\"61222\":\"https://berezka.cy/images/berezka/61222_1.jpg\",\"61221\":\"https://berezka.cy/images/berezka/0061221_1.png\",\"61220\":\"https://berezka.cy/images/berezka/0061220_1.png\",\"61219\":\"https://berezka.cy/images/berezka/61219_1.jpg\",\"61218\":\"https://berezka.cy/images/berezka/61218_1.jpg\",\"61217\":\"https://berezka.cy/images/berezka/61217_1.jpg\",\"61216\":\"https://berezka.cy/images/berezka/61216_1.jpg\",\"61215\":\"https://berezka.cy/images/berezka/61215_1.jpg\",\"61214\":\"https://berezka.cy/images/berezka/61214_1.jpg\",\"61213\":\"https://berezka.cy/images/berezka/61213_1.jpg\",\"61212\":\"https://berezka.cy/images/berezka/61212_1.jpg\",\"61211\":\"https://berezka.cy/images/berezka/61211_1_4958.jpg\",\"61210\":\"https://berezka.cy/images/berezka/61210_1.jpg\",\"61209\":\"https://berezka.cy/images/berezka/61209_1.jpg\",\"61208\":\"https://berezka.cy/images/berezka/61208_1.jpg\",\"61207\":\"https://berezka.cy/images/berezka/0061207_1.png\",\"61206\":\"https://berezka.cy/images/berezka/0061206_1.png\",\"61205\":\"https://berezka.cy/images/berezka/0061205_1.png\",\"61204\":\"https://berezka.cy/images/berezka/0061204_1.png\",\"61203\":\"https://berezka.cy/images/berezka/0061203_1.png\",\"61202\":\"https://berezka.cy/images/berezka/0061202_1.png\",\"61201\":\"https://berezka.cy/images/berezka/0061201_1.png\",\"60184\":\"https://berezka.cy/images/berezka/0060184_1.jpg\",\"60183\":\"https://berezka.cy/images/berezka/0060183_1.jpg\",\"60182\":\"https://berezka.cy/images/berezka/0060182_1.jpg\",\"60181\":\"https://berezka.cy/images/berezka/0060181_1.jpg\",\"60226\":\"https://berezka.cy/images/berezka/0060226_1.jpg\",\"60225\":\"https://berezka.cy/images/berezka/0060225_1.jpg\",\"60224\":\"https://berezka.cy/images/berezka/0060224_1.jpg\",\"60223\":\"https://berezka.cy/images/berezka/0060223_1.jpg\",\"60353\":\"https://berezka.cy/images/berezka/0060353_1.JPG\",\"60351\":\"https://berezka.cy/images/berezka/0060351_1.JPG\",\"60352\":\"https://berezka.cy/images/berezka/0060352_1.JPG\",\"60264\":\"https://berezka.cy/images/berezka/0060264_1.JPG\",\"60262\":\"https://berezka.cy/images/berezka/0060262_1.JPG\",\"60303\":\"https://berezka.cy/images/berezka/0060303_1.JPG\",\"60302\":\"https://berezka.cy/images/berezka/0060302_1.JPG\",\"60301\":\"https://berezka.cy/images/berezka/0060301_1.JPG\",\"60263\":\"https://berezka.cy/images/berezka/0060263_1.JPG\",\"60261\":\"https://berezka.cy/images/berezka/0060261_1.JPG\",\"60618\":\"https://berezka.cy/images/berezka/0060618_1.png\",\"60650\":\"https://berezka.cy/images/berezka/0060650_1.jpg\",\"60652\":\"https://berezka.cy/images/berezka/0060652_1.jpg\",\"60651\":\"https://berezka.cy/images/berezka/0060651_1.jpg\",\"60616\":\"https://berezka.cy/images/berezka/0060616_1.JPG\",\"60614\":\"https://berezka.cy/images/berezka/0060614_1.JPG\",\"60615\":\"https://berezka.cy/images/berezka/0060615_1.JPG\",\"60617\":\"https://berezka.cy/images/berezka/0060617_1.JPG\",\"60612\":\"https://berezka.cy/images/berezka/0060612_1.jpeg\",\"60611\":\"https://berezka.cy/images/berezka/0060611_1.JPG\",\"703042\":\"https://berezka.cy/images/berezka/0703042_1.jpg\",\"703041\":\"https://berezka.cy/images/berezka/0703041_1.jpg\",\"61092\":\"https://berezka.cy/images/berezka/0061092_1.jpg\",\"61091\":\"https://berezka.cy/images/berezka/0061091_1.jpg\",\"60476\":\"https://berezka.cy/images/berezka/0060476_1.jpg\",\"60475\":\"https://berezka.cy/images/berezka/0060475_1.JPG\",\"60474\":\"https://berezka.cy/images/berezka/0060474_1.JPG\",\"60471\":\"https://berezka.cy/images/berezka/0060471_1.JPG\",\"60472\":\"https://berezka.cy/images/berezka/0060472_1.JPG\",\"60473\":\"https://berezka.cy/images/berezka/0060473_1.JPG\",\"62303\":\"https://berezka.cy/images/berezka/0062303_1.JPG\",\"61106\":\"https://berezka.cy/images/berezka/0061106_1.JPG\",\"61105\":\"https://berezka.cy/images/berezka/0061105_1.JPG\",\"61104\":\"https://berezka.cy/images/berezka/2024-07-19 11.40.57.jpg\",\"61103\":\"https://berezka.cy/images/berezka/2024-07-19 11.40.53.jpg\",\"707501\":\"https://berezka.cy/images/berezka/0707501_1.JPG\",\"62551\":\"https://berezka.cy/images/berezka/0062551_1.JPG\",\"62302\":\"https://berezka.cy/images/berezka/0062302_1.JPG\",\"9570\":\"https://berezka.cy/images/berezka/0009570_1.png\",\"62424\":\"https://berezka.cy/images/berezka/0062424_1.jpg\",\"62436\":\"https://berezka.cy/images/berezka/0062436_1.jpg\",\"62435\":\"https://berezka.cy/images/berezka/0062435_1.jpg\",\"62433\":\"https://berezka.cy/images/berezka/0062433_1.jpg\",\"62431\":\"https://berezka.cy/images/berezka/0062431_1.jpg\",\"62430\":\"https://berezka.cy/images/berezka/0062430_1.jpg\",\"62428\":\"https://berezka.cy/images/berezka/0062428_1_7634.jpg\",\"62304\":\"https://berezka.cy/images/berezka/0062304_1.JPG\",\"62429\":\"https://berezka.cy/images/berezka/0062429_1.jpg\",\"62402\":\"https://berezka.cy/images/berezka/0062402_1.JPG\",\"62401\":\"https://berezka.cy/images/berezka/0062401_1.JPG\",\"62301\":\"https://berezka.cy/images/berezka/0062301_1.JPG\",\"62404\":\"https://berezka.cy/images/berezka/0062404_1.JPG\",\"62411\":\"https://berezka.cy/images/berezka/0062411_1.JPG\",\"62415\":\"https://berezka.cy/images/berezka/0062415_1.JPG\",\"62427\":\"https://berezka.cy/images/berezka/00062427_1.jpg\",\"62426\":\"https://berezka.cy/images/berezka/0062426_1.jpg\",\"62422\":\"https://berezka.cy/images/berezka/5240162797986375027.jpg\",\"62425\":\"https://berezka.cy/images/berezka/0062425_1.JPG\",\"62252\":\"https://berezka.cy/images/berezka/0062252_1.JPG\",\"61101\":\"https://berezka.cy/images/berezka/2024-07-19 11.40.50.jpg\",\"62421\":\"https://berezka.cy/images/berezka/0062421_1.JPG\",\"62506\":\"https://berezka.cy/images/berezka/0062506_1.JPG\",\"62507\":\"https://berezka.cy/images/berezka/0062507_1.JPG\",\"94809\":\"https://berezka.cy/images/berezka/0094809_1.jpg\",\"94808\":\"https://berezka.cy/images/berezka/0094808_1.jpg\",\"94807\":\"https://berezka.cy/images/berezka/0094807_1.jpg\",\"702603\":\"https://berezka.cy/images/berezka/0702603_1.jpg\",\"702602\":\"https://berezka.cy/images/berezka/0702602_1.jpg\",\"702601\":\"https://berezka.cy/images/berezka/0702601_1.jpg\",\"702558\":\"https://berezka.cy/images/berezka/702558.jpg\",\"702557\":\"https://berezka.cy/images/berezka/702557.jpg\",\"702556\":\"https://berezka.cy/images/berezka/702556.jpg\",\"702555\":\"https://berezka.cy/images/berezka/67a4fa8f479c320b744ef59a (1).jpg\",\"702552\":\"https://berezka.cy/images/berezka/1997bd54-d89e-484c-8a16-c39cab85bc36.jpeg\",\"702551\":\"https://berezka.cy/images/berezka/e74b1153-89dc-45bf-b62d-2ecb2448fc82.jpeg\",\"702554\":\"https://berezka.cy/images/berezka/c749aff6-4fff-450f-8583-c33d5f09ccf0.jpeg\",\"702447\":\"https://berezka.cy/images/berezka/0702447_1.JPG\",\"702445\":\"https://berezka.cy/images/berezka/0702445_1.JPG\",\"702448\":\"https://berezka.cy/images/berezka/0702448_1.JPG\",\"702421\":\"https://berezka.cy/images/berezka/0702421_1.JPG\",\"702428\":\"https://berezka.cy/images/berezka/0702428_1.JPG\",\"702422\":\"https://berezka.cy/images/berezka/67e58258790034ae6c9a859b_6582.jpg\",\"702423\":\"https://berezka.cy/images/berezka/0702423_1.JPG\",\"702431\":\"https://berezka.cy/images/berezka/0702431_1.JPG\",\"702432\":\"https://berezka.cy/images/berezka/672e0bf9dc7d184f54aa11df.jpg\",\"702433\":\"https://berezka.cy/images/berezka/672e0bf9dc7d184f54aa10ff_3980.jpg\",\"800125992\":\"https://berezka.cy/images/berezka/686e91d42493465afc08c7ee_4283.jpg\",\"702431x12\":\"https://berezka.cy/images/berezka/chatgpt-image-19-avg--2025-g--12_09_31_8668.jpg\",\"702457\":\"https://berezka.cy/images/berezka/0702457_1.jpg\",\"702456\":\"https://berezka.cy/images/berezka/0702456_1.jpg\",\"900152\":\"https://berezka.cy/images/berezka/0900152_1_5345.jpg\",\"60205\":\"https://berezka.cy/images/berezka/0060205_1.jpg\",\"60204\":\"https://berezka.cy/images/berezka/0060204_1.JPG\",\"60221\":\"https://berezka.cy/images/berezka/0060221_1.JPG\",\"60222\":\"https://berezka.cy/images/berezka/0060222_1.JPG\",\"60231\":\"https://berezka.cy/images/berezka/0060231_1.JPG\",\"60232\":\"https://berezka.cy/images/berezka/0060232_1.JPG\",\"702441\":\"https://berezka.cy/images/berezka/0702441_1.JPG\",\"702442\":\"https://berezka.cy/images/berezka/67e58ca7790034ae6c9a85a3.jpg\",\"56712\":\"https://berezka.cy/images/berezka/68f201ae330687d9ffb739f9.jpg\",\"56709\":\"https://berezka.cy/images/berezka/0056709_1.jpg\",\"56706\":\"https://berezka.cy/images/berezka/56706.jpg\",\"56704\":\"https://berezka.cy/images/berezka/56704.jpg\",\"56700\":\"https://berezka.cy/images/berezka/56700.jpeg\",\"56402\":\"https://berezka.cy/images/berezka/0056402_1.JPG\",\"56419\":\"https://berezka.cy/images/berezka/0056419_1.JPG\",\"56413\":\"https://berezka.cy/images/berezka/0056413_1.JPG\",\"56421\":\"https://berezka.cy/images/berezka/0056421_1.JPG\",\"56708\":\"https://berezka.cy/images/berezka/0056708_1.jpg\",\"57609\":\"https://berezka.cy/images/berezka/0057609_1.JPG\",\"56420\":\"https://berezka.cy/images/berezka/0056420_1.JPG\",\"56412\":\"https://berezka.cy/images/berezka/0056412_1.JPG\",\"56418\":\"https://berezka.cy/images/berezka/0056418_1.JPG\",\"57610\":\"https://berezka.cy/images/berezka/0057610_1.JPG\",\"56554\":\"https://berezka.cy/images/berezka/0056554_1.jpg\",\"56553\":\"https://berezka.cy/images/berezka/photo_2024-11-29_09-18-35.jpg\",\"56552\":\"https://berezka.cy/images/berezka/photo_2024-11-29_09-26-53.jpg\",\"56551\":\"https://berezka.cy/images/berezka/photo_2024-11-29_09-27-24.jpg\",\"84605\":\"https://berezka.cy/images/berezka/0084605_1.png\",\"45869\":\"https://berezka.cy/images/berezka/0045869_1.png\",\"45868\":\"https://berezka.cy/images/berezka/0045868_1.jpg\",\"56711\":\"https://berezka.cy/images/berezka/0056711_1.jpg\",\"56710\":\"https://berezka.cy/images/berezka/0056710_1.jpg\",\"56707\":\"https://berezka.cy/images/berezka/0056707_1.jpg\",\"56705\":\"https://berezka.cy/images/berezka/5249471688628888500.jpg\",\"56703\":\"https://berezka.cy/images/berezka/56703.jpg\",\"56702\":\"https://berezka.cy/images/berezka/56702.jpg\",\"56701\":\"https://berezka.cy/images/berezka/56701.jpg\",\"56415\":\"https://berezka.cy/images/berezka/0056415_1.JPG\",\"56407\":\"https://berezka.cy/images/berezka/0056407_1.JPG\",\"56410\":\"https://berezka.cy/images/berezka/0056410_1.JPG\",\"56404\":\"https://berezka.cy/images/berezka/0056404_1.JPG\",\"56429\":\"https://berezka.cy/images/berezka/0056429_1.JPG\",\"56427\":\"https://berezka.cy/images/berezka/0056427_1.JPG\",\"56414\":\"https://berezka.cy/images/berezka/0056414_1.JPG\",\"72110\":\"https://berezka.cy/images/berezka/5240162797986374999.jpg\",\"72106\":\"https://berezka.cy/images/berezka/0072106_1.JPG\",\"72105\":\"https://berezka.cy/images/berezka/0072105_1.JPG\",\"72104\":\"https://berezka.cy/images/berezka/0072104_1.JPG\",\"72103\":\"https://berezka.cy/images/berezka/0072103_1.JPG\",\"72102\":\"https://berezka.cy/images/berezka/0072102_1.JPG\",\"72101\":\"https://berezka.cy/images/berezka/0072101_1.JPG\",\"72321\":\"https://berezka.cy/images/berezka/0072321_1.jpg\",\"72320\":\"https://berezka.cy/images/berezka/0072320_1.png\",\"72319\":\"https://berezka.cy/images/berezka/0072319_1.png\",\"72318\":\"https://berezka.cy/images/berezka/0072318_1.png\",\"72235\":\"https://berezka.cy/images/berezka/0072235_1.png\",\"72233\":\"https://berezka.cy/images/berezka/0072233_1.png\",\"72316\":\"https://berezka.cy/images/berezka/0072316_1.png\",\"72315\":\"https://berezka.cy/images/berezka/0072315_1.png\",\"72232\":\"https://berezka.cy/images/berezka/0072232_1.png\",\"72231\":\"https://berezka.cy/images/berezka/0072231_1.png\",\"72228\":\"https://berezka.cy/images/berezka/0072228_1.png\",\"72227\":\"https://berezka.cy/images/berezka/0072227_1.png\",\"72226\":\"https://berezka.cy/images/berezka/0072226_1.png\",\"72225\":\"https://berezka.cy/images/berezka/0072225_1.png\",\"72224\":\"https://berezka.cy/images/berezka/0072224_1.png\",\"706281\":\"https://berezka.cy/images/berezka/0706281_1.png\",\"72223\":\"https://berezka.cy/images/berezka/0072223_1.jpg\",\"72222\":\"https://berezka.cy/images/berezka/0072222_1.jpg\",\"72211\":\"https://berezka.cy/images/berezka/0072211_1.jpg\",\"72220\":\"https://berezka.cy/images/berezka/0072220_1.jpg\",\"72219\":\"https://berezka.cy/images/berezka/0072219_1.jpg\",\"706280\":\"https://berezka.cy/images/berezka/0706280_1.png\",\"72312\":\"https://berezka.cy/images/berezka/0072312_1.jpg\",\"72311\":\"https://berezka.cy/images/berezka/0072311_1.jpg\",\"72310\":\"https://berezka.cy/images/berezka/0072310_1.jpg\",\"72309\":\"https://berezka.cy/images/berezka/0072309_1.jpg\",\"72308\":\"https://berezka.cy/images/berezka/0072308_1.jpg\",\"72307\":\"https://berezka.cy/images/berezka/0072307_1.jpg\",\"72306\":\"https://berezka.cy/images/berezka/0072306_1.jpg\",\"72305\":\"https://berezka.cy/images/berezka/0072305_1.jpg\",\"72304\":\"https://berezka.cy/images/berezka/0072304_1.jpg\",\"72303\":\"https://berezka.cy/images/berezka/0072303_1.jpg\",\"72218\":\"https://berezka.cy/images/berezka/0072218_1.jpg\",\"72217\":\"https://berezka.cy/images/berezka/0072217_1.jpg\",\"72216\":\"https://berezka.cy/images/berezka/0072216_1.jpg\",\"72215\":\"https://berezka.cy/images/berezka/0072215_1.jpg\",\"72214\":\"https://berezka.cy/images/berezka/0072214_1.jpg\",\"72213\":\"https://berezka.cy/images/berezka/0072213_1.jpg\",\"72212\":\"https://berezka.cy/images/berezka/0072212_1.jpg\",\"72210\":\"https://berezka.cy/images/berezka/0072210_1.jpg\",\"72209\":\"https://berezka.cy/images/berezka/0072209_1.jpg\",\"72208\":\"https://berezka.cy/images/berezka/0072208_1_2142.jpg\",\"72207\":\"https://berezka.cy/images/berezka/0072207_1.jpg\",\"706279\":\"https://berezka.cy/images/berezka/0706279_1.jpg\",\"706278\":\"https://berezka.cy/images/berezka/0706278_1.jpg\",\"706277\":\"https://berezka.cy/images/berezka/0706277_1.jpg\",\"706276\":\"https://berezka.cy/images/berezka/0706276_1.jpg\",\"706275\":\"https://berezka.cy/images/berezka/0706275_1.jpg\",\"706274\":\"https://berezka.cy/images/berezka/0706274_1.jpg\",\"706273\":\"https://berezka.cy/images/berezka/0706273_1.jpg\",\"706270\":\"https://berezka.cy/images/berezka/0706270_1.jpg\",\"706269\":\"https://berezka.cy/images/berezka/0706269_1.jpg\",\"72206\":\"https://berezka.cy/images/berezka/0072206_1.jpg\",\"72205\":\"https://berezka.cy/images/berezka/0072205_1.jpg\",\"72204\":\"https://berezka.cy/images/berezka/0072204_1.jpg\",\"72203\":\"https://berezka.cy/images/berezka/0072203_1.jpg\",\"72202\":\"https://berezka.cy/images/berezka/0072202_1.jpg\",\"72201\":\"https://berezka.cy/images/berezka/0072201_1.jpg\",\"706268\":\"https://berezka.cy/images/berezka/0706268_1.jpg\",\"706267\":\"https://berezka.cy/images/berezka/0706267_1.jpg\",\"706266\":\"https://berezka.cy/images/berezka/0706266_1.jpg\",\"706265\":\"https://berezka.cy/images/berezka/photo_2024-11-15_11-50-24.jpg\",\"706264\":\"https://berezka.cy/images/berezka/3bb08fb3-a742-4ce5-989b-ecb98b8e449a.jpeg\",\"706263\":\"https://berezka.cy/images/berezka/b30812dd-bd4e-4462-9c91-12bc7ca40857.jpeg\",\"706262\":\"https://berezka.cy/images/berezka/966b44ce-a415-4f0e-9452-adfc6b040496.jpeg\",\"57638\":\"https://berezka.cy/images/berezka/0057638_1.png\",\"57504\":\"https://berezka.cy/images/berezka/0057504_1.jpg\",\"57503\":\"https://berezka.cy/images/berezka/0057503_1.jpg\",\"57502\":\"https://berezka.cy/images/berezka/0057502_1.jpg\",\"57501\":\"https://berezka.cy/images/berezka/0057501_1.jpg\",\"57525\":\"https://berezka.cy/images/berezka/0057525_1.jpg\",\"57526\":\"https://berezka.cy/images/berezka/0057526_1.jpg\",\"57636\":\"https://berezka.cy/images/berezka/0057636_1.jpg\",\"57635\":\"https://berezka.cy/images/berezka/0057635_1.JPG\",\"57634\":\"https://berezka.cy/images/berezka/0057634_1.JPG\",\"57633\":\"https://berezka.cy/images/berezka/0057633_1.JPG\",\"57625\":\"https://berezka.cy/images/berezka/0057625_1.JPG\",\"57606\":\"https://berezka.cy/images/berezka/0057606_1.JPG\",\"57608\":\"https://berezka.cy/images/berezka/0057608_1.JPG\",\"705223\":\"https://berezka.cy/images/berezka/0705223_1.JPG\",\"57623\":\"https://berezka.cy/images/berezka/0057623_1.JPG\",\"57607\":\"https://berezka.cy/images/berezka/0057607_1.JPG\",\"57611\":\"https://berezka.cy/images/berezka/0057611_1.JPG\",\"57612\":\"https://berezka.cy/images/berezka/0057612_1.JPG\",\"57622\":\"https://berezka.cy/images/berezka/0057622_1.JPG\",\"57516\":\"https://berezka.cy/images/berezka/0057516_1.jpg\",\"57515\":\"https://berezka.cy/images/berezka/0057515_1.jpg\",\"57514\":\"https://berezka.cy/images/berezka/0057514_1.jpg\",\"57513\":\"https://berezka.cy/images/berezka/0057513_1.jpg\",\"57512\":\"https://berezka.cy/images/berezka/0057512_1.jpg\",\"57511\":\"https://berezka.cy/images/berezka/0057511_1.jpg\",\"57509\":\"https://berezka.cy/images/berezka/0057509_1.jpg\",\"57530\":\"https://berezka.cy/images/berezka/0057530_1.jpg\",\"57510\":\"https://berezka.cy/images/berezka/0057510_1.jpg\",\"57524\":\"https://berezka.cy/images/berezka/0057524_1.jpg\",\"57517\":\"https://berezka.cy/images/berezka/0057517_1.jpg\",\"57631\":\"https://berezka.cy/images/berezka/0057631_1.JPG\",\"57632\":\"https://berezka.cy/images/berezka/0057632_1.JPG\",\"42633\":\"https://berezka.cy/images/berezka/0042633_1.JPG\",\"57613\":\"https://berezka.cy/images/berezka/0057613_1.JPG\",\"57614\":\"https://berezka.cy/images/berezka/0057614_1.JPG\",\"57615\":\"https://berezka.cy/images/berezka/0057615_1.JPG\",\"57617\":\"https://berezka.cy/images/berezka/0057617_1.JPG\",\"57619\":\"https://berezka.cy/images/berezka/0057619_1.JPG\",\"57620\":\"https://berezka.cy/images/berezka/0057620_1.JPG\",\"59303\":\"https://berezka.cy/images/berezka/0059303_1.png\",\"57508\":\"https://berezka.cy/images/berezka/0057508_1.jpg\",\"57507\":\"https://berezka.cy/images/berezka/0057507_1.jpg\",\"57505\":\"https://berezka.cy/images/berezka/0057505_1.jpg\",\"57531\":\"https://berezka.cy/images/berezka/0057531_1.jpg\",\"57527\":\"https://berezka.cy/images/berezka/0057527_1.jpg\",\"57529\":\"https://berezka.cy/images/berezka/0057529_1.jpg\",\"57522\":\"https://berezka.cy/images/berezka/0057522_1.jpg\",\"57523\":\"https://berezka.cy/images/berezka/0057523_1.jpg\",\"57521\":\"https://berezka.cy/images/berezka/0057521_1.jpg\",\"57520\":\"https://berezka.cy/images/berezka/0057520_1.jpg\",\"57519\":\"https://berezka.cy/images/berezka/0057519_1.jpg\",\"57518\":\"https://berezka.cy/images/berezka/0057518_1.jpg\",\"57506\":\"https://berezka.cy/images/berezka/0057506_1.jpg\",\"57624\":\"https://berezka.cy/images/berezka/0057624_1.JPG\",\"57626\":\"https://berezka.cy/images/berezka/0057626_1.JPG\",\"57627\":\"https://berezka.cy/images/berezka/0057627_1.JPG\",\"57628\":\"https://berezka.cy/images/berezka/0057628_1.JPG\",\"57629\":\"https://berezka.cy/images/berezka/0057629_1.JPG\",\"57201\":\"https://berezka.cy/images/berezka/0057201_1.JPG\",\"59125\":\"https://berezka.cy/images/berezka/0059125_1.JPG\",\"59302\":\"https://berezka.cy/images/berezka/0059302_1.JPG\",\"635021\":\"https://berezka.cy/images/berezka/0635021_1.JPG\",\"57603\":\"https://berezka.cy/images/berezka/0057603_1.JPG\",\"57602\":\"https://berezka.cy/images/berezka/0057602_1.JPG\",\"57601\":\"https://berezka.cy/images/berezka/0057601_1.JPG\",\"57600\":\"https://berezka.cy/images/berezka/0057600_1.JPG\",\"705221\":\"https://berezka.cy/images/berezka/0705221_1.JPG\",\"45859\":\"https://berezka.cy/images/berezka/0045859_1.jpg\",\"45858\":\"https://berezka.cy/images/berezka/0045858_1.jpg\",\"45851\":\"https://berezka.cy/images/berezka/0045851_1.jpg\",\"45854\":\"https://berezka.cy/images/berezka/0045854_1.jpg\",\"45401\":\"https://berezka.cy/images/berezka/0045401_1.JPG\",\"45511\":\"https://berezka.cy/images/berezka/0045511_1.JPG\",\"45510\":\"https://berezka.cy/images/berezka/0045510_1.JPG\",\"45631\":\"https://berezka.cy/images/berezka/0045631_1.JPG\",\"45509\":\"https://berezka.cy/images/berezka/0045509_1.JPG\",\"45632\":\"https://berezka.cy/images/berezka/0045632_1.JPG\",\"45505\":\"https://berezka.cy/images/berezka/0045505_1.JPG\",\"45857\":\"https://berezka.cy/images/berezka/0045857_1.jpg\",\"45856\":\"https://berezka.cy/images/berezka/0045856_1.jpg\",\"9273\":\"https://berezka.cy/images/berezka/0009273_1_5799.jpg\",\"9274\":\"https://berezka.cy/images/berezka/0009274_1.jpg\",\"45853\":\"https://berezka.cy/images/berezka/0045853_1.jpg\",\"45608\":\"https://berezka.cy/images/berezka/0045608_1.JPG\",\"45607\":\"https://berezka.cy/images/berezka/0045607_1.JPG\",\"45603\":\"https://berezka.cy/images/berezka/0045603_1.JPG\",\"45602\":\"https://berezka.cy/images/berezka/0045602_1.JPG\",\"45601\":\"https://berezka.cy/images/berezka/0045601_1.JPG\",\"800126678\":\"https://berezka.cy/images/berezka/800126678_1.png\",\"41011\":\"https://berezka.cy/images/berezka/0041011_1.JPG\",\"41002\":\"https://berezka.cy/images/berezka/0041002_1.JPG\",\"41001\":\"https://berezka.cy/images/berezka/0041001_1.JPG\",\"89150\":\"https://berezka.cy/images/berezka/0089150_1.JPG\",\"45621\":\"https://berezka.cy/images/berezka/0045621_1.JPG\",\"45867\":\"https://berezka.cy/images/berezka/0045867_1.jpg\",\"45866\":\"https://berezka.cy/images/berezka/0045866_1.jpg\",\"45865\":\"https://berezka.cy/images/berezka/0045865_1.jpg\",\"45864\":\"https://berezka.cy/images/berezka/0045864_1.jpg\",\"45863\":\"https://berezka.cy/images/berezka/0045863_1_5308.jpg\",\"45862\":\"https://berezka.cy/images/berezka/0045862_1.jpg\",\"45861\":\"https://berezka.cy/images/berezka/0045861_1.jpg\",\"45860\":\"https://berezka.cy/images/berezka/0045860_1.jpg\",\"42610\":\"https://berezka.cy/images/berezka/0042610_1.jpg\",\"45611\":\"https://berezka.cy/images/berezka/0045611_1.jpg\",\"45855\":\"https://berezka.cy/images/berezka/0045855_1.jpg\",\"46007\":\"https://berezka.cy/images/berezka/2024-07-11 02.56.29.jpg\",\"41113\":\"https://berezka.cy/images/berezka/0041113_1.JPG\",\"42602\":\"https://berezka.cy/images/berezka/0042602_1.JPG\",\"42607\":\"https://berezka.cy/images/berezka/0042607_2.JPG\",\"42604\":\"https://berezka.cy/images/berezka/0042604_1.JPG\",\"45609\":\"https://berezka.cy/images/berezka/0045609_1.JPG\",\"45605\":\"https://berezka.cy/images/berezka/0045605_1.JPG\",\"45604\":\"https://berezka.cy/images/berezka/0045604_1.JPG\",\"45606\":\"https://berezka.cy/images/berezka/0045606_1.JPG\",\"87412\":\"https://berezka.cy/images/berezka/0087412_1.png\",\"87411\":\"https://berezka.cy/images/berezka/0087411_1.png\",\"87421\":\"https://berezka.cy/images/berezka/0087421_1.jpg\",\"57202\":\"https://berezka.cy/images/berezka/0057202_1.jpg\",\"45409\":\"https://berezka.cy/images/berezka/45409 .jpg\",\"41752\":\"https://berezka.cy/images/berezka/0041752_1.jpg\",\"41751\":\"https://berezka.cy/images/berezka/0041751_1.jpg\",\"80017611\":\"https://berezka.cy/images/berezka/80017611_1.JPG\",\"703014\":\"https://berezka.cy/images/berezka/0703014_1.JPG\",\"706801\":\"https://berezka.cy/images/berezka/0706801_1.JPG\",\"46029\":\"https://berezka.cy/images/berezka/0046029_1.JPG\",\"58320\":\"https://berezka.cy/images/berezka/0058320_1.png\",\"58319\":\"https://berezka.cy/images/berezka/0058319_1.png\",\"58318\":\"https://berezka.cy/images/berezka/0058318_1.png\",\"58317\":\"https://berezka.cy/images/berezka/0058317_1.png\",\"58316\":\"https://berezka.cy/images/berezka/0058316_1.png\",\"58315\":\"https://berezka.cy/images/berezka/0058315_1.png\",\"58314\":\"https://berezka.cy/images/berezka/0058314_1.png\",\"800126633\":\"https://berezka.cy/images/berezka/800126633_1.png\",\"800126631\":\"https://berezka.cy/images/berezka/800126631_1.png\",\"800126630\":\"https://berezka.cy/images/berezka/800126630_1.png\",\"800126542\":\"https://berezka.cy/images/berezka/800126542_1.png\",\"800126541\":\"https://berezka.cy/images/berezka/800126541_1.png\",\"800126540\":\"https://berezka.cy/images/berezka/800126540_1.png\",\"800126539\":\"https://berezka.cy/images/berezka/800126539_1.png\",\"800126538\":\"https://berezka.cy/images/berezka/800126538_1_9685.png\",\"800126537\":\"https://berezka.cy/images/berezka/800126537_1.png\",\"800126532\":\"https://berezka.cy/images/berezka/800126532_1.png\",\"58133\":\"https://berezka.cy/images/berezka/0058133_1.png\",\"58132\":\"https://berezka.cy/images/berezka/0058132_1.png\",\"58130\":\"https://berezka.cy/images/berezka/0058130_1.png\",\"58129\":\"https://berezka.cy/images/berezka/0058129_1.png\",\"58260\":\"https://berezka.cy/images/berezka/0058260_1.jpg\",\"58259\":\"https://berezka.cy/images/berezka/0058259_1.jpg\",\"58254\":\"https://berezka.cy/images/berezka/0058254_1.jpg\",\"58253\":\"https://berezka.cy/images/berezka/0058253_1.jpg\",\"58252\":\"https://berezka.cy/images/berezka/0058252_1.jpg\",\"58251\":\"https://berezka.cy/images/berezka/0058251_1.jpg\",\"58127\":\"https://berezka.cy/images/berezka/0058127_1.jpg\",\"58126\":\"https://berezka.cy/images/berezka/0058126_1.jpg\",\"58125\":\"https://berezka.cy/images/berezka/0058125_1.jpg\",\"58121\":\"https://berezka.cy/images/berezka/0058121_1.jpg\",\"58302\":\"https://berezka.cy/images/berezka/0058302_1.JPG\",\"58301\":\"https://berezka.cy/images/berezka/0058301_1.JPG\",\"58118\":\"https://berezka.cy/images/berezka/0058118_1.JPG\",\"58107\":\"https://berezka.cy/images/berezka/0058107_1.JPG\",\"58115\":\"https://berezka.cy/images/berezka/0058115_1.JPG\",\"800126632\":\"https://berezka.cy/images/berezka/800126632_1.png\",\"800126546\":\"https://berezka.cy/images/berezka/800126546_1.png\",\"800126545\":\"https://berezka.cy/images/berezka/800126545_1.png\",\"800126544\":\"https://berezka.cy/images/berezka/800126544_1.png\",\"800126543\":\"https://berezka.cy/images/berezka/800126543_1.png\",\"58131\":\"https://berezka.cy/images/berezka/0058131_1.png\",\"58128\":\"https://berezka.cy/images/berezka/0058128_1.png\",\"58258\":\"https://berezka.cy/images/berezka/0058258_1.jpg\",\"58255\":\"https://berezka.cy/images/berezka/0058255_1.jpg\",\"58303\":\"https://berezka.cy/images/berezka/0058303_1.JPG\",\"58103\":\"https://berezka.cy/images/berezka/0058103_1.JPG\",\"58120\":\"https://berezka.cy/images/berezka/0058120_1.JPG\",\"58105\":\"https://berezka.cy/images/berezka/0058105_1.JPG\",\"58111\":\"https://berezka.cy/images/berezka/0058111_1.JPG\",\"58119\":\"https://berezka.cy/images/berezka/0058119_1.JPG\",\"800126583\":\"https://berezka.cy/images/berezka/800126583_1.png\",\"800126582\":\"https://berezka.cy/images/berezka/800126582_1.png\",\"800126581\":\"https://berezka.cy/images/berezka/800126581_1.png\",\"800126580\":\"https://berezka.cy/images/berezka/800126580_1.png\",\"800126579\":\"https://berezka.cy/images/berezka/800126579_1.png\",\"800126536\":\"https://berezka.cy/images/berezka/800126536_1.png\",\"800126535\":\"https://berezka.cy/images/berezka/800126535_1.png\",\"800126534\":\"https://berezka.cy/images/berezka/800126534_1.png\",\"800126533\":\"https://berezka.cy/images/berezka/800126533_1.png\",\"58257\":\"https://berezka.cy/images/berezka/0058257_1.jpg\",\"58256\":\"https://berezka.cy/images/berezka/0058256_1.jpg\",\"705441\":\"https://berezka.cy/images/berezka/0705441_1.jpg\",\"705153\":\"https://berezka.cy/images/berezka/0705153_1.jpg\",\"705152\":\"https://berezka.cy/images/berezka/0705152_1.jpg\",\"705151\":\"https://berezka.cy/images/berezka/0705051_1.jpg\",\"58123\":\"https://berezka.cy/images/berezka/0058123_1.JPG\",\"58113\":\"https://berezka.cy/images/berezka/0058113_1.jpg\",\"105326\":\"https://berezka.cy/images/berezka/0105326_1.JPG\",\"58714\":\"https://berezka.cy/images/berezka/0058714_1.png\",\"58713\":\"https://berezka.cy/images/berezka/0058713_1.jpg\",\"58712\":\"https://berezka.cy/images/berezka/0058712_1.png\",\"58706\":\"https://berezka.cy/images/berezka/0058706_1.jpg\",\"58292\":\"https://berezka.cy/images/berezka/0058292_1.jpg\",\"58291\":\"https://berezka.cy/images/berezka/0058291_1.jpg\",\"58304\":\"https://berezka.cy/images/berezka/69d8040de7db50c6571e6b42-1_3263.png\",\"58705\":\"https://berezka.cy/images/berezka/0058705_1.jpg\",\"708204\":\"https://berezka.cy/images/berezka/0708204_1.jpg\",\"708203\":\"https://berezka.cy/images/berezka/0708203_1.jpg\",\"708202\":\"https://berezka.cy/images/berezka/0708202_1.jpg\",\"708201\":\"https://berezka.cy/images/berezka/0708201_1.jpg\",\"57637\":\"https://berezka.cy/images/berezka/0057637_1.jpg\",\"58708\":\"https://berezka.cy/images/berezka/0058708_1.JPG\",\"58703\":\"https://berezka.cy/images/berezka/0058703_1.JPG\",\"84279\":\"https://berezka.cy/images/berezka/0084279_1.jpg\",\"84276\":\"https://berezka.cy/images/berezka/0084276_1.jpg\",\"84275\":\"https://berezka.cy/images/berezka/0084275_1.jpg\",\"84274\":\"https://berezka.cy/images/berezka/0084274_1.jpg\",\"84273\":\"https://berezka.cy/images/berezka/0084273_1.jpg\",\"84272\":\"https://berezka.cy/images/berezka/0084272_1.jpg\",\"84271\":\"https://berezka.cy/images/berezka/0084271_1.jpg\",\"26015\":\"https://berezka.cy/images/berezka/816e5916-84bd-406b-96a1-9c39e667e43c.jpg\",\"84251\":\"https://berezka.cy/images/berezka/0084251_1.JPG\",\"84252\":\"https://berezka.cy/images/berezka/0084252_1.JPG\",\"84253\":\"https://berezka.cy/images/berezka/0084253_1.JPG\",\"11217\":\"https://berezka.cy/images/berezka/0011217_1.jpg\",\"11216\":\"https://berezka.cy/images/berezka/0011216_1.png\",\"11215\":\"https://berezka.cy/images/berezka/0011215_1.png\",\"11214\":\"https://berezka.cy/images/berezka/0011214_1.png\",\"11213\":\"https://berezka.cy/images/berezka/0011213_1.png\",\"11212\":\"https://berezka.cy/images/berezka/0011212_1.png\",\"11305\":\"https://berezka.cy/images/berezka/0011305_1.png\",\"11304\":\"https://berezka.cy/images/berezka/0011304_1.png\",\"11303\":\"https://berezka.cy/images/berezka/0011303_1.png\",\"11302\":\"https://berezka.cy/images/berezka/0011302_1.png\",\"11301\":\"https://berezka.cy/images/berezka/0011301_1.png\",\"11284\":\"https://berezka.cy/images/berezka/0011284_1.png\",\"11283\":\"https://berezka.cy/images/berezka/0011283_1.png\",\"11282\":\"https://berezka.cy/images/berezka/0011282_1.png\",\"11281\":\"https://berezka.cy/images/berezka/0011281_1.png\",\"11179\":\"https://berezka.cy/images/berezka/0011179_1.jpg\",\"11255\":\"https://berezka.cy/images/berezka/0011255_1.jpg\",\"11254\":\"https://berezka.cy/images/berezka/0011254_1.jpg\",\"11253\":\"https://berezka.cy/images/berezka/0011253_1.jpg\",\"11252\":\"https://berezka.cy/images/berezka/0011252_1.jpg\",\"11251\":\"https://berezka.cy/images/berezka/0011251_1.jpg\",\"11204\":\"https://berezka.cy/images/berezka/0011204_1.jpg\",\"11203\":\"https://berezka.cy/images/berezka/0011203_1.jpg\",\"11202\":\"https://berezka.cy/images/berezka/0011202_1.jpg\",\"11201\":\"https://berezka.cy/images/berezka/0011201_1.jpg\",\"11178\":\"https://berezka.cy/images/berezka/0011178_1.JPG\",\"11171\":\"https://berezka.cy/images/berezka/0011171_1.JPG\",\"11165\":\"https://berezka.cy/images/berezka/0011165_1.JPG\",\"11162\":\"https://berezka.cy/images/berezka/0011162_1.JPG\",\"11161\":\"https://berezka.cy/images/berezka/0011161_1.JPG\",\"11176\":\"https://berezka.cy/images/berezka/0011176_1.JPG\",\"11164\":\"https://berezka.cy/images/berezka/0011164_1.JPG\",\"11177\":\"https://berezka.cy/images/berezka/0011177_1.JPG\",\"11175\":\"https://berezka.cy/images/berezka/0011175_1.JPG\",\"11174\":\"https://berezka.cy/images/berezka/0011174_1 (1).jpg\",\"11172\":\"https://berezka.cy/images/berezka/0011172_1.JPG\",\"11173\":\"https://berezka.cy/images/berezka/0011173_1.JPG\",\"707507\":\"https://berezka.cy/images/berezka/0707507_1.png\",\"707506\":\"https://berezka.cy/images/berezka/0707506_1.png\",\"82267\":\"https://berezka.cy/images/berezka/0082267_1.png\",\"82266\":\"https://berezka.cy/images/berezka/0082266_1.png\",\"82264\":\"https://berezka.cy/images/berezka/0082264_1.png\",\"82265\":\"https://berezka.cy/images/berezka/0082265_1.png\",\"82263\":\"https://berezka.cy/images/berezka/0082263_1.png\",\"702029\":\"https://berezka.cy/images/berezka/0702029_1.jpg\",\"702028\":\"https://berezka.cy/images/berezka/0702028_1.jpg\",\"702027\":\"https://berezka.cy/images/berezka/0702027_1.jpg\",\"702026\":\"https://berezka.cy/images/berezka/0702026_1.jpg\",\"702025\":\"https://berezka.cy/images/berezka/0702025_1.jpg\",\"702024\":\"https://berezka.cy/images/berezka/0702024_1.jpg\",\"702023\":\"https://berezka.cy/images/berezka/0702023_1.jpg\",\"702022\":\"https://berezka.cy/images/berezka/0702022_1.jpg\",\"702021\":\"https://berezka.cy/images/berezka/0702021_1.jpg\",\"84652\":\"https://berezka.cy/images/berezka/0084652_1.jpg\",\"84651\":\"https://berezka.cy/images/berezka/0084651_1.jpg\",\"84576\":\"https://berezka.cy/images/berezka/0084576_1.jpg\",\"84575\":\"https://berezka.cy/images/berezka/0084575_1.jpg\",\"84574\":\"https://berezka.cy/images/berezka/0084574_1.jpg\",\"84573\":\"https://berezka.cy/images/berezka/0084573_1.jpg\",\"84572\":\"https://berezka.cy/images/berezka/0084572_1.jpg\",\"84571\":\"https://berezka.cy/images/berezka/0084571_1.jpg\",\"84461\":\"https://berezka.cy/images/berezka/photo_2024-11-15_11-45-34.jpg\",\"84464\":\"https://berezka.cy/images/berezka/photo_2024-11-11_11-22-37.jpg\",\"84463\":\"https://berezka.cy/images/berezka/photo_2024-11-11_11-46-05.jpg\",\"84462\":\"https://berezka.cy/images/berezka/photo_2024-11-11_11-17-58.jpg\",\"1272\":\"https://berezka.cy/images/berezka/5206293733862142412.jpg\",\"1271\":\"https://berezka.cy/images/berezka/5206293733862142405.jpg\",\"1273\":\"https://berezka.cy/images/berezka/0001275_1.jpeg\",\"84541\":\"https://berezka.cy/images/berezka/0084541_1.JPG\",\"84542\":\"https://berezka.cy/images/berezka/0084542_1.JPG\",\"800126677\":\"https://berezka.cy/images/berezka/800126677_1.png\",\"800126676\":\"https://berezka.cy/images/berezka/800126676_1.png\",\"800126675\":\"https://berezka.cy/images/berezka/800126675_1.png\",\"800126674\":\"https://berezka.cy/images/berezka/800126674_1.png\",\"800126673\":\"https://berezka.cy/images/berezka/800126673_1.png\",\"800126672\":\"https://berezka.cy/images/berezka/800126672_1.png\",\"800126671\":\"https://berezka.cy/images/berezka/800126671_1.png\",\"800126670\":\"https://berezka.cy/images/berezka/800126670_1.png\",\"84707\":\"https://berezka.cy/images/berezka/0084707_1.jpg\",\"84706\":\"https://berezka.cy/images/berezka/0084706_1.jpg\",\"816\":\"https://berezka.cy/images/berezka/0000816_1.jpg\",\"815\":\"https://berezka.cy/images/berezka/0000815_1.jpg\",\"84513\":\"https://berezka.cy/images/berezka/0084513_1.jpg\",\"75303\":\"https://berezka.cy/images/berezka/0075303_1.jpg\",\"75302\":\"https://berezka.cy/images/berezka/0075302_1.jpg\",\"75301\":\"https://berezka.cy/images/berezka/0075301_1.jpg\",\"84808\":\"https://berezka.cy/images/berezka/0084808_1.jpg\",\"84807\":\"https://berezka.cy/images/berezka/0084807_1_2996.jpg\",\"84806\":\"https://berezka.cy/images/berezka/0084806_1.jpg\",\"84805\":\"https://berezka.cy/images/berezka/0084805_1.jpg\",\"84804\":\"https://berezka.cy/images/berezka/0084804_1.jpg\",\"84803\":\"https://berezka.cy/images/berezka/0084803_1.jpg\",\"84054\":\"https://berezka.cy/images/berezka/0084054_1.JPG\",\"84062\":\"https://berezka.cy/images/berezka/2024-07-14 16.32.42.jpg\",\"84503\":\"https://berezka.cy/images/berezka/2024-07-14 02.11.08.jpg\",\"84512\":\"https://berezka.cy/images/berezka/0084512_1.JPG\",\"84511\":\"https://berezka.cy/images/berezka/0084511_1.JPG\",\"84510\":\"https://berezka.cy/images/berezka/0084510_1.JPG\",\"84509\":\"https://berezka.cy/images/berezka/0084509_1.JPG\",\"84507\":\"https://berezka.cy/images/berezka/0084507_1.JPG\",\"84061\":\"https://berezka.cy/images/berezka/0084061_1.JPG\",\"84506\":\"https://berezka.cy/images/berezka/0084506_1.JPG\",\"84502\":\"https://berezka.cy/images/berezka/0084502_1.JPG\",\"84053\":\"https://berezka.cy/images/berezka/0084053_1.JPG\",\"84034\":\"https://berezka.cy/images/berezka/0084034_1.jpg\",\"84033\":\"https://berezka.cy/images/berezka/0084033_1.jpg\",\"84032\":\"https://berezka.cy/images/berezka/0084032_1.jpg\",\"84031\":\"https://berezka.cy/images/berezka/0084031_1.jpg\",\"84426\":\"https://berezka.cy/images/berezka/0084426_1.png\",\"84434\":\"https://berezka.cy/images/berezka/0084434_1.png\",\"84433\":\"https://berezka.cy/images/berezka/0084433_1.png\",\"84432\":\"https://berezka.cy/images/berezka/0084432_1.png\",\"84431\":\"https://berezka.cy/images/berezka/0084431_1.png\",\"84115\":\"https://berezka.cy/images/berezka/84115_1.jpg\",\"84114\":\"https://berezka.cy/images/berezka/84114_1.jpg\",\"84090\":\"https://berezka.cy/images/berezka/0084090_1.jpg\",\"84478\":\"https://berezka.cy/images/berezka/0084478_1.jpg\",\"84477\":\"https://berezka.cy/images/berezka/0084477_1.jpg\",\"84476\":\"https://berezka.cy/images/berezka/0084476_1.jpg\",\"84475\":\"https://berezka.cy/images/berezka/0084475_1.jpg\",\"84474\":\"https://berezka.cy/images/berezka/0084474_1.jpg\",\"84473\":\"https://berezka.cy/images/berezka/0084473_1.jpg\",\"84472\":\"https://berezka.cy/images/berezka/0084472_1.jpg\",\"84471\":\"https://berezka.cy/images/berezka/0084471_1.jpg\",\"84425\":\"https://berezka.cy/images/berezka/0084425_1.jpg\",\"84424\":\"https://berezka.cy/images/berezka/0084424_1.jpg\",\"84423\":\"https://berezka.cy/images/berezka/0084423_1.jpg\",\"84422\":\"https://berezka.cy/images/berezka/0084422_1.jpg\",\"84421\":\"https://berezka.cy/images/berezka/0084421_1.jpg\",\"84528\":\"https://berezka.cy/images/berezka/0084528_1.jpg\",\"84527\":\"https://berezka.cy/images/berezka/0084527_1.jpg\",\"84526\":\"https://berezka.cy/images/berezka/0084526_1.jpg\",\"84525\":\"https://berezka.cy/images/berezka/0084525_1.jpg\",\"84901\":\"https://berezka.cy/images/berezka/0084901_1.jpg\",\"94806\":\"https://berezka.cy/images/berezka/0094806_1.jpg\",\"94805\":\"https://berezka.cy/images/berezka/0094805_1.jpg\",\"94804\":\"https://berezka.cy/images/berezka/0094804_1.jpg\",\"84083\":\"https://berezka.cy/images/berezka/0084083_1.JPG\",\"84084\":\"https://berezka.cy/images/berezka/0084084_1.JPG\",\"84082\":\"https://berezka.cy/images/berezka/0084082_1.JPG\",\"84081\":\"https://berezka.cy/images/berezka/0084081_1.JPG\",\"84524\":\"https://berezka.cy/images/berezka/0084524_1.JPG\",\"84407\":\"https://berezka.cy/images/berezka/0084407_1.JPG\",\"84522\":\"https://berezka.cy/images/berezka/0084522_1.JPG\",\"84412\":\"https://berezka.cy/images/berezka/0084412_1.JPG\",\"84406\":\"https://berezka.cy/images/berezka/0084406_1.JPG\",\"84405\":\"https://berezka.cy/images/berezka/0084405_1.JPG\",\"84404\":\"https://berezka.cy/images/berezka/0084404_1.JPG\",\"84403\":\"https://berezka.cy/images/berezka/0084403_1.JPG\",\"82113\":\"https://berezka.cy/images/berezka/0082113_1.png\",\"82112\":\"https://berezka.cy/images/berezka/0082112_1.png\",\"82111\":\"https://berezka.cy/images/berezka/0082111_1.png\",\"82107\":\"https://berezka.cy/images/berezka/0082107_1.png\",\"800126657\":\"https://berezka.cy/images/berezka/800126657_1.png\",\"800126656\":\"https://berezka.cy/images/berezka/800126656_1.png\",\"800126655\":\"https://berezka.cy/images/berezka/800126655_1.png\",\"800126653\":\"https://berezka.cy/images/berezka/800126653_1.png\",\"82051\":\"https://berezka.cy/images/berezka/0082051_1.png\",\"82050\":\"https://berezka.cy/images/berezka/0082050_1.png\",\"82049\":\"https://berezka.cy/images/berezka/0082049_1.png\",\"82048\":\"https://berezka.cy/images/berezka/0082048_1.png\",\"82047\":\"https://berezka.cy/images/berezka/0082047_1.png\",\"82046\":\"https://berezka.cy/images/berezka/0082046_1.png\",\"82045\":\"https://berezka.cy/images/berezka/0082045_1.png\",\"82044\":\"https://berezka.cy/images/berezka/0082044_1.png\",\"82043\":\"https://berezka.cy/images/berezka/0082043_1.png\",\"82042\":\"https://berezka.cy/images/berezka/0082042_1.png\",\"82041\":\"https://berezka.cy/images/berezka/0082041_1.png\",\"82040\":\"https://berezka.cy/images/berezka/0082040_1.png\",\"82039\":\"https://berezka.cy/images/berezka/0082039_1.png\",\"82038\":\"https://berezka.cy/images/berezka/0082038_1.png\",\"82037\":\"https://berezka.cy/images/berezka/0082037_1.png\",\"82036\":\"https://berezka.cy/images/berezka/0082036_1.png\",\"82035\":\"https://berezka.cy/images/berezka/0082035_1.png\",\"82034\":\"https://berezka.cy/images/berezka/0082034_1.png\",\"82033\":\"https://berezka.cy/images/berezka/0082033_1.png\",\"82032\":\"https://berezka.cy/images/berezka/0082032_1.png\",\"82031\":\"https://berezka.cy/images/berezka/0082031_1.png\",\"82104\":\"https://berezka.cy/images/berezka/0082104_1.jpg\",\"82103\":\"https://berezka.cy/images/berezka/0082103_1.jpg\",\"82102\":\"https://berezka.cy/images/berezka/0082102_1.jpg\",\"82101\":\"https://berezka.cy/images/berezka/0082101_1.jpg\",\"75307\":\"https://berezka.cy/images/berezka/0075307_1.jpg\",\"75306\":\"https://berezka.cy/images/berezka/0075306_1.jpg\",\"82016\":\"https://berezka.cy/images/berezka/0082016_1.jpg\",\"82015\":\"https://berezka.cy/images/berezka/0082015_1.jpg\",\"82014\":\"https://berezka.cy/images/berezka/0082014_1.gif\",\"705403\":\"https://berezka.cy/images/berezka/0705403_1.JPG\",\"82011\":\"https://berezka.cy/images/berezka/0082011_1.JPG\",\"84604\":\"https://berezka.cy/images/berezka/0084604_1.JPG\",\"84602\":\"https://berezka.cy/images/berezka/0084602_1.JPG\",\"82013\":\"https://berezka.cy/images/berezka/0082013_1.JPG\",\"71527\":\"https://berezka.cy/images/berezka/0071527_1.jpg\",\"71526\":\"https://berezka.cy/images/berezka/0071526_1.jpg\",\"71525\":\"https://berezka.cy/images/berezka/0071525_1.jpg\",\"85542\":\"https://berezka.cy/images/berezka/0085542_1.jpg\",\"85541\":\"https://berezka.cy/images/berezka/0085541_1.jpg\",\"918\":\"https://berezka.cy/images/berezka/0000926_1.png\",\"85641\":\"https://berezka.cy/images/berezka/0085641_1.png\",\"85640\":\"https://berezka.cy/images/berezka/0085640_1.png\",\"85639\":\"https://berezka.cy/images/berezka/0085639_1.png\",\"85638\":\"https://berezka.cy/images/berezka/0085638_1.png\",\"85637\":\"https://berezka.cy/images/berezka/0085637_1.png\",\"85636\":\"https://berezka.cy/images/berezka/0085636_1.png\",\"85635\":\"https://berezka.cy/images/berezka/0085635_1.png\",\"85634\":\"https://berezka.cy/images/berezka/0085634_1.png\",\"85633\":\"https://berezka.cy/images/berezka/0085633_1.png\",\"85632\":\"https://berezka.cy/images/berezka/0085632_1.jpg\",\"800126526\":\"https://berezka.cy/images/berezka/800126526_1.png\",\"1396\":\"https://berezka.cy/images/berezka/0001396_1.png\",\"1395\":\"https://berezka.cy/images/berezka/0001395_1.png\",\"772\":\"https://berezka.cy/images/berezka/0000772_1.png\",\"771\":\"https://berezka.cy/images/berezka/0000771_1.png\",\"900037\":\"https://berezka.cy/images/berezka/0900037_1.jpeg\",\"800126220\":\"https://berezka.cy/images/berezka/800126220_1.jpg\",\"800126219\":\"https://berezka.cy/images/berezka/800126219_1.jpg\",\"800126218\":\"https://berezka.cy/images/berezka/800126218_1.jpg\",\"688\":\"https://berezka.cy/images/berezka/0000688_1.jpg\",\"687\":\"https://berezka.cy/images/berezka/0000687_1.jpg\",\"686\":\"https://berezka.cy/images/berezka/0000686_1.jpg\",\"756\":\"https://berezka.cy/images/berezka/0000756_1.jpg\",\"721\":\"https://berezka.cy/images/berezka/0000721_1.jpg\",\"800126163\":\"https://berezka.cy/images/berezka/800126163_1.jpg\",\"800126162\":\"https://berezka.cy/images/berezka/800126162_1.jpg\",\"800126161\":\"https://berezka.cy/images/berezka/800126161_1.jpg\",\"800126160\":\"https://berezka.cy/images/berezka/800126160_1.jpg\",\"800126159\":\"https://berezka.cy/images/berezka/800126159_1.jpg\",\"800126158\":\"https://berezka.cy/images/berezka/800126158_1.jpg\",\"800126157\":\"https://berezka.cy/images/berezka/800126157_1.jpg\",\"800126156\":\"https://berezka.cy/images/berezka/800126156_1.jpg\",\"800126155\":\"https://berezka.cy/images/berezka/800126155_1.jpg\",\"800126154\":\"https://berezka.cy/images/berezka/800126154_1.jpg\",\"800126153\":\"https://berezka.cy/images/berezka/800126153_1.jpg\",\"800126152\":\"https://berezka.cy/images/berezka/800126152_1.jpg\",\"800126151\":\"https://berezka.cy/images/berezka/800126151_1.jpg\",\"85814\":\"https://berezka.cy/images/berezka/0085814_1.jpg\",\"85813\":\"https://berezka.cy/images/berezka/0085813_1.jpg\",\"85812\":\"https://berezka.cy/images/berezka/0085812_1.jpg\",\"85811\":\"https://berezka.cy/images/berezka/0085811_1.jpg\",\"85810\":\"https://berezka.cy/images/berezka/0085810_1.jpg\",\"85809\":\"https://berezka.cy/images/berezka/0085809_1.jpg\",\"75216\":\"https://berezka.cy/images/berezka/0075216_1.jpg\",\"75215\":\"https://berezka.cy/images/berezka/0075215_1.jpg\",\"900036\":\"https://berezka.cy/images/berezka/0900036_1.jpg\",\"900035\":\"https://berezka.cy/images/berezka/0900035_1.jpg\",\"900034\":\"https://berezka.cy/images/berezka/0900034_1.jpg\",\"900033\":\"https://berezka.cy/images/berezka/0900033_1.jpeg\",\"900029\":\"https://berezka.cy/images/berezka/0900029_1.jpg\",\"900028\":\"https://berezka.cy/images/berezka/0900028_1.jpg\",\"900027\":\"https://berezka.cy/images/berezka/0900027_1.jpg\",\"900026\":\"https://berezka.cy/images/berezka/0900026_1.jpg\",\"900025\":\"https://berezka.cy/images/berezka/0900025_1.jpg\",\"900024\":\"https://berezka.cy/images/berezka/0900024_1.jpg\",\"900018\":\"https://berezka.cy/images/berezka/0900018_1.jpg\",\"900017\":\"https://berezka.cy/images/berezka/0900017_1.jpg\",\"900016\":\"https://berezka.cy/images/berezka/0900016_1.jpg\",\"1393\":\"https://berezka.cy/images/berezka/0001393_1.jpg\",\"1394\":\"https://berezka.cy/images/berezka/0001394_1.jpg\",\"802\":\"https://berezka.cy/images/berezka/0000802_1.jpg\",\"925\":\"https://berezka.cy/images/berezka/0000925_1.jpg\",\"924\":\"https://berezka.cy/images/berezka/0000924_1.jpg\",\"923\":\"https://berezka.cy/images/berezka/0000923_1.jpg\",\"922\":\"https://berezka.cy/images/berezka/0000922_1.jpg\",\"921\":\"https://berezka.cy/images/berezka/0000921_1.jpg\",\"965\":\"https://berezka.cy/images/berezka/0000965_1.jpg\",\"1205\":\"https://berezka.cy/images/berezka/0001205_1_3302.jpg\",\"1032\":\"https://berezka.cy/images/berezka/0001032_1.jpg\",\"1033\":\"https://berezka.cy/images/berezka/0001033_1.jpg\",\"1034\":\"https://berezka.cy/images/berezka/0001034_1.jpg\",\"1035\":\"https://berezka.cy/images/berezka/0001035_1.jpg\",\"1036\":\"https://berezka.cy/images/berezka/0001036_1.jpg\",\"710\":\"https://berezka.cy/images/berezka/0000710_1.jpg\",\"707\":\"https://berezka.cy/images/berezka/0000707_1.jpg\",\"1373\":\"https://berezka.cy/images/berezka/0001373_1.jpg\",\"1372\":\"https://berezka.cy/images/berezka/0001372_1.jpg\",\"1371\":\"https://berezka.cy/images/berezka/0001371_1.jpg\",\"1370\":\"https://berezka.cy/images/berezka/0001370_1.jpg\",\"1369\":\"https://berezka.cy/images/berezka/0001369_1.jpg\",\"1367\":\"https://berezka.cy/images/berezka/0001367_1.jpg\",\"1362\":\"https://berezka.cy/images/berezka/0001362_1.jpg\",\"809\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"757\":\"https://berezka.cy/images/berezka/2024-07-19 11.31.40.jpg\",\"1435\":\"https://berezka.cy/images/berezka/0001435_1.JPG\",\"1422\":\"https://berezka.cy/images/berezka/0001422_1.JPG\",\"1105\":\"https://berezka.cy/images/berezka/0001105_1.JPG\",\"731\":\"https://berezka.cy/images/berezka/0000731_1.JPG\",\"955\":\"https://berezka.cy/images/berezka/0000955_1.JPG\",\"1110\":\"https://berezka.cy/images/berezka/0001110_1.JPG\",\"1421\":\"https://berezka.cy/images/berezka/0001421_1.JPG\",\"964\":\"https://berezka.cy/images/berezka/0000964_1.JPG\",\"805\":\"https://berezka.cy/images/berezka/0000805_1.JPG\",\"1111\":\"https://berezka.cy/images/berezka/0001111_1.JPG\",\"1408\":\"https://berezka.cy/images/berezka/0001408_1.JPG\",\"1109\":\"https://berezka.cy/images/berezka/0001109_1.JPG\",\"1207\":\"https://berezka.cy/images/berezka/0001207_1.JPG\",\"1117\":\"https://berezka.cy/images/berezka/0001117_1.JPG\",\"759\":\"https://berezka.cy/images/berezka/0000759_1.JPG\",\"1361\":\"https://berezka.cy/images/berezka/0001361_1.JPG\",\"1121\":\"https://berezka.cy/images/berezka/0001121_1.JPG\",\"1101\":\"https://berezka.cy/images/berezka/0001101_1.JPG\",\"1438\":\"https://berezka.cy/images/berezka/0001438_1.JPG\",\"957\":\"https://berezka.cy/images/berezka/0000957_1.JPG\",\"755\":\"https://berezka.cy/images/berezka/0000755_1.JPG\",\"1045\":\"https://berezka.cy/images/berezka/0001045_1.JPG\",\"1202\":\"https://berezka.cy/images/berezka/0001202_1.JPG\",\"1043\":\"https://berezka.cy/images/berezka/0001043_1.JPG\",\"1044\":\"https://berezka.cy/images/berezka/0001044_1.JPG\",\"951\":\"https://berezka.cy/images/berezka/0000951_1.JPG\",\"728\":\"https://berezka.cy/images/berezka/0000728_1.JPG\",\"1436\":\"https://berezka.cy/images/berezka/0001436_1.JPG\",\"1108\":\"https://berezka.cy/images/berezka/0001108_1.JPG\",\"709\":\"https://berezka.cy/images/berezka/0000709_1.JPG\",\"1041\":\"https://berezka.cy/images/berezka/0001041_1.JPG\",\"1206\":\"https://berezka.cy/images/berezka/0001206_1.JPG\",\"1208\":\"https://berezka.cy/images/berezka/0001208_1.JPG\",\"991\":\"https://berezka.cy/images/berezka/0000991_1.JPG\",\"1116\":\"https://berezka.cy/images/berezka/0001116_1.JPG\",\"1047\":\"https://berezka.cy/images/berezka/0001047_1.JPG\",\"952\":\"https://berezka.cy/images/berezka/0000952_1.JPG\",\"726\":\"https://berezka.cy/images/berezka/0000726_1.JPG\",\"719\":\"https://berezka.cy/images/berezka/0000719_1.JPG\",\"716\":\"https://berezka.cy/images/berezka/0000716_1.JPG\",\"953\":\"https://berezka.cy/images/berezka/0000953_1.JPG\",\"90053\":\"https://berezka.cy/images/berezka/no-image.jpg\",\"90052\":\"https://berezka.cy/images/berezka/0090052_1.jpg\",\"800126183\":\"https://berezka.cy/images/berezka/800126183_1.png\",\"800126168\":\"https://berezka.cy/images/berezka/800126168_1.png\",\"85631\":\"https://berezka.cy/images/berezka/0085631_1.png\",\"85630\":\"https://berezka.cy/images/berezka/0085630_1.png\",\"85629\":\"https://berezka.cy/images/berezka/0085629_1.png\",\"85628\":\"https://berezka.cy/images/berezka/0085628_1.png\",\"800126528\":\"https://berezka.cy/images/berezka/800126528_1.png\",\"800126527\":\"https://berezka.cy/images/berezka/800126527_1.png\",\"773\":\"https://berezka.cy/images/berezka/0000773_1.png\",\"800126169\":\"https://berezka.cy/images/berezka/800126169_1.jpg\",\"800126165\":\"https://berezka.cy/images/berezka/800126165_1.jpg\",\"800126164\":\"https://berezka.cy/images/berezka/800126164_1.jpg\",\"85803\":\"https://berezka.cy/images/berezka/0085803_1.jpg\",\"85802\":\"https://berezka.cy/images/berezka/0085802_1.jpg\",\"85801\":\"https://berezka.cy/images/berezka/0085801_1.jpg\",\"814\":\"https://berezka.cy/images/berezka/0000814_1.jpg\",\"813\":\"https://berezka.cy/images/berezka/0000813_1.jpg\",\"812\":\"https://berezka.cy/images/berezka/0000812_1.jpg\",\"1392\":\"https://berezka.cy/images/berezka/0001392_1.jpg\",\"1391\":\"https://berezka.cy/images/berezka/0001391_1.jpg\",\"1375\":\"https://berezka.cy/images/berezka/0001375_1.jpg\",\"1363\":\"https://berezka.cy/images/berezka/0001363_1.jpg\",\"701\":\"https://berezka.cy/images/berezka/0000701_1.jpg\",\"1322\":\"https://berezka.cy/images/berezka/0001322_1.jpg\",\"1141\":\"https://berezka.cy/images/berezka/0001141_1.JPG\",\"1355\":\"https://berezka.cy/images/berezka/0001355_1.JPG\",\"1351\":\"https://berezka.cy/images/berezka/0001351_1.JPG\",\"306\":\"https://berezka.cy/images/berezka/0000306_1.JPG\",\"1354\":\"https://berezka.cy/images/berezka/0001354_1.JPG\",\"90051\":\"https://berezka.cy/images/berezka/0090051_1.jpg\",\"90050\":\"https://berezka.cy/images/berezka/0090050_1.png\",\"85753\":\"https://berezka.cy/images/berezka/0085753_1.png\",\"85752\":\"https://berezka.cy/images/berezka/0085752_1.png\",\"75234\":\"https://berezka.cy/images/berezka/0075234_1.png\",\"75233\":\"https://berezka.cy/images/berezka/0075233_1.png\",\"75232\":\"https://berezka.cy/images/berezka/0075232_1.png\",\"72300\":\"https://berezka.cy/images/berezka/0072300_1.png\",\"800126453\":\"https://berezka.cy/images/berezka/800126453_1.png\",\"800126452\":\"https://berezka.cy/images/berezka/69c3aa456111b13a8d2d5315.png\",\"800126451\":\"https://berezka.cy/images/berezka/69c2c2756111b13a8d2d4cd1.png\",\"800126450\":\"https://berezka.cy/images/berezka/69c2c2536111b13a8d2d4cd0.png\",\"72302\":\"https://berezka.cy/images/berezka/0072302_1.jpg\",\"800126133\":\"https://berezka.cy/images/berezka/800126133_1.jpg\",\"800126132\":\"https://berezka.cy/images/berezka/800126132_1.jpg\",\"800126131\":\"https://berezka.cy/images/berezka/800126131_1.jpg\",\"85806\":\"https://berezka.cy/images/berezka/0085806_1.jpg\",\"85805\":\"https://berezka.cy/images/berezka/0085805_1.jpg\",\"85804\":\"https://berezka.cy/images/berezka/0085804_1.jpg\",\"817\":\"https://berezka.cy/images/berezka/0000817_1.jpg\",\"1419\":\"https://berezka.cy/images/berezka/0001419_1_8357.jpg\",\"1418\":\"https://berezka.cy/images/berezka/0001418_1_6575.jpg\",\"1342\":\"https://berezka.cy/images/berezka/0001342.jpg\",\"1341\":\"https://berezka.cy/images/berezka/0001341_1.jpg\",\"1413\":\"https://berezka.cy/images/berezka/0001413_1.JPG\",\"1172\":\"https://berezka.cy/images/berezka/0001155_1.JPG\",\"1163\":\"https://berezka.cy/images/berezka/0001163_1.JPG\",\"1159\":\"https://berezka.cy/images/berezka/0001159_1.JPG\",\"1164\":\"https://berezka.cy/images/berezka/0001164_1.JPG\",\"85754\":\"https://berezka.cy/images/berezka/0085754_1.png\",\"85751\":\"https://berezka.cy/images/berezka/0085751_1.png\",\"75231\":\"https://berezka.cy/images/berezka/0075231_1.png\",\"820\":\"https://berezka.cy/images/berezka/0000820_1.png\",\"720\":\"https://berezka.cy/images/berezka/0000720_1.jpg\",\"800126134\":\"https://berezka.cy/images/berezka/800126134_1_8300.jpg\",\"819\":\"https://berezka.cy/images/berezka/0000819_1.jpg\",\"818\":\"https://berezka.cy/images/berezka/0000818_1.jpg\",\"1343\":\"https://berezka.cy/images/berezka/0001343_1.jpg\",\"1173\":\"https://berezka.cy/images/berezka/0001162_1.jpg\",\"1174\":\"https://berezka.cy/images/berezka/5249471688628888502.jpg\",\"1169\":\"https://berezka.cy/images/berezka/0001169_1.JPG\",\"1411\":\"https://berezka.cy/images/berezka/0001411_1.JPG\",\"1158\":\"https://berezka.cy/images/berezka/0001158_1.JPG\",\"1151\":\"https://berezka.cy/images/berezka/0001151_1.JPG\",\"360\":\"https://berezka.cy/images/berezka/0000360_1.JPG\",\"85540\":\"https://berezka.cy/images/berezka/0085540_1.jpg\",\"85808\":\"https://berezka.cy/images/berezka/0085808_1.jpg\",\"85807\":\"https://berezka.cy/images/berezka/0085807_1.jpg\",\"30054\":\"https://berezka.cy/images/berezka/0030054_1.jpg\",\"705451\":\"https://berezka.cy/images/berezka/0705451_1.jpg\",\"1456\":\"https://berezka.cy/images/berezka/0001456_1.jpg\",\"1455\":\"https://berezka.cy/images/berezka/0001455_1.jpg\",\"94803\":\"https://berezka.cy/images/berezka/0094803_1.jpg\",\"94802\":\"https://berezka.cy/images/berezka/0094802_1.jpg\",\"94801\":\"https://berezka.cy/images/berezka/0094801_1.jpg\",\"94800\":\"https://berezka.cy/images/berezka/0094800_1.jpg\",\"85601\":\"https://berezka.cy/images/berezka/0085601_1.JPG\",\"337\":\"https://berezka.cy/images/berezka/0000337_1.JPG\",\"85613\":\"https://berezka.cy/images/berezka/0085613_1.png\",\"85612\":\"https://berezka.cy/images/berezka/0085612_1.png\",\"800126140\":\"https://berezka.cy/images/berezka/800126140_1_4308.jpg\",\"800126138\":\"https://berezka.cy/images/berezka/800126138_1_7795.jpg\",\"800126139\":\"https://berezka.cy/images/berezka/800126139_1_8586.jpg\",\"800126137\":\"https://berezka.cy/images/berezka/800126137_1_2940.jpg\",\"800126127\":\"https://berezka.cy/images/berezka/800126127_1_9149.jpg\",\"706706\":\"https://berezka.cy/images/berezka/0706706_1.jpg\",\"706705\":\"https://berezka.cy/images/berezka/0706705_1.JPG\",\"85611\":\"https://berezka.cy/images/berezka/0085611_1.JPG\",\"706704\":\"https://berezka.cy/images/berezka/0706704_1.JPG\",\"2004000\":\"https://berezka.cy/images/berezka/2004000_1.jpg\",\"17454\":\"https://berezka.cy/images/berezka/0017454_1.png\",\"17453\":\"https://berezka.cy/images/berezka/0017453_1.jpg\",\"17452\":\"https://berezka.cy/images/berezka/0017452_1.jpg\",\"17451\":\"https://berezka.cy/images/berezka/0017451_1.jpg\",\"17420\":\"https://berezka.cy/images/berezka/0017420_1.png\",\"17408\":\"https://berezka.cy/images/berezka/0017408_1.png\",\"17407\":\"https://berezka.cy/images/berezka/0017407_1.png\",\"17406\":\"https://berezka.cy/images/berezka/0017406_1.png\",\"84113\":\"https://berezka.cy/images/berezka/0084113_1.jpg\",\"800126150\":\"https://berezka.cy/images/berezka/800126150_1.jpg\",\"800126149\":\"https://berezka.cy/images/berezka/800126149_1.jpg\",\"800126148\":\"https://berezka.cy/images/berezka/800126148_1.jpg\",\"800126147\":\"https://berezka.cy/images/berezka/800126147_1.jpg\",\"800126146\":\"https://berezka.cy/images/berezka/800126146_1.jpg\",\"800126141\":\"https://berezka.cy/images/berezka/800126141_1_6237.jpg\",\"800126130\":\"https://berezka.cy/images/berezka/800126130_1_1946.jpg\",\"800126129\":\"https://berezka.cy/images/berezka/800126129_1_8109.jpg\",\"800126128\":\"https://berezka.cy/images/berezka/800126128_1_4810.jpg\",\"1315\":\"https://berezka.cy/images/berezka/0001315_1.jpg\",\"1314\":\"https://berezka.cy/images/berezka/0001314_1.jpg\",\"1313\":\"https://berezka.cy/images/berezka/0001313_1.jpg\",\"1312\":\"https://berezka.cy/images/berezka/0001312_1.jpg\",\"85816\":\"https://berezka.cy/images/berezka/0085816_1.jpg\",\"85815\":\"https://berezka.cy/images/berezka/0085815_1.jpg\",\"1309\":\"https://berezka.cy/images/berezka/0001309_1.jpg\",\"1308\":\"https://berezka.cy/images/berezka/0001308_1.jpg\",\"659\":\"https://berezka.cy/images/berezka/0000659_1.JPG\",\"917\":\"https://berezka.cy/images/berezka/0000917_1_8985.png\",\"1794\":\"https://berezka.cy/images/berezka/0001794_1.png\",\"82201\":\"https://berezka.cy/images/berezka/0082201_1_6698.png\",\"85825\":\"https://berezka.cy/images/berezka/0085825_1.png\",\"496\":\"https://berezka.cy/images/berezka/0000494_1.png\",\"495\":\"https://berezka.cy/images/berezka/0000495_1.png\",\"494\":\"https://berezka.cy/images/berezka/0000496_1.png\",\"84112\":\"https://berezka.cy/images/berezka/84112_1.jpg\",\"84111\":\"https://berezka.cy/images/berezka/84111_1.jpg\",\"1311\":\"https://berezka.cy/images/berezka/0001311_1.jpg\",\"85821\":\"https://berezka.cy/images/berezka/0085821_1.jpg\",\"85820\":\"https://berezka.cy/images/berezka/0085820_1.jpg\",\"85819\":\"https://berezka.cy/images/berezka/0085819_1.jpg\",\"811\":\"https://berezka.cy/images/berezka/0000811_1.jpg\",\"895\":\"https://berezka.cy/images/berezka/0000895_1.jpg\",\"894\":\"https://berezka.cy/images/berezka/0000894_1.jpg\",\"893\":\"https://berezka.cy/images/berezka/0000893_1.jpg\",\"892\":\"https://berezka.cy/images/berezka/0000892_1.jpg\",\"891\":\"https://berezka.cy/images/berezka/0000891_1.jpg\",\"85705\":\"https://berezka.cy/images/berezka/0085705_1.jpg\",\"85704\":\"https://berezka.cy/images/berezka/0085704_1.jpg\",\"85703\":\"https://berezka.cy/images/berezka/0085703_1.jpg\",\"1310\":\"https://berezka.cy/images/berezka/0001310_1.jpeg\",\"1307\":\"https://berezka.cy/images/berezka/0001307_1.jpg\",\"1306\":\"https://berezka.cy/images/berezka/0001306_1.jpg\",\"1305\":\"https://berezka.cy/images/berezka/0001305_1.jpg\",\"1304\":\"https://berezka.cy/images/berezka/0001304_1.jpg\",\"1253\":\"https://berezka.cy/images/berezka/0001253_1.jpg\",\"1250\":\"https://berezka.cy/images/berezka/0001250_1.jpg\",\"3301\":\"https://berezka.cy/images/berezka/0003301_1.jpg\",\"1366\":\"https://berezka.cy/images/berezka/0001366_1.jpg\",\"1365\":\"https://berezka.cy/images/berezka/0001365_1.jpg\",\"1364\":\"https://berezka.cy/images/berezka/0001364_1.jpg\",\"1356\":\"https://berezka.cy/images/berezka/0001356_1.jpg\",\"1057\":\"https://berezka.cy/images/berezka/0001057_1.jpeg\",\"1302\":\"https://berezka.cy/images/berezka/0001302_1.JPG\",\"1067\":\"https://berezka.cy/images/berezka/0001067_1.JPG\",\"1301\":\"https://berezka.cy/images/berezka/0001301_1.JPG\",\"1054\":\"https://berezka.cy/images/berezka/0001054_1.JPG\",\"800126145\":\"https://berezka.cy/images/berezka/800126145_1.jpg\",\"800126144\":\"https://berezka.cy/images/berezka/800126144_1.jpg\",\"800126143\":\"https://berezka.cy/images/berezka/800126143_1.jpg\",\"800126142\":\"https://berezka.cy/images/berezka/800126142_1.jpg\",\"800126136\":\"https://berezka.cy/images/berezka/800126136_1.jpg\",\"800126135\":\"https://berezka.cy/images/berezka/800126135_1.jpg\",\"85824\":\"https://berezka.cy/images/berezka/0085824_1.jpg\",\"85823\":\"https://berezka.cy/images/berezka/0085823_1.jpg\",\"85822\":\"https://berezka.cy/images/berezka/0085822_1.jpg\",\"75220\":\"https://berezka.cy/images/berezka/0075220_1.jpg\",\"75219\":\"https://berezka.cy/images/berezka/0075219_1.jpg\",\"75218\":\"https://berezka.cy/images/berezka/0075218_1.jpg\",\"75217\":\"https://berezka.cy/images/berezka/0075217_1.jpg\",\"2975\":\"https://berezka.cy/images/berezka/0002975_1.jpg\",\"4812\":\"https://berezka.cy/images/berezka/0004812_1.jpg\",\"4811\":\"https://berezka.cy/images/berezka/0004811_1.jpg\",\"4810\":\"https://berezka.cy/images/berezka/0004810_1.jpg\",\"1254\":\"https://berezka.cy/images/berezka/0001254_1.jpg\",\"1226\":\"https://berezka.cy/images/berezka/0001226_1.jpg\",\"1368\":\"https://berezka.cy/images/berezka/0001368_1.jpg\",\"1357\":\"https://berezka.cy/images/berezka/0001357_1.jpg\",\"704\":\"https://berezka.cy/images/berezka/0000704_1.jpg\",\"1223\":\"https://berezka.cy/images/berezka/0001223_1.JPG\",\"1222\":\"https://berezka.cy/images/berezka/0001222_1.JPG\",\"1228\":\"https://berezka.cy/images/berezka/0001228_1.JPG\",\"1227\":\"https://berezka.cy/images/berezka/0001227_1.JPG\",\"392\":\"https://berezka.cy/images/berezka/0000392_1.JPG\",\"75034\":\"https://berezka.cy/images/berezka/0075034_1.png\",\"75033\":\"https://berezka.cy/images/berezka/0075033_1.jpg\",\"75032\":\"https://berezka.cy/images/berezka/0075032_1.jpg\",\"75021\":\"https://berezka.cy/images/berezka/0075021_1.jpg\",\"702\":\"https://berezka.cy/images/berezka/0000702_1.jpg\",\"703\":\"https://berezka.cy/images/berezka/0000703_1.jpg\",\"75031\":\"https://berezka.cy/images/berezka/0075027_1.jpeg\",\"75030\":\"https://berezka.cy/images/berezka/2024-07-11 02.56.17.jpg\",\"75022\":\"https://berezka.cy/images/berezka/0075022_1_7449.jpg\",\"1064\":\"https://berezka.cy/images/berezka/0001064_1.JPG\",\"75026\":\"https://berezka.cy/images/berezka/0075026_1.JPG\",\"75024\":\"https://berezka.cy/images/berezka/0075024_1.JPG\",\"75308\":\"https://berezka.cy/images/berezka/0075308_1.jpg\",\"75305\":\"https://berezka.cy/images/berezka/0075305_1.jpg\",\"75304\":\"https://berezka.cy/images/berezka/0075304_1.jpeg\",\"1252\":\"https://berezka.cy/images/berezka/0001252_1.jpg\",\"75003\":\"https://berezka.cy/images/berezka/0075003_1.JPG\",\"75001\":\"https://berezka.cy/images/berezka/0075001_1.JPG\",\"75002\":\"https://berezka.cy/images/berezka/0075002_1.JPG\",\"1246\":\"https://berezka.cy/images/berezka/0001246_1.JPG\",\"1249\":\"https://berezka.cy/images/berezka/0001249_1.JPG\",\"1247\":\"https://berezka.cy/images/berezka/0001247_1.JPG\",\"85546\":\"https://berezka.cy/images/berezka/0085546_1.png\",\"85545\":\"https://berezka.cy/images/berezka/0085545_1.png\",\"85544\":\"https://berezka.cy/images/berezka/0085544_1.png\",\"85543\":\"https://berezka.cy/images/berezka/0085543_1.png\",\"689\":\"https://berezka.cy/images/berezka/0000689_1.jpg\",\"85706\":\"https://berezka.cy/images/berezka/0085706_1.jpg\",\"85818\":\"https://berezka.cy/images/berezka/0085818_1.jpg\",\"85817\":\"https://berezka.cy/images/berezka/0085817_1.jpg\",\"685\":\"https://berezka.cy/images/berezka/0000685_1.jpg\",\"684\":\"https://berezka.cy/images/berezka/0000684_1_4701.jpg\",\"683\":\"https://berezka.cy/images/berezka/0000683_1.jpg\",\"682\":\"https://berezka.cy/images/berezka/0000682_1_9427.jpg\",\"681\":\"https://berezka.cy/images/berezka/0000681_1.jpg\",\"85702\":\"https://berezka.cy/images/berezka/0085702_1.jpg\",\"85701\":\"https://berezka.cy/images/berezka/0085701_1.jpg\",\"1452\":\"https://berezka.cy/images/berezka/0001452_1.jpg\",\"1451\":\"https://berezka.cy/images/berezka/0001451_1.jpg\",\"667\":\"https://berezka.cy/images/berezka/0000667_1.jpg\",\"666\":\"https://berezka.cy/images/berezka/0000666_1.JPG\",\"658\":\"https://berezka.cy/images/berezka/0000658_1.JPG\",\"655\":\"https://berezka.cy/images/berezka/0000655_1.JPG\",\"656\":\"https://berezka.cy/images/berezka/0000656_1.JPG\",\"674\":\"https://berezka.cy/images/berezka/0000674_1.JPG\",\"1074\":\"https://berezka.cy/images/berezka/0001074_1.JPG\",\"1454\":\"https://berezka.cy/images/berezka/0001454_1.jpg\",\"1453\":\"https://berezka.cy/images/berezka/0001453_1_1522.jpg\",\"971\":\"https://berezka.cy/images/berezka/0000971_1.JPG\",\"970\":\"https://berezka.cy/images/berezka/0000970_1.JPG\",\"973\":\"https://berezka.cy/images/berezka/0000973_1.JPG\",\"972\":\"https://berezka.cy/images/berezka/0000972_1.JPG\",\"4852\":\"https://berezka.cy/images/berezka/0004852_1.png\",\"4851\":\"https://berezka.cy/images/berezka/0004851_1.png\",\"1798\":\"https://berezka.cy/images/berezka/0001798_1.png\",\"1797\":\"https://berezka.cy/images/berezka/0001797_1.png\",\"1792\":\"https://berezka.cy/images/berezka/0001792_1.png\",\"1791\":\"https://berezka.cy/images/berezka/0001791_1.png\",\"1790\":\"https://berezka.cy/images/berezka/0001790_1.png\",\"1789\":\"https://berezka.cy/images/berezka/0001789_1.png\",\"1788\":\"https://berezka.cy/images/berezka/0001788_1.png\",\"1787\":\"https://berezka.cy/images/berezka/0001787.png\",\"1786\":\"https://berezka.cy/images/berezka/0001786_1.png\",\"1785\":\"https://berezka.cy/images/berezka/0001785_1.png\",\"1784\":\"https://berezka.cy/images/berezka/0001784_1.png\",\"1783\":\"https://berezka.cy/images/berezka/0001783_1.png\",\"1782\":\"https://berezka.cy/images/berezka/0001782_1.png\",\"1781\":\"https://berezka.cy/images/berezka/0001781.jpg\",\"4815\":\"https://berezka.cy/images/berezka/0004815_1.jpg\",\"4816\":\"https://berezka.cy/images/berezka/0004816_1.jpg\",\"1776\":\"https://berezka.cy/images/berezka/0001776_1.jpg\",\"1775\":\"https://berezka.cy/images/berezka/0001775_1.jpg\",\"1774\":\"https://berezka.cy/images/berezka/0001774_1.jpg\",\"1773\":\"https://berezka.cy/images/berezka/0001773_1.jpg\",\"1772\":\"https://berezka.cy/images/berezka/0001772_1.jpg\",\"4833\":\"https://berezka.cy/images/berezka/0004833_1.jpg\",\"4832\":\"https://berezka.cy/images/berezka/0004832_1.jpg\",\"4831\":\"https://berezka.cy/images/berezka/0004831_1.jpg\",\"1764\":\"https://berezka.cy/images/berezka/0001764_1.jpg\",\"1763\":\"https://berezka.cy/images/berezka/0001763_1.jpg\",\"4378\":\"https://berezka.cy/images/berezka/0004378_1.jpg\",\"4377\":\"https://berezka.cy/images/berezka/0004377_1.jpg\",\"4809\":\"https://berezka.cy/images/berezka/0004809_1.jpg\",\"4808\":\"https://berezka.cy/images/berezka/0004808_1.jpg\",\"4807\":\"https://berezka.cy/images/berezka/0004807_1.jpg\",\"4801\":\"https://berezka.cy/images/berezka/0004801_1.JPG\",\"4910\":\"https://berezka.cy/images/berezka/0004910_1.JPG\",\"4904\":\"https://berezka.cy/images/berezka/0004904_1.JPG\",\"4903\":\"https://berezka.cy/images/berezka/0004903_1.JPG\",\"71524\":\"https://berezka.cy/images/berezka/0071524_1.jpg\",\"71523\":\"https://berezka.cy/images/berezka/0071523_1.jpg\",\"71522\":\"https://berezka.cy/images/berezka/0071522_1_7241.jpg\",\"71521\":\"https://berezka.cy/images/berezka/0071521_1.jpg\",\"75214\":\"https://berezka.cy/images/berezka/0075214_1.jpg\",\"75213\":\"https://berezka.cy/images/berezka/0075213_1.jpg\",\"75212\":\"https://berezka.cy/images/berezka/0075212_1.jpg\",\"75211\":\"https://berezka.cy/images/berezka/0075211_1.jpg\",\"670\":\"https://berezka.cy/images/berezka/0000670_1.JPG\",\"668\":\"https://berezka.cy/images/berezka/0000668_1.JPG\",\"671\":\"https://berezka.cy/images/berezka/0000671_1.JPG\",\"669\":\"https://berezka.cy/images/berezka/0000669_1.JPG\",\"654\":\"https://berezka.cy/images/berezka/0000654_1.JPG\",\"900845\":\"https://berezka.cy/images/berezka/0900845_1.jpg\",\"92527\":\"https://berezka.cy/images/berezka/0092527_1.png\",\"92526\":\"https://berezka.cy/images/berezka/0092526_1.png\",\"92525\":\"https://berezka.cy/images/berezka/0092525_1.png\",\"92524\":\"https://berezka.cy/images/berezka/0092524_1.png\",\"72299\":\"https://berezka.cy/images/berezka/0072299_1.png\",\"72298\":\"https://berezka.cy/images/berezka/0072298_1.png\",\"92511\":\"https://berezka.cy/images/berezka/0092511_1_1697.jpg\",\"92512\":\"https://berezka.cy/images/berezka/0092512_1.jpg\",\"4388\":\"https://berezka.cy/images/berezka/0004388_1.jpg\",\"4386\":\"https://berezka.cy/images/berezka/0004386_1.jpg\",\"4385\":\"https://berezka.cy/images/berezka/0004385_1.jpg\",\"4384\":\"https://berezka.cy/images/berezka/0004384_1.jpg\",\"4387\":\"https://berezka.cy/images/berezka/0004387_1.png\",\"92510\":\"https://berezka.cy/images/berezka/0092510_1.jpg\",\"92509\":\"https://berezka.cy/images/berezka/5242374792043160185.jpg\",\"92505\":\"https://berezka.cy/images/berezka/0ca67981-73e3-4a1f-871c-836072e629ad.jpeg\",\"92508\":\"https://berezka.cy/images/berezka/7fb066e0-b681-40ff-9c15-f91ba5493848.jpeg\",\"92507\":\"https://berezka.cy/images/berezka/97138595-1c13-4ea1-9314-cae4319ebe19.jpeg\",\"92506\":\"https://berezka.cy/images/berezka/58aa7f03-43c9-49b9-928d-938f5d8c92e2.jpeg\",\"4397\":\"https://berezka.cy/images/berezka/ed1c5e55-cd81-43bf-822d-c392530c664e.jpeg\",\"4398\":\"https://berezka.cy/images/berezka/067ae400-c999-46a3-823e-ccc027aef97b.jpeg\",\"4395\":\"https://berezka.cy/images/berezka/2024-07-30 03.00.39.jpg\"}", PICMAP_ = null;
  // словарь разбирается только при первом обращении (на карточке товара) — на остальных страницах время не тратится
  function picmap() { if (!PICMAP_) { try { PICMAP_ = JSON.parse(PICMAP_SRC); } catch (e) { PICMAP_ = {}; } } return PICMAP_; };
  var st = { key: 'code', dir: -1, dark: true, col: false, tool: 'o', theme: 'dashdark', lang: '', light: false, skin: 'new' };
  try {
    var sv = JSON.parse(localStorage.getItem(SKEY) || '{}');
    Object.keys(st).forEach(function (k) { if (sv[k] !== undefined) { st[k] = sv[k]; } });
  } catch (e) {}
  st.skin = 'old';   // v3.124: тема одна — старая; новая тема убрана (кнопка ◐ скрыта)   // v3.122: вид «как на сайте» (3.121) откатан — кто его выбрал, возвращается на старую тему
  st.theme = st.light ? 'dashlight' : 'dashdark';   // оформление одно — «Панель», у него две расцветки: тёмная и светлая
  function save() { try { localStorage.setItem(SKEY, JSON.stringify(st)); } catch (e) {} }
  // Цвета отметок (все с прозрачностью 20 %).
  var PAL = {
    n: { n: 'коричневый', s: 'Квас', c: '165,105,55' },
    s: { n: 'синий', s: 'Вода', c: '40,84,235' },
    p: { n: 'фиолетовый', s: 'Вино', c: '168,98,255' },
    g: { n: 'зелёный', s: 'Пиво', c: '150,225,60' },
    b: { n: 'голубой', s: 'Напитки', c: '64,160,255' },
    t: { n: 'бирюзовый', s: 'Консервы', c: '32,214,196' },
    e: { n: 'бежевый', s: 'Сыпучка', c: '232,212,170' },
    y: { n: 'жёлтый', s: 'Снеки', c: '250,214,40' },
    o: { n: 'оранжевый', s: 'Сушняк', c: '255,140,0' },
    k: { n: 'тёмно-розовый', s: 'Конфеты', c: '196,48,112' },
    h: { n: 'светлый', s: 'Без типа', c: '255,255,255' },
    u: { n: 'свой', s: 'Свой цвет', c: '163,230,53' },   // цвет выбирается в окне «Разделы и цвета», у каждого вида сборки свой
    r: { n: 'красный', s: '', c: '255,64,64' }   // только недобор в заказе и старые отметки; в палитре его нет
  };
  // порядок разделов в сортировке (и в палитре); красный (недобор) — без раздела, в конце
  var PUI = ['n', 's', 'p', 'g', 'b', 't', 'e', 'y', 'k', 'o', 'h', 'u'];
  var PORD = PUI.concat(['r']);
  if (st.tool !== 'x' && PUI.indexOf(st.tool) < 0) { st.tool = 'o'; }
  var AL = '.3';
  function svgUri(inner, stroke, sw) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="' + stroke + '" stroke-width="' + (sw || 1.7) + '" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>') + '")';
  }
  // значки пунктов меню терминала
  var MENUICO = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6h.01"/>',
    inb: '<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5M4.5 20h15"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    link: '<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1 1M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1-1"/>',
    move: '<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
    order: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 3h6v4H9zM9 14l2.2 2.2L15.5 12"/>',
    inv: '<path d="M8.5 6H21M8.5 12H21M8.5 18H21M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'
  };
  // Виды сборки (Сушняк, Морозка, Охлажденка, Без типа): цвета у всех одни, названия разделов у каждого вида свои.
  // Названия Сушняка заданы в PAL; для остальных видов их вписывают в окне «Названия» (хранятся в MK.n).
  var TYPES = [['dry', 'Сушняк'], ['frz', 'Морозка'], ['cool', 'Охлажденка'], ['none', 'Без типа']];
  function kindOf(t) { t = String(t || '').toLowerCase(); return /суш/.test(t) ? 'dry' : /охл/.test(t) ? 'cool' : /моро|замор/.test(t) ? 'frz' : /без/.test(t) ? 'none' : ''; }
  var TKEY = 'bz-types-v1', curT = '';
  function curType() {
    if (curT) { return curT; }
    if (!document.body) { return 'dry'; }
    var k = '', sT = '', map = null;
    try { var m = /Сборка заказа[^(\n]{0,60}\(([^)]{1,30})\)/.exec(document.body ? document.body.textContent.slice(0, 4000) : ''); if (m) { k = kindOf(m[1]); } } catch (e) {}
    try { sT = new URL(location.href).searchParams.get('storage_type') || ''; } catch (e) {}
    try { map = JSON.parse(localStorage.getItem(TKEY) || 'null') || {}; } catch (e) { map = {}; }
    if (k && sT && map[sT] !== k) { map[sT] = k; try { localStorage.setItem(TKEY, JSON.stringify(map)); } catch (e) {} }
    if (!k && sT && map[sT]) { k = map[sT]; }
    curT = k || 'dry';
    return curT;
  }
  function typeName(t) { for (var i = 0; i < TYPES.length; i++) { if (TYPES[i][0] === t) { return TYPES[i][1]; } } return ''; }
  function secName(k, t) {
    t = t || curType();
    var c = MK.n && MK.n[t] && MK.n[t][k]; if (c) { return c; }
    if (t === 'dry') { return PAL[k].s || (PAL[k].n.charAt(0).toUpperCase() + PAL[k].n.slice(1)); }
    return PAL[k].n.charAt(0).toUpperCase() + PAL[k].n.slice(1);
  }
  // «Свой цвет»: у каждого вида сборки выбирается отдельно (MK.cu[вид] = '#rrggbb'); в стилях он идёт через переменную --bz-u
  function hex2rgb(h) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h || ''); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)].join(',') : ''; }
  function rgb2hex(c) { return '#' + String(c).split(',').map(function (v) { var x = Math.max(0, Math.min(255, parseInt(v, 10) || 0)).toString(16); return x.length < 2 ? '0' + x : x; }).join(''); }
  function applyCustom() {
    var t = curType(), c = hex2rgb(MK.cu && MK.cu[t]) || '163,230,53';
    PAL.u.c = c;
    try { document.documentElement.style.setProperty('--bz-u', c); } catch (e) {}
  }
  function okey(k) { var t = curType(); return t === 'dry' ? k : k + '@' + t; }
  // Отметки товаров: код товара -> цвет. Блок между маркерами подставляется при копировании скрипта.
  var SAVED = /*BZ*/{"ts":1794895705064,"m":{"337":"cf","686":"o","713":"o","726":"o","731":"k","755":"o","757":"o","771":"o","802":"o","809":"o","1111":"o","1302":"cf","1305":"cf","1313":"cf","1391":"cf","1393":"o","1394":"o","1408":"o","1413":"t","1436":"o","1453":"cf","1454":"cf","1456":"cf","2872":"o","2873":"o","2874":"o","2875":"o","4852":"o","7519":"o","8112":"o","11214":"o","11307":"o","14002":"o","14222":"o","17304":"y","26042":"o","30001":"t","30002":"t","30003":"t","30051":"t","30053":"t","30102":"t","30104":"t","31095":"t","31096":"t","31131":"t","31132":"t","31260":"t","31271":"t","31301":"t","31302":"t","31304":"t","31306":"t","31351":"t","31353":"t","31354":"t","31357":"t","41003":"t","41011":"t","41014":"t","41015":"t","41016":"t","41105":"t","41108":"t","41111":"t","41115":"t","41151":"t","41252":"t","41253":"t","41254":"na","41255":"t","41504":"t","41506":"t","41531":"t","41652":"t","41653":"t","42602":"t","42604":"t","42605":"t","42607":"t","42610":"t","45853":"t","46029":"t","55104":"t","55105":"t","55106":"t","56402":"e","56404":"e","56412":"sy","56413":"e","56415":"e","56419":"e","56429":"e","56700":"e","56701":"e","56703":"e","56704":"e","59303":"e","60101":"n","60102":"n","60103":"n","60158":"n","60159":"n","60160":"n","60184":"so","60204":"s","60205":"s","60221":"s","60222":"s","60229":"so","60231":"s","60232":"s","60612":"so","61101":"so","61104":"so","62428":"na","64009":"g","64012":"g","64030":"g","64181":"g","64182":"n","64202":"g","64203":"g","64205":"g","64206":"g","64207":"g","64306":"n","64307":"n","64411":"g","64412":"g","64413":"g","64414":"g","64415":"g","64416":"g","64417":"g","64418":"g","64419":"g","64420":"g","64421":"n","64423":"g","64424":"g","64426":"g","64427":"g","64501":"g","64503":"g","64514":"g","67255":"vi","67353":"vi","67354":"vi","67753":"vi","67804":"vi","67832":"vi","67837":"vi","67973":"vi","68458":"p","68460":"p","68820":"p","68821":"p","69403":"p","69404":"p","69605":"p","69614":"p","75302":"y","75303":"y","80005":"cf","82038":"cf","82112":"cf","82251":"t","82265":"t","82266":"o","84031":"y","84032":"y","84033":"y","84034":"y","84053":"y","84054":"y","84061":"y","84062":"y","84081":"y","84082":"y","84083":"y","84084":"y","84423":"y","84426":"y","84432":"y","84471":"y","84472":"y","84473":"y","84474":"y","84475":"y","84476":"y","84502":"y","84503":"y","84504":"y","84506":"y","84507":"y","84509":"y","84510":"y","84512":"y","84513":"y","84522":"y","84524":"y","84525":"y","84526":"y","85531":"o","85601":"cf","85612":"cf","85621":"o","85622":"o","85632":"o","85818":"cf","87421":"t","87422":"t","89801":"o","94805":"y","94806":"y","94808":"t","94809":"t","99999":"h","100007":"h","100008":"h","102504":"o","102509":"o","105301":"o","105304":"o","105306":"o","105320":"o","105355":"o","105356":"o","105360":"o","105375":"o","105377":"o","105379":"t","105391":"o","667208":"p","667209":"p","667210":"p","702421":"s","702422":"s","702428":"s","702431":"s","702432":"s","702438":"s","702441":"s","702442":"s","705221":"e","706704":"o","708102":"t","900818":"y","2001038":"p","2001042":"p","2001043":"p","2001044":"p","2008026":"o","7000112":"cf","800125992":"s","800126153":"k","800126155":"k","800126158":"o","800126160":"k","800126218":"o","800126339":"g","800126340":"g","800126342":"g","800126343":"g","800126348":"g","800126349":"g","800126350":"g","800126351":"g","800126354":"g","800126356":"g","800126357":"g","800126362":"g","800126401":"g","800126432":"g","800126526":"k","800126604":"g","800126658":"g","800126659":"g","800126663":"g","800126664":"g","800126665":"g","800126733":"g","800126734":"g","800126825":"g"},"o":{"e":["72320","72303","706268"],"b":["60483","707501","60473","60481","62425","61237","62426","60482","62421","61234","62402","62431","61233","61235","61236","61101","62411","60263","62404","60229","61104","62302","62428","62303","60228","800126362","62401","60264","60224","60226","60227","60351","60225","60353","60183","60352","60261","62415","800126668","60262","60184","60181","800126667","60615","60611","800126351","60617","800126357","105379","69404","69403","68460","64503","60182","105306","64012","800126666","60612","800126340","62301"],"s":["800125992","702432","702422","702442","702441","702431","702421","60232","60222","60205","60204"],"o":["72317","85817","72312","72311","72321","72319","706274","706266","72304","72320","85818","72204","72224","706268","689","84251","82302","706269","72225","72306","80005","706278","706263","82043","72318","706280","72315","72307","706277","57504","72201","84120","706706","85706","706281","706704","706282","1391","105306","685","72303","684","57638","706279","1456","105326","337","94801","105320","1313","800126656","85601","85612","1301","82045","105317","82303","85611","105304","105356","82304","11176","82038","57517","105377","85703","84604","57522","94802","75001","105391","84112","57513","84572","58706","1453","85532","84605","84433","84083","773","75002","82260","57505","56412","11177","102509","75003","85702","84252","84053","57526","85534","75307","85614","57514","1412","94803","84541","84574","58713","85533","800126532","85622","85531","84700","58128","11173","75022","7000112","105360","84701","58303","75021","57523","76003","1411","11175","706705","57516","57527","58302","84472","76002","105301","94800","75032","84705","85621","1309","105385","58132","75033","11178","82267","84113","7000111","75031","41101","59303","82256","58319","57515","57508","82112","56704","31260","800126545","85628","85627","84055","85538","1302","1310","84119","85540","82113","800126533","85522","58304","58714","85625","85631","85523","75034","84573","105378","105375","105355","84602","84032","800126538","41651","31271","31096","84571","85528","84542","57511","45853","30053","705223","94805","57506","57529","85521","85535","82263","82252","11172","85539","82265","85526","85704","82047","80003","31353","85536","58129","102504","84707","82301","42604","1454","85751","57524","57512","1311","85802","82039","57502","31095","31132","31131","11171","58131","58712","41506","85529","57507","57530","41117","11179"],"y":["84524","84522","84513","84512","84509","84504","84502","84054","84473","84526","84084","84507","84432","84423","75302","84082","84510","84081","84503","84053","84476"],"t":["82266","41252","41011","30104"],"p":["67926","67754","67752","67101","67501","667208","67154","67054","667210","69605","69403","69404","67977","2001043","67102","69614","69702","67972","67838","67014","67404","67805","69701","67804","2001039","68821","68460","67509","67751","67973","67837","67254","67055"],"g":["800126664","800126659","64413","800126432","64207","64417","64181","800126357"],"n":["64306","60101","60158"]},"n":{"dry":{"o":"Суш"},"cool":{},"frz":{},"none":{}},"cu":{}}/*ZB*/;
  var MKEY = 'bz-marks-v1';
  var MK = { ts: 0, m: {}, o: {}, n: {}, cu: {}, pk: {} };   // m — цвета товаров, o — свой порядок товаров внутри раздела: раздел -> [коды]
  // Отметки хранятся в трёх местах: в хранилище Tampermonkey (не стирается сайтом при выходе из учётной записи),
  // в памяти браузера для этого сайта и в самом скрипте (SAVED). Берётся самая свежая копия.
  var GMG = (typeof GM_getValue === 'function') ? GM_getValue : null, GMS = (typeof GM_setValue === 'function') ? GM_setValue : null;
  function readMarks(src) {
    try {
      var raw = src === 'gm' ? (GMG ? GMG(MKEY, '') : '') : localStorage.getItem(MKEY);
      var o = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null;
      return (o && o.m && typeof o.m === 'object') ? o : null;
    } catch (e) { return null; }
  }
  function writeMarks() {
    var txt = JSON.stringify(MK), ok = false;
    try { localStorage.setItem(MKEY, txt); ok = true; } catch (e) {}
    try { if (GMS) { GMS(MKEY, txt); ok = true; } } catch (e) {}
    return ok;
  }
  [readMarks('gm'), readMarks('ls'), SAVED].forEach(function (o) {
    if (o && o.m && (o.ts || 0) > (MK.ts || 0)) { MK = { ts: o.ts || 0, m: o.m, o: (o.o && typeof o.o === 'object') ? o.o : {}, n: (o.n && typeof o.n === 'object') ? o.n : {}, cu: (o.cu && typeof o.cu === 'object') ? o.cu : {}, pk: (o.pk && typeof o.pk === 'object') ? o.pk : {} }; }
  });
  // Защита от потери: если в самой свежей копии пусто (ни цветов, ни разделов, ни порядка), а в другой копии данные есть,
  // берём самую полную копию (так возвращаются данные из самого скрипта).
  var mkWeight = function (o) { try { return JSON.stringify([o && o.m, o && o.o, o && o.n, o && o.cu]).length; } catch (e) { return 0; } };
  if (mkWeight(MK) <= 16) {
    var best = null;
    [readMarks('gm'), readMarks('ls'), SAVED].forEach(function (o) { if (o && o.m && mkWeight(o) > (best ? mkWeight(best) : 16)) { best = o; } });
    if (best) {
      MK = { ts: Date.now(), m: best.m, o: (best.o && typeof best.o === 'object') ? best.o : {}, n: (best.n && typeof best.n === 'object') ? best.n : {}, cu: (best.cu && typeof best.cu === 'object') ? best.cu : {}, pk: (MK.pk && Object.keys(MK.pk).length) ? MK.pk : ((best.pk && typeof best.pk === 'object') ? best.pk : {}) };
    }
  }
  if (MK.ts) { writeMarks(); }
  function saveMarks() { MK.ts = Date.now(); return writeMarks(); }
  function getLast() { try { return localStorage.getItem(LKEY) || ''; } catch (e) { return ''; } }
  function setLast(u) { try { localStorage.setItem(LKEY, u); } catch (e) {} }
  // v3.124: «назад» из карточки — всегда в список того же раздела той же накладной (а не в последний открытый где-то список)
  function listUrlOf(u) {
    try {
      var x = new URL(u, location.href);
      if (x.searchParams.get('page') !== 'order' || !x.searchParams.get('doc_id')) { return ''; }
      var r = new URL(x.pathname, x.href);
      r.searchParams.set('page', 'order'); r.searchParams.set('term', x.searchParams.get('term') || '1');
      r.searchParams.set('doc_id', x.searchParams.get('doc_id'));
      if (x.searchParams.has('storage_type')) { r.searchParams.set('storage_type', x.searchParams.get('storage_type')); }
      return r.href;
    } catch (e) { return ''; }
  }
  function isCardUrl(u) { try { var x = new URL(u, location.href); return x.searchParams.get('page') === 'order' && !!(x.searchParams.get('barcode') || x.searchParams.get('action')); } catch (e) { return false; } }
  function backTarget() { return isCardUrl(location.href) ? (listUrlOf(location.href) || getLast()) : getLast(); }

  // ---------- Оформление страницы ----------
  var FF = '"Segoe UI",Roboto,"Helvetica Neue",Arial,system-ui,sans-serif';
  var MONO = 'ui-monospace,"Roboto Mono",SFMono-Regular,Consolas,monospace';
  var GRAD = 'var(--bz-grad)';
  // дизайн строк списка (кнопок товаров): палитра Q, префикс селекторов pre ('' — везде, H — только тема «Панель»)
  function rowCss(Q, pre, part) {
    var bg = pre ? 'background-color:' : 'background:';   // в теме «Панель» цветные подсветки (background-image) не сбрасываем
    var a = [
      pre + 'tr.bz-r > td{' + bg + Q.s2 + ' !important;color:' + Q.tx + ' !important;font-size:32px;font-weight:500;padding:18px 14px !important;line-height:1.25;vertical-align:middle}',
      pre + 'tr.bz-s-red > td{' + bg + Q.tr + ' !important}',
      pre + 'tr.bz-s-amb > td{' + bg + Q.ta + ' !important}',
      pre + 'tr.bz-s-grn > td{' + bg + Q.tg + ' !important}',
      pre + 'tr.bz-s-blu > td{' + bg + Q.tb + ' !important}',
      pre + 'tr.bz-r > td:first-child{border-radius:16px 0 0 16px;font-size:26px;font-weight:600;color:' + Q.mu + ' !important;text-align:center;border-left:0 !important;box-shadow:inset 7px 0 0 ' + Q.dim + ' !important}',
      pre + 'tr.bz-r > td:last-child{border-radius:0 16px 16px 0}',
      pre + 'tr.bz-r > td:nth-child(2){text-align:center;vertical-align:middle}',
      pre + 'tr.bz-r > td:nth-child(2)[data-sec]::before{content:attr(data-sec);display:block;margin:0 0 4px;font-family:inherit;font-size:26px;font-weight:600;line-height:1.2;letter-spacing:0;text-transform:none;color:' + Q.mu + '}',
      pre + 'tr.bz-r > td:nth-child(2) a{color:' + Q.gold2 + ' !important;font-family:' + MONO + ' !important;font-weight:700;display:inline-block;padding:12px 8px;margin:-12px -8px;text-decoration:none !important}',
      // width:1% (приём для table-layout:auto) — эти узкие цифровые колонки не разрастаются лишним пробелом;
      // освободившееся место достаётся «Названию» (без width), а Надо/Есть/Ост. с text-align:right прижаты к правому краю
      pre + 'tr.bz-r > td:nth-child(4),' + pre + 'tr.bz-r > td:nth-child(5){font-weight:700;font-size:38px;min-width:2.2em;width:1%;text-align:right}',
      pre + 'tr.bz-r > td:nth-child(5){color:' + Q.mu + ' !important}',
      pre + 'tr.bz-r > td:nth-child(6){font-weight:600;font-size:24px;min-width:2em;width:1%;text-align:right;color:' + Q.mu + ' !important}'
    ];
    return (part === 1 ? a.slice(0, 1) : part === 2 ? a.slice(1) : a).join('');
  }
  var css = document.createElement('style');
  css.id = 'bz-css';
  css.textContent = [
    'html{overflow-x:hidden !important;max-width:100%;overscroll-behavior-x:none;-webkit-text-size-adjust:100%;text-size-adjust:100%;overscroll-behavior-y:contain;-webkit-tap-highlight-color:transparent;background:' + P.bg + ' !important}',
    'body{background:' + P.bg + ' !important;color:' + P.tx + ' !important;font-size:34px !important;line-height:1.35;overflow-x:clip;max-width:100%;box-sizing:border-box}',
    'body::after{content:"";display:block;height:130px}',
    '.bz-gone{display:none !important}',
    'div[style*="1200px"]{width:100% !important;max-width:100% !important;box-sizing:border-box}',
    'div[style*="border-top: 1px solid"]{border-top-color:' + P.line + ' !important}',
    'body,input:not(.bz),button:not(.bz),th,td{font-family:' + FF + ' !important;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}',
    'a{color:' + P.gold + ';text-underline-offset:.18em}',
    'hr{border:0 !important;border-top:1px solid ' + P.line + ' !important;margin:14px 0 !important}',
    'td{background:transparent !important;color:' + P.tx + '}',
    'button.bz{touch-action:manipulation !important;-webkit-user-select:none !important;user-select:none !important}',
    'button.bz:active,button.bz.bz-on:active{background:var(--bz-pf) !important;color:var(--bz-pt) !important;border-color:var(--bz-pf) !important;filter:none !important;transform:scale(.96) !important}',
    'button.bz.bz-on{background:var(--bz-pf) !important;color:var(--bz-pt) !important;border-color:var(--bz-pf) !important}',
    'button.bz:focus,button.bz:focus-visible{outline:none !important}',

    // заголовок заказа
    '.bz-t{display:block;text-align:left !important;font-size:34px !important;font-weight:700 !important;line-height:1.3;margin:6px 0 22px !important;color:' + P.tx + ' !important}',
    '.bz-t,.bz-t *{font-style:normal !important}',
    '.bz-t a,.bz-t i,.bz-t em,.bz-t font,.bz-t b{color:' + P.gold + ' !important}',
    '.bz-t .bz-ts{font-size:48px !important;font-weight:800 !important;line-height:1.15;margin:0 0 8px;color:' + P.gold2 + ' !important;word-break:break-word}',
    '.bz-t .bz-trow{position:relative;margin:0 0 8px}',
    '.bz-t .bz-trow .bz-ts{margin:0;padding-right:260px}',
    '.bz-t .bz-tc{position:absolute;right:40px;top:0;text-align:right;font-size:23px !important;font-weight:600 !important;line-height:1.3;color:' + P.mu + ' !important}',
    '.bz-t .bz-tc b{font-family:' + MONO + ';font-weight:800 !important;color:' + P.gold2 + ' !important;font-size:1.15em}',
    '.bz-t .bz-tn{font-size:27px !important;font-weight:600 !important;margin:0 0 14px;color:' + P.mu + ' !important}',
    '.bz-t .bz-tn b{font-family:' + MONO + ';font-weight:700 !important;color:' + P.tx + ' !important}',
    '.bz-t .bz-tp{display:inline-flex;align-items:center;min-height:54px;padding:0 26px;border-radius:999px;font-size:24px !important;font-weight:800 !important;letter-spacing:.1em;text-transform:uppercase;background:rgba(var(--c),.2);border:1px solid rgba(var(--c),.6);color:rgb(var(--c)) !important}',

    // подсказки сайта (блоки с пунктирной рамкой) и «Отсканируйте место хранения»
    '.bz-note,.bz-prompt{display:block;box-sizing:border-box;margin:0 0 20px !important;padding:22px 26px !important;background:' + P.s1 + ' !important;background-image:none !important;border:1px solid ' + P.line + ' !important;border-left:8px solid ' + P.gold + ' !important;border-radius:18px !important;color:' + P.tx + ' !important;text-align:left !important;font-size:30px !important;font-weight:600 !important;line-height:1.35 !important}',
    '.bz-note *,.bz-prompt *{color:inherit !important}',

    // таблица товаров
    'table.bz-tbl{width:100% !important;border-collapse:separate !important;border-spacing:0 8px !important;border:0 !important}',
    'table.bz-tbl td,table.bz-tbl th{border:0 !important}',
    rowCss(P, '', 1),
    '@keyframes bzflash{0%,60%{outline-color:rgba(214,179,106,1)}100%{outline-color:rgba(214,179,106,0)}}',
    'tr.bz-flash{outline:4px solid rgba(214,179,106,1);outline-offset:-2px;border-radius:22px;animation:bzflash 2.4s ease-out forwards}',
    '.bz-doc.bz-flash{outline:4px solid rgba(214,179,106,1);outline-offset:-2px;animation:bzflash 2.4s ease-out forwards}',
    rowCss(P, '', 2),
    // сушняк (кг, г) — оранжевый оттенок, напитки (л, мл) — синий; идут после цветов статуса, иначе те их перекрывают
    'tr.bz-w > td{background-image:linear-gradient(rgba(255,140,0,.3),rgba(255,140,0,.3)) !important}',
    'tr.bz-v > td{background-image:linear-gradient(rgba(64,160,255,.3),rgba(64,160,255,.3)) !important}',
    'tr.bz-r > td[data-ord]{touch-action:none;-webkit-user-select:none;user-select:none;cursor:grab}',
    'tr.bz-r > td[data-ord]::after{content:"\\2807\\2807";display:block;margin-top:2px;font-size:30px;line-height:1;letter-spacing:-2px;color:' + P.gold2 + '}',
    'tr.bz-r.bz-drag{outline:3px solid ' + P.gold + ';outline-offset:-2px;border-radius:16px}',
    'tr.bz-h td,tr.bz-h th{padding:12px 14px !important;font-size:24px !important;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:' + P.mu + ' !important;background:transparent !important;border-bottom:1px solid ' + P.line + ' !important}',
    'tr.bz-d > td{padding:0 !important;background:transparent !important}',
    'tr.bz-d table{border:0 !important;width:100% !important;margin:-2px 0 6px;border-spacing:4px 0 !important}',
    'tr.bz-d table:not(.bz-loc) td{font-size:25px !important;font-weight:500;line-height:1.3;padding:10px 12px !important;border-radius:10px;background:' + P.s1 + ' !important;color:' + P.t2 + ' !important;border:1px solid ' + P.line + ' !important}',
    // v3.92: новый формат раскладки по местам хранения («Пм./Ряд/Стелаж/Полка/Срок годности/Остаток») —
    // заголовок+строки данных одной общей карточкой на всю ширину (как table.bz-data), а не отдельными
    // «чипами» на ячейку (тот стиль остаётся для старого формата «Пм.: 3» в одной ячейке).
    // display:grid вместо обычной table-раскладки: у <table> с 6 колонками и неразрывными значениями
    // (даты, «Срок годности») браузер не может сжать колонки уже их «минимального содержимого» — из-за
    // этого раздувается вся внешняя таблица товара за пределы экрана (невидимо — у страницы overflow-x:hidden).
    // minmax(0,1fr) у grid-колонок снимает это ограничение и позволяет им сжиматься по-настоящему.
    'tr.bz-d table.bz-loc{display:grid !important;grid-template-columns:repeat(6,minmax(0,1fr)) !important;width:100% !important;border-spacing:0 !important;border:1px solid ' + P.line + ' !important;border-radius:22px;background:' + P.s1 + ' !important;overflow:hidden}',
    'tr.bz-d table.bz-loc tbody{display:contents !important}',
    'tr.bz-d table.bz-loc tr{display:contents !important}',
    'tr.bz-d table.bz-loc td{display:block !important;min-width:0;overflow-wrap:break-word;text-align:center;border:0 !important;border-radius:0 !important;background:transparent !important;padding:10px 4px !important;font-size:26px;font-weight:700;color:' + P.t2 + ' !important}',
    'tr.bz-d table.bz-loc tr:first-child td{font-size:15px !important;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:' + P.mu + ' !important;padding:14px 4px 2px !important}',
    'tr.bz-d table.bz-loc tr + tr td{border-top:1px solid ' + P.line + ' !important}',
    'tr.bz-e{display:none !important}',
    '.bz-arrow{white-space:nowrap}',
    'tr.bz-h td{white-space:nowrap}',
    '.bz-note br,table.bz-scanbox + br{display:none}',

    // поля ввода и кнопки (размеры сайта не меняем)
    'input:not(.bz)[type=text],input:not(.bz):not([type]),input:not(.bz)[type=number],input:not(.bz)[type=search],input:not(.bz)[type=tel],input:not(.bz)[type=password],input:not(.bz)[type=email]{background:' + P.s1 + ' !important;color:' + P.tx + ' !important;border:2px solid ' + P.ln2 + ' !important;border-radius:14px !important;padding:.3em .6em !important;box-sizing:border-box;max-width:100%}',
    'input:not(.bz)[type=text]:focus,input:not(.bz):not([type]):focus,input:not(.bz)[type=number]:focus,input:not(.bz)[type=password]:focus,input:not(.bz)[type=email]:focus{border-color:' + P.ln4 + ' !important;outline:none;box-shadow:0 0 0 4px rgba(128,130,145,.22)}',
    'input:not(.bz)[type=submit],input:not(.bz)[type=button],button:not(.bz){background:' + GRAD + ' !important;color:' + P.fg + ' !important;border:0 !important;border-radius:16px !important;font-weight:700 !important;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)}',
    'input:not(.bz).bz-sec[type=button],input:not(.bz).bz-sec[type=submit],button:not(.bz).bz-sec{background:' + P.s2 + ' !important;color:' + P.tx + ' !important;border:2px solid ' + P.ln3 + ' !important;box-shadow:none !important}',

    // окно сканирования
    'table.bz-scanbox{display:block;box-sizing:border-box;width:100% !important;margin:0 0 22px !important;padding:18px;background:' + P.s1 + ';border:1px solid ' + P.line + ' !important;border-radius:22px;border-spacing:0 !important}',
    'table.bz-scanbox > tbody,table.bz-scanbox > thead,table.bz-scanbox > tr{display:block}',
    'table.bz-scanbox tr{display:block}',
    'table.bz-scanbox td{display:flex !important;gap:14px;align-items:stretch;padding:0 !important}',
    'table.bz-scanbox input[name=barcode]{flex:1 1 0;min-width:0;width:0 !important;height:96px;border-radius:25px !important;font-size:36px !important;font-weight:600 !important}',
    'table.bz-scanbox input[type=submit]{flex:none;min-width:190px;height:96px;font-size:34px !important}',

    // «Добавить товар»
    'a.bz-addbtn{display:flex;align-items:center;justify-content:center;gap:16px;min-height:96px;margin:4px 0 22px;padding:0 28px;border-radius:20px;background:' + P.s2 + ';border:2px solid ' + P.gold + ';color:' + P.gold2 + ' !important;font-size:32px;font-weight:700;text-decoration:none !important}',
    'a.bz-addbtn::before{content:"+";font-size:1.4em;line-height:1;font-weight:600}',
    'a.bz-addbtn.bz-dopylink{margin-top:-8px}',
    'a.bz-addbtn.bz-dopylink::before{content:"";width:1.05em;height:1.05em;background:currentColor;-webkit-mask:' + maskUri('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>') + ' center/contain no-repeat;mask:' + maskUri('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>') + ' center/contain no-repeat}',
    '.bz-sub{margin:26px 0 20px;font-size:24px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:' + P.mu + '}',
    'table.bz-addbox br{display:none}',
    'table.bz-addbox{display:block;box-sizing:border-box;width:100% !important;margin:0 0 4px !important;padding:16px 20px;background:' + P.s1 + ';border:1px solid ' + P.line + ' !important;border-radius:22px;border-spacing:0 !important}',
    'table.bz-addbox > tbody,table.bz-addbox tr{display:block}',
    'table.bz-addbox td{display:block;padding:0 !important;font-size:30px}',
    'table.bz-addbox input[type=text]{width:100% !important;display:block;margin:8px 0 20px;font-size:34px !important}',
    'table.bz-addbox input[type=submit]{width:100%;height:84px;font-size:32px !important;margin-top:22px}',

    // прочие таблицы (карточка товара и т.п.): элементы переносятся по строкам и не выходят за экран
    'table.bz-flow{display:block;width:100% !important;max-width:100%;border-spacing:0 !important;border:0 !important}',
    'table.bz-flow > tbody,table.bz-flow > thead{display:block}',
    'table.bz-flow tr{display:flex;flex-wrap:wrap;gap:14px 18px;align-items:flex-start;margin:0 0 16px}',
    'table.bz-flow td,table.bz-flow th{display:block;min-width:0;max-width:100%;padding:0 !important;border:0 !important;word-break:break-word}',
    'table.bz-flow img{max-width:260px;height:auto;border-radius:16px}',
    'table.bz-flow .sel_botton{width:100% !important;height:104px !important;margin:0 !important;font-size:30px !important;padding:0 12px !important}',
    'table.bz-flow td.bz-wide{flex:1 1 220px;min-width:0}',
    'table.bz-flow input[type=submit]{min-height:84px;padding:0 38px !important;font-size:34px !important}',
    'table.bz-flow input[type=text],table.bz-flow input:not([type]){width:150px !important;height:84px;font-size:38px !important;text-align:center}',
    'span[style*=yellow],font[color=yellow],b[style*=yellow]{color:' + P.gold2 + ' !important}',
    // карточка товара: всё на всю ширину экрана
    'table.bz-item{display:flex !important;flex-wrap:wrap;gap:18px;width:100% !important;max-width:100%;box-sizing:border-box;border:0 !important;border-spacing:0 !important;margin:12px 0 0 !important;padding:0 !important;background:transparent !important}',
    'table.bz-item > tbody,table.bz-item > thead,table.bz-item > tfoot{display:contents !important}',
    'table.bz-item tr{display:contents !important}',
    'table.bz-item td,table.bz-item th{display:block;box-sizing:border-box;flex:1 1 100%;min-width:0;max-width:100%;padding:0 !important;border:0 !important;word-break:break-word;font-size:30px;text-align:left}',
    'table.bz-item td.bz-c-none{display:none !important}',
    'table.bz-item td.bz-c-img{order:0;text-align:center !important}',
    'table.bz-item td.bz-c-img img{display:inline-block;max-width:100% !important;width:auto !important;height:auto !important;max-height:480px;border-radius:22px;background:#fff;border:1px solid ' + P.line + '}',
    'table.bz-item td.bz-c-name{order:1;font-size:44px !important;font-weight:700;line-height:1.25;text-align:center !important}',
    'table.bz-item td.bz-c-meta{order:2;background:' + P.s1 + ' !important;border:1px solid ' + P.line + ' !important;border-radius:22px;padding:10px 12px !important;display:flex !important;flex-wrap:wrap;justify-content:center;align-items:flex-start;text-align:center !important}',
    'table.bz-item td.bz-c-name.bz-w{background:rgba(255,140,0,.3) !important;border-radius:22px;padding:18px 24px !important}',
    'table.bz-item td.bz-c-meta.bz-w{background-image:linear-gradient(rgba(255,140,0,.3),rgba(255,140,0,.3)) !important}',
    'table.bz-item td.bz-c-name.bz-v{background:rgba(64,160,255,.3) !important;border-radius:22px;padding:18px 24px !important}',
    'table.bz-item td.bz-c-meta.bz-v{background-image:linear-gradient(rgba(64,160,255,.3),rgba(64,160,255,.3)) !important}',
    '.bz-kt{flex:1 1 100%;font-size:44px;font-weight:700;line-height:1.25;padding:10px 6px 12px;text-align:center}',
    '.bz-kv{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:6px;flex:1 1 28%;min-width:0;padding:12px 8px;text-align:center}',
    '.bz-kv .k{font-size:22px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:' + P.mu + '}',
    '.bz-kv .v{font-size:38px;font-weight:700;min-width:0;word-break:break-word}',
    // карточка товара, собранная заново из одной ячейки
    'table.bz-item td.bz-c-card{order:2;flex:1 1 100%;padding:0 !important;background:transparent !important;border:0 !important;font-size:30px;font-weight:400;color:' + P.tx + ' !important}',
    '.bz-card{display:flex;flex-direction:column;gap:18px;width:100%;box-sizing:border-box}',
    '.bz-pic{text-align:center}',
    '.bz-pic img{display:inline-block;max-width:100% !important;width:auto !important;height:auto !important;max-height:480px;border-radius:22px;background:#fff;border:1px solid ' + P.line + '}',
    // загрузчик картинки — занимает место будущего фото (как «нет фото»), три прыгающих кружка
    '.bz-ldots{display:flex;align-items:center;justify-content:center;gap:6px;width:280px;height:280px;max-width:100%;margin:0 auto;background:' + P.s1 + ';border-radius:22px;border:1px solid ' + P.line + ';box-sizing:border-box}',
    '.bz-ldot{width:28px;height:28px;border-radius:50%;background:crimson;animation:bzbnc .6s infinite alternate}',
    '.bz-ldot:nth-child(2){animation-delay:.2s}',
    '.bz-ldot:nth-child(3){animation-delay:.3s}',
    '@keyframes bzbnc{from{opacity:1;transform:translateY(0)}to{opacity:.2;transform:translateY(-28px)}}',
    '.bz-head{background:' + P.s1 + ';border:1px solid ' + P.line + ';border-radius:22px;padding:14px 12px;text-align:center}',
    '.bz-nm{font-size:44px;font-weight:700;line-height:1.25;padding:8px 8px 10px;text-align:center;color:' + P.tx + '}',
    '.bz-kvs{display:flex;flex-wrap:wrap;justify-content:center}',
    // компактный ряд реквизитов карточки (Артикул/Ед.изм/Остаток/Уже собрано) — всегда в одну строку, без переноса
    '.bz-kvs-1line{flex-wrap:nowrap;gap:2px}',
    '.bz-kv-c{flex:1 1 0;min-width:0;padding:8px 3px}',
    '.bz-kv-rest{cursor:pointer}',
    '.bz-rsub{display:block;font-size:15px;line-height:1.2;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
    '.bz-kv-rest.bz-stale .v{opacity:.55}',
    '.bz-rdet{display:none;white-space:pre-line;font-size:18px;line-height:1.35;padding:10px 14px;margin:6px 0;border-radius:14px;background:rgba(127,127,127,.14)}',
    '.bz-kv-rest.open ~ .bz-rdet,.bz-kvs:has(.bz-kv-rest.open) + .bz-rdet{display:block}',
    // размер как у блока «Помещение/Ряд/Стелаж/Полка» (table.bz-data): подпись 22px, значение 40px
    '.bz-kv-c .k{font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
    '.bz-kv-c .v{font-size:40px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
    '.bz-head.bz-w{background-image:linear-gradient(rgba(255,140,0,.3),rgba(255,140,0,.3)) !important}',
    '.bz-head.bz-v{background-image:linear-gradient(rgba(64,160,255,.3),rgba(64,160,255,.3)) !important}',
    '.bz-qty{display:flex;flex-wrap:wrap;gap:14px;align-items:center;background:' + P.s1 + ';border:1px solid ' + P.line + ';border-radius:22px;padding:22px;font-size:32px;font-weight:700;color:' + P.gold2 + '}',
    '.bz-qty input[type=text],.bz-qty input:not([type]),.bz-qty input[type=number],.bz-qty input[type=tel]{flex:0 0 170px;width:170px !important;height:100px;text-align:center;font-size:44px !important;border-radius:25px !important}',
    '.bz-qty input[type=submit],.bz-qty input[type=button],.bz-qty button{flex:1 1 240px;height:100px;font-size:38px !important;padding:0 24px !important}',
    '.bz-avail{display:block;margin:-4px 6px -2px;font-size:28px;color:' + P.mu + '}',
    '.bz-avail input,.bz-avail button{height:84px;padding:0 30px !important;font-size:28px !important;width:auto !important;margin:0 !important}',
    '.bz-acts{display:flex;gap:18px;margin:16px 0}',
    '.bz-acts input,.bz-acts button{flex:1 1 0;min-width:0;height:104px;font-size:30px !important;margin:0 !important;padding:0 10px !important;white-space:normal;width:auto !important}',
    'table.bz-item td.bz-c-qty{order:3;display:flex !important;flex-wrap:wrap;gap:14px;align-items:center;background:' + P.s1 + ' !important;border:1px solid ' + P.line + ' !important;border-radius:22px;padding:22px !important;font-size:32px;font-weight:700;color:' + P.gold2 + '}',
    'table.bz-item td.bz-c-qty input[type=text],table.bz-item td.bz-c-qty input:not([type]),table.bz-item td.bz-c-qty input[type=number],table.bz-item td.bz-c-qty input[type=tel]{flex:0 0 170px;width:170px !important;height:100px;text-align:center;font-size:44px !important}',
    'table.bz-item td.bz-c-qty input[type=submit],table.bz-item td.bz-c-qty input[type=button],table.bz-item td.bz-c-qty button{flex:1 1 240px;height:100px;font-size:38px !important;padding:0 24px !important}',
    'table.bz-item td.bz-c-avail{order:4;flex:1 1 0 !important;min-width:50%;align-self:center;font-size:30px;color:' + P.mu + '}',
    'table.bz-item td.bz-c-edit{order:5;flex:0 0 auto !important;align-self:center}',
    'table.bz-item td.bz-c-edit input,table.bz-item td.bz-c-edit button{height:84px;padding:0 30px !important;font-size:28px !important;width:auto !important;margin:0 !important}',
    'table.bz-item td.bz-c-btn{order:6}',
    'table.bz-item td.bz-c-btn input,table.bz-item td.bz-c-btn button{width:100% !important;height:104px;font-size:34px !important;margin:0 !important}',
    'table.bz-item td.bz-c-txt{order:2}',
    'table.bz-item td.bz-c-sec{order:9;flex:1 1 calc(50% - 9px)}',
    'table.bz-item td.bz-c-sec input,table.bz-item td.bz-c-sec button{width:100% !important;height:104px;font-size:30px !important;margin:0 !important;padding:0 10px !important;white-space:normal}',
    'table.bz-item tr.bz-r-data{display:flex !important;order:7;flex:1 1 100%;align-items:stretch;box-sizing:border-box;background:' + P.s1 + ';border-left:1px solid ' + P.line + ';border-right:1px solid ' + P.line + '}',
    'table.bz-item tr.bz-r-data > td,table.bz-item tr.bz-r-data > th{flex:1 1 0 !important;text-align:center !important;background:transparent !important}',
    'table.bz-item tr.bz-dh{margin-bottom:-18px;border-top:1px solid ' + P.line + ';border-radius:22px 22px 0 0;padding:18px 6px 0}',
    'table.bz-item tr.bz-dh > td,table.bz-item tr.bz-dh > th{font-size:22px !important;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:' + P.mu + ' !important}',
    'table.bz-item tr.bz-dv{border-bottom:1px solid ' + P.line + ';border-radius:0 0 22px 22px;padding:4px 6px 20px}',
    'table.bz-item tr.bz-dv > td{font-size:40px !important;font-weight:700}',
    // таблица-сетка (помещение, ряд, стеллаж, полка)
    'table.bz-data{display:table !important;width:100% !important;table-layout:fixed;border-collapse:separate !important;border-spacing:0 !important;background:' + P.s1 + ';border:1px solid ' + P.line + ' !important;border-radius:22px;margin:14px 0 !important}',
    'table.bz-data td,table.bz-data th{text-align:center;border:0 !important;background:transparent !important}',
    'table.bz-data tr:first-child td,table.bz-data tr:first-child th{font-size:22px !important;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:' + P.mu + ' !important;padding:18px 6px 4px !important}',
    'table.bz-data tr + tr td{font-size:40px;font-weight:700;padding:4px 6px 20px !important}',
    '.td_col{background:' + P.s2 + ' !important;color:' + P.tx + ' !important}',
    // главное меню, верхняя полоса разделов, заголовки
    'table.bz-topnav,.bz-topnav{display:block;box-sizing:border-box;width:0 !important;min-width:100% !important;max-width:100%;contain:inline-size;overflow-x:auto;overflow-y:hidden;border:0 !important;margin:12px 0 20px !important;padding:2px 0 8px;white-space:nowrap;-webkit-overflow-scrolling:touch;scrollbar-width:none;scroll-snap-type:x proximity;overscroll-behavior-x:contain}',
    '.bz-topnav::-webkit-scrollbar{display:none}',
    'table.bz-topnav > tbody{display:block;width:max-content;min-width:100%}',
    'table.bz-topnav tr{display:flex;gap:12px;flex-wrap:nowrap}',
    'table.bz-topnav td,table.bz-topnav th{display:block;flex:none;box-sizing:border-box;padding:0 !important;border:0 !important;font-size:30px !important;font-weight:700 !important;line-height:1.2;white-space:nowrap;scroll-snap-align:center}',
    'table.bz-topnav td > a,table.bz-topnav td > font,table.bz-topnav td > b,table.bz-topnav td{display:block}',
    'table.bz-topnav td{padding:0 !important;min-height:84px;border-radius:999px !important;background:' + P.s1 + ' !important;border:1px solid ' + P.line + ' !important;color:' + P.mu + ' !important}',
    'table.bz-topnav td *{font-size:30px !important;font-weight:700 !important;color:inherit !important;text-decoration:none !important;background:transparent !important;border:0 !important}',
    'table.bz-topnav td a,table.bz-topnav td > *:only-child{display:flex;align-items:center;justify-content:center;min-height:84px;padding:0 34px !important}',
    'table.bz-topnav td.bz-on{display:flex;align-items:center;padding:0 34px !important;background:' + GRAD + ' !important;border-color:transparent !important;color:' + P.fg + ' !important;box-shadow:0 4px 14px rgba(0,0,0,.4)}',
    'table.bz-topnav td.bz-on *{padding:0 !important;color:' + P.fg + ' !important}',
    'div.bz-topnav,p.bz-topnav,center.bz-topnav,span.bz-topnav{font-size:0 !important}',
    'div.bz-topnav a,p.bz-topnav a,center.bz-topnav a,.bz-topnav > .bz-on{display:inline-flex;align-items:center;box-sizing:border-box;min-height:84px;margin:0 12px 0 0;padding:0 34px !important;border-radius:999px;font-size:30px !important;font-weight:700 !important;text-decoration:none !important;white-space:nowrap;background:' + P.s1 + ' !important;border:1px solid ' + P.line + ' !important;color:' + P.mu + ' !important}',
    'div.bz-topnav > .bz-on,p.bz-topnav > .bz-on{background:' + GRAD + ' !important;border-color:transparent !important;color:' + P.fg + ' !important}',
    '.bz-h1{color:' + P.gold2 + ' !important;font-weight:800 !important;letter-spacing:.02em;margin:10px 0 18px !important}',
    'input:not(.bz).bz-menu[type=button],input:not(.bz).bz-menu[type=submit],button:not(.bz).bz-menu{display:block;box-sizing:border-box;width:100% !important;height:118px !important;margin:0 0 16px !important;padding:0 96px 0 38px !important;text-align:left !important;font-size:36px !important;font-weight:600 !important;color:' + P.tx + ' !important;background-color:' + P.s1 + ' !important;background-image:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22%3E%3Cpath d=%22M9 4l8 8-8 8%22 fill=%22none%22 stroke=%22%23d6b36a%22 stroke-width=%223%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E") !important;background-repeat:no-repeat !important;background-position:right 36px center !important;background-size:24px !important;border:1px solid ' + P.line + ' !important;border-left:8px solid var(--c,' + P.gold + ') !important;border-radius:20px !important;box-shadow:none !important}',
    'input:not(.bz).bz-menu[type=button]:active,input:not(.bz).bz-menu[type=submit]:active,button:not(.bz).bz-menu:active{background-color:' + P.pf + ' !important;color:' + P.pt + ' !important;border-color:' + P.pf + ' !important}',
    'input.bz-ord,select.bz-ord{display:block;box-sizing:border-box;width:100% !important;max-width:100%;height:96px;margin:14px 0 !important;font-size:36px !important}',
    'select:not(.bz){-webkit-appearance:none;appearance:none;background-color:' + P.s2 + ' !important;background-image:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22 viewBox=%220 0 24 24%22%3E%3Cpath d=%22M4 9l8 8 8-8%22 fill=%22none%22 stroke=%22%23d6b36a%22 stroke-width=%223%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E") !important;background-repeat:no-repeat !important;background-position:right 26px center !important;background-size:24px !important;color:' + P.tx + ' !important;border:2px solid ' + P.ln2 + ' !important;border-radius:14px !important;padding:0 72px 0 24px !important;min-height:96px;font-size:34px !important;max-width:100%}',
    'th{background:transparent !important;color:' + P.mu + ' !important}',

    // список документов (карточки)
    '.bz-docs{display:flex;flex-direction:column;gap:18px;margin:12px 0 28px}',
    '.bz-doc{display:flex;flex-direction:column;gap:14px;box-sizing:border-box;padding:24px 24px 20px 28px;background:' + P.s1 + ';border:1px solid ' + P.line + ';border-left:8px solid rgb(var(--c));border-radius:22px}',
    '.bz-dtop{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}',
    '.bz-dshop{font-size:40px;font-weight:700;line-height:1.2;color:' + P.tx + ';min-width:0;word-break:break-word}',
    '.bz-badge{flex:none;padding:6px 18px;border-radius:999px;font-size:22px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:rgba(var(--c),.2);border:1px solid rgba(var(--c),.55);color:rgb(var(--c))}',
    // стрелка «новый/старый магазин» рядом с датой (страница order_select) — по умолчанию скрыта, не трогает прочие страницы
    '.bz-arr{display:none;align-items:center;justify-content:center;flex:none}',
    '.bz-ddate{display:inline-flex;align-items:center;gap:6px}',
    '.bz-dmeta{display:flex;flex-wrap:wrap;gap:6px 26px;font-size:27px;color:' + P.mu + '}',
    '.bz-dmeta b{font-weight:700;color:' + P.gold2 + ';font-family:' + MONO + '}',
    '.bz-dmeta a{color:' + P.gold2 + ' !important;font-family:' + MONO + ';font-weight:700}',
    '.bz-types{display:flex;flex-wrap:wrap;gap:12px;margin-top:4px}',
    '.bz-types a{flex:1 1 calc(50% - 6px);display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:80px;padding:0 26px;border-radius:16px;background:rgba(var(--c),.18);border:2px solid rgba(var(--c),.55);color:rgb(var(--c)) !important;font-size:27px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;text-decoration:none !important;text-align:center}',
    '.bz-types a{background-image:linear-gradient(90deg,rgba(var(--f,0,0,0),.15) var(--p,0%),transparent var(--p,0%))}',
    '.bz-types a:active{background:rgba(var(--c),.34)}',
    '.bz-types a{position:relative}',
    '.bz-cmp{position:absolute;top:-12px;right:16px;padding:4px 14px;border-radius:999px;background:linear-gradient(180deg,#ff6a38,#f4490f);color:#fff;font-size:17px;font-weight:800;letter-spacing:.08em;line-height:1.2;text-shadow:none;box-shadow:0 6px 12px -4px rgba(244,73,15,.7)}',
    '.bz-prog{position:absolute;top:-12px;right:16px;padding:4px 14px;border-radius:999px;background:' + P.s2 + ';border:1px solid rgba(var(--c),.6);color:rgb(var(--c));font-size:17px;font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums;text-shadow:none}',
    'table.bz-docsrc{display:none !important}',
    // кнопки «Начало» и «Назад»
    'html .bz-nav,input:not(.bz).bz-nav[type=button],input:not(.bz).bz-nav[type=submit],button:not(.bz).bz-nav{display:inline-flex !important;align-items:center;justify-content:center;box-sizing:border-box;min-height:96px;margin:6px 0 !important;padding:0 44px !important;border-radius:20px !important;background:' + P.s2 + ' !important;background-image:none !important;color:' + P.gold2 + ' !important;border:2px solid rgba(214,179,106,.5) !important;box-shadow:none !important;font-size:30px !important;font-weight:700 !important;letter-spacing:.14em;text-transform:uppercase;text-decoration:none !important;text-align:center;cursor:pointer;-webkit-appearance:none;appearance:none;width:auto;height:auto}',
    '.bz-navrow{display:flex !important;gap:10px;align-items:stretch}',
    '.bz-navw{margin-bottom:22px}',
    '.bz-navrow > .bz-nav{flex:1 1 0;margin:6px 0 !important}',
    'table.bz-navtbl{display:block;width:100% !important;border:0 !important;border-spacing:0 !important}',
    'table.bz-navtbl > tbody{display:block}',
    'table.bz-navtbl tr{display:flex;gap:10px;width:100%}',
    'table.bz-navtbl td,table.bz-navtbl th{display:block;flex:1 1 0;min-width:0;padding:0 !important;border:0 !important}',
    'table.bz-navtbl .bz-nav{width:100% !important;margin:6px 0 !important}',
    'table.bz-item td.bz-c-nav{order:10;flex:1 1 calc(50% - 5px)}',
    'table.bz-item td.bz-c-nav + td.bz-c-nav{margin-left:-8px}',
    'table.bz-item td.bz-c-nav .bz-nav{width:100% !important;margin:0 !important}',
    // шапка сайта: логотип, название склада и разделы
    'table.bz-hdr{display:block !important;box-sizing:border-box;width:100% !important;margin:6px 0 22px !important;padding:26px 20px 20px !important;background-color:' + P.s1 + ' !important;background-image:linear-gradient(' + P.gold + ',' + P.gold + ') !important;background-size:90px 4px !important;background-repeat:no-repeat !important;background-position:center bottom !important;border:1px solid ' + P.line + ' !important;border-radius:24px;border-spacing:0 !important}',
    'table.bz-hdr > tbody,table.bz-hdr > tbody > tr{display:block;width:100%}',
    'table.bz-hdr td{display:block;box-sizing:border-box;width:100% !important;padding:0 !important;border:0 !important;text-align:center !important;background:transparent !important}',
    'table.bz-hdr td > a,table.bz-hdr td > a > img{display:block;margin:0 auto}',
    'table.bz-hdr img{width:auto !important;max-width:70% !important;height:auto !important;max-height:140px;margin:0 auto 18px !important;border-radius:14px}',
    'table.bz-hdr hr{display:none}',
    '.bz-brand{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 14px;font-size:30px;font-weight:700;line-height:1.25;color:' + P.tx + '}',
    '.bz-brand i{display:block;width:8px;height:8px;border-radius:50%;background:' + P.gold + ';flex:none}',
    'ul.bz-topnav{display:flex !important;flex-wrap:nowrap;gap:12px;box-sizing:border-box;width:100% !important;min-width:0 !important;max-width:100%;contain:none;margin:20px 0 0 !important;padding:2px 0 8px !important;list-style:none !important;overflow-x:auto;overflow-y:hidden;text-align:left}',
    'ul.bz-topnav > li{display:block !important;flex:none;float:none !important;position:static !important;width:auto !important;margin:0 !important;padding:0 !important;border:0 !important;background:none !important;list-style:none !important;scroll-snap-align:center}',
    'ul.bz-topnav ul{display:none !important}',
    'ul.bz-topnav > li > a{display:flex !important;align-items:center;box-sizing:border-box;min-height:84px;padding:0 34px !important;border-radius:999px !important;background:' + P.s2 + ' !important;border:1px solid ' + P.line + ' !important;color:' + P.mu + ' !important;font-size:30px !important;font-weight:700 !important;line-height:1.2;text-decoration:none !important;white-space:nowrap}',
    'ul.bz-topnav > li > a.bz-on{background:' + GRAD + ' !important;border-color:transparent !important;color:' + P.fg + ' !important;box-shadow:0 4px 14px rgba(0,0,0,.4)}',
    // форма «Введите номер заказа»
    'form.bz-ordform{display:block;box-sizing:border-box;width:100%;margin:8px 0 34px;padding:26px 26px 28px;background:' + P.s1 + ';border:1px solid ' + P.line + ';border-left:8px solid ' + P.gold + ';border-radius:24px;text-align:left}',
    'form.bz-ordform br{display:none}',
    'form.bz-ordform table,form.bz-ordform tbody,form.bz-ordform tr,form.bz-ordform td{display:block !important;box-sizing:border-box;width:100% !important;margin:0 !important;padding:0 !important;border:0 !important;border-spacing:0 !important;background:transparent !important}',
    'form.bz-ordform .bz-ordh{display:block;margin:0 0 22px !important;font-size:34px !important;font-weight:700 !important;line-height:1.25;text-align:left !important;color:' + P.tx + ' !important}',
    '.bz-lab{margin:0 0 10px;font-size:22px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:' + P.mu + '}',
    'form.bz-ordform input.bz-ordin{display:block;width:100% !important;height:108px;margin:0 0 24px !important;font-size:46px !important;font-weight:600 !important;letter-spacing:.04em;text-align:left}',
    '.bz-seg{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:0 0 30px}',
    'button.bz-chip{display:flex;align-items:center;justify-content:center;gap:10px;min-width:0;min-height:96px;padding:0 20px;border-radius:18px;font-family:inherit;font-size:27px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:rgb(var(--c));background:rgba(var(--c),.14);border:2px solid rgba(var(--c),.55);cursor:pointer;-webkit-appearance:none;appearance:none}',
    'button.bz-chip.on{background:rgb(var(--c));color:#10131a;border-color:rgb(var(--c));box-shadow:0 4px 14px rgba(0,0,0,.4)}',
    'button.bz-chip.on::before{content:"";width:12px;height:22px;margin:-6px 4px 0 0;border-right:4px solid #10131a;border-bottom:4px solid #10131a;transform:rotate(40deg) scale(.8)}',
    'form.bz-ordform input.bz-go{display:block;width:100% !important;height:108px !important;margin:0 !important;font-size:38px !important;letter-spacing:.06em}',
    'select.bz-hide{display:none !important}',
    'input.bz-search{display:block;width:100% !important;height:92px;margin:0 0 18px !important;border-radius:25px !important;font-size:34px !important;font-weight:500 !important}',
    '.bz-listh{margin:6px 0 14px !important;font-size:26px !important;font-weight:700 !important;letter-spacing:.12em;text-transform:uppercase;text-align:left !important;color:' + P.mu + ' !important}',
    '.bz-listh b{color:' + P.gold + '}',
    '.bz-listh.bz-act{margin:6px 0 4px !important}',
    '.bz-actd{font-weight:500;letter-spacing:.04em;text-transform:none;color:' + P.mu + '}',
    '.bz-empty{padding:28px 10px;text-align:center;font-size:28px;color:' + P.mu + '}',
    // страница входа
    'body.bz-loginpg{text-align:center}',
    'img.bz-lglogo{display:block;box-sizing:content-box;width:auto !important;max-width:56% !important;height:auto !important;max-height:140px;margin:30px auto 30px !important;padding:18px 30px;background:#fff;border-radius:28px;box-shadow:0 16px 34px -22px rgba(0,0,0,.6)}',
    '.bz-lgh{display:block;margin:0 0 30px !important;font-size:44px !important;font-weight:800 !important;line-height:1.2;letter-spacing:-.01em;color:' + P.tx + ' !important;text-align:center !important;background:none !important;border:0 !important}',
    '.bz-login{display:block;box-sizing:border-box;width:100%;max-width:820px;margin:28px auto 34px;padding:40px 34px 38px;background:' + P.s1 + ';border:0;border-radius:36px;box-shadow:0 18px 40px -26px rgba(0,0,0,.6);text-align:left}',
    '.bz-login br{display:none}',
    '.bz-login *{box-sizing:border-box}',
    '.bz-login div,.bz-login center,.bz-login fieldset,.bz-login p,.bz-login form,.bz-login table,.bz-login tbody,.bz-login tr,.bz-login td,.bz-login th{display:block !important;width:100% !important;max-width:none !important;min-width:0 !important;height:auto !important;margin:0 !important;padding:0 !important;border:0 !important;border-spacing:0 !important;background:transparent !important;box-shadow:none !important;float:none !important;text-align:left;color:' + P.tx + '}',
    '.bz-login .bz-pw{position:relative !important}',
    'table.bz-login{padding:40px 34px 38px !important;background:' + P.s1 + ' !important}',
    '.bz-login .bz-rx{display:none !important}',
    '.bz-login .bz-lgh{margin:0 0 26px !important;text-align:center !important;font-size:44px !important;font-weight:800 !important;letter-spacing:-.01em;text-transform:none;color:' + P.tx + ' !important}',
    '.bz-login .bz-lab{margin:20px 0 12px 14px !important;text-align:left !important;font-size:22px !important;font-weight:700 !important;letter-spacing:.1em;text-transform:uppercase;color:' + P.mu + ' !important}',
    '.bz-login input[type=text],.bz-login input[type=email],.bz-login input[type=password],.bz-login input:not([type]){display:block;width:100% !important;height:108px;margin:0 0 6px !important;font-size:40px !important;padding-left:36px !important}',
    '.bz-pw{position:relative}',
    '.bz-pw input{padding-right:120px !important}',
    'button.bz-pwb{position:absolute;right:10px;top:0;display:flex;align-items:center;justify-content:center;width:100px;height:108px;margin:0;padding:0;background:none !important;border:0 !important;color:' + P.mu + ';font-size:34px;cursor:pointer}',
    '.bz-login .bz-lgo{display:block;width:100% !important;height:112px !important;margin:34px 0 0 !important;font-size:40px !important;letter-spacing:.04em}',
    // автозаполнение браузера не должно красить поля (в Firefox оно давало оливковый цвет)
    'input:-webkit-autofill,input:-webkit-autofill:focus{-webkit-box-shadow:0 0 0 1000px var(--bz-s2) inset !important;-webkit-text-fill-color:var(--bz-tx) !important;caret-color:var(--bz-tx)}',
    'input:-moz-autofill,input:-moz-autofill-preview,input:autofill{filter:none !important;background-color:var(--bz-s2) !important;color:var(--bz-tx) !important}',
    // правка «Доступно на полке»
    '.bz-avl{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;min-width:0}',
    '#editArea{margin-top:16px !important;padding:18px;background:' + P.s1 + ';border:1px solid ' + P.line + ';border-radius:22px}',
    '#editArea input[type=text]{display:block;width:100% !important;box-sizing:border-box;height:96px;margin:0 0 14px !important;font-size:38px !important}',
    '#editArea button{height:88px;margin:0 12px 0 0 !important;padding:0 32px !important;font-size:30px !important}',
    // таблицы-списки: та же таблица, что и на сайте, но аккуратная: своя прокрутка, закреплённый первый столбец
    '.bz-tw{margin:0 0 24px}',
    'table.bz-rt,table.bz-rt > tbody{display:block;width:100% !important;margin:0;border:0 !important;background:none !important}',
    'table.bz-rt tr.bz-rh{display:none}',
    'table.bz-rt tr.bz-rr{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:18px 24px;box-sizing:border-box;margin:0 0 16px;padding:26px 28px 26px 40px;border-radius:26px;background-color:' + P.s1 + ';background-image:linear-gradient(rgba(var(--c),.07),rgba(var(--c),.07));box-shadow:inset 8px 0 0 rgb(var(--c))}',
    'table.bz-rt tr.bz-rr > td{display:block;box-sizing:border-box;min-width:0;padding:0 !important;border:0 !important;background:none !important;font-size:28px;font-weight:600;line-height:1.25;color:' + P.tx + ' !important;text-align:left !important;word-break:break-word}',
    'table.bz-rt tr.bz-rr > td[data-l]:not([data-l=""])::before{content:attr(data-l);display:block;margin-bottom:5px;font-size:19px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:' + P.mu + '}',
    'table.bz-rt tr.bz-rr > td.bz-rx,table.bz-rt tr.bz-rf > td.bz-rx{display:none !important}',
    'table.bz-rt tr.bz-rr > td.bz-rk{grid-column:1 / -1;padding-right:230px !important;font-family:' + MONO + ';font-size:38px;font-weight:800;color:' + P.gold2 + ' !important}',
    'table.bz-rt tr.bz-rr > td.bz-rk::before,table.bz-rt tr.bz-rr > td.bz-rs::before{display:none}',
    'table.bz-rt tr.bz-rr > td.bz-rs{position:absolute;right:26px;top:26px}',
    'table.bz-rt tr.bz-rr > td.bz-rc{grid-column:1 / -1;color:' + P.mu + ' !important}',
    'table.bz-rt tr.bz-rr > td.bz-ra{grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:6px}',
    'table.bz-rt tr.bz-rr > td.bz-ra::before{flex:0 0 100%}',
    'table.bz-rt td.bz-ra hr,table.bz-rt td.bz-ra br{display:none !important}',
    'table.bz-rt tr.bz-rf{display:none}',
    'table.bz-rt.bz-fopen tr.bz-rf{display:grid;grid-template-columns:1fr 1fr;gap:16px 20px;box-sizing:border-box;margin:0 0 16px;padding:24px 26px;border-radius:26px;background:' + P.s1 + '}',
    'table.bz-rt tr.bz-rf > td{display:block;min-width:0;padding:0 !important;border:0 !important;background:none !important}',
    'table.bz-rt tr.bz-rf > td[data-l]:not([data-l=""])::before{content:attr(data-l);display:block;margin-bottom:6px;font-size:19px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:' + P.mu + '}',
    'table.bz-rt tr.bz-rf > td.bz-rfs{grid-column:1 / -1}',
    'table.bz-rt tr.bz-rf input:not([type=submit]):not([type=button]),table.bz-rt tr.bz-rf select{display:block;width:100% !important;height:84px;margin:0 !important;font-size:28px !important}',
    'table.bz-rt tr.bz-rf input[type=submit]{display:block;width:100% !important;height:92px;font-size:30px !important}',
    'table.bz-emptytbl{display:none !important}',
    '.bz-lbar{display:flex;gap:14px;align-items:stretch;margin:0 0 18px}',
    '.bz-lbar input.bz-search{flex:1 1 0;min-width:0;margin:0 !important}',
    '.bz-lbar .bz-fbtn{height:92px !important;font-size:28px !important}',
    '.bz-unbox{margin:0 !important;padding:0 !important;border:0 !important;outline:0 !important;box-shadow:none !important;background:none !important}',
    '.bz-pill{display:inline-block;padding:5px 16px;border-radius:999px;font-size:20px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:rgba(var(--c),.2);border:1px solid rgba(var(--c),.55);color:rgb(var(--c))}',
    'tr.bz-rr .bz-pill{--c:inherit}',
    'a.bz-ab{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:58px;margin:4px 6px 4px 0;padding:0 20px;border-radius:14px;background:rgba(var(--c),.14);border:2px solid rgba(var(--c),.55);color:rgb(var(--c)) !important;font-size:21px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;text-decoration:none !important;white-space:nowrap}',
    'a.bz-ab:active{background:rgba(var(--c),.3)}',
    // ссылки-вкладки над списком
    '.bz-tabs{display:flex !important;flex-wrap:wrap;gap:12px;margin:8px 0 22px !important;text-align:left !important}',
    'a.bz-tab{display:inline-flex;align-items:center;justify-content:center;flex:1 1 auto;box-sizing:border-box;min-height:72px;padding:0 24px;border-radius:999px;background:rgba(var(--c),.1);border:2px solid rgba(var(--c),.45);color:rgb(var(--c)) !important;font-size:24px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;text-decoration:none !important;white-space:nowrap}',
    'a.bz-tab b,a.bz-tab strong{font-weight:800;color:inherit !important}',
    'a.bz-tab.on{background:rgba(var(--c),.28);border-color:rgb(var(--c))}',
    // формы загрузки и «две колонки»
    'form.bz-up{display:block;box-sizing:border-box;width:100%;margin:6px 0 24px;padding:26px 26px 28px;background:' + P.s1 + ';border:1px solid ' + P.line + ';border-left:8px solid ' + P.gold + ';border-radius:24px;text-align:left}',
    'form.bz-up br{display:none}',
    'form.bz-up table,form.bz-up tbody,form.bz-up tr,form.bz-up td{display:block !important;box-sizing:border-box;width:100% !important;margin:0 !important;padding:0 !important;border:0 !important;border-spacing:0 !important;background:transparent !important}',
    'form.bz-up td.bz-rx{display:none !important}',
    'form.bz-up .bz-uph,.bz-colc .bz-uph{display:block;margin:0 0 20px !important;font-size:30px !important;font-weight:700 !important;line-height:1.25;color:' + P.tx + ' !important;text-align:left !important}',
    'form.bz-up .bz-lab{margin:14px 0 10px !important;text-align:left !important;font-size:22px !important;font-weight:700 !important}',
    'form.bz-up select,form.bz-up input[type=text],form.bz-up input[type=number],form.bz-up input[type=search],form.bz-up input:not([type]),form.bz-up input[type=date],form.bz-up input[type=file]{display:block;width:100% !important;box-sizing:border-box;height:92px;margin:0 0 6px !important;font-size:32px !important}',
    'form.bz-up input[type=submit]{display:block;width:100% !important;height:104px !important;margin:22px 0 0 !important;font-size:36px !important;letter-spacing:.06em}',
    'input[type=date]:not(.bz){background:' + P.s2 + ' !important;color:' + P.tx + ' !important;border:2px solid ' + P.ln2 + ' !important;border-radius:14px !important;padding:.3em .6em !important;color-scheme:dark;font-family:inherit}',
    'input[type=file]:not(.bz){height:auto !important;padding:22px !important;background:' + P.s2 + ' !important;color:' + P.mu + ' !important;border:2px dashed ' + P.ln4 + ' !important;border-radius:18px !important;font-size:26px !important}',
    'input[type=file]::file-selector-button{margin:0 22px 0 0;padding:18px 30px;border:0;border-radius:14px;background:' + GRAD + ';color:' + P.fg + ';font-family:inherit;font-size:26px;font-weight:800;cursor:pointer}',
    'table.bz-cols{display:block;width:100% !important;margin:0;border:0 !important;border-spacing:0 !important}',
    'table.bz-cols > tbody,table.bz-cols tr{display:block;width:100%}',
    'table.bz-cols td{display:block;box-sizing:border-box;width:100% !important;padding:0 !important;border:0 !important;background:transparent !important}',
    'table.bz-cols td.bz-rx{display:none !important}',
    'table.bz-cols td.bz-colc{margin:0 0 20px !important;position:static !important;float:none !important;max-width:100% !important;padding:26px 26px 28px !important;background:' + P.s1 + ' !important;border:1px solid ' + P.line + ' !important;border-left:8px solid ' + P.gold + ' !important;border-radius:24px}',
    'table.bz-cols td.bz-colc br{display:none}',
    'table.bz-cols td.bz-colc form.bz-up{margin:0;padding:0;background:none;border:0;border-radius:0}',
    // блок «Внимание»
    '.bz-alert{display:block;box-sizing:border-box;margin:6px 0 24px !important;padding:24px 26px !important;background:rgba(229,138,132,.07);border:1px solid rgba(229,138,132,.35);border-left:8px solid ' + P.err + ';border-radius:22px;font-size:27px;line-height:1.4;color:' + P.mu + '}',
    '.bz-alert *{font-size:inherit !important}',
    '.bz-alert .bz-alh{display:block;margin:0 0 16px;font-size:28px !important;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:' + P.err + ' !important}',
    '.bz-alert .bz-ali{padding:14px 0;border-top:1px solid ' + P.line + '}',
    '.bz-alert .bz-ali b,.bz-alert .bz-ali i{font-style:normal;color:' + P.tx + '}',
    '.bz-alert b[style*="red" i]{color:' + P.err + ' !important}',
    // главная: панель
    'body.bz-dash ul.nav-tabs{display:flex !important;flex-wrap:wrap;gap:12px;margin:0 0 24px !important;padding:0 !important;border:0 !important;list-style:none}',
    'body.bz-dash ul.nav-tabs > li{display:block;margin:0 !important;float:none !important}',
    'body.bz-dash .nav-link{display:flex !important;align-items:center;box-sizing:border-box;min-height:84px;padding:0 34px !important;border-radius:999px !important;background:' + P.s2 + ' !important;border:1px solid ' + P.line + ' !important;color:' + P.mu + ' !important;font-family:inherit !important;font-size:28px !important;font-weight:700 !important}',
    'body.bz-dash .nav-link.active{background:' + GRAD + ' !important;border-color:transparent !important;color:' + P.fg + ' !important}',
    'body.bz-dash center{display:block;text-align:left}',
    'form.bz-dform{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 26px}',
    'form.bz-dform select,form.bz-dform input[name=date]{flex:1 1 calc(50% - 14px);min-width:0;height:92px;margin:0 !important;font-size:30px !important;text-align:left !important}',
    'form.bz-dform input[type=submit]{flex:1 1 100%;height:100px;margin:0 !important;font-size:34px !important;letter-spacing:.06em}',
    'body.bz-dash table.bz-skip{border:0 !important;border-spacing:0 !important}',
    'body.bz-dash table.bz-grid{display:block;width:100% !important}',
    'body.bz-dash table.bz-grid > tbody,body.bz-dash table.bz-grid > tbody > tr{display:block;width:100%}',
    'body.bz-dash table.bz-grid > tbody > tr > td{display:block;box-sizing:border-box;width:100% !important;margin:0 0 20px;padding:24px !important;background:' + P.s1 + ' !important;border:1px solid ' + P.line + ' !important;border-radius:22px;overflow-x:auto;-webkit-overflow-scrolling:touch}',
    'body.bz-dash table.bz-grid td > h2,body.bz-dash table.bz-grid td > h3{margin:0 0 18px !important;font-size:26px !important;font-weight:700 !important;letter-spacing:.1em;text-transform:uppercase;color:' + P.mu + ' !important}',
    'body.bz-dash table.bz-skip:not(.bz-grid) td{padding:10px 12px !important;border:0 !important;border-bottom:1px solid ' + P.line + ' !important;font-size:26px !important;vertical-align:middle;color:' + P.tx + ' !important}',
    'body.bz-dash table.bz-skip:not(.bz-grid) tr:last-child td{border-bottom:0 !important}',
    'body.bz-dash table.bz-chart td{padding:6px 5px !important;font-size:20px !important;text-align:center;white-space:nowrap}',
    'body.bz-dash img.bz-bar{height:18px !important;border-radius:9px;max-width:100%}',
    'body.bz-dash table.bz-chart img.bz-bar{border-radius:6px 6px 0 0;height:auto;min-height:3px}',
    'table.bz-stat{display:table;width:max-content;min-width:100%;border-collapse:separate !important;border-spacing:0 !important}',
    'table.bz-stat tr:first-child td,table.bz-stat tr:first-child th{font-size:20px !important;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:' + P.mu + ' !important;white-space:normal !important;min-width:140px;vertical-align:bottom}',
    'table.bz-stat td{white-space:nowrap;text-align:right}',
    'table.bz-stat td:first-child{position:sticky;left:0;z-index:1;text-align:left;font-weight:700;background:' + P.s1 + ' !important;box-shadow:6px 0 10px -6px rgba(0,0,0,.6)}',
    'table.bz-stat td.bz-pos{color:#58b08a !important}',
    'table.bz-stat td.bz-neg{color:' + P.err + ' !important}',
    'body.bz-dash .monthly-metric-summary{display:flex;flex-wrap:wrap;gap:18px 28px;margin-top:18px;font-size:28px;line-height:1.5;color:' + P.mu + '}',
    'body.bz-dash .monthly-metric-summary > div{flex:1 1 300px}',
    // карточка записи: порядок полей
    'table.bz-rt tr.bz-rr{grid-template-columns:repeat(12,minmax(0,1fr)) !important;gap:16px 18px !important}',
    'table.bz-rt tr.bz-rr > td.bz-rk{order:0;grid-column:1 / -1}',
    'table.bz-rt tr.bz-rr > td.bz-rdt{order:1;grid-column:1 / -1;margin-top:-10px;font-size:25px;font-weight:600;color:' + P.mu + ' !important}',
    'table.bz-rt tr.bz-rr > td.bz-rm{order:2;grid-column:span 6}',
    'table.bz-rt tr.bz-rr > td.bz-rm.bz-rwide{grid-column:1 / -1}',
    'table.bz-rt tr.bz-rr > td.bz-rn{order:3;padding:14px 16px 16px !important;border-radius:18px;background:' + P.s2 + ' !important;font-size:34px;font-weight:800}',
    'table.bz-rt tr.bz-rr > td.bz-rn::before{font-size:16px !important;line-height:1.2;margin-bottom:6px !important;letter-spacing:.06em !important}',
    'table.bz-rt tr.bz-rr > td.bz-rn.bz-rz{color:' + P.dim2 + ' !important}',
    'table.bz-rt tr.bz-rr > td.bz-rc{order:4;grid-column:1 / -1;padding:12px 16px !important;border-radius:16px;background:' + P.s2 + ' !important;font-size:26px;font-weight:500}',
    'table.bz-rt tr.bz-rr > td.bz-rab{order:5;grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:8px 6px;padding:18px 0 0 !important;border-top:1px solid ' + P.line + ' !important;background:none !important}',
    'table.bz-rt tr.bz-rr > td.bz-rab:empty{display:none}',
    'table.bz-rt tr.bz-rr > td.bz-rab a.bz-ab{margin:0 6px 0 0}',
    // блок «Внимание»
    '.bz-alert .bz-ali{display:flex;flex-direction:column;gap:8px;padding:18px 0}',
    '.bz-ah{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 16px}',
    '.bz-ah b{font-size:32px;font-weight:800;color:' + P.tx + ' !important}',
    '.bz-ad{font-size:24px;font-weight:600;color:' + P.mu + '}',
    '.bz-akv{display:flex;gap:12px;align-items:baseline;font-size:25px}',
    '.bz-akl{flex:none;font-size:20px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:' + P.mu + '}',
    '.bz-akt{color:' + P.tx + ';font-weight:600}',
    '.bz-ae{font-size:26px;font-weight:700;line-height:1.3;color:' + P.err + '}',
    '.bz-ae ~ .bz-ae{font-weight:500;opacity:.85}',
    '.bz-hid{display:none !important}',
    // график
    '.bz-cbox{margin:2px 0 8px}',
    '.bz-cval{display:flex;align-items:baseline;gap:16px;margin:0 0 14px}',
    '.bz-cval b{font-size:64px;font-weight:800;letter-spacing:-.02em;line-height:1.05;color:' + P.tx + '}',
    '.bz-cval span{font-size:23px;font-weight:600;color:' + P.mu + '}',
    '.bz-cscroll{overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 -10px;padding:0 10px}',
    '.bz-cscroll::-webkit-scrollbar{display:none}',
    '.bz-cplot{display:flex;align-items:stretch;gap:10px;width:max-content;min-width:100%;height:330px;background-image:repeating-linear-gradient(180deg,transparent 0,transparent 72px,' + P.line + ' 72px,' + P.line + ' 74px)}',
    '.bz-cb{flex:0 0 66px;display:flex;flex-direction:column;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.bz-cbar{flex:1 1 0;min-height:0;display:flex;align-items:flex-end}',
    '.bz-cbar i{display:block;width:100%;height:var(--h);min-height:8px;border-radius:16px 16px 6px 6px;background:' + P.grad + ';opacity:.45;transition:opacity .15s}',
    '.bz-cb.on .bz-cbar i{opacity:1;box-shadow:0 0 30px -6px ' + P.gold + '}',
    '.bz-cl{padding-top:10px;text-align:center;font-size:19px;font-weight:600;white-space:nowrap;color:' + P.mu + '}',
    '.bz-cb.on .bz-cl{color:' + P.tx + '}',
    // рейтинги
    'body.bz-dash table.bz-rank,body.bz-dash table.bz-rank > tbody{display:block;width:100% !important}',
    'body.bz-dash table.bz-skip.bz-rank:not(.bz-grid) tr{display:grid;grid-template-columns:1fr auto;gap:12px 20px;align-items:baseline;padding:16px 0;border-bottom:1px solid ' + P.line + '}',
    'body.bz-dash table.bz-skip.bz-rank:not(.bz-grid) tr:last-child{border-bottom:0}',
    'body.bz-dash table.bz-skip.bz-rank:not(.bz-grid) td{display:block;padding:0 !important;border:0 !important;font-size:28px !important}',
    'body.bz-dash table.bz-skip.bz-rank:not(.bz-grid) td:nth-child(2){font-weight:800;text-align:right !important}',
    'body.bz-dash table.bz-skip.bz-rank:not(.bz-grid) td:nth-child(3){grid-column:1 / -1;height:18px;border-radius:99px;background:' + P.trk + ';overflow:hidden}',
    'body.bz-dash table.bz-rank td:nth-child(3) img{display:block;height:18px !important;border-radius:99px}',
    // карточки магазинов
    '.bz-sc{margin:0 0 16px;padding:26px 28px;border-radius:26px;background:' + P.s2 + '}',
    '.bz-scn{margin:0 0 18px;font-size:34px;font-weight:800;color:' + P.tx + '}',
    '.bz-scg{display:grid;grid-template-columns:1fr 1fr;gap:18px 24px}',
    '.bz-sck{font-size:19px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;line-height:1.25;color:' + P.mu + '}',
    '.bz-scv{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin-top:4px;font-size:34px;font-weight:700;color:' + P.tx + '}',
    '.bz-scd{font-size:22px;font-weight:700;color:' + P.mu + '}',
    '.bz-scd.pos{color:#58b08a}',
    '.bz-scd.neg{color:' + P.err + '}',
    '#bz-bar *::-webkit-scrollbar{display:none}'
  ].concat(PORD.map(function (k) {
    // v3.107: цвета разделов возвращены как в 3.104 (с прозрачностью)
    var a = AL;
    var c = k === 'u' ? 'var(--bz-u,163,230,53)' : PAL[k].c, g = 'linear-gradient(rgba(' + c + ',' + a + '),rgba(' + c + ',' + a + '))';
    return 'tr.bz-m-' + k + ' > td{background-image:' + g + ' !important}' +
      'table.bz-item td.bz-c-name.bz-m-' + k + '{background:rgba(' + c + ',' + a + ') !important;border-radius:22px;padding:18px 24px !important}' +
      'table.bz-item td.bz-c-meta.bz-m-' + k + '{background-image:' + g + ' !important}' +
      '.bz-head.bz-m-' + k + '{background-image:' + g + ' !important}';
  })).concat(Object.keys(MENUICO).map(function (k) {
    return 'input:not(.bz).bz-menu.bz-i-' + k + '[type=button],input:not(.bz).bz-menu.bz-i-' + k + '[type=submit],button:not(.bz).bz-menu.bz-i-' + k + '{padding-left:132px !important;background-image:' + svgUri(MENUICO[k], PALS[st.theme].gold) + ',' + svgUri('<path d="M9 4l8 8-8 8"/>', PALS[st.theme].gold, 3) + ' !important;background-position:left 40px center,right 36px center !important;background-size:48px,24px !important;background-repeat:no-repeat !important}';
  })).join('');
  // ---------- Тема «Панель»: светло-серый фон, белые карточки, чёрные кнопки-таблетки, оранжевый акцент ----------
  function maskUri(inner) { return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + inner + '</svg>') + '")'; }
  // для настоящих иконок-силуэтов (залитый контур, свой viewBox, экспорт Inkscape/potrace) — без насильной 24x24/обводки
  function maskUriFill(vb, inner) { return 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='" + vb + "'>" + inner + '</svg>') + '")'; }
  // v3.138: та же иконка, но белой картинкой (не маской) — Firefox на хенди рисует картинки заметно быстрее масок
  function whiteOf(uri) {
    var m = /^url\("data:image\/svg\+xml,(.*)"\)$/.exec(uri); if (!m) { return uri; }
    return 'url("data:image/svg+xml,' + encodeURIComponent(decodeURIComponent(m[1]).replace('<svg ', "<svg fill='#ffffff' ").replace(/fill='(black|#000|#000000)'/g, "fill='#ffffff'")) + '")';
  }
  var H = 'html[data-bz^=dash] ';
  var CARD = 'border:0 !important;border-radius:25px !important;box-shadow:0 14px 30px -20px rgba(20,20,30,.35) !important;background-image:none !important';
  css.textContent += [
    H + '{background:' + P.bg + ' !important}',
    H + 'body{background:transparent !important;letter-spacing:-.005em}',
    H + '#bz-bar{border-radius:0 0 34px 34px !important;border-bottom:0 !important;box-shadow:0 14px 28px -18px rgba(20,20,30,.4) !important;background:' + P.bar + ' !important}',
    // заголовок и плитки статистики на странице сборки
    H + '.bz-t .bz-ts{font-size:56px !important;font-weight:800 !important;color:' + P.tx + ' !important;letter-spacing:-.02em}',
    H + '.bz-t .bz-tn{color:' + P.mu + ' !important}',
    H + '.bz-t .bz-tn b{color:' + P.tx + ' !important}',
    H + '.bz-t .bz-tc{display:none}',
    H + '.bz-t .bz-trow .bz-ts{padding-right:0}',
    H + '.bz-t .bz-tp{background:' + P.s1 + ' !important;color:' + P.tx + ' !important;border:0 !important;box-shadow:0 6px 14px -8px rgba(20,20,30,.4);padding-left:56px;position:relative;border-radius:25px !important}',
    H + '.bz-t .bz-tp::before{content:"";position:absolute;left:18px;top:50%;width:26px;height:26px;margin-top:-13px;background:rgb(var(--c));-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat}',
    H + '.bz-t .bz-tp.t-dry{--ic:' + maskUri("<circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'/>") + '}',
    H + '.bz-t .bz-tp.t-cool{--ic:' + maskUri("<rect x='6' y='2.5' width='12' height='19' rx='2.5'/><path d='M6 10h12M9 6v1.5M9 13v3'/>") + '}',
    H + '.bz-t .bz-tp.t-frz{--ic:' + maskUri("<path d='M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2'/>") + '}',
    H + '.bz-t .bz-tp.t-none{--ic:' + maskUri("<path d='M3 12.5V4a1 1 0 0 1 1-1h8.5l8.5 8.5a1.4 1.4 0 0 1 0 2L14.5 21a1.4 1.4 0 0 1-2 0z'/><circle cx='8' cy='8' r='1.4'/>") + '}',
    '.bz-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:26px 0 8px;font-weight:400}',
    '.bz-tile{box-sizing:border-box;min-width:0;padding:20px 10px 20px 18px;border-radius:28px;background:' + P.s1 + ';color:' + P.tx + ';box-shadow:0 14px 30px -20px rgba(20,20,30,.35)}',
    '.bz-tile .k{font-size:19px;font-weight:600;color:' + P.mu + ';letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.bz-tile .v{margin-top:6px;font-size:54px;font-weight:700;line-height:1.05;letter-spacing:-.02em;font-family:' + FF + '}',
    '.bz-tile.dk{background:linear-gradient(135deg,' + P.dk1 + ',' + P.dk2 + ');color:' + P.dkfg + '}',
    '.bz-tile.dk .k{color:' + P.dkmu + '}',
    '.bz-tile.or{background:linear-gradient(135deg,#ff6a38,#f4490f);color:#fff;box-shadow:0 18px 30px -16px rgba(244,73,15,.7)}',
    '.bz-tile.or .k{color:rgba(255,255,255,.82)}',
    '.bz-prog{grid-column:1 / -1;box-sizing:border-box;padding:22px 26px 24px;border-radius:32px;background:' + P.s1 + ';box-shadow:0 14px 30px -20px rgba(20,20,30,.35)}',
    '.bz-prog .k{display:flex;justify-content:space-between;font-size:23px;font-weight:600;color:' + P.mu + '}',
    '.bz-prog .k b{color:' + P.tx + ';font-weight:700}',
    '.bz-prog .tr{height:22px;margin-top:14px;border-radius:99px;background:' + P.trk + ';overflow:hidden}',
    '.bz-prog .tr i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ff6a38,#f4490f)}',
    // выбор заказа: две плитки сверху и карточки магазинов
    H + '.bz-listh{float:left;box-sizing:border-box;width:calc(50% - 9px);height:200px;margin:6px 0 18px !important;padding:24px 26px !important;border-radius:32px;font-size:23px !important;font-weight:600 !important;letter-spacing:0 !important;text-transform:none !important;line-height:1.3;background:' + P.s1 + ';color:' + P.mu + ' !important;box-shadow:0 14px 30px -20px rgba(20,20,30,.35)}',
    H + '.bz-listh b{display:block;margin-top:6px;font-size:68px;font-weight:700;line-height:1.05;color:' + P.tx + ' !important;letter-spacing:-.02em}',
    H + '.bz-listh.bz-act{margin-right:18px !important;background:linear-gradient(135deg,#ff6a38,#f4490f);color:rgba(255,255,255,.9) !important;box-shadow:0 18px 30px -16px rgba(244,73,15,.7)}',
    H + '.bz-listh.bz-act b{color:#fff !important}',
    H + '.bz-listh.bz-act:last-of-type{margin-right:0}',
    H + '.bz-listh.bz-act{overflow:hidden}',
    H + '.bz-actd{display:block;margin-top:6px;font-size:22px;color:rgba(255,255,255,.9) !important}',
    H + 'input.bz-search{clear:both;border:0 !important;border-radius:25px !important;background:' + P.s1 + ' !important;box-shadow:0 10px 24px -18px rgba(20,20,30,.4)}',
    H + '.bz-doc{position:relative;overflow:hidden;padding:28px 28px 24px 46px;border:0;border-left:0;border-radius:34px;background:' + P.s1 + ';box-shadow:0 14px 30px -20px rgba(20,20,30,.35)}',
    H + '.bz-doc::before{content:"";position:absolute;left:0;top:0;bottom:0;width:12px;background:linear-gradient(180deg,#ff6a38,#f4490f)}',
    H + '.bz-dshop{font-size:42px;font-weight:700;letter-spacing:-.01em;color:' + P.tx + '}',
    H + '.bz-dmeta{color:' + P.mu + '}',
    H + '.bz-dmeta a,' + H + '.bz-dmeta b{color:' + P.tx + ' !important}',
    H + '.bz-badge{position:relative;padding:8px 20px 8px 40px;background:' + P.s2 + ';border:0;color:' + P.tx + ' !important}',
    H + '.bz-badge::before{content:"";position:absolute;left:18px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:rgb(var(--c))}',
    H + '.bz-types a{position:relative;min-height:88px;padding:0 20px 0 82px;justify-content:flex-start;border:2px solid ' + P.ln3 + ';border-radius:25px;background:transparent;color:' + P.tx + ' !important;letter-spacing:.04em;text-shadow:none;font-weight:700}',
    H + '.bz-types a::before{content:"";position:absolute;left:24px;top:50%;width:38px;height:38px;margin-top:-19px;background:rgb(var(--c));-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat}',
    H + '.bz-types a.t-dry{--ic:' + maskUri("<circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'/>") + '}',
    H + '.bz-types a.t-cool{--ic:' + maskUri("<rect x='6' y='2.5' width='12' height='19' rx='2.5'/><path d='M6 10h12M9 6v1.5M9 13v3'/>") + '}',
    H + '.bz-types a.t-frz{--ic:' + maskUri("<path d='M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2'/>") + '}',
    H + '.bz-types a.t-none{--ic:' + maskUri("<path d='M3 12.5V4a1 1 0 0 1 1-1h8.5l8.5 8.5a1.4 1.4 0 0 1 0 2L14.5 21a1.4 1.4 0 0 1-2 0z'/><circle cx='8' cy='8' r='1.4'/>") + '}',
    H + '.bz-types a{background-image:linear-gradient(90deg,rgba(var(--f,0,0,0),.15) var(--p,0%),transparent var(--p,0%))}',
    H + '.bz-types a:active{background:rgb(var(--c));color:#fff !important}',
    H + '.bz-types a:active::before{background:#fff}',
    // строки списка (кнопки товаров): дизайн полностью как в классической теме
    rowCss(PALS.dark, H),
    H + 'tr.bz-h td,' + H + 'tr.bz-h th{background:' + P.s2 + ' !important;color:' + P.mu + ' !important;border:0 !important;padding:18px 14px !important}',
    H + 'tr.bz-h td:first-child,' + H + 'tr.bz-h th:first-child{border-radius:25px 0 0 25px}',
    H + 'tr.bz-h td:last-child,' + H + 'tr.bz-h th:last-child{border-radius:0 25px 25px 0}',
    H + 'hr{display:none !important}',
    H + 'table.bz-addbox{margin-bottom:26px !important}',
    H + 'div[style*="border-top: 1px solid"]{border:0 !important}',
    H + 'tr.bz-dh,' + H + 'tr.bz-dv,' + H + 'tr.bz-r-data,' + H + '.bz-doc,' + H + '.bz-note,' + H + '.bz-prompt{border:0 !important}',
    H + '.bz-nav,' + H + 'input:not(.bz).bz-nav[type=button],' + H + 'input:not(.bz).bz-nav[type=submit],' + H + 'button:not(.bz).bz-nav{background:' + P.s2 + ' !important;color:' + P.tx + ' !important;border:0 !important;border-radius:25px !important;letter-spacing:.12em;text-shadow:none;box-shadow:0 12px 20px -14px rgba(0,0,0,.6) !important}',
    H + '.bz-nav.bz-term,' + H + 'input:not(.bz).bz-nav.bz-term[type=button],' + H + 'input:not(.bz).bz-nav.bz-term[type=submit],' + H + 'button:not(.bz).bz-nav.bz-term{background:linear-gradient(180deg,#ff6a38,#f4490f) !important;color:#fff !important;text-shadow:0 1px 2px rgba(0,0,0,.2);box-shadow:0 16px 24px -14px rgba(244,73,15,.75),inset 0 3px 3px rgba(255,255,255,.3) !important}',
    H + 'input:not(.bz).bz-sec.bz-skipbtn[type=button],' + H + 'input:not(.bz).bz-sec.bz-skipbtn[type=submit],' + H + 'button:not(.bz).bz-sec.bz-skipbtn{background:linear-gradient(180deg,#f8f8f9,#e3e3e7) !important;color:#16171a !important;text-shadow:none;box-shadow:0 12px 18px -14px rgba(20,20,30,.5),inset 0 2px 2px #fff !important}',
    H + '.bz-sub{display:flex;align-items:center;gap:14px;margin:30px 0 22px;font-size:34px;font-weight:800;letter-spacing:-.01em;text-transform:none;color:' + P.tx + '}',
    H + '.bz-sub::before{content:"";flex:none;width:10px;height:34px;border-radius:5px;background:linear-gradient(180deg,#ff6a38,#f4490f)}',
    H + 'table.bz-topnav td,' + H + 'ul.bz-topnav > li > a,' + H + 'div.bz-topnav a{border-radius:25px !important}',
    // карточки, формы, блоки
    H + '.bz-note,' + H + '.bz-prompt,' + H + 'table.bz-scanbox,' + H + 'table.bz-addbox,' + H + 'form.bz-ordform,' + H + 'table.bz-hdr,' + H + '.bz-head,' + H + '.bz-qty,' + H + 'table.bz-data,' + H + 'table.bz-item td.bz-c-meta,' + H + 'table.bz-item td.bz-c-qty,' + H + 'table.bz-item tr.bz-r-data{' + CARD + '}',
    H + 'form.bz-ordform{border-left:0 !important}',
    H + 'a.bz-addbtn{background:' + P.s2 + ';border:0;color:' + P.tx + ' !important;border-radius:25px;box-shadow:0 12px 20px -14px rgba(0,0,0,.6);font-weight:700;text-shadow:none}',
    H + 'input:not(.bz)[type=text],' + H + 'input:not(.bz):not([type]),' + H + 'input:not(.bz)[type=number],' + H + 'input:not(.bz)[type=search],' + H + 'input:not(.bz)[type=tel],' + H + 'input:not(.bz)[type=password],' + H + 'select:not(.bz){background-color:' + P.s2 + ' !important;border:0 !important;color:' + P.tx + ' !important;border-radius:999px !important;padding-left:30px !important}',
    H + '.bz-qty input:not(.bz)[type=text],' + H + '.bz-qty input:not(.bz):not([type]),' + H + '.bz-qty input:not(.bz)[type=number],' + H + '.bz-qty input:not(.bz)[type=tel]{border-radius:25px !important;padding-left:0 !important}',
    'html[data-bz-pg=select_acceptance] input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=checkbox]):not([type=radio]):not([type=reset]),html[data-bz-pg=select_acceptance] input.bz-search{border-radius:25px !important}',
    H + 'table.bz-scanbox input[name=barcode],' + H + 'table.bz-addbox input[type=text],' + H + 'form.bz-ordform input.bz-ordin{border-radius:25px !important}',
    H + 'input:not(.bz)[type=submit],' + H + 'input:not(.bz)[type=button],' + H + 'button:not(.bz){border-radius:25px !important;color:#fff !important;box-shadow:0 14px 20px -14px rgba(0,0,0,.6) !important;letter-spacing:.02em}',
    H + 'input:not(.bz).bz-sec[type=button],' + H + 'input:not(.bz).bz-sec[type=submit],' + H + 'button:not(.bz).bz-sec{background:' + P.s1 + ' !important;color:' + P.tx + ' !important;border:0 !important;box-shadow:0 10px 18px -14px rgba(20,20,30,.5) !important}',
    H + 'button.bz-chip{background:' + P.s2 + ';border:0;color:' + P.tx + ';border-radius:25px;box-shadow:none}',
    H + 'button.bz-chip.on{background:' + P.ac + ';color:#fff;box-shadow:0 12px 18px -12px rgba(0,0,0,.6)}',
    H + 'button.bz-chip.on::before{border-color:#fff}',
    H + 'input:not(.bz).bz-menu[type=button],' + H + 'input:not(.bz).bz-menu[type=submit],' + H + 'button:not(.bz).bz-menu{background-color:' + P.s1 + ' !important;color:' + P.tx + ' !important;border:0 !important;border-radius:25px !important;box-shadow:inset 12px 0 0 #f4490f,inset 70px 0 60px -50px rgba(244,73,15,.55),0 14px 30px -20px rgba(20,20,30,.4) !important}',
    // вкладки
    H + 'table.bz-topnav td,' + H + 'ul.bz-topnav > li > a{background:' + P.s1 + ' !important;border:0 !important;color:' + P.mu + ' !important;box-shadow:none}',
    H + 'table.bz-topnav td.bz-on,' + H + 'ul.bz-topnav > li > a.bz-on,' + H + 'div.bz-topnav > .bz-on{background:' + P.ac + ' !important;color:' + P.acfg + ' !important}',
    H + 'table.bz-topnav td.bz-on *{color:' + P.acfg + ' !important}',
    H + '.bz-h1{color:' + P.tx + ' !important;letter-spacing:-.02em}',
    H + '.bz-tw{background:none;border:0;box-shadow:none}',
    H + 'table.bz-rt tr.bz-rr{border-radius:30px;background-image:none;box-shadow:inset 10px 0 0 rgb(var(--c)),0 14px 30px -20px rgba(0,0,0,.5)}',
    H + '.bz-listh.bz-listh1{float:none;display:flex;align-items:center;justify-content:space-between;width:auto;height:auto;margin:6px 0 16px !important;padding:22px 30px !important}',
    H + '.bz-listh.bz-listh1 b{margin:0;font-size:56px}',
    H + '.bz-sc{background:' + P.s1 + ';border-radius:30px;box-shadow:0 14px 30px -20px rgba(0,0,0,.5)}',
    H + '.bz-fbtn{border-radius:25px !important;border:0 !important;background:' + P.s1 + ' !important}',
    H + 'table.bz-rt td,' + H + 'table.bz-rt th{border-color:' + P.line + ' !important}'
  ].join('\n');

  // ---------- Строки «Товар не найден / Товар пропущен» в одну линию, блоки рейтингов, плитки Хенди ----------
  css.textContent += [
    // --- компактные строки списков отгрузок
    'table.bz-rt.bz-one tr.bz-rh,table.bz-rt.bz-one tr.bz-rr{display:grid !important;grid-template-columns:var(--bzc) !important;gap:0 10px !important;align-items:center;box-sizing:border-box}',
    'table.bz-rt.bz-one tr.bz-rh{padding:0 20px 8px 28px;margin:0}',
    'table.bz-rt.bz-one tr.bz-rh > td{display:block;min-width:0;padding:0 !important;border:0 !important;background:none !important;font-size:13px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;color:' + P.mu + ' !important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    'table.bz-rt.bz-one tr.bz-rr{padding:14px 20px 14px 28px;margin:0 0 8px;border-radius:20px}',
    'table.bz-one-nf tr.bz-rr{--c:226,122,226 !important}',
    'table.bz-one-so tr.bz-rr{--c:120,142,255 !important}',
    'table.bz-rt.bz-one tr.bz-rr > td{order:0 !important;grid-column:auto !important;min-width:0;font-size:21px;line-height:1.2;font-weight:600;letter-spacing:0 !important;overflow-wrap:anywhere}',
    'table.bz-rt.bz-one tr.bz-rr > td::before{display:none !important}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rk{padding:0 !important;margin:0 !important;font-family:inherit;font-size:19px;font-weight:700;color:' + P.mu + ' !important}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rdt{margin:0 !important;font-size:15px;font-weight:600;color:' + P.mu + ' !important;white-space:nowrap}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rm{font-size:21px}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rm:nth-child(3){font-size:15px;font-family:' + MONO + ';font-weight:600;color:' + P.mu + ' !important;overflow-wrap:normal;white-space:nowrap}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rn{padding:0 !important;border-radius:0;background:none !important;font-size:19px;font-weight:800;white-space:nowrap;text-align:center !important}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rn:nth-child(4){font-family:' + MONO + ';color:' + P.gold2 + ' !important;text-align:left !important}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rs{position:static}',
    'table.bz-rt.bz-one tr.bz-rr .bz-pill{padding:3px 9px;font-size:13px;letter-spacing:.03em}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rab{display:block;padding:0 !important;border:0 !important;margin:0}',
    'table.bz-rt.bz-one tr.bz-rr > td.bz-rab a.bz-ab{display:flex;width:100%;min-height:52px;margin:0;padding:6px 6px;box-sizing:border-box;font-size:15px;line-height:1.15;letter-spacing:0;text-align:center;white-space:normal}',
    H + 'table.bz-rt.bz-one tr.bz-rr{border-radius:20px;box-shadow:inset 7px 0 0 rgb(var(--c)),0 10px 22px -18px rgba(0,0,0,.5)}',
    // --- карточка товара: ряд «Уп-вки» | выбор пачками | «Редактировать»
    '.bz-qrow{display:flex;flex:none;align-items:center;gap:14px}',
    '.bz-pkrow{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px;align-items:stretch}',
    '.bz-pkw{min-width:0}',
    '.bz-pkc{display:flex;align-items:center;gap:12px;box-sizing:border-box;min-width:0;height:100px;padding:0 12px 0 22px;background:' + P.s1 + ';border-radius:25px;box-shadow:0 14px 30px -20px rgba(20,20,30,.35);font-size:32px;font-weight:700;color:' + P.gold2 + '}',
    '.bz-pkl{flex:none;white-space:nowrap}',
    '.bz-pkc input.bz-pkin{-webkit-appearance:none;appearance:none;display:block;box-sizing:border-box;flex:1 1 0;width:0 !important;min-width:0;height:76px;margin:0;padding:0 8px !important;text-align:center;font-family:inherit;font-size:42px !important;font-weight:700;color:' + P.tx + ';background:' + P.s2 + ';border:0;border-radius:25px !important;outline:none;box-shadow:none;caret-color:' + P.tx + '}',
    '.bz-pkc input.bz-pkin::placeholder{color:' + P.mu + ';opacity:.7}',
    '.bz-pkc input.bz-pkin:focus{box-shadow:0 0 0 3px ' + P.ln4 + '}',
    'button.bz.bz-pkbtn{-webkit-appearance:none;appearance:none;display:none;align-items:center;gap:14px;box-sizing:border-box;width:100%;min-width:0;height:100px;margin:0;padding:0 8px 0 24px;border:0;border-radius:25px;font-family:inherit;text-align:left;background:' + P.s2 + ';color:' + P.tx + ';box-shadow:0 14px 30px -20px rgba(20,20,30,.35);cursor:pointer}',
    'button.bz.bz-pkbtn .l{flex:none;font-size:28px;font-weight:600;color:' + P.mu + '}',
    'button.bz.bz-pkbtn .bz-pkn{flex:1 1 auto;min-width:0;text-align:right;padding-right:6px;font-size:28px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:' + P.gold2 + '}',
    'button.bz.bz-pkbtn.bz-on .bz-pkn{color:inherit}',
    'button.bz.bz-pkbtn .v{flex:0 1 auto;min-width:0;font-size:46px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    'button.bz.bz-pkbtn.bz-on .l{color:inherit;opacity:.7}',
    '.bz-pke{flex:none;display:flex;align-items:center;justify-content:center;width:84px;height:84px;border-radius:22px;color:' + P.mu + ';background:rgba(128,128,140,.16)}',
    '.bz-pke svg{width:34px;height:34px}',
    'button.bz.bz-pkbtn.bz-on .bz-pke{color:inherit;background:rgba(128,128,140,.22)}',
    '.bz-pkw.bz-m-btn .bz-pkc{display:none}',
    '.bz-pkw.bz-m-btn button.bz.bz-pkbtn{display:flex}',
    // v3.95: подсказка «Уп-вок N + остаток» переехала из подвала блока «Кол-во» (где терялась мелким
    // серым текстом) прямо над рядом «Уп-вки» — так видна прямая связь между количеством и размером упаковки
    // «Допы» внизу списка Сушняка: свой цвет раздела rgb(64,65,57)
    'table.bz-dopy{margin-top:14px !important}',
    'html.bz-tc-open,html.bz-tc-open body{overflow:hidden !important}',
    '#bz-tscard{position:fixed;inset:0;z-index:2147483647;overflow:auto;-webkit-overflow-scrolling:touch;box-sizing:border-box;padding:28px 32px calc(40px + env(safe-area-inset-bottom,0px));background:' + P.bg + ';color:' + P.tx + ';font-size:28px;line-height:1.3}',
    '#bz-tscard .bz-tc-top{display:flex;margin:0 0 26px}',
    '#bz-tscard .bz-tc-back{width:110px;height:96px;border-radius:26px;border:0;background:' + P.s2 + ';color:' + P.tx + ';display:grid;place-items:center}',
    '#bz-tscard .bz-tc-shop{font-size:56px;font-weight:800;line-height:1.1}',
    '#bz-tscard .bz-tc-sub{margin:8px 0 14px;color:' + P.mu + '}#bz-tscard .bz-tc-sub b{color:' + P.tx + ';font-family:ui-monospace,monospace}',
    '#bz-tscard .bz-tc-chip{display:inline-block;padding:10px 24px;border-radius:999px;background:' + P.s2 + ';font-size:24px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:26px}',
    '#bz-tscard .bz-tc-img{display:flex;justify-content:center;margin:0 0 22px}#bz-tscard .bz-tc-img img{max-width:100%;max-height:420px;border-radius:22px;background:#fff}',
    '#bz-tscard .bz-tc-box{padding:28px 22px;border-radius:26px;background:' + P.s1 + ';border:1px solid ' + P.ln3 + ';margin-bottom:22px}',
    '#bz-tscard .bz-tc-nm{font-size:38px;font-weight:800;text-align:center;margin:0 0 20px}',
    '#bz-tscard .bz-tc-kvs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;text-align:center}',
    '#bz-tscard .bz-tc-kv .k{display:block;font-size:20px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + P.mu + '}',
    '#bz-tscard .bz-tc-kv .v{display:block;font-size:36px;font-weight:800;margin-top:4px}',
    '#bz-tscard .bz-tc-note{margin-top:18px;text-align:center;color:' + P.mu + ';font-size:24px}',
    '#bz-tscard .bz-tc-row{display:flex;align-items:center;gap:18px;padding:18px;border-radius:26px;background:' + P.s1 + ';border:1px solid ' + P.ln3 + '}',
    '#bz-tscard .bz-tc-l{font-weight:800;white-space:nowrap}',
    '#bz-tscard .bz-tc-in{width:180px;height:100px;border-radius:22px;border:0;background:' + P.s2 + ';color:' + P.tx + ';font:inherit;font-size:40px;font-weight:800;text-align:center}',
    '#bz-tscard .bz-tc-go{flex:1;height:100px;border-radius:24px;border:0;background:' + GRAD + ';color:' + P.fg + ';font:inherit;font-size:36px;font-weight:800}',
    '#bz-tscard .bz-tc-msg{min-height:30px;margin-top:12px;color:' + P.err + ';text-align:center}',
    'table.bz-ts td.bz-ts-h{padding:22px 18px 6px !important;font-size:30px;font-weight:800;color:' + P.tx + ' !important;background:none !important;box-shadow:none !important}',
    'table.bz-ts td.bz-ts-sh{padding:10px 18px 8px !important;font-size:22px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:' + P.mu + ' !important;background:none !important;box-shadow:none !important}',
    'html body table.bz-dopy tr.bz-r.bz-dop > td{background:rgb(64,65,57) !important;background-image:none !important;cursor:pointer}',
    'html body table.bz-dopy tr.bz-r.bz-dop > td:first-child{box-shadow:inset 7px 0 0 rgb(120,122,108) !important;font-size:34px;font-weight:800;color:' + P.tx + ' !important}',
    'html body table.bz-dopy tr.bz-r.bz-dop.bz-dop-done > td{opacity:.55}',
    'html body table.bz-dopy tr.bz-r.bz-dop.bz-dop-na > td{opacity:.45}',
    'html body table.bz-dopy tr.bz-r.bz-dop.bz-dop-skip > td{opacity:.4}',
    'table.bz-dopy td.bz-dop-msg{padding:14px 18px !important;font-size:24px;font-weight:600;color:' + P.mu + ' !important}',
    '#bz-dopy-ask{position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147483647;box-sizing:border-box;padding:26px 26px 22px;border-radius:28px;background:' + P.s2 + ';border:1px solid ' + P.ln3 + ';box-shadow:0 20px 60px rgba(0,0,0,.55);color:' + P.tx + ';font-size:28px;line-height:1.35}',
    '#bz-dopy-ask .bz-da-t{font-size:30px;font-weight:800;margin:0 0 10px}',
    '#bz-dopy-ask .bz-da-i{color:' + P.t2 + ';margin:0 0 20px}',
    '#bz-dopy-ask .bz-da-i b{color:' + P.tx + '}',
    '#bz-dopy-ask .bz-da-b{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}',
    '#bz-dopy-ask button.bz{height:96px;border-radius:24px;border:1px solid ' + P.ln3 + ';background:' + P.s1 + ';color:' + P.tx + ';font:inherit;font-size:30px;font-weight:800}',
    '#bz-dopy-ask button.bz.bz-da-ok{background:' + GRAD + ';border-color:transparent;color:' + P.fg + '}',
    '.bz-pkrow > button,.bz-pkrow > input[type=button]{display:block;width:100% !important;min-width:0;height:100px !important;margin:0 !important;padding:0 8px !important;font-size:30px !important;white-space:nowrap}',
    '.bz-avail-e{display:none !important}',
    // между подсказкой «Подтвердите количество…» и блоком «Скан» расстояние вдвое меньше
    '.bz-note + br,.bz-prompt + br{display:none}',
    '.bz-note + br + form,.bz-prompt + br + form,.bz-note + form,.bz-prompt + form{margin-top:33px}',
    // --- блоки рейтингов «Топ …»: как «Оборот за месяц»
    '.bz-ctop .bz-cval{margin:0 0 2px}',
    '.bz-cname{margin:0 0 16px;min-height:30px;font-size:25px;font-weight:600;line-height:1.2;color:' + P.mu + ';overflow-wrap:anywhere}',
    '.bz-ctop .bz-cb{flex:0 0 92px;min-width:0;max-width:92px}',
    '.bz-ctop .bz-cbar i.bz-bc{background:var(--bc) !important}',
    '.bz-ctop .bz-cl{overflow:hidden;text-overflow:ellipsis;font-size:18px}',
    '.bz-csum{margin:14px 0 0;font-size:27px;font-weight:700;color:' + P.tx + '}'
  ].join('\n');
  // ---------- Редизайн (переключатель «Оформление» → «Старая тема (3.73)» возвращает дизайн сайта как есть) ----------
  // Ничего из блока «Панель» выше не меняется: эти правила — только добавка поверх него, активная лишь при
  // data-bz-skin=new. У селектора на один атрибут больше, чем у H, поэтому он гарантированно сильнее независимо от
  // порядка в таблице стилей. Разметка и вся логика (сортировка, бейджи, фильтры) не тронуты — меняется только CSS.
  var N = 'html[data-bz^=dash][data-bz-skin=new] ';
  var SUC = '34,197,94';   // зелёный «готово» — яснее по смыслу, чем прежний тревожно-оранжевый цвет плашки COMPLETED
  css.textContent += [
    // карточки и крупные блоки — мягче и крупнее скругления
    N + '.bz-doc{border-radius:40px !important}',
    N + '.bz-listh,' + N + '.bz-listh.bz-act{border-radius:40px !important}',
    N + '.bz-listh.bz-act{background:linear-gradient(135deg,#ff7a46,#f2540f) !important}',
    N + '.bz-types a{border-radius:28px !important}',
    N + '.bz-badge{box-shadow:0 6px 14px -8px rgba(0,0,0,.35) !important}',
    N + '#bz-bar{border-radius:0 0 40px 40px !important}',
    N + '.bz-login,' + N + 'table.bz-login{border-radius:44px !important}',
    N + '.bz-tile{border-radius:32px !important}',
    N + '.bz-sc{border-radius:34px !important}',
    N + '.bz-pkc,' + N + '.bz-pke,' + N + 'button.bz.bz-pkbtn{border-radius:28px !important}',
    // значки разделов на карточке магазина: пилюля-чип с иконкой вместо плашки на фоне цвета раздела
    // текстовая плашка статуса и дублирующая дата в строке номера — только в старой теме (см. ниже), тут скрыты
    N + '.bz-badge{display:none !important}',
    N + '.bz-mdate{display:none !important}',
    N + '.bz-types a > .bz-cmp,' + N + '.bz-types a > .bz-prog{display:inline-flex;align-items:center;gap:6px;border-radius:999px !important;box-shadow:0 6px 14px -8px rgba(0,0,0,.4) !important;text-shadow:none !important}',
    N + '.bz-types a > .bz-cmp{background:rgba(' + SUC + ',.22) !important;border:1px solid rgba(' + SUC + ',.6) !important;color:rgb(' + SUC + ') !important}',
    N + '.bz-types a > .bz-cmp::before{content:"✓";font-weight:900}',
    N + '.bz-types a > .bz-prog{background:' + P.bar + ' !important;border:1px solid ' + P.line + ' !important;color:' + P.tx + ' !important}',
    N + '.bz-types a > .bz-prog::before{content:"";width:8px;height:8px;border-radius:50%;background:rgb(var(--c))}',
    // «Прогресс сборки»: двойной градиент вместо плоского, крупнее проценты
    N + '.bz-tiles > .bz-prog{border-radius:36px !important}',
    N + '.bz-tiles > .bz-prog .tr i{background:linear-gradient(90deg,#ffd166,#ff7a46 55%,#f2540f) !important}',
    N + '.bz-tiles > .bz-prog .k b{font-size:1.15em}',
    // плитки «Позиций/Собрано/Осталось/Недобор»: крупнее цифры, мягче «Недобор»
    N + '.bz-tile .v{font-size:58px}',
    N + '.bz-tile.or{background:linear-gradient(135deg,#ff8a5c,#f2540f) !important}',
    // нижняя панель инструментов: единая пилюля-группа, активная кнопка — заливкой без рамки
    N + '.bz-icons{gap:2px !important;padding:6px;border-radius:22px;background:' + P.s2 + '}',
    N + '.bz-icons button.bz{border-radius:16px !important}',
    N + '.bz-icons button.bz:not(.bz-on):not(:active){border:0 !important;background:transparent !important}'
  ].join('');
  // старая тема (3.73): дата+стрелка в углу карточки не нужна — статус и дата показываются как в плашке/строке номера (выше)
  css.textContent += 'html[data-bz^=dash][data-bz-skin=old] .bz-ddate{display:none !important}';
  // ---------- Страница списка магазинов (order_select) — по шаблону Figma «BEREZKA» ----------
  // Активно только на странице order_select и только в новой теме (data-bz-skin=new); «Старая тема (3.73)» — сайт как есть.
  // 1) У каждого раздела — свой градиент (см. ниже), иконка белая, своей формы под раздел.
  // 2) Плашки разделов — сплошная заливка цветом раздела во всю длину вместо тонкой подсветки, серый «остаток».
  // 3) Счётчик «надо | собрано» — обычным текстом в углу плашки, без отдельной пилюли.
  // 4) Текстовый статус заменён на дату + стрелку: зелёная вверх — самая новая дата в списке, оранжевая вниз — более старая.
  var OS = 'html[data-bz^=dash][data-bz-skin=new][data-bz-pg=order_select] ';
  var FONT_A = '"Audiowide",' + FF, FONT_B = '"Bruno Ace",' + FF;
  // настоящие иконки разделов из Figma (Sheet/Cold/Snowflake/Type.svg, экспорт Inkscape/potrace — залитый силуэт, свой viewBox у каждой).
  // ICO_ARR — иконка стрелки (arow.svg) для статуса NEW/COMPLETED рядом с датой магазина; вторая (нижняя) ориентация — поворотом на 180° в CSS.
  var ICO_DRY = maskUriFill('0 0 85 85', "<path d='M41.2719 0.891525C41.0133 1.40864 40.1084 3.671 39.2681 5.99799C38.3955 8.29267 37.6521 10.2642 37.6198 10.3288C37.5551 10.3934 36.7795 9.97328 35.8745 9.39153C34.4525 8.48659 34.1293 8.38963 33.4183 8.6805C32.6426 9.06834 32.6426 9.06834 32.6426 14.0778C32.6426 16.825 32.6103 19.0873 32.5456 19.0873C32.481 19.0873 31.2205 18.6026 29.7339 17.9885C26.8251 16.825 25.7909 16.825 25.597 18.0531C25.5323 18.4086 26.7605 22.7394 28.2795 27.6843C29.7985 32.6615 31.1236 36.9277 31.1882 37.1862C31.4145 37.9296 24.9829 31.1748 22.6559 28.2014C20.5228 25.5189 19.6179 24.9695 18.7776 25.9714C18.5837 26.2299 18.1958 27.652 17.9049 29.1387C17.6141 30.6254 17.3555 31.9182 17.2909 31.9828C17.2262 32.0151 13.6065 30.8839 9.24335 29.4296C2.74715 27.2642 1.19582 26.8763 0.678707 27.1672C0.290875 27.3611 0 27.8136 0 28.1368C0 28.4923 1.74525 32.0151 3.87833 35.9258C6.01141 39.8364 7.75666 43.1653 7.75666 43.2946C7.75666 43.4562 6.39924 44.3934 4.71863 45.3953C1.61597 47.2375 0.807985 48.1748 1.64829 48.9828C1.90684 49.209 3.84601 50.114 5.97909 50.922C10.2776 52.6349 15.578 55.1881 16.8061 56.19L17.5818 56.8364L15.7719 57.9999C13.5418 59.3896 9.95438 60.6501 7.11027 60.941C5.94677 61.0703 4.81559 61.3288 4.62168 61.4904C3.39354 62.4923 4.91255 64.0113 9.46959 66.306C14.6407 68.9239 20.9753 70.4429 24.9183 70.0227L26.8251 69.8288V71.1539C26.8251 73.2547 27.2453 73.7071 29.0875 73.7071C32.1255 73.7071 35.3897 71.9619 39.0418 68.4068L41.0456 66.4676V75.0969C41.0456 80.4619 41.1749 84.017 41.3688 84.4049C41.7567 85.0836 42.9848 85.2129 43.5666 84.6311C43.8574 84.3402 43.9544 81.8516 43.9544 75.3554V66.4999L45.9905 68.4068C49.7396 72.0265 52.9069 73.7071 55.9126 73.7071C57.7548 73.7071 58.1749 73.2547 58.1749 71.1539V69.8288L60.0818 70.0227C64.0247 70.4429 70.2624 68.9562 75.3042 66.4353C81.6388 63.2357 82.5114 61.4581 78.0514 60.9733C74.4962 60.5531 70.327 59.0341 68.2263 57.3212L67.4506 56.6748L68.4848 55.9638C69.8745 54.9619 76.8879 51.6653 79.8289 50.5988C84.8061 48.8535 84.9031 48.2071 80.4753 45.4923C78.7947 44.4904 77.3727 43.5208 77.308 43.3592C77.2757 43.1976 78.9563 39.8687 81.1217 35.9581C83.2548 32.0474 85 28.5569 85 28.1691C85 27.8136 84.7092 27.3611 84.3213 27.1672C83.8042 26.8763 82.2529 27.2642 75.7567 29.4296C71.3936 30.8839 67.7738 32.0151 67.7092 31.9828C67.6445 31.9182 67.386 30.6254 67.0951 29.1387C66.8042 27.652 66.4164 26.2299 66.2225 25.9714C65.3822 24.9695 64.4772 25.5189 62.3441 28.2014C61.213 29.6558 58.789 32.4029 56.9791 34.2775C54.2966 37.0246 53.7149 37.4771 53.9411 36.7014C54.1027 36.152 55.3955 31.9182 56.8498 27.2318C58.3042 22.5455 59.4677 18.4086 59.4031 18.0531C59.2091 16.825 58.1749 16.825 55.2662 17.9885C53.7795 18.6026 52.519 19.0873 52.4544 19.0873C52.3898 19.0873 52.3574 16.825 52.3574 14.0778V9.06834L51.5494 8.6805C50.8384 8.35731 50.5475 8.42195 49.2548 9.32689C48.4791 9.90865 47.7034 10.3611 47.5742 10.3611C47.4449 10.3611 46.5723 8.19572 45.6027 5.57784C44.6654 2.95997 43.7282 0.632973 43.5342 0.406738C42.9848 -0.304291 41.7567 -0.0457382 41.2719 0.891525ZM43.9544 9.29457C45.3441 13.0759 45.9905 14.2394 46.6692 14.2394C46.8631 14.2394 47.5742 13.8839 48.2529 13.4315L49.4487 12.5912V16.9543C49.4487 20.7356 49.5133 21.382 50.0628 22.0284L50.6768 22.8041L52.7129 22.0284C56.0742 20.8003 55.9449 20.8003 55.5894 21.8668C55.3955 22.3839 53.9734 26.941 52.3898 32.0151C49.3194 41.8402 49.2225 42.3573 51.0323 42.3573C52.7129 42.3573 57.2053 38.6083 61.4069 33.6634C62.9259 31.8858 64.251 30.4315 64.3479 30.4315C64.4449 30.3991 64.7034 31.4334 64.9297 32.6615C65.2206 34.2128 65.5114 35.0208 65.9316 35.2471C66.3517 35.4733 68.2263 34.9562 73.2358 33.3079C76.9525 32.0474 80.0875 31.0778 80.2168 31.1102C80.346 31.1748 78.924 34.0189 77.0495 37.4448C75.1749 40.8706 73.6882 43.9086 73.7529 44.2318C73.8175 44.5227 74.8841 45.3953 76.1122 46.1387C77.3727 46.9144 78.4069 47.6577 78.4715 47.8193C78.5362 47.9809 78.019 48.3041 77.3403 48.498C76.6616 48.7242 74.0761 49.8877 71.5875 51.1159C66.9981 53.3459 64.1863 55.2528 63.7985 56.4163C63.346 57.7737 68.5495 61.4258 73.0095 62.8801L74.7871 63.4619L73.1711 64.2699C69.1312 66.3383 63.9924 67.4372 60.1141 67.114C58.789 67.017 57.3993 66.8554 57.0114 66.7262C55.9126 66.4353 55.2662 67.3725 55.2662 69.2471C55.2662 70.863 55.2662 70.863 54.3936 70.6368C52.6483 70.2166 49.9335 68.3421 47.2833 65.6919C45.7966 64.2052 44.6008 62.8801 44.6008 62.7509C44.6008 62.5893 45.3764 61.8782 46.346 61.1349L48.0913 59.7775L51.7434 60.4239C55.751 61.1026 56.559 60.9733 56.559 59.6805C56.559 58.5817 55.9126 58.1938 53.327 57.806C52.0666 57.6121 51.1293 57.3535 51.2909 57.1919C51.4202 57.0627 54.038 54.9619 57.0437 52.5703L62.538 48.1748H65.673C68.4525 48.1748 68.8727 48.1102 69.1635 47.5607C69.3251 47.2052 69.4867 46.7851 69.4867 46.5912C69.4867 45.9125 68.4202 45.2661 67.3213 45.2661H66.1578L69.0342 42.9714C72.3308 40.3535 72.751 39.7394 71.9107 38.8022C71.5875 38.4467 71.135 38.1558 70.9411 38.1558C70.7149 38.1558 67.289 40.7737 63.3137 43.941C59.3384 47.1406 56.0742 49.6938 56.0418 49.6938C56.0095 49.6615 56.1711 48.595 56.3327 47.3022C56.6882 44.8136 56.4297 43.9733 55.2662 43.9733C54.2966 43.9733 53.9734 44.7813 53.2947 48.7242C52.9069 50.825 52.5837 52.5379 52.5837 52.5703C52.5513 52.5703 50.6768 54.0569 48.4145 55.8668C46.1521 57.6767 44.2453 59.1634 44.116 59.1634C44.019 59.1634 43.9544 54.6387 43.9544 49.0798V38.9961L46.7015 36.1843C49.6103 33.2432 50.1274 32.0798 48.8346 31.3687C47.9297 30.8839 47.962 30.8839 45.8612 32.8877L43.9544 34.6976V27.1995C43.9544 22.6425 43.8251 19.4429 43.6312 19.055C43.4373 18.6995 42.9525 18.441 42.5 18.441C41.3365 18.441 41.0456 19.3459 41.0456 23.0303V26.3269L39.1711 24.4847C37.2966 22.6102 36.6502 22.3193 35.9392 23.0303C35.0989 23.8706 35.5837 24.7756 38.2985 27.4904L41.0456 30.2375V44.7166C41.0456 52.6995 40.9164 59.1634 40.7871 59.0988C40.6578 59.0341 38.6863 57.5474 36.4563 55.7699L32.4164 52.5379L31.7377 48.7242C31.0589 44.8136 30.7034 43.9733 29.7339 43.9733C28.5704 43.9733 28.3118 44.8136 28.6673 47.3022C28.8289 48.595 28.9905 49.6615 28.9582 49.6938C28.9259 49.6938 25.6616 47.1406 21.6863 43.941C17.711 40.7737 14.2852 38.1558 14.0589 38.1558C13.865 38.1558 13.4126 38.4467 13.0894 38.8022C12.2491 39.7394 12.6692 40.3535 15.9658 42.9714L18.8422 45.2661H17.6787C16.5799 45.2661 15.5133 45.9125 15.5133 46.5912C15.5133 46.7851 15.6749 47.2052 15.8365 47.5607C16.1274 48.1102 16.5475 48.1748 19.327 48.1748H22.462L27.9563 52.5703C30.9943 54.9619 33.5799 57.0627 33.7091 57.1919C33.8707 57.3535 32.9335 57.6121 31.673 57.806C29.0875 58.1938 28.4411 58.5817 28.4411 59.6805C28.4411 60.9733 29.2491 61.1026 33.2567 60.4239L36.9088 59.7775L38.654 61.1349C39.6236 61.8782 40.3993 62.6216 40.3993 62.7832C40.3993 62.9448 39.1065 64.3668 37.5228 65.9182C35.5837 67.8573 33.9677 69.1178 32.6103 69.7965C29.8954 71.1539 29.7339 71.1216 29.7339 69.2147C29.7339 67.3725 29.0551 66.4353 27.9886 66.7262C23.7871 67.8573 16.8061 66.8231 11.8289 64.2699L10.2129 63.4619L11.9905 62.8801C16.4829 61.4258 21.654 57.7737 21.2015 56.3839C21.1046 55.9961 20.1673 55.0912 19.1331 54.3155C17.2909 52.9581 9.9867 49.2414 7.69202 48.498C6.20533 48.0455 6.14069 47.69 7.53042 47.0113C9.56654 45.9771 11.3118 44.5874 11.3118 44.0379C11.2795 43.7471 9.76046 40.709 7.91825 37.3478C6.07605 33.9543 4.65399 31.1748 4.78327 31.1102C4.91255 31.0778 8.04753 32.0474 11.7643 33.3079C16.7738 34.9562 18.6483 35.4733 19.0684 35.2471C19.4886 35.0208 19.7795 34.2128 20.0704 32.6615C20.2966 31.401 20.5551 30.4315 20.6844 30.4638C20.8137 30.5284 21.8156 31.6596 22.9468 32.9847C27.3745 38.1881 32.2548 42.3573 33.9677 42.3573C35.7776 42.3573 35.7129 41.8725 32.3194 31.0778C29.8631 23.2242 29.2814 20.9942 29.7015 21.1235C29.9924 21.2204 31.1236 21.6083 32.2224 22.0284C34.1939 22.7394 34.2586 22.7394 34.905 22.1577C35.4867 21.6083 35.5513 21.1881 35.5513 17.0835V12.5912L36.7472 13.4315C37.4259 13.8839 38.1369 14.2394 38.3308 14.2394C39.0095 14.2394 39.6882 13.0759 41.0456 9.29457C41.8213 7.22613 42.4677 5.51321 42.5 5.51321C42.5323 5.51321 43.1787 7.22613 43.9544 9.29457Z' fill='black'/>");
  var ICO_COOL = maskUriFill('0 0 57 86', "<path d='M2.16617 2.93497C0.56617 5.06831 0.0328369 9.20164 0.0328369 17.6016V29.335H28.0328H56.0328V17.6016C56.0328 -0.531693 56.9662 0.00164223 28.0328 0.00164223C4.96617 0.00164223 4.16617 0.134975 2.16617 2.93497ZM15.3662 17.335C15.3662 20.6683 14.6995 22.135 13.0995 22.4016C11.0995 22.8016 10.6995 21.8683 10.6995 17.335C10.6995 12.8016 11.0995 11.8683 13.0995 12.2683C14.6995 12.535 15.3662 14.0016 15.3662 17.335Z' fill='black'/> <path d='M0.0328185 57.0683C0.0328185 87.6016 -2.10051 85.335 28.0328 85.335C58.1662 85.335 56.0328 87.6016 56.0328 57.0683V34.6683H28.0328H0.0328185V57.0683ZM15.7662 47.0683C16.1662 51.335 15.7662 52.0016 13.4995 52.0016C11.0995 52.0016 10.6995 51.2016 10.6995 46.535C10.6995 42.135 11.0995 41.2016 13.0995 41.6016C14.6995 41.8683 15.4995 43.4683 15.7662 47.0683Z' fill='black'/>");
  var ICO_FRZ = maskUriFill('0 0 77 86', "<path d='M34.4067 5.60001V11.0667L31.34 8.26667L28.2733 5.33334L25.34 8.40001L22.4067 11.4667L28.4067 17.3333C33.6067 22.5333 34.4067 23.8667 34.4067 28.9333C34.4067 32.1333 34.0067 34.6667 33.34 34.6667C32.8067 34.6667 30.2733 33.2 27.6067 31.4667C23.74 28.8 22.54 26.9333 21.2067 20.8C20.2733 16.6667 19.34 13.3333 19.0733 13.3333C18.8067 13.3333 16.94 14 15.0733 14.6667C12.14 15.7333 11.6067 16.6667 12.14 19.4667C12.4067 21.2 12.4067 22.5333 11.8733 22.4C3.87332 18.1333 3.73999 18.1333 1.73999 20.8C-0.92668 24.4 -0.793346 25.0667 4.00665 28L8.27332 30.5333L4.67332 31.8667C1.47332 33.0667 1.33999 33.6 2.53999 37.0667L3.87332 40.9333L11.0733 38.9333C17.8733 37.0667 18.8067 37.0667 23.74 39.3333C26.6733 40.6667 29.0733 42.1333 29.0733 42.6667C29.0733 43.2 26.6733 44.6667 23.74 46C18.8067 48.2667 17.8733 48.2667 11.0733 46.4L3.87332 44.4L2.53999 48.2667C1.33999 51.7333 1.47332 52.2667 4.67332 53.4667L8.27332 54.8L4.00665 57.3333C-0.793346 60.2667 -0.92668 60.9333 1.73999 64.5333C3.73999 67.2 3.87332 67.2 11.8733 62.9333C12.4067 62.8 12.4067 64.1333 12.14 65.8667C11.6067 68.6667 12.14 69.6 15.0733 70.6667C16.94 71.3333 18.8067 72 19.0733 72C19.34 72 20.2733 68.6667 21.2067 64.5333C22.54 58.4 23.74 56.5333 27.6067 53.8667C30.2733 52.1333 32.8067 50.6667 33.34 50.6667C34.0067 50.6667 34.4067 53.2 34.4067 56.4C34.4067 61.4667 33.6067 62.8 28.4067 68L22.4067 73.8667L25.34 76.9333L28.2733 80L31.34 77.0667L34.4067 74.2667V79.7333C34.4067 85.0667 34.54 85.3333 38.4067 85.3333C42.2733 85.3333 42.4067 85.0667 42.4067 79.7333V74.2667L45.4733 77.0667L48.54 80L51.4733 76.9333L54.4067 73.8667L48.4067 68C43.2067 62.8 42.4067 61.4667 42.4067 56.4C42.4067 53.2 42.8067 50.6667 43.4733 50.6667C44.0067 50.6667 46.54 52.1333 49.2067 53.8667C53.0733 56.5333 54.2733 58.4 55.6067 64.5333C56.54 68.6667 57.4733 72 57.74 72C58.0067 72 59.8733 71.3333 61.74 70.6667C64.6733 69.6 65.2067 68.6667 64.6733 65.8667C64.4067 64.1333 64.4067 62.8 64.94 62.9333C72.94 67.2 73.0733 67.2 75.0733 64.5333C77.74 60.9333 77.6067 60.2667 72.8067 57.3333L68.54 54.8L72.14 53.4667C75.34 52.2667 75.4733 51.7333 74.2733 48.2667L72.94 44.4L65.74 46.4C58.94 48.2667 58.0067 48.2667 53.0733 46C50.14 44.6667 47.74 43.2 47.74 42.6667C47.74 42.1333 50.14 40.6667 53.0733 39.3333C58.0067 37.0667 58.94 37.0667 65.74 38.9333L72.94 40.9333L74.2733 37.0667C75.4733 33.6 75.34 33.0667 72.14 31.8667L68.54 30.5333L72.8067 28C77.6067 25.0667 77.74 24.4 75.0733 20.8C73.0733 18.1333 72.94 18.1333 64.94 22.4C64.4067 22.5333 64.4067 21.2 64.6733 19.4667C65.2067 16.6667 64.6733 15.7333 61.74 14.6667C59.8733 14 58.0067 13.3333 57.74 13.3333C57.4733 13.3333 56.54 16.6667 55.6067 20.8C54.2733 26.9333 53.0733 28.8 49.2067 31.4667C46.54 33.2 44.0067 34.6667 43.4733 34.6667C42.8067 34.6667 42.4067 32.1333 42.4067 28.9333C42.4067 23.8667 43.2067 22.5333 48.4067 17.3333L54.4067 11.4667L51.4733 8.40001L48.54 5.33334L45.4733 8.26667L42.4067 11.0667V5.60001C42.4067 0.26667 42.2733 7.62939e-06 38.4067 7.62939e-06C34.54 7.62939e-06 34.4067 0.26667 34.4067 5.60001Z' fill='black'/>");
  var ICO_TYPE = maskUriFill('0 0 86 85', "<path d='M41.0344 0.641449C39.9855 1.29248 4.68547 36.5926 2.08136 39.5584C1.39417 40.3541 0.634637 41.3668 0.381461 41.8008C-0.161061 42.8858 -0.124893 45.7431 0.489965 46.9005C1.14099 48.1302 37.0921 83.9728 38.2495 84.5877C39.4069 85.1664 42.011 85.1302 43.1322 84.5153C44.4704 83.8281 83.8213 44.9112 84.5447 43.573C85.0872 42.5603 85.1595 40.6796 85.1595 23.4635C85.1595 5.63266 85.1234 4.40294 84.4723 3.10088C84.1106 2.37753 83.2788 1.40099 82.6639 0.930794L81.5427 0.135101L61.8311 0.0265961C43.0598 -0.0457458 42.0833 -0.00957489 41.0344 0.641449ZM69.2817 12.5769C73.3687 14.4215 74.1644 19.5212 70.837 22.5232C68.3052 24.8379 64.7969 24.6209 62.4459 22.053C60.2397 19.5936 60.3482 15.9767 62.6991 13.7705C64.6884 11.8897 66.8585 11.4919 69.2817 12.5769Z' fill='black'/>");
  var ICO_ARR = maskUriFill('0 0 73 85', "<path d='M34.3426 0.406536C33.4043 0.739468 29.6211 4.34112 17.1212 16.8107C6.34651 27.5551 0.928896 33.1846 0.535438 34.0018C-1.25026 37.8456 1.65528 42.3249 5.92279 42.3249C8.4046 42.3249 9.61524 41.3564 19.0885 31.8529C25.2022 25.6786 28.4104 22.2283 29.1671 21.0177L30.2264 19.2017V49.1045C30.2264 69.6249 30.3172 79.4008 30.5593 80.2785C31.2252 82.9116 33.7978 84.9697 36.4309 85C38.035 85 40.0931 83.9407 41.2432 82.4879L42.1814 81.3076L42.2722 50.1033L42.3328 18.9293L43.4224 20.715C44.8146 23.0758 62.5202 40.9327 64.2756 41.7499C64.9415 42.0526 66.0916 42.3249 66.8482 42.3249C71.2368 42.3249 74.1423 37.9061 72.3264 34.0018C71.5395 32.3069 40.5471 1.28425 38.8522 0.527599C37.3994 -0.138248 35.9467 -0.168514 34.3426 0.406536Z' fill='black'/>");
  css.textContent += [
    // сетка разделов и сами плашки — пропорции (высота/отступы) сняты напрямую с макета Figma
    OS + '.bz-types{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:18px !important}',
    OS + '.bz-types a{flex:none !important;min-height:97px !important;padding:0 20px 0 64px !important;justify-content:flex-start !important;border:0 !important;border-radius:40px !important;box-shadow:none !important;font-size:30px !important;font-family:' + FONT_B + ' !important;letter-spacing:.03em !important;text-transform:none !important}',
    // у каждого раздела — свой горизонтальный градиент, но залит он не весь сразу: слева направо, пропорционально
    // проценту сборки (--p, 0%..100%, считается в paintTypeState); не начатый раздел — ровно серый (--p не задан = 0%)
    // серый «нетронутого» остатка — фиксированный тёмный (не зависит от темы), чтобы белый текст/иконка
    // всегда читались, даже в светлой теме, где обычный серый (--bz-trk) светлый
    OS + '.bz-types a.t-dry{background:linear-gradient(90deg,#710101 0,#FF1E00 var(--p,0%),#2f3038 var(--p,0%),#2f3038 100%) !important}',
    OS + '.bz-types a.t-cool{background:linear-gradient(90deg,#14248D 0,#1F98D4 var(--p,0%),#2f3038 var(--p,0%),#2f3038 100%) !important}',
    OS + '.bz-types a.t-frz{background:linear-gradient(90deg,#34026B 0,#4A00C9 var(--p,0%),#2f3038 var(--p,0%),#2f3038 100%) !important}',
    OS + '.bz-types a.t-none{background:linear-gradient(90deg,#BA1C00 0,#F89F79 var(--p,0%),#2f3038 var(--p,0%),#2f3038 100%) !important}',
    OS + '.bz-types a:active{filter:brightness(.92) !important}',
    // название раздела — всегда белое (в светлой теме обычный текст тёмный, на цветном фоне было бы нечитаемо)
    OS + '.bz-types a{color:#fff !important}',
    // иконка раздела — белая, своя форма под каждый раздел; размер — как у шрифта раздела (30px)
    OS + '.bz-types a::before{left:20px !important;width:30px !important;height:30px !important;margin-top:-15px !important;background:#fff !important}',
    OS + '.bz-types a.t-dry::before{--ic:' + ICO_DRY + '}',
    OS + '.bz-types a.t-cool::before{--ic:' + ICO_COOL + '}',
    OS + '.bz-types a.t-frz::before{--ic:' + ICO_FRZ + '}',
    OS + '.bz-types a.t-none::before{--ic:' + ICO_TYPE + '}',
    // счётчик «надо | собрано» — просто цифры и символ в углу плашки, без фона и рамки; при полной сборке
    // остаётся таким же белым, без галочки и без зелёного цвета (их отличает только сам прогресс-фон раздела)
    OS + '.bz-types a > .bz-cmp,' + OS + '.bz-types a > .bz-prog{position:absolute !important;top:16px !important;right:22px !important;left:auto !important;display:block !important;background:transparent !important;border:0 !important;box-shadow:none !important;padding:0 !important;font-size:18px !important;font-weight:700 !important;font-family:' + FONT_B + ' !important;letter-spacing:.02em !important;color:#fff !important;text-transform:none !important}',
    OS + '.bz-types a > .bz-cmp::before{content:none !important}',
    // стрелка рядом с датой (вместо NEW/ACCEPTING и т.п.): зелёная вверх — свежий, оранжевая вниз — старый/завершённый
    OS + '.bz-arr{display:inline-flex !important;align-items:center !important}',
    OS + '.bz-arr i{display:block !important;width:24px !important;height:24px !important;flex:none !important;background:rgb(var(--ac)) !important;-webkit-mask:' + ICO_ARR + ' center/contain no-repeat !important;mask:' + ICO_ARR + ' center/contain no-repeat !important}',
    OS + '.bz-arr.bz-arr-down i{transform:rotate(180deg) !important}',
    // дата + стрелка теперь в правом верхнем углу карточки (рядом с названием магазина), а не под номером; подняты на 20px
    OS + '.bz-dtop{align-items:center !important}',
    OS + '.bz-ddate{flex:none !important;position:relative !important;top:-20px !important;color:' + P.mu + ' !important;font-family:' + FONT_B + ' !important;letter-spacing:.03em !important;font-size:24px !important}',
    // убрана оранжевая полоса слева у карточки магазина — вместо неё узкая полоса сплошным цветом текста
    // темы (белая в тёмной теме, тёмная — в светлой, т.к. P.tx инвертируется вместе с темой)
    OS + '.bz-doc::before{display:none !important}',
    OS + '.bz-doc{border-left:8px solid ' + P.tx + ' !important}',
    // счётчик «Собрать магазинов:» — без оранжевой заливки, как обычная карточка
    OS + '.bz-listh.bz-act{background:' + P.s1 + ' !important;box-shadow:0 14px 30px -20px rgba(20,20,30,.35) !important;color:' + P.mu + ' !important}',
    OS + '.bz-listh.bz-act b{color:' + P.tx + ' !important}',
    // border-radius:40px везде на этой странице, включая поисковик
    OS + 'input.bz-search{border-radius:40px !important}',
    // шрифты по шаблону: Audiowide — название магазина, Bruno Ace — числа и подписи
    OS + '.bz-dshop{font-family:' + FONT_A + ' !important;font-weight:400 !important;letter-spacing:.01em !important}',
    OS + '.bz-dmeta,' + OS + '.bz-dmeta b,' + OS + '.bz-dmeta a{font-family:' + FONT_B + ' !important;letter-spacing:.03em !important}',
    OS + '.bz-listh,' + OS + '.bz-listh b,' + OS + 'input.bz-search{font-family:' + FONT_B + ' !important;letter-spacing:.03em !important}',
    OS + '.bz-listh b{font-size:96px !important}',
    OS + '.bz-listh{font-size:28px !important}',
    // кнопка «ТЕРМИНАЛ» внизу списка — вместо оранжевой заливки обычный светлый/нейтральный вид, как у «НАЗАД»/«В НАЧАЛО»
    OS + '.bz-nav.bz-term{background:' + P.s2 + ' !important;color:' + P.tx + ' !important;text-shadow:none !important;box-shadow:0 12px 20px -14px rgba(0,0,0,.6) !important}'
  ].join('');
  // v3.110: старая тема на странице выбора заказа — счётчик «надо | собрано» в разделах как в новой теме (просто цифры
  // в правом верхнем углу кнопки, без фона и обводки) и плитки «Собрать магазинов» / «Всего магазинов в сборке»: цифры на 15 % крупнее, высота по содержимому
  var OO = 'html[data-bz^=dash][data-bz-skin=old][data-bz-pg=order_select] ';
  css.textContent += [
    OO + '.bz-types a > .bz-cmp,' + OO + '.bz-types a > .bz-prog{position:absolute !important;top:9px !important;right:18px !important;left:auto !important;display:block !important;background:transparent !important;border:0 !important;box-shadow:none !important;padding:0 !important;font-size:18px !important;font-weight:700 !important;letter-spacing:.02em !important;color:' + P.tx + ' !important;text-transform:none !important;text-shadow:none !important}',
    OO + '.bz-types a > .bz-cmp::before,' + OO + '.bz-types a > .bz-prog::before{content:none !important}',
    OO + '.bz-listh:not(.bz-listh1){height:172px !important}',
    OO + '.bz-listh:not(.bz-listh1) b{font-size:78px !important;margin-top:4px !important}'
  ].join('');
  // ---------- v3.123: старая тема в стиле сайта BEREZKA (дашборд) ----------
  // Блоки — стекло с тонкой светлой кромкой (как карточки сайта), фон — тёмный с бирюзовым свечением сверху, шрифт Onest, цифры — табличные.
  // Только тёмная расцветка старой темы: светлая и новая тема не меняются.
  var GO = 'html[data-bz=dashdark][data-bz-skin=old]';
  var FONT_O = 'Onest,' + FF;
  var GOA = 'html[data-bz^=dash][data-bz-skin=old]';   // v3.124: правила списка магазинов — для обеих расцветок
  var GL = 'html[data-bz=dashlight][data-bz-skin=old]';
  css.textContent += [
    // v3.136: фон и цвета — как в ранней «Старой теме» (сплошные поверхности палитры, без стекла, свечения, рамок и бликов) в обеих расцветках
    // палитра: поверхности полупрозрачные (сквозь них видно свечение фона), линии — белые 8 %
    // v3.125: шрифт — как в светлой теме (системный), Onest убран
    // v3.124: список товаров — прежний шрифт; под «Остатком» в карточке — без пояснения «склад X − накл. Y»
    GO + ' table.bz-tbl :is(td,th,b,span,div,a){font-family:' + FF + ' !important}',
    'html[data-bz^=dash] .bz-rsub{display:none !important}',
    GL + '[data-bz-pg=order_select] .bz-listh.bz-act{background-image:none !important;background-color:#fff !important}',
    // v3.126: 1) несобранная часть раздела в светлой теме — тёмно-серая, чтобы белые надписи и иконки читались
    GL + '[data-bz-pg=order_select] .bz-types a.t-dry.t-dry{background:linear-gradient(90deg,#710101 0,#FF1E00 var(--p,0%),#4a4e5a var(--p,0%),#4a4e5a 100%) !important}',
    GL + '[data-bz-pg=order_select] .bz-types a.t-cool.t-cool{background:linear-gradient(90deg,#14248D 0,#1F98D4 var(--p,0%),#4a4e5a var(--p,0%),#4a4e5a 100%) !important}',
    GL + '[data-bz-pg=order_select] .bz-types a.t-frz.t-frz{background:linear-gradient(90deg,#34026B 0,#4A00C9 var(--p,0%),#4a4e5a var(--p,0%),#4a4e5a 100%) !important}',
    GL + '[data-bz-pg=order_select] .bz-types a.t-none.t-none{background:linear-gradient(90deg,#BA1C00 0,#F89F79 var(--p,0%),#4a4e5a var(--p,0%),#4a4e5a 100%) !important}',
    // 5) список товаров: светлые строки, цвет раздела — плавным градиентом по всей строке (фон рисуется на строке,
    // ячейки прозрачные — так градиент один на строку, а скругления ячеек сохраняются), тёмный шрифт; шапка таблицы светлая
    GL + ' table.bz-tbl tr.bz-r > td{background-color:transparent !important;background-image:none !important;color:#16171a !important}',
    GL + ' table.bz-tbl tr.bz-r{background:#ffffff}',
    GL + ' table.bz-tbl tr.bz-r > td:first-child{box-shadow:inset 7px 0 0 #c3c8d2 !important;color:#565a66 !important}',
    GL + ' table.bz-tbl tr.bz-r > td:nth-child(2) a{color:#16171a !important}',
    GL + ' table.bz-tbl tr.bz-r > td:nth-child(5),' + GL + ' table.bz-tbl tr.bz-r > td:nth-child(6){color:#565a66 !important}',
    GL + ' table.bz-tbl tr.bz-r > td:nth-child(2)[data-sec]::before{color:#565a66 !important}',
    GL + ' table.bz-tbl tr.bz-s-red{background:#fde5e3}',
    GL + ' table.bz-tbl tr.bz-s-amb{background:#fdefd9}',
    GL + ' table.bz-tbl tr.bz-s-grn{background:#e0f4e8}',
    GL + ' table.bz-tbl tr.bz-s-blu{background:#e0ecfb}',
    GL + ' tr.bz-h td,' + GL + ' tr.bz-h th{background:#ffffff !important;color:#565a66 !important}',
  ].concat(PORD.map(function (k) {
    var c = k === 'u' ? 'var(--bz-u,163,230,53)' : PAL[k].c;
    return GL + ' table.bz-tbl tr.bz-m-' + k + '{background:linear-gradient(90deg,rgba(' + c + ',.55) 0,rgba(' + c + ',.28) 45%,rgba(' + c + ',.08) 100%),#ffffff}';
  })).concat([
    // 4) полоска «Прогресс сборки» под верхним меню списка — убрана
    'html[data-bz^=dash] .bz-tiles > .bz-prog{display:none !important}',

    // --- список магазинов ---
    // 3) дата со стрелкой в углу карточки — как в новой теме (шрифт — этой темы); плашка статуса и дата в строке номера скрыты, как там же
    GOA + '[data-bz-pg=order_select] .bz-ddate{display:inline-flex !important;flex:none !important;position:relative !important;top:-14px !important;color:var(--bz-mu) !important;font-size:26px !important;font-weight:500 !important;gap:8px !important}',
    GOA + '[data-bz-pg=order_select] .bz-arr{display:inline-flex !important;align-items:center !important}',
    GOA + '[data-bz-pg=order_select] .bz-arr i{display:block !important;width:24px !important;height:24px !important;flex:none !important;background:rgb(var(--ac)) !important;-webkit-mask:' + ICO_ARR + ' center/contain no-repeat !important;mask:' + ICO_ARR + ' center/contain no-repeat !important}',
    GOA + '[data-bz-pg=order_select] .bz-arr.bz-arr-down i{transform:rotate(180deg) !important}',
    GOA + '[data-bz-pg=order_select] .bz-dtop{align-items:center !important}',
    GOA + '[data-bz-pg=order_select] .bz-badge,' + GOA + '[data-bz-pg=order_select] .bz-mdate{display:none !important}',
    // 4) иконки разделов — из новой темы, белые
    GOA + '[data-bz-pg=order_select] .bz-types a::before{-webkit-mask:none !important;mask:none !important;background:var(--icw) center/contain no-repeat !important}',
    GOA + '[data-bz-pg=order_select] .bz-types a.t-dry::before{--icw:' + whiteOf(ICO_DRY) + '}',
    GOA + '[data-bz-pg=order_select] .bz-types a.t-cool::before{--icw:' + whiteOf(ICO_COOL) + '}',
    GOA + '[data-bz-pg=order_select] .bz-types a.t-frz::before{--icw:' + whiteOf(ICO_FRZ) + '}',
    GOA + '[data-bz-pg=order_select] .bz-types a.t-none::before{--icw:' + whiteOf(ICO_TYPE) + '}',
    // 5) заливка разделов по проценту сборки — градиенты новой темы (v3.124: без прозрачности); несобранная часть — стекло
    GOA + '[data-bz-pg=order_select] .bz-types a{color:#fff !important;border:0 !important;box-shadow:none !important}',   // v3.124: без рамки — по краям не остаётся незакрашенной полоски
    GOA + '[data-bz-pg=order_select] .bz-types a.t-dry{background:linear-gradient(90deg,#710101 0,#FF1E00 var(--p,0%),rgba(255,255,255,.05) var(--p,0%),rgba(255,255,255,.05) 100%) !important}',
    GOA + '[data-bz-pg=order_select] .bz-types a.t-cool{background:linear-gradient(90deg,#14248D 0,#1F98D4 var(--p,0%),rgba(255,255,255,.05) var(--p,0%),rgba(255,255,255,.05) 100%) !important}',
    GOA + '[data-bz-pg=order_select] .bz-types a.t-frz{background:linear-gradient(90deg,#34026B 0,#4A00C9 var(--p,0%),rgba(255,255,255,.05) var(--p,0%),rgba(255,255,255,.05) 100%) !important}',
    GOA + '[data-bz-pg=order_select] .bz-types a.t-none{background:linear-gradient(90deg,#BA1C00 0,#F89F79 var(--p,0%),rgba(255,255,255,.05) var(--p,0%),rgba(255,255,255,.05) 100%) !important}',
    GOA + '[data-bz-pg=order_select] .bz-types a > .bz-cmp,' + GOA + '[data-bz-pg=order_select] .bz-types a > .bz-prog{color:#fff !important}',
    // 6) полоса слева у магазина — убрана (v3.126), рамка как у остальных блоков
    GOA + '[data-bz-pg=order_select] .bz-doc::before{display:none !important}',
    // v3.137: карточки магазинов рисуются независимо друг от друга (contain), без тяжёлой тени — прокрутка длинного списка легче
    // v3.138: без обрезки по скруглённым углам (overflow:hidden + радиус заставляет Firefox рисовать маску на каждый элемент карточки)
    'html[data-bz^=dash][data-bz-pg=order_select] .bz-docs > .bz-doc{overflow:visible !important;contain:layout}',
    // v3.135: плитки магазинов — как в 3.133 (полоса 3.134 убрана); фон страницы и цвет карточек магазинов — как в ранней «Старой теме»:
    // сплошной тёмный фон без свечения, карточка #1b1c21 без рамки и бликов, мягкая тень
    GO + '[data-bz-pg=order_select]{--bz-bg:#0f1013}',
    GO + '[data-bz-pg=order_select] body{background:#0f1013 !important}',
    GO + '[data-bz-pg=order_select] .bz-docs > .bz-doc.bz-doc{background:#1b1c21 !important;background-image:none !important;border:0 !important;box-shadow:none !important}',
    // 7) «Собрать магазинов» — обычный блок, без оранжевого
    GOA + '[data-bz-pg=order_select] .bz-listh.bz-act{background-color:var(--bz-s1) !important;background-image:none !important;box-shadow:0 14px 30px -20px rgba(20,20,30,.35) !important;color:var(--bz-mu) !important}',
    GOA + '[data-bz-pg=order_select] .bz-listh.bz-act b{color:var(--bz-tx) !important}',
    // цифры как на сайте: крупные, полужирные, плотные
    GOA + '[data-bz-pg=order_select] .bz-listh b{font-weight:600 !important;letter-spacing:-.02em !important}'
  ]).join('');
  // ---------- Страница сборки/скана товара (order) — кнопки «Скан» и «Добавить» вместо оранжевой заливки светлые ----------
  var OP = 'html[data-bz^=dash][data-bz-pg=order] ';
  css.textContent += [
    OP + 'table.bz-scanbox input[type=submit]{background:' + P.s2 + ' !important;color:' + P.tx + ' !important;border:2px solid ' + P.ln3 + ' !important;box-shadow:none !important}',
    OP + 'table.bz-addbox input[type=submit]{background:' + P.s2 + ' !important;color:' + P.tx + ' !important;border:2px solid ' + P.ln3 + ' !important;box-shadow:none !important}'
  ].join('');
  // ---------- Страница терминала (меню разделов) — без оранжевой полосы/подсветки слева у пунктов ----------
  var OT = 'html[data-bz^=dash][data-bz-pg=terminal] ';
  css.textContent += [
    OT + 'input:not(.bz).bz-menu[type=button],' + OT + 'input:not(.bz).bz-menu[type=submit],' + OT + 'button:not(.bz).bz-menu{box-shadow:0 14px 30px -20px rgba(20,20,30,.4) !important}'
  ].join('');
  function whenRoot(fn) {
    if (document.documentElement) { fn(); return; }
    var mo = new MutationObserver(function () { if (document.documentElement) { mo.disconnect(); fn(); } });
    mo.observe(document, { childList: true });
  }
  var cssv = document.createElement('style');
  cssv.id = 'bz-vars';
  cssv.textContent = ':root{' + Object.keys(PALS.dark).map(function (k) { return '--bz-' + k + ':' + PALS.dark[k] + ';'; }).join('') + '}' +
    'html[data-bz=dashdark]{' + Object.keys(PALS.dashdark).map(function (k) { return '--bz-' + k + ':' + PALS.dashdark[k] + ';'; }).join('') + 'color-scheme:dark}' +
    'html[data-bz=dashlight]{' + Object.keys(PALS.dashlight).map(function (k) { return '--bz-' + k + ':' + PALS.dashlight[k] + ';'; }).join('') + 'color-scheme:light}' +
    // v3.126: в светлой теме список товаров — светлый (раньше был тёмный, как в тёмной теме)
    // пока скрипт не оформил страницу, прячем текст сайта (фон тёмный сразу): так не мелькает старый вид
    'html[data-bz]{background:var(--bz-bg) !important}' +
    'html[data-bz-hold] body{visibility:hidden !important}';
  whenRoot(function () {
    if (!st.dark) { return; }   // режим «☾ выключен»: страница сайта остаётся ровно такой, как без скрипта
    var hd = document.head || document.documentElement;
    hd.appendChild(cssv); hd.appendChild(css); css.disabled = !st.dark;
    // шрифты шаблона Figma для страницы order_select (Audiowide — название магазина, Bruno Ace — всё остальное)
    if (onShopsPage() && !document.getElementById('bz-fonts')) {
      var fl = document.createElement('link'); fl.id = 'bz-fonts'; fl.rel = 'stylesheet';
      fl.href = 'https://fonts.googleapis.com/css2?family=Audiowide&family=Bruno+Ace&display=swap';
      hd.appendChild(fl);
    }
    document.documentElement.setAttribute('data-bz', st.theme);
    document.documentElement.setAttribute('data-bz-skin', st.skin);
    try { document.documentElement.setAttribute('data-bz-pg', new URL(location.href).searchParams.get('page') || ''); } catch (e) { }
    if (!document.getElementById('bz-bar')) {
      document.documentElement.setAttribute('data-bz-hold', '1');
      tmo(unhold, 5000);
    }
  });
  // Если на странице есть ранний стиль-страховка (Stylus, см. страницу установки), он прячет body до метки data-bz-ready: ставим её, как только страница готова.
  function unhold() {
    try {
      var h = document.documentElement; h.removeAttribute('data-bz-hold');
      if (document.body && getComputedStyle(document.body).visibility === 'hidden') { h.setAttribute('data-bz-ready', '1'); }
    } catch (e) {}
  }
  wl('pageshow', unhold);
  function themeColor() {
    var m = document.querySelector('meta[name=theme-color]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; (document.head || document.documentElement).appendChild(m); }
    m.content = st.dark ? PALS[st.theme].bar : '#ffffff';
  }

  // ---------- Вспомогательное ----------
  // Товары на вес: 45 g, 45G, 45g, 1.5 kg, 250 гр, 2 кг и т.п.
  var WRE = /(?:^|[^\p{L}\d])\d+(?:[.,]\d+)?\s*(?:kg|gr|g|кг|гр|г)(?![\p{L}\d])/iu;
  // Напитки: 330 ml, 1.5 L, 0,5л, bot., can., бут. и т.п.
  var VRE = /(?:^|[^\p{L}\d])\d+(?:[.,]\d+)?\s*(?:ml|cl|dl|ltr|lt|l|мл|л)(?![\p{L}\d])/iu;
  // «kg» отдельным словом в конце названия: BANANAS KG, Kg, (кг)
  var WEND = /(?:^|[^\p{L}\d])(?:kg|кг)\)?\.?\s*$/iu;
  // Вино: слово WINE и объём (L, ml и т.п.) — фиолетовая подсветка.
  var WINE = /(?:^|[^\p{L}])(?:wine|вино)(?![\p{L}])/iu;
  var BRE = /(?:^|[^\p{L}])(?:bot|btl|bottle|can|бут|бутылка|банка)\.?(?![\p{L}])/iu;
  // Возвращает класс подсветки: bz-w (на вес), bz-v (напитки) или пустую строку. Если есть оба признака, берётся тот, что в названии раньше.
  function hlKind(t) {
    try {
      if (WINE.test(t) && (VRE.test(t) || BRE.test(t))) { return 'bz-p'; }
      var w = WRE.exec(t), w2 = WEND.exec(t), v = VRE.exec(t), b = BRE.exec(t);
      if (w2 && (!w || w2.index < w.index)) { w = w2; }
      var vi = v ? v.index : (b ? b.index : -1);
      if (b && v) { vi = Math.min(v.index, b.index); }
      var wi = w ? w.index : -1;
      if (wi < 0 && vi < 0) { return ''; }
      if (wi < 0) { return 'bz-v'; }
      if (vi < 0) { return 'bz-w'; }
      return wi <= vi ? 'bz-w' : 'bz-v';
    } catch (e) { return ''; }
  }
  function tx(x) { return x.textContent.trim().replace(/\s+/g, ' '); }
  function isProd(tr) {
    var td = tr.children;
    // tr.id (код товара) — обязателен: новый формат строк раскладки по местам хранения
    // («Пм./Ряд/Стелаж/Полка/Срок годности/Остаток») тоже имеет 5-6 ячеек с цифрой в первой,
    // но у таких строк нет id — без этой проверки они ложно считались товаром (v3.90 баг).
    return !!tr.id && (td.length === 5 || td.length === 6) && /^\d+$/.test(tx(td[0])) && !tr.querySelector('table') && !tr.closest('table.bz-docsrc');
  }
  // Intl.Collator создаётся только при первой сортировке (его создание заметно тормозит загрузку каждой страницы)
  var coll = { c: null, compare: function (a, b) { return (coll.c || (coll.c = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' }))).compare(a, b); } };
  var D = { div: 'block', span: 'inline', button: 'inline-flex' };
  function mk(tag, css2, text) {
    var e = document.createElement(tag);
    e.style.cssText = 'all:initial;display:' + (D[tag] || 'block') + ';box-sizing:border-box;margin:0;font:inherit;color:inherit;' + (css2 || '');
    if (text !== undefined) { e.textContent = text; }
    return e;
  }
  function btn(label) {
    var b = mk('button', 'align-items:center;justify-content:center;font:inherit;font-weight:600;min-height:2.6em;padding:0 1em;border-radius:.8em;cursor:pointer;white-space:nowrap;flex:none;border:1px solid ' + P.line + ';background:' + P.s2 + ';color:' + P.tx + ';-webkit-tap-highlight-color:transparent;', label);
    b.type = 'button';
    b.className = 'bz';
    return b;
  }
  function clean(u) {
    var url = new URL(u, location.href);
    ['action', 'barcode', 'code_next', 'code', 'count'].forEach(function (p) { url.searchParams.delete(p); });
    return url;
  }
  function hueClass(rgb) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(rgb || '');
    if (!m) { return ''; }
    var r = +m[1] / 255, g = +m[2] / 255, b = +m[3] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (d < 0.08) { return ''; }
    var h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    if (h < 20 || h >= 340) { return 'bz-s-red'; }
    if (h < 70) { return 'bz-s-amb'; }
    if (h < 170) { return 'bz-s-grn'; }
    if (h < 270) { return 'bz-s-blu'; }
    return '';
  }

  // ---------- Значки ----------
  var ICO = {
    up: '<path d="M6 14.5l6-6 6 6"/>',
    down: '<path d="M6 9.5l6 6 6-6"/>',
    edit: '<path d="M4 20l1-4.2L16.6 4.2a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.2 19z"/><path d="M14.5 6.3l3.2 3.2"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5v4.6h-4.6"/>',
    moon: '<path d="M20.2 14.2A8.2 8.2 0 0 1 9.8 3.8a8.2 8.2 0 1 0 10.4 10.4z"/>',
    sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/>',
    theme: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
    sort: '<path d="M3 16l4 4 4-4M7 20V4M11 4h10M11 8h7M11 12h4"/>',
    back: '<path d="M19 12H5M11 5l-7 7 7 7"/>',
    brush: '<path d="M9.1 11.9l8.1-8.1a2.85 2.85 0 0 1 4 4l-8.1 8.1"/><path d="M7.1 14.9c-1.7 0-3 1.35-3 3 0 1.3-2.5 1.5-2 2 1.1 1.1 2.5 2 4 2 2.2 0 4-1.8 4-4a3 3 0 0 0-3-3z"/>',
    top: '<path d="M12 19.5v-14M6 11.5l6-6 6 6"/>',
    upload: '<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9"/><path d="M5 19.5h14"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.3V12l3.2 2.1"/>',
    drag: '<path d="M12 3.5v6M9.2 6.3L12 3.5l2.8 2.8M12 20.5v-6M9.2 17.7l2.8 2.8 2.8-2.8M4.5 12h15"/>'
  };
  function ico(name, size) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2.2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.style.cssText = 'display:block;width:' + (size || '1.35em') + ';height:' + (size || '1.35em') + ';flex:none;pointer-events:none;';
    s.innerHTML = ICO[name];
    return s;
  }
  function setIco(el, name, size) { el.textContent = ''; el.appendChild(ico(name, size)); }

  // ---------- Панель ----------
  var K = 1, bHist, bPub, bar, tools, chips, stats, statRow, last, bDark, bRef, bCol, bLang, fab, sbtn = {};
  var skeys = [['color', 'Раздел'], ['n', '№'], ['code', 'Код'], ['name', 'Название'], ['need', 'Надо'], ['have', 'Есть'], ['rest', 'Остаток']], bSort, sortOpen = false, sortInfo, bTheme, bSkin;
  var hasTable = false, hasItem = false, palRow, bPal, hint, swb = {}, ft = 0, bOrd = null, ordOn = false, drag = null;

  function calcK() {
    var touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    if (!touch) { return 1; }
    var vv = window.visualViewport, w = vv ? vv.width : window.innerWidth, sw = screen.width || w;
    return Math.min(4, Math.max(1, w / sw));
  }
  // Замеры размеров (fit и положение панели) выполняются один раз перед следующей отрисовкой, а не посреди перестройки
  // страницы: каждый такой замер заставлял браузер заново рассчитывать раскладку всей страницы.
  var barRaf = 0, barNeedFit = false;
  function barPos() {
    try {
      bar.style.marginLeft = ''; bar.style.width = '';
      var bl = document.body.getBoundingClientRect().left, de = document.documentElement, cw = st.dark ? de.clientWidth : Math.max(de.clientWidth, de.scrollWidth);
      bar.style.boxSizing = 'border-box'; var pl0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0; bar.style.marginLeft = (-(bl + pl0)) + 'px'; bar.style.width = cw + 'px';
    } catch (e) {}
  }
  function barSoon(withFit) {
    if (withFit) { barNeedFit = true; }
    if (barRaf) { return; }
    var run = function () { barRaf = 0; if (!bar) { return; } if (barNeedFit) { barNeedFit = false; fit(); } barPos(); };
    barRaf = window.requestAnimationFrame ? window.requestAnimationFrame(run) : setTimeout(run, 16);
  }
  function fit() {
    if (!bar) { return; }
    K = calcK();
    bar.style.fontSize = (15 * K) + 'px';
    fab.style.fontSize = (15 * K) + 'px';
    var cs = getComputedStyle(document.body);
    var pt = parseFloat(cs.paddingTop) || 0, pr = parseFloat(cs.paddingRight) || 0, pl = parseFloat(cs.paddingLeft) || 0;
    var mt = parseFloat(cs.marginTop) || 0;
    bar.style.margin = '-' + (pt + mt) + 'px -' + pr + 'px ' + (pt ? Math.min(pt, 12 * K) : 0) + 'px -' + pl + 'px';
  }
  // Короткое сообщение в строке состояния, потом возвращается обычный текст.
  var toast;
  function flash(t) {
    if (!toast) {
      toast = mk('div', 'position:fixed;left:50%;bottom:1.1em;transform:translateX(-50%);z-index:2147483647;max-width:72%;padding:.6em 1.1em;border-radius:999px;background:' + P.s1 + ';border:1px solid ' + P.gold + ';color:' + P.gold2 + ';font:600 15px/1.3 "Segoe UI",Roboto,system-ui,Arial,sans-serif;text-align:center;box-shadow:0 .3em 1.2em rgba(0,0,0,.6);pointer-events:none;');
      document.body.appendChild(toast);
    }
    toast.style.fontSize = (15 * K) + 'px';
    toast.textContent = t; toast.style.display = 'block';
    clearTimeout(ft);
    ft = tmo(function () { toast.style.display = 'none'; }, 2000);
  }
  function say(t, err) { stats.textContent = t; stats.style.color = err ? P.err : P.mu; }
  function layout() {
    var lu = backTarget();
    var showLast = !hasTable && !!lu && lu !== location.href && !document.body.classList.contains('bz-loginpg');
    tools.style.display = (hasTable && sortOpen) ? 'block' : 'none';
    if (bSort) { bSort.style.display = hasTable ? 'inline-flex' : 'none'; bSort.classList.toggle('bz-on', !!(hasTable && sortOpen)); }
    bCol.style.display = 'none';
    last.style.display = showLast ? 'inline-flex' : 'none';
    if (bHist) { bHist.style.display = (listUrlOf(location.href) && histList().length) ? 'inline-flex' : 'none'; }
    stats.style.display = hasTable ? 'block' : 'none';
    setIco(bCol, st.col ? 'down' : 'up');
    bCol.title = st.col ? 'Показать сортировку' : 'Свернуть';
    barSoon(false);
    var can = (hasTable || hasItem) && st.dark;
    bPal.style.display = can ? 'inline-flex' : 'none';
    if (bOrd) { bOrd.style.display = (hasTable && st.dark) ? 'inline-flex' : 'none'; bOrd.classList.toggle('bz-on', !!ordOn); }
    palRow.style.display = (can && paintOn) ? 'flex' : 'none';
    bPal.classList.toggle('bz-on', !!paintOn);
  }
  function paintSw() {
    if (hint) { hint.textContent = typeName(curType()) + ' · ' + (st.tool === 'x' ? 'ластик: убирает цвет' : 'красим: ' + secName(st.tool) + ' — ' + PAL[st.tool].n); }
    PUI.concat(['x']).forEach(function (k) {
      var on = st.tool === k, b = swb[k];
      if (k !== 'x' && b.__lb) { var nm = secName(k); if (b.__lb.textContent !== nm) { b.__lb.textContent = nm; b.title = nm + ' — ' + PAL[k].n; b.setAttribute('aria-label', b.title); } }
      b.style.borderColor = on ? P.gold2 : (k === 'x' ? P.ln3 : 'rgba(' + PAL[k].c + ',.75)');
      b.style.boxShadow = on ? '0 0 0 .16em rgba(128,130,145,.5)' : 'none';
      b.style.transform = on ? 'scale(1.07)' : 'none';
    });
  }
  function setPaint(on) {
    paintOn = on;
    // сначала только то, что нужно, чтобы палитра появилась сразу; без пересчёта стилей всей страницы
    var can = (hasTable || hasItem) && st.dark;
    palRow.style.display = (can && on) ? 'flex' : 'none';
    bPal.classList.toggle('bz-on', !!on);
    paintSw();
    if (on) { flash('Выберите цвет и касайтесь товаров'); }
    else if (st.key === 'color') { tmo(apply, 0); }
  }
  function setTool(k) {
    st.tool = k; save(); paintSw();
  }
  // ---------- Свой порядок товаров внутри раздела (перетягивание) ----------
  function grpOf(u) { return secKey(u.code, u.kd) + (u.short ? '|s' : ''); }
  function prodSib(r, dir) {
    var x = dir < 0 ? r.previousElementSibling : r.nextElementSibling;
    while (x && !x.__bzu) { x = dir < 0 ? x.previousElementSibling : x.nextElementSibling; }
    return x;
  }
  function setOrd(on) {
    if (on === ordOn) { return; }
    ordOn = on;
    if (on) {
      if (paintOn) { setPaint(false); }
      // порядок внутри раздела виден только при сортировке «Раздел», по возрастанию
      if (st.key !== 'color') { setKey('color'); } else if (st.dir < 0) { st.dir = 1; save(); paint(); apply(); }
      flash('Тяните ⠿⠿ слева у товара: порядок внутри раздела');
    } else { flash('Порядок сохранён'); }
    tintRows(); layout();
  }
  function ordMerge(L, P) {
    var L2 = L.slice(), set = {}, slots = [], i;
    P.forEach(function (c) { set[c] = 1; if (L2.indexOf(c) < 0) { L2.push(c); } });
    for (i = 0; i < L2.length; i++) { if (set[L2[i]]) { slots.push(i); } }
    for (i = 0; i < slots.length; i++) { L2[slots[i]] = P[i]; }
    return L2;
  }
  function dragStep() {
    if (!drag) { return; }
    var r = drag.row, u = r.__bzu, g = drag.g, y = drag.y, par = r.parentNode, n = 0, moved = true, x, rc, ref;
    while (moved && n++ < 6) {
      moved = false;
      x = prodSib(r, -1);
      if (x && grpOf(x.__bzu) === g) {
        rc = x.getBoundingClientRect();
        if (y < rc.top + rc.height / 2) { par.insertBefore(r, x); if (u.det) { par.insertBefore(u.det, x); } moved = true; continue; }
      }
      x = prodSib(r, 1);
      if (x && grpOf(x.__bzu) === g) {
        rc = x.getBoundingClientRect();
        if (y > rc.top + rc.height / 2) { ref = (x.__bzu.det || x).nextSibling; par.insertBefore(r, ref); if (u.det) { par.insertBefore(u.det, ref); } moved = true; }
      }
    }
  }
  function dragTick() {
    if (!drag) { return; }
    var kk = K || 1, h = window.innerHeight, top = 150 * kk;
    if (drag.y < top) { window.scrollBy(0, -Math.ceil(16 * kk * Math.min(1.5, (top - drag.y) / (top * .5)))); }
    else if (drag.y > h - 110 * kk) { window.scrollBy(0, Math.ceil(16 * kk * Math.min(1.5, (drag.y - (h - 110 * kk)) / (55 * kk)))); }
    dragStep();
    drag.raf = requestAnimationFrame(dragTick);
  }
  function dragEnd() {
    if (!drag) { return; }
    var d = drag; drag = null;
    cancelAnimationFrame(d.raf);
    d.row.classList.remove('bz-drag');
    var u = d.row.__bzu, sec = okey(secKey(u.code, u.kd)), P = [];
    [].forEach.call(d.row.parentNode.children, function (r) { var q = r.__bzu; if (q && secKey(q.code, q.kd) === sec) { P.push(q.code); } });
    if (!MK.o) { MK.o = {}; }
    MK.o[sec] = ordMerge(MK.o[sec] || [], P);
    ORDX = {};
    saveMarks();
    apply();
  }
  dl('pointerdown', function (e) {
    if (!ordOn || drag || (e.pointerType === 'mouse' && e.button !== 0)) { return; }
    var td = e.target.closest && e.target.closest('tr.bz-r > td[data-ord]');
    if (!td) { return; }
    var row = td.parentNode, u = row.__bzu;
    if (!u) { return; }
    e.preventDefault();
    try { td.setPointerCapture(e.pointerId); } catch (x) {}
    drag = { row: row, g: grpOf(u), y: e.clientY, pid: e.pointerId, raf: 0 };
    row.classList.add('bz-drag');
    if (navigator.vibrate) { try { navigator.vibrate(15); } catch (x) {} }
    drag.raf = requestAnimationFrame(dragTick);
  }, true);
  dl('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.pid) { return; }
    e.preventDefault(); drag.y = e.clientY; dragStep();
  }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) {
    dl(n, function (e) { if (drag && e.pointerId === drag.pid) { dragEnd(); } }, true);
  });
  // Код товара под пальцем: строка списка, её строка с деталями или карточка товара.
  function codeAt(t) {
    if (!t || !t.closest) { return null; }
    var r = t.closest('tr.bz-r');
    if (r) { return tx(r.children[1]); }
    var d = t.closest('tr.bz-d');
    if (d && d.previousElementSibling && isProd(d.previousElementSibling)) { return tx(d.previousElementSibling.children[1]); }
    var it = t.closest('table.bz-item[data-bz-code]');
    if (it && t.closest('td.bz-c-name,td.bz-c-meta,td.bz-c-img,td.bz-c-txt,.bz-head,.bz-pic')) { return it.getAttribute('data-bz-code'); }
    return null;
  }
  function paintTap(code) {
    var t = st.tool, cur = MK.m[code], msg;
    if (t === 'x' || cur === t) {
      if (cur) { delete MK.m[code]; msg = code + ' — цвет убран'; } else { msg = code + ' — цвета нет'; }
    } else { MK.m[code] = t; msg = code + ' → ' + secName(t); }
    var saved = saveMarks(); tintRows(); tintItems(); flash(saved ? msg : 'Не удалось сохранить отметку: браузер блокирует хранилище');
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
  }

  // ---------- Копирование скрипта с отметками ----------
  var HDR = ['// ==UserScript==', '// @name         Сортировка заказа Берёзка', '// @namespace    https://github.com/blooder9/my', '// @version      __V__', '// @description  Сортировка товаров заказа и аккуратное тёмное оформление страниц wms.berezka.cy. Рассчитано на телефон.', '// @match        https://wms.berezka.cy/*', '// @run-at       document-start', '// @grant        GM_setValue', '// @updateURL    https://raw.githubusercontent.com/blooder9/berezka-repository/main/berezka.js', '// @downloadURL  https://raw.githubusercontent.com/blooder9/berezka-repository/main/berezka.js', '// ==/UserScript=='].join('\n') + '\n';
  function buildSrc() {
    var ts = MK.ts || Date.now();
    var data = JSON.stringify({ ts: ts, m: MK.m, o: MK.o || {}, n: MK.n || {}, cu: MK.cu || {}, pk: MK.pk || {} }).replace(/\*\//g, '*\\/');
    var body = bzMain.toString().replace(/\/\*BZ\*\/[\s\S]*?\/\*ZB\*\//, function () { return '/*BZ*/' + data + '/*ZB*/'; });
    return HDR.replace('__V__', VER + '.' + Math.floor(ts / 1000)) + '(' + body + ')();\n';
  }
  function downloadSrc() {
    try {
      var txt = buildSrc(), d = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var name = 'berezka-' + VER + '-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + '.txt';
      var blob = new Blob([txt], { type: 'text/plain;charset=utf-8' }), url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.download = name; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      tmo(function () { a.remove(); URL.revokeObjectURL(url); }, 4000);
      flash('Скачивается: ' + name + ' · ' + Math.round(txt.length / 1024) + ' КБ');
    } catch (e) { flash('Не удалось скачать файл'); }
  }
  // Пароль на скачивание исходника (SHA-256, в открытом виде пароль в коде не хранится).
  var DL_HASH = '7c61cf1423158284d873953ef9ccd57f10b1c244797c971fb011c71491b17987';
  function sha256hex(s) {
    try {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (buf) {
        var b = new Uint8Array(buf), hex = '';
        for (var i = 0; i < b.length; i++) { hex += (b[i] < 16 ? '0' : '') + b[i].toString(16); }
        return hex;
      });
    } catch (e) { return Promise.resolve(''); }
  }
  function openPassGate(cb) {
    closeModal();
    K = calcK();
    var ov = mk('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;background:rgba(0,0,0,.74);display:flex;padding:1em;overflow:auto;color:' + P.tx + ';font:15px/1.4 "Segoe UI",Roboto,Arial,sans-serif;');
    ov.id = 'bz-modal'; ov.style.fontSize = (15 * K) + 'px';
    var card = mk('div', 'width:100%;max-width:22em;margin:auto;background:' + P.s1 + ';border:1px solid ' + P.line + ';border-radius:1.1em;padding:1.1em;display:flex;flex-direction:column;gap:.6em;box-sizing:border-box;');
    card.appendChild(mk('div', 'font-size:1.15em;font-weight:700;color:' + P.gold2 + ';', 'Пароль'));
    card.appendChild(mk('div', 'font-size:.85em;color:' + P.mu + ';', 'Для скачивания скрипта нужен пароль.'));
    var inp = document.createElement('input');
    inp.type = 'password'; inp.className = 'bz'; inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false');
    inp.style.cssText = 'all:initial;display:block;box-sizing:border-box;width:100%;height:2.6em;padding:0 .7em;font:inherit;color:' + P.tx + ';background:' + P.s2 + ';border:1px solid ' + P.line + ';border-radius:.6em;';
    card.appendChild(inp);
    var err = mk('div', 'font-size:.85em;color:' + P.err + ';min-height:1.2em;');
    card.appendChild(err);
    var row = mk('div', 'display:flex;gap:.5em;');
    var ok = btn('Скачать'); ok.style.background = GRAD; ok.style.color = P.fg; ok.style.border = '0'; ok.style.flex = '1 1 0';
    var cancel = btn('Отмена'); cancel.style.flex = '1 1 0';
    row.appendChild(cancel); row.appendChild(ok);
    card.appendChild(row);
    ov.appendChild(card);
    document.body.appendChild(ov);
    tmo(function () { try { inp.focus(); } catch (e) {} }, 50);
    var busy = false;
    function submit() {
      if (busy) { return; }
      busy = true;
      sha256hex(inp.value).then(function (h) {
        busy = false;
        if (h && h === DL_HASH) { closeModal(); cb(); }
        else { err.textContent = 'Неверный пароль'; inp.value = ''; try { inp.focus(); } catch (e) {} }
      });
    }
    ok.addEventListener('click', submit);
    cancel.addEventListener('click', closeModal);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    ov.addEventListener('click', function (e) { if (e.target === ov) { closeModal(); } });
  }
  function closeModal() { var m = document.getElementById('bz-modal'); if (m) { m.remove(); } }
  // v3.125: «История» — карточки, открытые в этом разделе этой накладной (переходы между карточками в историю браузера
  // не копятся, поэтому вернуться к ранее открытой карточке можно отсюда). Хранится в этой вкладке, до 20 последних.
  var HISTK = 'bz-hist-v1';
  function histAll() { try { return JSON.parse(sessionStorage.getItem(HISTK) || '{}') || {}; } catch (e) { return {}; } }
  function histList() { var k = listUrlOf(location.href); return k ? (histAll()[k] || []) : []; }
  function histAdd() {
    var t = document.querySelector('table.bz-item[data-bz-code]'); if (!t || !isCardUrl(location.href)) { return; }
    var k = listUrlOf(location.href); if (!k) { return; }
    var c = t.getAttribute('data-bz-code'), nEl = document.querySelector('.bz-head .bz-nm') || t.querySelector('td.bz-c-name');
    var n = nEl ? String(nEl.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80) : '';
    var u = new URL(location.href); u.searchParams.set('action', 'select_place');
    ['picked_count', 'offer_code', 'place', 'scan_time', 'count', 'code'].forEach(function (q) { u.searchParams.delete(q); });
    try {
      var all = histAll(), arr = (all[k] || []).filter(function (x) { return x.c !== c; });
      arr.unshift({ u: u.href, c: c, n: n, t: Date.now() });
      all[k] = arr.slice(0, 20);
      var ks = Object.keys(all); if (ks.length > 12) { ks.sort(function (a, b) { return ((all[a][0] || {}).t || 0) - ((all[b][0] || {}).t || 0); }); delete all[ks[0]]; }
      sessionStorage.setItem(HISTK, JSON.stringify(all));
    } catch (e) {}
  }
  function openHist() {
    closeModal();
    K = calcK();
    var cur = (document.querySelector('table.bz-item[data-bz-code]') || { getAttribute: function () { return ''; } }).getAttribute('data-bz-code');
    var arr = histList();
    var ov = mk('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;background:rgba(0,0,0,.74);display:flex;padding:1em;overflow:auto;color:' + P.tx + ';font:15px/1.4 "Segoe UI",Roboto,Arial,sans-serif;');
    ov.id = 'bz-modal'; ov.style.fontSize = (15 * K) + 'px';
    ov.addEventListener('click', function (e) { if (e.target === ov) { closeModal(); } });
    var card = mk('div', 'width:100%;max-width:26em;margin:auto;background:#0d1513;border:1px solid ' + P.line + ';border-radius:1.1em;padding:1.1em;display:flex;flex-direction:column;gap:.55em;box-sizing:border-box;');
    if (document.documentElement.getAttribute('data-bz') === 'dashlight') { card.style.background = '#ffffff'; }
    var head = mk('div', 'display:flex;align-items:center;gap:.6em;');
    head.appendChild(mk('div', 'flex:1;font-size:1.15em;font-weight:700;color:' + P.tx + ';', 'История'));
    var x = btn('✕'); x.style.minWidth = '2.4em'; x.style.minHeight = '2.4em'; x.addEventListener('click', closeModal); head.appendChild(x);
    card.appendChild(head);
    card.appendChild(mk('div', 'font-size:.85em;color:' + P.mu + ';', 'Карточки, открытые в этом разделе — последние сверху.'));
    if (!arr.length) { card.appendChild(mk('div', 'padding:1em 0;color:' + P.mu + ';text-align:center;', 'Пока пусто')); }
    arr.forEach(function (h) {
      var b = btn(''); b.style.cssText += ';display:flex;align-items:center;gap:.7em;justify-content:flex-start;text-align:left;min-height:3.2em;padding:.5em .8em;width:100%;';
      if (h.c === cur) { b.classList.add('bz-on'); }
      b.appendChild(mk('b', 'flex:none;min-width:4.2em;font-variant-numeric:tabular-nums;color:' + P.gold + ';', h.c));
      b.appendChild(mk('span', 'flex:1;min-width:0;font-weight:500;line-height:1.25;', h.n || '—'));
      var m = Math.max(0, Math.round((Date.now() - h.t) / 60000));
      b.appendChild(mk('span', 'flex:none;font-size:.8em;color:' + P.mu + ';', m < 1 ? 'сейчас' : m + ' мин'));
      b.addEventListener('click', function () { closeModal(); if (h.c !== cur) { goTo(h.u, 'push'); } });
      card.appendChild(b);
    });
    ov.appendChild(card);
    document.body.appendChild(ov);
  }
  // Окно «Разделы и цвета»: 4 вида сборки (Сушняк, Морозка, Охлажденка, Без типа), у каждого свои названия разделов и свой цвет в последней строке
  function openSections(tab) {
    closeModal();
    K = calcK();
    var cur = tab || curType(), D = {};
    TYPES.forEach(function (T) {
      var n = {}; PUI.forEach(function (k) { var v = MK.n && MK.n[T[0]] && MK.n[T[0]][k]; if (v) { n[k] = v; } });
      D[T[0]] = { n: n, cu: (MK.cu && MK.cu[T[0]]) || '' };
    });
    var ov = mk('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;background:rgba(0,0,0,.74);display:flex;padding:1em;overflow:auto;color:' + P.tx + ';font:15px/1.4 "Segoe UI",Roboto,Arial,sans-serif;');
    ov.id = 'bz-modal'; ov.style.fontSize = (15 * K) + 'px';
    var card = mk('div', 'width:100%;max-width:26em;margin:auto;background:' + P.s1 + ';border:1px solid ' + P.line + ';border-radius:1.1em;padding:1.1em;display:flex;flex-direction:column;gap:.6em;box-sizing:border-box;');
    card.appendChild(mk('div', 'font-size:1.15em;font-weight:700;color:' + P.gold2 + ';', 'Разделы и цвета'));
    var tabs = mk('div', 'display:grid;grid-template-columns:1fr 1fr;gap:.4em;'), list = mk('div', 'display:flex;flex-direction:column;gap:.5em;');
    var note = mk('div', 'font-size:.85em;color:' + P.mu + ';', 'У каждого вида сборки свои названия разделов и свой цвет в последней строке. Пустое поле — название по умолчанию.');
    var tb = {};
    var inpCss = 'all:initial;display:block;box-sizing:border-box;flex:1 1 auto;min-width:0;height:2.6em;padding:0 .7em;font:inherit;color:' + P.tx + ';background:' + P.s2 + ';border:1px solid ' + P.line + ';border-radius:.6em;';
    function render() {
      TYPES.forEach(function (T) {
        var on = T[0] === cur, b = tb[T[0]];
        b.classList.toggle('bz-on', on); b.style.fontWeight = on ? '700' : '500';
      });
      list.textContent = '';
      var d = D[cur];
      PUI.forEach(function (k) {
        var row = mk('div', 'display:flex;align-items:center;gap:.6em;'), lead;
        if (k === 'u') {
          lead = document.createElement('input'); lead.type = 'color'; lead.className = 'bz';
          lead.value = d.cu || rgb2hex('163,230,53');
          lead.style.cssText = 'flex:none;width:2.6em;height:2.6em;padding:0;border:1px solid ' + P.line + ';border-radius:.6em;background:' + P.s2 + ';';
          lead.title = 'Выбрать цвет';
          lead.addEventListener('input', function () { d.cu = lead.value; });
          lead.addEventListener('change', function () { d.cu = lead.value; });
        } else { lead = mk('span', 'display:block;flex:none;width:1.1em;height:1.1em;margin:0 .75em;border-radius:50%;background:rgb(' + PAL[k].c + ');'); }
        var inp = document.createElement('input');
        inp.type = 'text'; inp.className = 'bz'; inp.maxLength = 24;
        inp.value = d.n[k] || (cur === 'dry' ? (PAL[k].s || '') : '');
        inp.placeholder = PAL[k].n.charAt(0).toUpperCase() + PAL[k].n.slice(1);
        inp.setAttribute('autocomplete', 'off'); inp.style.cssText = inpCss;
        inp.addEventListener('input', function () { var v = inp.value.trim(); if (v) { d.n[k] = v; } else { delete d.n[k]; } });
        row.appendChild(lead); row.appendChild(inp); list.appendChild(row);
      });
    }
    TYPES.forEach(function (T) {
      var b = btn(T[1]); b.style.minHeight = '2.4em'; b.style.border = '2px solid ' + P.line; tb[T[0]] = b;
      b.addEventListener('click', function () { cur = T[0]; render(); });
      tabs.appendChild(b);
    });
    var go = btn('Сохранить'); go.style.background = GRAD; go.style.color = P.fg; go.style.border = '0'; go.style.minHeight = '3em'; go.style.width = '100%';
    var row2 = mk('div', 'display:flex;gap:.5em;');
    var rst = btn('Сбросить отметки'); rst.style.flex = '1 1 0'; rst.style.padding = '0 .4em';
    var cls = btn('Закрыть'); cls.style.flex = '1 1 0'; cls.style.padding = '0 .4em';
    row2.appendChild(rst); row2.appendChild(cls);
    [tabs, note, list, go, row2].forEach(function (e) { card.appendChild(e); });
    ov.appendChild(card);
    render();
    go.addEventListener('click', function () {
      if (!MK.n) { MK.n = {} } if (!MK.cu) { MK.cu = {}; }
      TYPES.forEach(function (T) {
        var t = T[0], o = {};
        PUI.forEach(function (k) { var v = D[t].n[k]; if (v && !(t === 'dry' && v === PAL[k].s)) { o[k] = v; } });
        MK.n[t] = o;
        if (D[t].cu && D[t].cu !== rgb2hex('163,230,53')) { MK.cu[t] = D[t].cu; } else { delete MK.cu[t]; }
      });
      saveMarks(); applyCustom(); closeModal(); tintRows(); tintItems(); paintSw(); flash('Сохранено');
    });
    var rt2 = 0;
    rst.addEventListener('click', function () {
      if (!rt2) {
        rst.textContent = 'Точно сбросить?'; rst.style.color = P.err; rst.style.borderColor = P.err;
        rt2 = tmo(function () { rt2 = 0; rst.textContent = 'Сбросить отметки'; rst.style.color = P.tx; rst.style.borderColor = P.line; }, 3000);
        return;
      }
      MK.m = {}; saveMarks(); tintRows(); tintItems(); closeModal(); flash('Отметки сброшены');
    });
    cls.addEventListener('click', closeModal);
    ov.addEventListener('click', function (e) { if (e.target === ov) { closeModal(); } });
    document.body.appendChild(ov);
  }
  function paint() {
    skeys.forEach(function (k) {
      var on = k[0] === st.key, b = sbtn[k[0]];
      b.__ar.textContent = '';
      if (on) { b.__ar.appendChild(ico(st.dir > 0 ? 'up' : 'down', '1em')); }
      b.classList.toggle('bz-on', on);
    });
    if (sortInfo) {
      var cur = skeys.filter(function (k) { return k[0] === st.key; })[0];
      sortInfo.textContent = cur ? (cur[1] + (st.key === 'color' ? ' · по порядку цветов' : (st.dir > 0 ? ' · ↑ по возрастанию' : ' · ↓ по убыванию'))) : '';
    }
    css.disabled = !st.dark;
    themeColor();
    setIco(bDark, st.dark ? 'moon' : 'sun');
    bDark.title = st.dark ? 'Вернуть оформление сайта' : 'Включить тёмное оформление';
    layout();
  }
  function setKey(k) {
    if (ordOn && k !== 'color') { setOrd(false); }
    if (st.key === k) { st.dir = -st.dir; } else { st.key = k; st.dir = (k === 'need' || k === 'have') ? -1 : 1; }
    save(); paint(); apply();
  }
  // Цвет товара для сортировки: своя отметка, иначе автоподсветка (вес — оранжевый, напитки — голубой), иначе без цвета.
  // Раздел товара: цвет отметки, иначе автоцвет (вино — фиолетовый, вес — оранжевый, напитки — голубой).
  function secKey(code, kd) {
    var m = MK.m[code]; if (PAL[m]) { return m; }
    if (curType() !== 'dry') { return ''; }
    return kd === 'bz-p' ? 'p' : kd === 'bz-w' ? 'o' : kd === 'bz-v' ? 'b' : '';
  }
  // Свой порядок товаров в разделе (его задают перетягиванием): место товара в списке раздела, неизвестные — в конец.
  var ORDX = {};
  function oidx(u) {
    var sec = okey(secKey(u.code, u.kd)), mp = ORDX[sec];
    if (!mp) {
      mp = ORDX[sec] = {};
      var arr = (MK.o && MK.o[sec]) || [];
      for (var i = 0; i < arr.length; i++) { mp[arr[i]] = i; }
    }
    return mp.hasOwnProperty(u.code) ? mp[u.code] : 1e9;
  }
  function crank(u) { var m = secKey(u.code, u.kd); return m ? PORD.indexOf(m) : 99; }
  // Основной цвет строки: своя отметка, иначе фиолетовый для вина. Красный (недобор) задаётся отдельно и действует только в этом заказе.
  function effCol(code, kd) {
    var m = MK.m[code]; if (PAL[m]) { return m; }
    return kd === 'bz-p' && curType() === 'dry' ? 'p' : '';
  }
  function num(v) { var x = parseFloat(String(v).replace(',', '.')); return x === x ? x : NaN; }
  function isShort(need, have, proc) { var n = num(need), h = num(have); if (h !== h) { h = 0; } return n === n && n > 0 && h < n && (h > 0 || !!proc); }
  function cmp(a, b) {
    var r, key = st.key;
    if (a.short !== b.short) { return a.short ? 1 : -1; }
    if (key === 'color') {
      r = crank(a) - crank(b);
      if (r) { return r * st.dir; }
      r = oidx(a) - oidx(b);   // свой порядок внутри раздела
      return r * st.dir || coll.compare(String(b.code), String(a.code)) || a.n - b.n;
    }
    if (key === 'name') { r = coll.compare(a.name, b.name); }
    else {
      var x = parseFloat(String(a[key]).replace(',', '.')), y = parseFloat(String(b[key]).replace(',', '.'));
      r = (x === x && y === y) ? x - y : coll.compare(String(a[key]), String(b[key]));
    }
    return r * st.dir || a.n - b.n;
  }

  var curUs = [], wcnt = 0, vcnt = 0, sumTxt = '', paintOn = false;
  function tl(w) { if (!st.lang) { return w; } var t = lmap(st.lang).m[lnorm(w)]; return t ? lcase(w, t) : w; }
  function statText() {
    var mc = curUs.filter(function (u) { return MK.m[u.code]; }).length;
    return sumTxt + (wcnt ? ' · ' + tl('Вес') + ' ' + wcnt : '') + (vcnt ? ' · ' + tl('Напитки') + ' ' + vcnt : '') + (mc ? ' · ' + tl('Цвет') + ' ' + mc : '');
  }
  // Цвет строки: ручная отметка важнее автоматической подсветки (вес / напитки).
  function tintRows() {
    curUs.forEach(function (u) {
      var m = effCol(u.code, u.kd);
      var sk = secKey(u.code, u.kd), sn = sk ? secName(sk) : '', c2 = u.row.children[1];
      var c1 = u.row.children[0]; if (c1 && (c1.hasAttribute('data-ord') !== !!(ordOn && sn))) { if (ordOn && sn) { c1.setAttribute('data-ord', '1'); } else { c1.removeAttribute('data-ord'); } }
      if (c2 && (c2.getAttribute('data-sec') || '') !== sn) { if (sn) { c2.setAttribute('data-sec', sn); } else { c2.removeAttribute('data-sec'); } }
      if (u.short) { m = 'r'; }   // недобор в этом заказе: вся строка красная, своя отметка в других заказах не меняется
      PORD.forEach(function (k) { u.row.classList.toggle('bz-m-' + k, k === m); });
      u.row.classList.toggle('bz-w', !m && u.kd === 'bz-w');
      u.row.classList.toggle('bz-v', !m && u.kd === 'bz-v');
    });
  }
  // Карточка товара: окрашиваем название и блок с данными.
  function tintItems() {
    [].forEach.call(document.querySelectorAll('table.bz-item[data-bz-code]'), function (t) {
      var m0 = MK.m[t.getAttribute('data-bz-code')]; if (!PAL[m0]) { m0 = ''; }
      [].forEach.call(t.querySelectorAll('td.bz-c-name,td.bz-c-meta,.bz-head'), function (td) {
        var m = m0 || (td.__bzk === 'bz-p' ? 'p' : '');
        PORD.forEach(function (k) { td.classList.toggle('bz-m-' + k, k === m); });
        td.classList.toggle('bz-w', !m && td.__bzk === 'bz-w');
        td.classList.toggle('bz-v', !m && td.__bzk === 'bz-v');
      });
    });
  }
  // ---------- Сборка: возврат к позиции и красные позиции с недобором ----------
  var RKEY = 'bz-ret-v1', PKEY = 'bz-proc-v1', SKEY2 = 'bz-seen-v1', DONEK = 'bz-done-v1';
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function qp(n) { try { return new URL(location.href).searchParams.get(n) || ''; } catch (e) { return ''; } }
  function onItemPage() { return qp('page') === 'order' && !!qp('barcode'); }
  function onListPage() { return qp('page') === 'order' && !qp('barcode') && !!qp('doc_id'); }
  // ---------- Данные из Google-таблицы «Заказник всего», лист «ЗАКАЗ СКЛАД»: раздел «Допы» ----------
  // Таблицы читаются по ссылке (доступ «все, у кого есть ссылка»). Последняя полученная копия хранится на устройстве:
  // её показываем сразу, а свежую подгружаем в фоне.
  var GS_DOPY = 'https://docs.google.com/spreadsheets/d/1vXj1wWjL6GCOqC_0_b36ATlp5c-8ApsAP4CjBykKUv0/export?format=csv&gid=1520816500';
  var GSK_DOPY = 'bz-gs-dopy-v1', DOPYK = 'bz-dopy-done-v1';
  // Вторая выгрузка того же листа (gviz) не содержит скрытых в таблице строк — по ней понимаем, какие строки видимы
  // (обычная выгрузка CSV отдаёт и скрытые строки, а числа из gviz брать нельзя: текст вроде «30 pcs» там пропадает).
  var GS_DOPY_VIS = 'https://docs.google.com/spreadsheets/d/1vXj1wWjL6GCOqC_0_b36ATlp5c-8ApsAP4CjBykKUv0/gviz/tq?tqx=out:csv&headers=1&gid=1520816500', GSK_DOPYV = 'bz-gs-dopyv-v1';
  // Колонки магазинов в таблице -> название магазина в WMS. KING пока не привязан (нужно подтверждение, какой это магазин).
  // v3.141: расшифровка колонок магазинов (KING — Paphos Shop)
  var DOPY_SHOPS = { MAKARIO: /makario/i, GERMASOGIA: /germasog/i, MARINA: /marina/i, OMONIA: /omonia/i, PANTELI: /panteli/i,
    AKADEMY: /acad|akad/i, '4SEASONS': /4\s*seasons/i, CHRISTAKI: /christaki/i, VIRONOS: /viron/i, MEDUZIS: /meduz/i,
    KING: /paphos\s*shop/i, EVAGORA: /evagora/i, STROVOLOS: /strovolos/i, KENNEDY: /kennedy/i };
  function csvParse(t) {
    var rows = [], row = [], f = '', q = false, i = 0, n = t.length, ch;
    for (; i < n; i++) {
      ch = t.charAt(i);
      if (q) {
        if (ch === '"') { if (t.charAt(i + 1) === '"') { f += '"'; i++; } else { q = false; } } else { f += ch; }
      } else if (ch === '"') { q = true; }
      else if (ch === ',') { row.push(f); f = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t.charAt(i + 1) === '\n') { i++; } row.push(f); rows.push(row); row = []; f = ''; }
      else { f += ch; }
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  var gsWait = {};
  // cb(текст|null, свежий?) — может вызваться дважды: сначала сохранённая копия, потом свежая
  function gsLoad(url, key, maxAge, cb) {
    var c = null; try { c = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { c = null; }
    if (c && c.t && typeof c.csv === 'string') { cb(c.csv, false); if (Date.now() - c.t < maxAge) { return; } }
    if (gsWait[key]) { gsWait[key].push(cb); return; }
    gsWait[key] = [cb];
    var done = function (t) { var ws = gsWait[key] || []; delete gsWait[key]; ws.forEach(function (fn) { try { fn(t, true); } catch (e) {} }); };
    fetch(url, { credentials: 'omit', cache: 'no-store' }).then(function (r) { if (!r.ok) { throw 0; } return r.text(); }).then(function (t) {
      if (/^\s*</.test(t)) { throw 0; }   // вместо таблицы пришла страница входа Google — доступ по ссылке закрыт
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), csv: t })); } catch (e) {}
      done(t);
    }).catch(function () { done(null); });
  }
  // --- «Допы»: строки таблицы для магазина текущей накладной ---
  function dopyKey(v) { return String(v || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  // В «Допы» Сушняка берём только газ CO2, все кеги «(30 л)» и уголь CHARCOAL 5 kg
  function dopyWanted(name) {
    var n = String(name || '').replace(/\s+/g, ' ');
    return /газ\s*[cс][oо]\s*2/i.test(n) || /\(\s*30\s*[lл]\s*\)/i.test(n) || /charcoal\s*5\s*kg/i.test(n);
  }
  function dopyVisible(t) {
    var rows = csvParse(t); if (!rows.length) { return null; }
    var h = rows[0].map(function (x) { return String(x).toUpperCase().replace(/\s+/g, ''); }), iN = h.indexOf('НАИМЕНОВАНИЕ');
    if (iN < 0) { return null; }
    var set = {};
    for (var j = 1; j < rows.length; j++) { var k = dopyKey(rows[j][iN]); if (k) { set[k] = 1; } }
    return set;
  }
  function dopyRows(t, shop, vis) {
    var rows = csvParse(t); if (!rows.length) { return null; }
    var h = rows[0].map(function (x) { return String(x).toUpperCase().replace(/\s+/g, ''); });
    var iN = h.indexOf('НАИМЕНОВАНИЕ'), iA = h.indexOf('АРТ'), iO = h.indexOf('OUTOFSTOCK'), iS = -1;
    for (var k = 0; k < h.length; k++) { if (DOPY_SHOPS[h[k]] && DOPY_SHOPS[h[k]].test(shop)) { iS = k; break; } }
    if (iN < 0 || iA < 0 || iS < 0) { return null; }
    var out = [];
    for (var j = 1; j < rows.length; j++) {
      var r = rows[j];
      if (vis && !vis[dopyKey(r[iN])]) { continue; }   // строка скрыта в таблице
      if (!dopyWanted(r[iN])) { continue; }
      var qm = /\d+(?:[.,]\d+)?/.exec(String(r[iS] || ''));
      var q = qm ? parseFloat(qm[0].replace(',', '.')) : 0;
      if (!(q > 0)) { continue; }
      var nums = String(r[iA] || '').match(/\d{2,}/g) || [];
      var uniq = nums.filter(function (v, x) { return nums.indexOf(v) === x; });
      out.push({ code: uniq.length === 1 ? uniq[0] : '', bad: uniq.length > 1, name: String(r[iN] || '').replace(/\s+/g, ' ').trim(), qty: Math.round(q * 1000) / 1000, oos: iO >= 0 && /^true$/i.test(String(r[iO] || '').trim()) });
    }
    return out;
  }
  function dopyDoneGet() {
    var d = jget(DOPYK) || {}, now = Date.now(), ch = false;
    Object.keys(d).forEach(function (k) { if (!d[k] || now - (d[k].t || 0) > 4 * 864e5) { delete d[k]; ch = true; } });
    if (ch) { jset(DOPYK, d); }
    return d;
  }
  function dopyShop() {
    var h = document.querySelector('h1'); if (!h) { return ''; }
    var ts = h.querySelector('.bz-ts'); if (ts) { return tx(ts); }
    var m = /\/\s*([^\/]+)$/.exec(tx(h)); return m ? m[1].trim() : '';
  }
  // ---------- v3.140: «Товары с таблицы» внизу раздела «Сушняк» ----------
  // Таблица «Заказник всего»: лист «СНЕКИ И РЫБА» (все позиции, кроме 1523–1526) и лист «ЗАКАЗ СКЛАД» (кеги 30 L и 18 L).
  // Количество берётся из колонки магазина текущей накладной. Показываем только то, что есть на складе WMS
  // (остаток > 0, тот же запрос offers_rest, что и для колонки остатков). Таблица хранится на устройстве 10 минут,
  // остатки — 5 минут, поэтому на остальную работу скрипта это почти не влияет.
  var TS_ID = '1vXj1wWjL6GCOqC_0_b36ATlp5c-8ApsAP4CjBykKUv0', TSK = 'bz-ts-done-v1', TS_AGE = 10 * 60e3;
  var TS_SRC = [
    { id: 'sir', title: 'Снеки и Рыба', gid: '1285494613', ask: 'Товар указан в килограммах?',
      want: function (name, code) { return ['1523', '1524', '1525', '1526'].indexOf(code) < 0; } },
    { id: 'keg', title: 'Кеги', gid: '1520816500', ask: 'Товар указан в литрах?', liters: true,
      want: function (name) { return /\(\s*(30|18)\s*[lл]\s*\)/i.test(String(name).replace(/\s+/g, ' ')); } }
  ];
  function tsOn() { return st.dark && onListPage() && qp('storage_type') === '3'; }
  function tsUrl(g, vis) { return 'https://docs.google.com/spreadsheets/d/' + TS_ID + (vis ? '/gviz/tq?tqx=out:csv&headers=0&gid=' : '/export?format=csv&gid=') + g; }
  // видимые строки листа (gviz не отдаёт скрытые): набор кодов и названий
  function tsVis(t) {
    var rows = csvParse(t), set = {}; if (!rows.length) { return null; }
    rows.forEach(function (r) { r.slice(0, 4).forEach(function (x) { var k = dopyKey(x); if (k) { set[k] = 1; (String(x).match(/\d{3,}/g) || []).forEach(function (d) { set[d] = 1; }); } }); });
    return set;
  }
  function tsRows(t, shop, vis, src) {
    var rows = csvParse(t), hi = -1, h = null; if (!rows.length) { return null; }
    for (var j = 0; j < Math.min(rows.length, 6); j++) { var hh = rows[j].map(function (x) { return String(x).toUpperCase().replace(/\s+/g, ''); }); if (hh.indexOf('АРТ') >= 0) { hi = j; h = hh; break; } }
    if (hi < 0) { return null; }
    var iA = h.indexOf('АРТ'), iN = h.indexOf('НАИМЕНОВАНИЕ'); if (iN < 0) { iN = iA - 1; }
    // колонки магазинов идут двумя группами — берём последнюю (актуальную), поэтому ищем с конца
    var iS = -1; for (var k = h.length - 1; k > iA; k--) { if (DOPY_SHOPS[h[k]] && DOPY_SHOPS[h[k]].test(shop)) { iS = k; break; } }
    if (iS < 0 || iN < 0) { return []; }
    var out = [], seen = {};
    for (j = hi + 1; j < rows.length; j++) {
      var r = rows[j], name = String(r[iN] || '').replace(/\s+/g, ' ').trim();
      var nums = String(r[iA] || '').match(/\d{3,}/g) || [], code = nums.length === 1 ? nums[0] : '';
      if (!code || !name || seen[code]) { continue; }
      if (vis && !vis[code] && !vis[dopyKey(r[iN])]) { continue; }
      if (!src.want(name, code)) { continue; }
      var raw = String(r[iS] || '').trim(), qm = /\d+(?:[.,]\d+)?/.exec(raw), q = qm ? parseFloat(qm[0].replace(',', '.')) : 0;
      if (!(q > 0)) { continue; }
      seen[code] = 1;
      // кеги: в списке — штуки из таблицы; при «Собрать» вносится в литрах: штуки × объём из названия («(30L)» × 2 = 60)
      var lm = src.liters ? /\(\s*(\d+(?:[.,]\d+)?)\s*[lл]\s*\)/i.exec(name) : null, per = lm ? parseFloat(lm[1].replace(',', '.')) : 0;
      if (src.liters && !(per > 0)) { continue; }
      out.push({ code: code, name: name, qty: Math.round(q * 1000) / 1000, raw: raw, per: per || 0 });
    }
    return out;
  }
  function tsNum(v) { var m = /-?\d+(?:[.,]\d+)?/.exec(String(v == null ? '' : v).replace(/\s/g, '')); return m ? parseFloat(m[0].replace(',', '.')) : null; }
  // остатки на складе для кодов: свежие (до 5 мин) берём из кэша, остальные — одним запросом
  function tsStock(codes, cb) {
    var now = Date.now(), need = codes.filter(function (c, i) { return codes.indexOf(c) === i && !(REST.hasOwnProperty(c) && now - (RESTT[c] || 0) < 5 * 60e3); });
    if (!need.length) { cb(); return; }
    var left = need.length, one = function () { if (--left === 0) { cb(); } };
    need.forEach(function (c) { (restWaiters[c] = restWaiters[c] || []).push(one); });
    fetchRest(need, -1);
  }
  function tsDone() {
    var d = jget(TSK) || {}, now = Date.now(), ch = false;
    Object.keys(d).forEach(function (k) { if (!d[k] || now - (d[k].t || 0) > 4 * 864e5) { delete d[k]; ch = true; } });
    if (ch) { jset(TSK, d); }
    return d;
  }
  function tsStart() {
    if (!tsOn()) { return; }
    var shop = dopyShop(); if (!shop) { return; }
    var doc = qp('doc_id'), S = {}, rt = 0;
    var redraw = function () {
      if (!tsOn() || qp('doc_id') !== doc) { return; }
      if (TS_SRC.some(function (src) { return S[src.id].csv === undefined || S[src.id].vis === undefined; })) { return; }
      clearTimeout(rt);
      rt = tmo(function () {
        var groups = TS_SRC.map(function (src) { var s = S[src.id]; return { src: src, items: s.csv ? (tsRows(s.csv, shop, s.vis ? tsVis(s.vis) : null, src) || []) : [] }; });
        var codes = []; groups.forEach(function (g) { g.items.forEach(function (it) { codes.push(it.code); }); });
        if (!codes.length) { tsRender([], doc); return; }
        tsStock(codes, function () { if (tsOn() && qp('doc_id') === doc) { tsRender(groups, doc); } });
      }, 60);
    };
    TS_SRC.forEach(function (src) { S[src.id] = {}; });   // сначала у всех источников, т.к. сохранённая копия отдаётся сразу
    TS_SRC.forEach(function (src) {
      gsLoad(tsUrl(src.gid), 'bz-gs-ts-' + src.id, TS_AGE, function (t) { if (t !== null || S[src.id].csv === undefined) { S[src.id].csv = t; } redraw(); });
      gsLoad(tsUrl(src.gid, 1), 'bz-gs-tsv-' + src.id, TS_AGE, function (t) { if (t !== null || S[src.id].vis === undefined) { S[src.id].vis = t; } redraw(); });
    });
  }
  function tsRender(groups, doc) {
    var old = document.querySelector('table.bz-ts'); if (old) { old.remove(); }
    var inList = {};
    [].forEach.call(document.querySelectorAll('table.bz-tbl:not(.bz-ts) td'), function (td) { var v = td.textContent.trim(); if (/^\d{3,}$/.test(v)) { inList[v] = 1; } });
    var done = (tsDone()[doc] || {}).c || {};
    var show = groups.map(function (g) {
      return { src: g.src, items: g.items.filter(function (it) { var n = tsNum(REST[it.code]); it.rest = n; return n != null && n > 0; }) };
    }).filter(function (g) { return g.items.length; });
    if (!show.length) { return; }
    var tbl = document.createElement('table'); tbl.className = 'bz-tbl bz-dopy bz-ts';
    var tb = document.createElement('tbody'); tbl.appendChild(tb);
    var head = function (txt, cls) { var tr = document.createElement('tr'), td = document.createElement('td'); td.colSpan = 5; td.className = cls; td.textContent = txt; tr.appendChild(td); tb.appendChild(tr); };
    head('Товары с таблицы', 'bz-ts-h');
    show.forEach(function (g) {
      head(g.src.title, 'bz-ts-sh');
      g.items.forEach(function (it) {
        var tr = document.createElement('tr'); tr.className = 'bz-r bz-dop';
        var dq = done.hasOwnProperty(it.code) ? done[it.code] : null, inL = !!inList[it.code];
        if (dq !== null || inL) { tr.classList.add('bz-dop-done'); }
        var c = ['', '', '', '', ''].map(function () { var d = document.createElement('td'); tr.appendChild(d); return d; });
        c[0].textContent = dq !== null || inL ? '✓' : '+';
        c[1].textContent = it.code; c[1].setAttribute('data-sec', g.src.title);
        c[2].textContent = it.name + (!it.per && it.raw && it.raw !== String(it.qty) ? ' · ' + it.raw : '') + ' · склад ' + REST[it.code] + (inL ? ' · уже в заказе' : dq !== null ? ' · внесено' : '');
        c[3].textContent = String(it.qty);
        c[4].textContent = dq !== null ? String(dq) : '0';
        tr.addEventListener('click', function () { tsCard(it, g.src, doc, dq !== null || inL); });
        tb.appendChild(tr);
      });
    });
    var main = document.querySelector('table.bz-tbl:not(.bz-dopy)');
    var addIn = document.querySelector('input[name=action][value=add_new_offer]'), addF = addIn && addIn.form;
    if (main && main.parentNode) { main.parentNode.insertBefore(tbl, main.nextSibling); }
    else if (addF && addF.parentNode) { addF.parentNode.insertBefore(tbl, addF); }
  }
  // v3.142: позиция из таблицы открывается карточкой, как обычный товар; в накладную — только по «Собрать»
  function tsCard(it, src, doc, already) {
    var old = document.getElementById('bz-tscard'); if (old) { old.remove(); }
    var w = document.createElement('div'); w.id = 'bz-tscard'; w.setAttribute('role', 'dialog');
    var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (txt != null) { e.textContent = txt; } return e; };
    var top = el('div', 'bz-tc-top'), back = el('button', 'bz bz-tc-back'); back.type = 'button'; back.setAttribute('aria-label', 'Назад');
    back.innerHTML = '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"/></svg>';
    top.appendChild(back); w.appendChild(top);
    w.appendChild(el('div', 'bz-tc-shop', dopyShop() || ''));
    var sub = el('div', 'bz-tc-sub', 'Сборка заказа № '); sub.appendChild(el('b', '', doc)); w.appendChild(sub);
    w.appendChild(el('div', 'bz-tc-chip', 'Сушняк · ' + src.title));
    var img = el('div', 'bz-tc-img'); w.appendChild(img);
    imgResolve(String(it.code).replace(/\D/g, ''), null, function (u) { if (u && img.isConnected) { var im = new Image(); im.alt = ''; im.src = u; img.appendChild(im); } else { img.style.display = 'none'; } });
    var box = el('div', 'bz-tc-box'); box.appendChild(el('div', 'bz-tc-nm', it.name));
    var kvs = el('div', 'bz-tc-kvs');
    var kv = function (k, v) { var d = el('div', 'bz-tc-kv'); d.appendChild(el('span', 'k', k)); d.appendChild(el('span', 'v', v)); kvs.appendChild(d); return d; };
    kv('Артикул', it.code); kv('Надо', String(it.qty) + (it.per ? ' шт.' : '')); kv('Остаток', String(REST[it.code] == null ? '—' : REST[it.code]));
    var kIn = kv('В накладную', '');
    box.appendChild(kvs);
    if (already) { box.appendChild(el('div', 'bz-tc-note', 'Уже в заказе — при «Собрать» будет внесено ещё раз')); }
    w.appendChild(box);
    var row = el('div', 'bz-tc-row'); row.appendChild(el('span', 'bz-tc-l', 'Кол-во:'));
    var inp = el('input', 'bz bz-tc-in'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.value = String(it.qty);
    var go = el('button', 'bz bz-tc-go', 'Собрать'); go.type = 'button';
    row.appendChild(inp); row.appendChild(go); w.appendChild(row);
    var msg = el('div', 'bz-tc-msg'); w.appendChild(msg);
    var cnt = function () { var q = tsNum(inp.value); if (!(q > 0)) { return 0; } return Math.round((it.per ? q * it.per : q) * 1000) / 1000; };
    var upd = function () { var c = cnt(); kIn.querySelector('.v').textContent = c ? (it.per ? c + ' л' : String(c)) : '—'; };
    inp.addEventListener('input', upd); upd();
    var close = function () { if (w.isConnected) { w.remove(); } document.documentElement.classList.remove('bz-tc-open'); };
    // системная «Назад» закрывает карточку, а не уводит со страницы
    try { history.pushState({ bz: 1, bzTs: it.code }, '', location.href); } catch (e) {}
    var onPop = function () { window.removeEventListener('popstate', onPop); close(); };
    window.addEventListener('popstate', onPop);
    back.addEventListener('click', function () { try { history.back(); } catch (e) { close(); } });
    go.addEventListener('click', function () {
      var c = cnt(); if (!c) { msg.textContent = 'Укажите количество'; inp.focus(); return; }
      msg.textContent = '';
      tsAsk(it, src, doc, c, function () { window.removeEventListener('popstate', onPop); close(); });
    });
    document.body.appendChild(w); document.documentElement.classList.add('bz-tc-open');
    try { w.scrollTop = 0; } catch (e) {}
  }
  // «Собрать» в карточке: вопрос про единицы → при «Да» товар вносится в накладную (count — уже в нужных единицах)
  function tsAsk(it, src, doc, count, onDone) {
    var old = document.getElementById('bz-dopy-ask'); if (old) { old.remove(); }
    var w = document.createElement('div'); w.id = 'bz-dopy-ask';
    var p = document.createElement('div'); p.className = 'bz-da-t'; p.textContent = src.ask;
    var d = document.createElement('div'); d.className = 'bz-da-i';
    var b1 = document.createElement('b'); b1.textContent = it.code; d.appendChild(b1);
    d.appendChild(document.createTextNode(' ' + it.name + ' — '));
    var b2 = document.createElement('b'); b2.textContent = it.per ? count + ' л' : String(count); d.appendChild(b2);
    var row = document.createElement('div'); row.className = 'bz-da-b';
    var no = document.createElement('button'); no.type = 'button'; no.className = 'bz bz-da-no'; no.textContent = 'Нет';
    var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'bz bz-da-ok'; ok.textContent = 'Да';
    row.appendChild(no); row.appendChild(ok); row.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
    w.appendChild(p); w.appendChild(d); w.appendChild(row);
    document.body.appendChild(w);
    no.addEventListener('click', function () { w.remove(); });
    ok.addEventListener('click', function () {
      if (ok.disabled) { return; }
      ok.disabled = true; no.disabled = true; ok.textContent = 'Вношу…';
      var u = location.pathname + '?page=order&term=1&action=add_new_offer&code=' + encodeURIComponent(it.code) + '&count=' + encodeURIComponent(String(count)) + '&doc_id=' + encodeURIComponent(doc) + '&storage_type=3';
      fetch(u, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) {
        if (!r.ok) { throw 0; }
        var all = tsDone(), e = all[doc] || (all[doc] = { t: 0, c: {} });
        e.t = Date.now(); e.c[it.code] = count; jset(TSK, all);
        try { evPush({ t: 'add', doc: doc, code: it.code, item: it.name, qty: count, shop: dopyShop() || '', st: 'Сушняк', x: 'Таблица: ' + src.title }); } catch (x) {}
        w.remove(); if (onDone) { onDone(); }
        var list = location.pathname + '?page=order&term=1&doc_id=' + encodeURIComponent(doc) + '&storage_type=3';
        // убираем запись карточки из истории, затем обновляем список
        if (history.state && history.state.bzTs) { try { history.back(); } catch (x) {} tmo(function () { goTo(list, 'replace'); }, 120); }
        else { goTo(list, 'replace'); }
      }).catch(function () {
        p.textContent = 'Не получилось внести — проверьте связь и попробуйте ещё раз';
        ok.disabled = false; no.disabled = false; ok.textContent = 'Да';
      });
    });
  }
  // «Без типа»: под кнопкой «+ Добавить товар» — кнопка «Допы», открывает таблицу «Заказник всего»
  var DOPY_SHEET = 'https://docs.google.com/spreadsheets/d/1vXj1wWjL6GCOqC_0_b36ATlp5c-8ApsAP4CjBykKUv0/edit?usp=sharing';
  function dopyLink() {
    if (!onListPage() || qp('storage_type') !== '0' || document.querySelector('a.bz-dopylink')) { return; }
    var add = document.querySelector('a.bz-addbtn'); if (!add || !add.parentNode) { return; }
    var a = document.createElement('a'); a.className = 'bz-addbtn bz-dopylink'; a.href = DOPY_SHEET; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'Допы';
    add.parentNode.insertBefore(a, add.nextSibling);
  }
  function dopyOn() { return onListPage() && qp('storage_type') === '3' && /^105\d{8,}$/.test(qp('doc_id')); }
  var dopyName = '', dopyLast = null;
  function dopyStart() {
    if (!dopyOn()) { return; }
    // адрес после «Добавить товар в заказ» убираем из истории, чтобы обновление страницы не добавило товар ещё раз
    if (qp('action') === 'add_new_offer') {
      try { var cu = new URL(location.href); ['action', 'code', 'count'].forEach(function (k) { cu.searchParams.delete(k); }); history.replaceState(history.state, '', cu.pathname + cu.search); } catch (e) {}
    }
    dopyName = dopyName || dopyShop();
    if (!dopyName) { return; }
    var doc = qp('doc_id'), csvT, visT, nC = 0, nV = 0;
    var go = function () {
      if (!nC || !nV || !dopyOn() || qp('doc_id') !== doc) { return; }
      if (csvT === null) { if (!document.querySelector('.bz-dopy')) { dopyRender(null, doc, true); } return; }
      // пока список видимых строк не получен ни разу — ничего не показываем, чтобы не вылезли скрытые строки
      if (!visT) { if (!document.querySelector('.bz-dopy')) { dopyRender(null, doc, true); } return; }
      dopyLast = dopyRows(csvT, dopyName, dopyVisible(visT));
      dopyRender(dopyLast, doc, false);
    };
    gsLoad(GS_DOPY, GSK_DOPY, 0, function (t) { nC++; if (t !== null || csvT === undefined) { csvT = t; } go(); });
    gsLoad(GS_DOPY_VIS, GSK_DOPYV, 0, function (t) { nV++; if (t !== null || visT === undefined) { visT = t; } go(); });
  }
  function dopyRender(items, doc, offline) {
    var old = document.querySelector('table.bz-dopy'); if (old) { old.remove(); }
    if (!items || !items.length) { if (!offline) { return; } }
    var de = dopyDoneGet()[doc] || {}, done = de.c || {}, skip = de.s || {};
    var tbl = document.createElement('table'); tbl.className = 'bz-tbl bz-dopy';
    var tb = document.createElement('tbody'); tbl.appendChild(tb);
    if (offline && (!items || !items.length)) {
      var er = document.createElement('tr'), et = document.createElement('td'); et.colSpan = 5; et.className = 'bz-dop-msg'; et.textContent = 'Допы: нет связи с таблицей';
      er.appendChild(et); tb.appendChild(er);
    }
    (items || []).forEach(function (it) {
      var tr = document.createElement('tr'); tr.className = 'bz-r bz-dop';
      var dq = it.code && done.hasOwnProperty(it.code) ? done[it.code] : null, key = dopyItemKey(it), sk = dq === null && !!skip[key];
      if (dq !== null) { tr.classList.add('bz-dop-done'); }
      if (sk) { tr.classList.add('bz-dop-skip'); }
      if (!it.code) { tr.classList.add('bz-dop-na'); }
      var c = ['', '', '', '', ''].map(function () { var d = document.createElement('td'); tr.appendChild(d); return d; });
      c[0].textContent = dq !== null ? '✓' : sk ? '–' : '+';
      c[1].textContent = it.code || '—'; c[1].setAttribute('data-sec', 'Допы');
      c[2].textContent = it.name + (sk ? ' · пропущено' : '') + (!it.code ? (it.bad ? ' · несколько артикулов' : ' · нет артикула') : '') + (dq !== null && dq !== it.qty ? ' · внесено ' + dq : '');
      c[3].textContent = String(it.qty);
      c[4].textContent = dq !== null ? String(dq) : '0';
      tr.addEventListener('click', function () { dopyAsk(it, doc, dq, sk); });
      tb.appendChild(tr);
    });
    // место: сразу под списком товаров; если списка нет — над формой «Добавить товар в заказ»
    var main = document.querySelector('table.bz-tbl:not(.bz-dopy)');
    var addIn = document.querySelector('input[name=action][value=add_new_offer]'), addF = addIn && addIn.form;
    if (main && main.parentNode) { main.parentNode.insertBefore(tbl, main.nextSibling); }
    else if (addF && addF.parentNode) { addF.parentNode.insertBefore(tbl, addF); }
    else { return; }
  }
  function dopyItemKey(it) { return it.code || ('n:' + dopyKey(it.name)); }
  function dopySetSkip(doc, it, on) {
    var all = dopyDoneGet(), e = all[doc] || (all[doc] = { t: 0, c: {} });
    if (!e.s) { e.s = {}; }
    if (on) { e.s[dopyItemKey(it)] = 1; } else { delete e.s[dopyItemKey(it)]; }
    e.t = Date.now(); jset(DOPYK, all);
  }
  function dopyAsk(it, doc, dq, sk) {
    var old = document.getElementById('bz-dopy-ask'); if (old) { old.remove(); }
    var w = document.createElement('div'); w.id = 'bz-dopy-ask';
    var p = document.createElement('div'); p.className = 'bz-da-t';
    p.textContent = dq !== null ? 'Уже внесено (' + dq + '). Внести ещё раз?' : sk ? 'Позиция пропущена' : !it.code ? 'У позиции нет артикула — внести нельзя' : 'Внести в накладную?';
    var d = document.createElement('div'); d.className = 'bz-da-i';
    var b1 = document.createElement('b'); b1.textContent = it.code; d.appendChild(b1);
    d.appendChild(document.createTextNode(' ' + it.name + ' — '));
    var b2 = document.createElement('b'); b2.textContent = it.qty + ' шт.'; d.appendChild(b2);
    var row = document.createElement('div'); row.className = 'bz-da-b';
    var no = document.createElement('button'); no.type = 'button'; no.className = 'bz bz-da-no'; no.textContent = 'Отмена';
    var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'bz bz-da-ok'; ok.textContent = 'Внести';
    var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'bz bz-da-sk'; sb.textContent = sk ? 'Вернуть' : 'Пропустить';
    row.appendChild(no);
    if (dq === null) { row.appendChild(sb); }
    if (it.code) { row.appendChild(ok); }
    row.style.gridTemplateColumns = 'repeat(' + row.children.length + ',minmax(0,1fr))';
    sb.addEventListener('click', function () {
      dopySetSkip(doc, it, !sk); w.remove();
      var tbl = document.querySelector('table.bz-dopy');
      if (tbl && dopyLast) { dopyRender(dopyLast, doc, false); }
    });
    w.appendChild(p); w.appendChild(d); w.appendChild(row);
    document.body.appendChild(w);
    no.addEventListener('click', function () { w.remove(); });
    ok.addEventListener('click', function () {
      if (ok.disabled) { return; }
      ok.disabled = true; no.disabled = true; ok.textContent = 'Вношу…';
      var u = location.pathname + '?page=order&term=1&action=add_new_offer&code=' + encodeURIComponent(it.code) + '&count=' + encodeURIComponent(String(it.qty)) + '&doc_id=' + encodeURIComponent(doc) + '&storage_type=3';
      fetch(u, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) {
        if (!r.ok) { throw 0; }
        var all = dopyDoneGet(), e = all[doc] || (all[doc] = { t: 0, c: {} });
        e.t = Date.now(); e.c[it.code] = it.qty; jset(DOPYK, all);
        try { evPush({ t: 'add', doc: doc, code: it.code, item: it.name, qty: it.qty, shop: dopyShop() || '', st: 'Сушняк', x: 'Допы' }); } catch (x) {}
        w.remove();
        goTo(location.pathname + '?page=order&term=1&doc_id=' + encodeURIComponent(doc) + '&storage_type=3', 'replace');
      }).catch(function () {
        p.textContent = 'Не получилось внести — проверьте связь и попробуйте ещё раз';
        ok.disabled = false; no.disabled = false; ok.textContent = 'Внести';
      });
    });
  }
  // ---------- «Остаток на складе» (offers_rest): кэш по коду товара + догрузка недостающих ----------
  // ---------- v3.111: картинки товаров — найденная ссылка запоминается (bz-img-v1), кандидаты проверяются
  // одновременно, а на странице списка картинки всех позиций заранее находятся и прогреваются фоном —
  // так новые магазины и новые товары попадают в кэш сами, без ручной подгрузки.
  var IMGK = 'bz-img-v1', IMG_NONE_MS = 3 * 864e5, IMG_OK_MS = 30 * 864e5, imgMem = null, imgQ = {};
  function imgCache() { if (!imgMem) { imgMem = jget(IMGK) || {}; } return imgMem; }
  function imgPut(d, u) {
    var c = imgCache(); c[d] = [u, Date.now()];
    clearTimeout(imgPut.t); imgPut.t = tmo(function () { try { jset(IMGK, imgMem); } catch (e) {} }, 400);
  }
  function imgCands(d, origSrc) {
    var cand = [], PM = picmap();
    if (PM.hasOwnProperty(d)) { cand.push(PM[d]); }
    cand.push('https://berezka.cy/images/berezka/00' + d + '_1.jpg');
    cand.push('https://berezka.cy/images/berezka/00' + d + '_1.png');
    if (origSrc) { cand.push(origSrc); }
    return cand.filter(function (u, i, a) { return u && a.indexOf(u) === i; });
  }
  // cb(url) — первая по приоритету рабочая ссылка, или '' если ни одна не загрузилась
  function imgResolve(d, origSrc, cb) {
    var c = imgCache()[d], now = Date.now();
    if (c && c[0] && now - c[1] < IMG_OK_MS) { cb(c[0]); return; }
    if (c && !c[0] && now - c[1] < IMG_NONE_MS) { cb(''); return; }
    if (imgQ[d]) { imgQ[d].push(cb); return; }
    imgQ[d] = [cb];
    var cand = imgCands(d, origSrc), st0 = cand.map(function () { return 0; }), fin = false;
    var settle = function () {
      if (fin) { return; }
      for (var i = 0; i < cand.length; i++) {
        if (st0[i] === 0) { return; }
        if (st0[i] === 1) { break; }
      }
      fin = true;
      var u = i < cand.length ? cand[i] : '';
      imgPut(d, u);
      var ws = imgQ[d]; delete imgQ[d];
      ws.forEach(function (f) { try { f(u); } catch (e) {} });
    };
    if (!cand.length) { st0 = []; settle(); return; }
    cand.forEach(function (u, i) {
      var t = new Image();
      t.onload = function () { st0[i] = 1; settle(); };
      t.onerror = function () { st0[i] = 2; settle(); };
      t.src = u;
    });
  }
  // фоновый прогрев картинок для позиций списка: по 3 одновременно, только пока вкладка видна
  function imgWarm(codes) {
    var list = codes.map(function (c) { return String(c).replace(/\D/g, ''); }).filter(function (d, i, a) {
      if (!d || a.indexOf(d) !== i) { return false; }
      var c = imgCache()[d]; return !(c && Date.now() - c[1] < (c[0] ? IMG_OK_MS : IMG_NONE_MS));
    });
    var i = 0, run = 0;
    var next = function () {
      if (dead()) { return; }
      if (document.hidden) { tmo(next, 1500); return; }
      while (run < 3 && i < list.length) {
        run++;
        imgResolve(list[i++], null, function () { run--; tmo(next, 30); });
      }
    };
    tmo(next, 600);
  }
  var REST = {}, restSeq = 0, restWaiters = {};
  // v3.111: остатки и «собрано по накладным» запоминаются в localStorage между страницами — при переходе
  // список → товар → список цифры видны сразу, а свежие значения подтягиваются фоном и заменяют их.
  var RESTK = 'bz-rest-v1', SHIPK = 'bz-ship-v1', REST_MAX = 15 * 60e3, RESTC = {}, restFresh = {}, RESTT = {}, REST_EVERY = 10000;   // v3.124: остатки в списке — раз в 10 с
  try {
    var rc0 = jget(RESTK), now0 = Date.now();
    if (rc0 && rc0.r) { Object.keys(rc0.r).forEach(function (k) { var e = rc0.r[k]; if (e && now0 - e[1] < REST_MAX) { REST[k] = e[0]; RESTT[k] = e[1]; if (now0 - e[1] >= REST_EVERY) { RESTC[k] = 1; } } }); }
  } catch (e) {}
  function restSave(codes) {
    try {
      var rc = jget(RESTK) || { r: {} }, now = Date.now(), r = rc.r || {};
      codes.forEach(function (c) { if (REST.hasOwnProperty(c)) { r[c] = [REST[c], now]; } });
      Object.keys(r).forEach(function (k) { if (now - r[k][1] > REST_MAX) { delete r[k]; } });
      jset(RESTK, { r: r });
    } catch (e) {}
  }
  function fetchRest(codes, seq) {
    fetch('/br/shops/index.php?page=offers_movement&page2=offers_rest', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'filter_code=' + encodeURIComponent(codes.join(','))
    }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html'), seen = {};
      var tabs = doc.querySelectorAll('table');
      for (var ti = 0; ti < tabs.length; ti++) {
        var rr = tabs[ti].rows; if (!rr || !rr.length) { continue; }
        var hdr = [].map.call(rr[0].cells, function (c) { return c.textContent.trim(); });
        var ci = hdr.indexOf('Код'), ri = hdr.indexOf('Остаток на складе');
        if (ci < 0 || ri < 0) { continue; }
        for (var rj = 1; rj < rr.length; rj++) {
          var dc = rr[rj].cells; if (dc.length <= ci || dc.length <= ri) { continue; }
          REST[dc[ci].textContent.trim()] = dc[ri].textContent.trim(); seen[dc[ci].textContent.trim()] = 1;
        }
        break;
      }
      // коды, которых нет в ответе, больше не запрашиваем (раньше такой код вызывал бесконечный круг запрос → перестройка → запрос)
      codes.forEach(function (code) { if (!seen[code]) { REST[code] = '—'; } delete RESTC[code]; restFresh[code] = 1; RESTT[code] = Date.now(); });
      restSave(codes);
    }).then(function () {
      codes.forEach(function (code) {
        var ws = restWaiters[code]; if (!ws) { return; }
        delete restWaiters[code];
        ws.forEach(function (fn) { try { fn(); } catch (e) {} });
      });
      if (seq === restSeq && onListPage()) { apply(); }
      else if (seq < 0 && onListPage()) { syncRestColumn([].slice.call(document.querySelectorAll('tr'))); }
    }).catch(function () {
      codes.forEach(function (code) {
        var ws = restWaiters[code]; if (!ws) { return; }
        delete restWaiters[code];
        ws.forEach(function (fn) { try { fn(); } catch (e) {} });
      });
    });
  }
  // v3.124: пока открыт список товаров — тихо обновляем остатки раз в 10 с (только те, что старше 10 с), без перестройки списка
  var restTm = 0;
  function restTickStart() {
    clearTimeout(restTm);
    restTm = tmo(function tick() {
      if (dead() || !onListPage()) { return; }
      if (!document.hidden && !document.querySelector('#bz-modal')) {
        var now = Date.now(), codes = [];
        [].forEach.call(document.querySelectorAll('tr'), function (r) { if (r.id && isProd(r)) { var c = tx(r.children[1]); if (c && !(now - (RESTT[c] || 0) < REST_EVERY - 2000) && codes.indexOf(c) < 0) { codes.push(c); } } });
        if (codes.length) { fetchRestQuiet(codes); }
        ensureShip(function () { if (onListPage() && !dead()) { syncRestColumn([].slice.call(document.querySelectorAll('tr'))); } });
      }
      restTm = tmo(tick, REST_EVERY);
    }, REST_EVERY);
  }
  function fetchRestQuiet(codes) {
    var my = ++restSeq; codes.forEach(function (c) { RESTT[c] = Date.now(); });   // не дублируем запрос, пока ждём ответ
    fetchRest(codes, -my);   // отрицательный номер: по ответу обновляем только колонку «Ост.», список не перестраиваем
  }
  // ---------- «Живой» остаток: из «Остаток на складе» (REST) вычитаем «Кол-во (собрано)» по всем открытым
  // накладным склада Warehouse (статус NEW/PICKED) — печать каждой из них отдаёт актуальное (редактируется
  // «мгновенно») собранное количество. Список накладных + печать каждой — тяжёлые запросы, поэтому кэш на SHIP_TTL.
  var SHIP = {}, SHIPD = {}, shipReady = false, shipAt = 0, shipPending = false, shipSubs = [], shipAskedOnce = false;
  var SHIP_TTL = 90000;
  try { var sc0 = jget(SHIPK); if (sc0 && sc0.s && Date.now() - sc0.t < SHIP_TTL) { SHIP = sc0.s; SHIPD = sc0.d || {}; shipReady = true; shipAt = sc0.t; } } catch (e) {}
  function parseShipmentDocs(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var tabs = doc.querySelectorAll('table');
    for (var ti = 0; ti < tabs.length; ti++) {
      var rows = tabs[ti].rows; if (!rows || rows.length < 3) { continue; }
      var hdr = [].map.call(rows[0].cells, function (c) { return c.textContent.trim(); });
      var iSt = hdr.indexOf('Статус'), iWh = hdr.indexOf('Склад отгрузки'), iDoc = hdr.indexOf('Документ');
      if (iSt < 0 || iWh < 0 || iDoc < 0) { continue; }
      var out = [];
      for (var ri = 2; ri < rows.length; ri++) {
        var c = rows[ri].cells; if (c.length <= iSt || c.length <= iWh || c.length <= iDoc) { continue; }
        var status = c[iSt].textContent.trim(), wh = c[iWh].textContent.trim();
        // v3.113: ACCEPTING тоже вычитаем — товар уже уехал в магазин, но «Остаток на складе» в WMS списывается только после закрытия (CLOSED)
        // v3.114: плюс закрытые (CLOSED/COMPLETED) накладные с сегодняшней датой
        var iDt = hdr.indexOf('Дата'), dt = iDt >= 0 && c[iDt] ? c[iDt].textContent.trim() : '';
        var td0 = new Date(), today = ('0' + td0.getDate()).slice(-2) + '.' + ('0' + (td0.getMonth() + 1)).slice(-2) + '.' + td0.getFullYear();
        var actual = /^(NEW|PICKED|ACCEPTING)$/.test(status) || (/^(CLOSED|COMPLETED)$/.test(status) && dt.slice(0, 10) === today);
        if (!actual || wh !== 'Warehouse') { continue; }
        var a = c[iDoc].querySelector('a[href*="print_doc.php"]'); if (!a) { continue; }
        var m = /doc_id=([^&]+)&hash=([0-9a-f]+)/.exec(a.getAttribute('href') || '');
        if (m) {
          var iShop = -1; hdr.forEach(function (h, k) { if (iShop < 0 && /при[её]мк|магазин|получат|клиент|shop/i.test(h)) { iShop = k; } });
          out.push({ id: m[1], hash: m[2], num: a.textContent.trim() || m[1], shop: iShop >= 0 && c[iShop] ? c[iShop].textContent.trim() : '' });
        }
      }
      return out;
    }
    return [];
  }
  function addPrintDocSums(html, into, d, det) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var tabs = doc.querySelectorAll('table');
    for (var ti = 0; ti < tabs.length; ti++) {
      var rows = tabs[ti].rows; if (!rows || !rows.length) { continue; }
      var hdr = [].map.call(rows[0].cells, function (c) { return c.textContent.trim(); });
      var iCode = hdr.indexOf('Код'), iSob = hdr.indexOf('Кол-во (собрано)');
      if (iCode < 0 || iSob < 0) { continue; }
      for (var ri = 1; ri < rows.length; ri++) {
        var c = rows[ri].cells; if (c.length <= iCode || c.length <= iSob) { continue; }
        var code = c[iCode].textContent.trim(); if (!code) { continue; }
        var qty = parseFloat((c[iSob].textContent.trim() || '0').replace(',', '.')) || 0;
        into[code] = (into[code] || 0) + qty;
        if (det && qty) { (det[code] || (det[code] = [])).push([d.shop || '', d.num || d.id, qty]); }
      }
      return;
    }
  }
  function ensureShip(cb) {
    if (shipReady && (Date.now() - shipAt) < SHIP_TTL) { if (cb) { cb(); } return; }
    if (cb) { shipSubs.push(cb); }
    if (shipPending) { return; }
    shipPending = true;
    fetch('/br/shops/index.php?page=load_shipment&page2=load_shipment', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (html) {
        var docs = parseShipmentDocs(html), ns = {}, nd = {};
        return Promise.all(docs.map(function (d) {
          return fetch('/br/shops/print_doc.php?doc_id=' + encodeURIComponent(d.id) + '&hash=' + encodeURIComponent(d.hash), { credentials: 'same-origin', cache: 'no-store' })
            .then(function (r) { return r.text(); })
            .then(function (html2) { addPrintDocSums(html2, ns, d, nd); })
            .catch(function () {});
        })).then(function () { SHIP = ns; SHIPD = nd; });
      })
      .catch(function () {})
      .then(function () {
        shipReady = true; shipAt = Date.now(); shipPending = false;
        try { jset(SHIPK, { t: shipAt, s: SHIP, d: SHIPD }); } catch (e) {}
        var subs = shipSubs; shipSubs = [];
        subs.forEach(function (fn) { try { fn(); } catch (e) {} });
      });
  }
  // «Остаток на складе» (REST) минус «собрано» по открытым накладным (SHIP) — то, что показываем в хенди.
  function liveRest(code) {
    if (!REST.hasOwnProperty(code)) { return null; }
    var base = parseFloat(String(REST[code]).replace(',', '.'));
    if (isNaN(base)) { return REST[code]; }
    var sub = SHIP.hasOwnProperty(code) ? SHIP[code] : 0;
    return String(Math.round((base - sub) * 100) / 100);
  }
  // Добавляет колонку «Остаток» (однократно) и заполняет её из кэша; возвращает коды, которых в кэше ещё нет.
  function syncRestColumn(rows) {
    var missing = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], c = r.children;
      if (c.length === 5 && tx(c[1]) === 'Код' && tx(c[3]) === 'Надо') {
        var th = document.createElement('td'); th.textContent = tl('Ост.'); r.appendChild(th); continue;
      }
      if (r.id && (c.length === 5 || c.length === 6) && /^\d+$/.test(tx(c[0])) && !r.querySelector('table') && !r.closest('table.bz-docsrc')) {
        var cell = c[5]; if (!cell) { cell = document.createElement('td'); r.appendChild(cell); }
        var code = tx(c[1]);
        if (REST.hasOwnProperty(code)) { cell.textContent = shipReady ? liveRest(code) : '…'; cell.title = 'склад ' + REST[code] + (SHIP[code] ? ' − накл. ' + SHIP[code] : ''); cell.style.opacity = RESTC[code] ? '.55' : ''; }
        else { if (!cell.textContent) { cell.textContent = '…'; } if (missing.indexOf(code) < 0) { missing.push(code); } }
      }
    }
    return missing;
  }
  function listUrl() {
    var u = new URL(location.href);
    ['barcode', 'code_next', 'action', 'offer_code', 'scan_time', 'picked_count'].forEach(function (k) { u.searchParams.delete(k); });
    return u.pathname + u.search;
  }
  // Позиции, которые уже обработаны в этом заказе (Собрать / Нет в наличии): красными они считаются, даже если собрано 0.
  function procGet(id) { var d = jget(PKEY) || {}; return (d[id] && d[id].c) || {}; }
  function procAdd(id, code) {
    var d = jget(PKEY) || {}, now = Date.now();
    Object.keys(d).forEach(function (k) { if (now - (d[k].ts || 0) > 14 * 864e5) { delete d[k]; } });
    var e = d[id] || { c: {} }; e.c[code] = 1; e.ts = now; d[id] = e; jset(PKEY, d);
  }
  // Запоминаем строку, с которой открыли товар, и то, что товар «обработан» (Собрать / Пропустить / Нет в наличии).
  function trackReturn() {
    if (!st.dark) { return; }
    var now = Date.now(), r = jget(RKEY);
    if (onListPage()) {
      dl('click', function (e) {
        var a = e.target && e.target.closest && e.target.closest('a[href*="barcode="]'); if (!a) { return; }
        var row = a.closest('tr'), ids = [], x = row;
        while (x && (x = x.nextElementSibling) && ids.length < 4) { if (isProd(x)) { ids.push(x.id); } }
        var m = /[?&]barcode=([^&#]*)/.exec(a.getAttribute('href') || '');
        jset(RKEY, { c: m ? decodeURIComponent(m[1]) : (row ? row.id : ''), nx: ids, list: location.pathname + location.search, go: 0, ts: Date.now(), top: row ? Math.round(row.getBoundingClientRect().top) : null });
      }, true);
      if (r && r.go && now - r.go < 10 * 60e3) { returnToRow(r); }
      else if (r && !r.go && now - (r.ts || 0) < 10 * 60e3 && r.list === location.pathname + location.search) {
        // системная «Назад» из карточки товара: браузер вернул страницу в начало — идём к строке, откуда открывали товар
        var nt = null; try { nt = performance.getEntriesByType('navigation')[0]; } catch (e) { }
        if (nt && nt.type === 'back_forward') { r.exact = 1; returnToRow(r); }
      }
      return;
    }
    if (!onItemPage()) { return; }
    // Сразу после «Собрать/Пропустить/Нет в наличии» сайт мог сам открыть следующий товар — вместо него возвращаем к списку.
    // Это только первый переход со страницы, где нажали кнопку (реферер = она же). Любой следующий переход — ваше нажатие:
    // страница-список с barcode в адресе, ссылка «следующий товар» и т. п. — товар открывается как обычно.
    var ref = null; try { ref = document.referrer ? new URL(document.referrer) : null; } catch (e) { }
    var fresh = !!(r && r.go && now - r.go < 30e3);
    var first = fresh && (ref ? (!!r.from && ref.href.split('#')[0] === r.from) : now - r.go < 8e3);
    if (first && r.c !== qp('barcode')) { if (window.__bzBM && softAllowed()) { goTo(listUrl(), 'replace'); } else { location.replace(listUrl()); } return; }
    if (fresh) { r.go = 0; r.exact = 0; jset(RKEY, r); }   // этот переход «использован»: следующие нажатия не считаются автопереходом
    if (!r || r.c !== qp('barcode')) { r = { c: qp('barcode'), nx: [], list: listUrl(), go: 0, ts: now }; jset(RKEY, r); }
    var mark = function (kind) {
      if (kind === 'pick' || kind === 'none') { procAdd(qp('doc_id'), qp('barcode')); }
      var q = jget(RKEY);
      if (!q || q.c !== qp('barcode')) { q = { c: qp('barcode'), nx: [], list: listUrl(), ts: Date.now() }; }
      q.go = Date.now(); q.from = location.href.split('#')[0]; jset(RKEY, q);
    };
    dl('submit', function () { mark('pick'); }, true);
    // «В начало» и другие ссылки на список этого заказа: вернуться к той же строке
    dl('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) { return; }
      var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (er) { return; }
      if (u.searchParams.get('page') !== 'order' || u.searchParams.get('doc_id') !== qp('doc_id')) { return; }
      if (u.searchParams.get('barcode')) {   // нажали ссылку на товар — это ручной переход, автовозврат к списку не нужен
        var q0 = jget(RKEY); if (q0 && q0.go) { q0.go = 0; q0.exact = 0; jset(RKEY, q0); }
        return;
      }
      var q = jget(RKEY), t = Date.now(), fresh = q && q.go && t - q.go < 60e3;
      if (!q || q.c !== qp('barcode')) { q = { c: qp('barcode'), nx: [], list: listUrl(), ts: t }; }
      if (!fresh) { q.exact = 1; }
      q.go = t; q.from = location.href.split('#')[0]; jset(RKEY, q);
    }, true);
    dl('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('input,button'); if (!b) { return; }
      var t = (b.value || b.textContent || '').toLowerCase();
      if (/редактир/.test(t)) { return; }
      if (/нет в ?наличии|нет вналичии|out of stock/.test(t)) { mark('none'); }
      else if (/пропустить|skip/.test(t)) { mark('skip'); }
      else if (/собрать|pick/.test(t)) { mark('pick'); }
    }, true);
  }
  // Не даём браузеру самому восстанавливать прокрутку (он делает это позже и сбивает позицию), и держим позицию, пока не коснулись экрана.
  function holdScroll(fn) {
    var stop = false, tm = [], ro = null;
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    var halt = function () { stop = true; tm.forEach(clearTimeout); if (ro) { ro.disconnect(); } };
    ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (ev) { wl(ev, halt, { once: true, passive: true, capture: true }); });
    var run = function (final) { if (!stop) { fn(final); } };
    run(false);
    [120, 350, 700, 1200, 2000].forEach(function (d) { tm.push(tmo(function () { run(false); }, d)); });
    // v3.128: пока страница дорисовывается (остатки, допы, картинки), высота блоков выше меняется — поправляем позицию
    // сразу при изменении размеров, до отрисовки кадра (ResizeObserver), а не по таймеру: так список не «прыгает»
    window.__bzHold = Date.now();
    if (window.ResizeObserver && document.body) {
      var t0 = Date.now();
      ro = new ResizeObserver(function () { if (!stop && Date.now() - t0 < 3000) { fn(false); } else { ro.disconnect(); } });
      ro.observe(document.body);
      var tbl = document.querySelector('table.bz-tbl'); if (tbl) { ro.observe(tbl); }
      tm.push(tmo(function () { ro.disconnect(); }, 3100));
    }
    wl('load', function () { tm.push(tmo(function () { run(true); }, 150)); });
    if (document.readyState === 'complete') { tm.push(tmo(function () { run(true); }, 450)); }
  }
  function returnToRow(r) {
    var ex = !!r.exact, topSaved = (ex && typeof r.top === 'number') ? r.top : null;
    var tryScroll = function (final) {
      var tr = null, ids = [r.c].concat(r.nx || []);
      for (var i = 0; i < ids.length && !tr; i++) {
        var el = document.getElementById(ids[i]);
        if (!el || el.tagName !== 'TR' || !isProd(el)) { continue; }
        var u = curUs.filter(function (z) { return z.row === el; })[0];
        if (u && u.short && !ex) { continue; }   // позиция с недобором ушла вниз — идём к следующей на её месте
        tr = el;
      }
      if (!tr) { return; }
      // «Назад» на телефоне: строка встаёт на то же место экрана, где была; иначе — немного ниже панели
      var off = topSaved !== null ? topSaved : ((bar ? bar.offsetHeight : 0) + 90);
      var y = tr.getBoundingClientRect().top + (window.pageYOffset || 0) - off;
      window.scrollTo(0, Math.max(0, y));
      if (final) { tr.classList.add('bz-flash'); tmo(function () { tr.classList.remove('bz-flash'); }, 2400); }
    };
    r.go = 0; r.exact = 0; jset(RKEY, r);
    holdScroll(tryScroll);
  }
  // Список магазинов: нажали на номер или вид сборки в карточке — запоминаем карточку; «Назад» возвращает на то же место списка.
  function trackDocsReturn() {
    if (!st.dark) { return; }
    var wrap = document.querySelector('.bz-docs'); if (!wrap) { return; }
    var KEYP = 'bz-pos-v1', here = location.pathname + location.search;
    dl('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('.bz-docs a[href]'); if (!a) { return; }
      var card = a.closest('.bz-doc'); if (!card) { return; }
      jset(KEYP, { u: here, h: a.getAttribute('href'), top: Math.round(card.getBoundingClientRect().top), y: Math.round(window.pageYOffset || 0), ts: Date.now() });
    }, true);
    var r = jget(KEYP), nt = null; try { nt = performance.getEntriesByType('navigation')[0]; } catch (e) { }
    if (!r || r.u !== here || Date.now() - (r.ts || 0) > 30 * 60e3 || !nt || nt.type !== 'back_forward') { return; }
    holdScroll(function (final) {
      var a = [].filter.call(wrap.querySelectorAll('a[href]'), function (x) { return x.getAttribute('href') === r.h; })[0], card = a && a.closest('.bz-doc');
      if (!card) { window.scrollTo(0, r.y || 0); return; }
      window.scrollTo(0, Math.max(0, card.getBoundingClientRect().top + (window.pageYOffset || 0) - r.top));
      if (final) { card.classList.add('bz-flash'); tmo(function () { card.classList.remove('bz-flash'); }, 2400); }
    });
  }
  // Прогресс сборки списка: всего позиций не уменьшается (запоминаем все виденные), собрано = обработанные + исчезнувшие из списка.
  // Общая часть вынесена в progFromIds(), чтобы ею же мог пользоваться фоновый опрос разделов на странице выбора заказа (liveTick).
  var PROG = null;
  function progFromIds(key, list) {
    var now = Date.now();
    var all = jget(SKEY2) || {};
    Object.keys(all).forEach(function (k) { if (now - (all[k].ts || 0) > 14 * 864e5) { delete all[k]; } });
    var e = all[key] || { ids: [] }, seen = {};
    e.ids.forEach(function (i) { seen[i] = 1; });
    var cur = {}, got = 0;
    list.forEach(function (u) {
      var id = u.id; cur[id] = 1; seen[id] = 1;
      var h = num(u.have);
      if ((h === h && h > 0) || u.proc) { got++; }
    });
    var ids = Object.keys(seen), gone = 0;
    ids.forEach(function (i) { if (!cur[i]) { gone++; } });
    var tot = ids.length, g = Math.min(tot, got + gone);
    e.ids = ids; e.ts = now; all[key] = e; jset(SKEY2, all);
    var dn = jget(DONEK) || {};
    Object.keys(dn).forEach(function (k) { if (now - (dn[k].ts || 0) > 14 * 864e5) { delete dn[k]; } });
    dn[key] = { d: tot > 0 && g >= tot ? 1 : 0, tot: tot, got: g, p: tot ? Math.round(1000 * g / tot) / 1000 : 0, ts: now };
    jset(DONEK, dn);
    return { tot: tot, got: g };
  }
  function calcProg(us) {
    if (!onListPage() || !us.length) { return null; }
    var key = qp('doc_id') + '|' + (qp('storage_type') || '0');
    var r = progFromIds(key, us.map(function (u) { return { id: u.row.id, have: u.have, proc: !!PROC[u.row.id] }; }));
    var sh = us.filter(function (u) { return u.short; }).length;
    // v3.139: недобор тоже кладём в общий прогресс — его забирает дашборд
    try { var dn = jget(DONEK) || {}; if (dn[key]) { dn[key].sh = sh; jset(DONEK, dn); } } catch (e) {}
    return { tot: r.tot, got: r.got, short: sh };
  }
  // v3.139: прогресс сборки по разделам (позиций / собрано / недобор), посчитанный на хенди, — на сервер для дашборда.
  // Хенди видит и уже собранные позиции, которые WMS убирает из списка, поэтому его цифры точнее, чем у дашборда.
  function progPush() {
    try {
      var tok = getToken(); if (!tok || !window.fetch) { return; }
      var dn = jget(DONEK) || {}, last = +(localStorage.getItem('bz-prog-push') || 0), out = {}, n = 0, mx = last;
      Object.keys(dn).forEach(function (k) { var e = dn[k]; if (e && e.ts > last && e.tot != null) { out[k] = { tot: e.tot, got: e.got, sh: e.sh == null ? null : e.sh, ts: e.ts }; n++; if (e.ts > mx) { mx = e.ts; } } });
      if (!n) { return; }
      fetch(AUTH_URL + 'prog', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ token: tok, p: out }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.ok) { localStorage.setItem('bz-prog-push', String(mx)); } })
        .catch(function () {});
    } catch (e) {}
  }
  function progLoop() { if (dead()) { return; } progPush(); tmo(progLoop, 20e3); }
  // Список без единой позиции = всё собрано: вид получает COMPLETED на странице выбора заказа.
  function markEmpty() {
    try {
      if (!onListPage() || document.querySelector('input[type=password]')) { return; }
      var key = qp('doc_id') + '|' + (qp('storage_type') || '0'), now = Date.now();
      var dn = jget(DONEK) || {};
      dn[key] = { d: 1, p: 1, ts: now }; jset(DONEK, dn);
    } catch (e) { }
  }
  // доля собранного по виду сборки (0…1) — для заливки кнопки вида на странице выбора заказа
  function typeProg(href) {
    var d = (jget(DONEK) || {}), m1 = /[?&]doc_id=([^&#]*)/.exec(href || ''), m2 = /[?&]storage_type=([^&#]*)/.exec(href || '');
    if (!m1) { return 0; }
    var e = d[m1[1] + '|' + (m2 ? m2[1] : '0')];
    if (!e) { return 0; }
    return e.d ? 1 : Math.max(0, Math.min(1, +e.p || 0));
  }
  function typeDone(href) {
    var d = (jget(DONEK) || {}), m1 = /[?&]doc_id=([^&#]*)/.exec(href || ''), m2 = /[?&]storage_type=([^&#]*)/.exec(href || '');
    if (!m1) { return false; }
    var e = d[m1[1] + '|' + (m2 ? m2[1] : '0')];
    return !!(e && e.d);
  }
  // «надо/собрано» по виду сборки — для текстового бейджа на странице выбора заказа (пока не COMPLETED)
  function typeCounts(href) {
    var d = (jget(DONEK) || {}), m1 = /[?&]doc_id=([^&#]*)/.exec(href || ''), m2 = /[?&]storage_type=([^&#]*)/.exec(href || '');
    if (!m1) { return null; }
    var e = d[m1[1] + '|' + (m2 ? m2[1] : '0')];
    // данных ещё нет вообще (раздел не опрошен live-поллингом) — бейдж не показываем;
    // но если раздел уже опрошен и в нём 0 позиций — это не «нет данных», а «0 | 0», и это нужно показать
    if (!e) { return null; }
    var tot = +e.tot || 0;
    return { tot: tot, got: Math.max(0, Math.min(tot, +e.got || 0)) };
  }
  // Счётчик вида сборки («надо | собрано», просто цифры) и заливка кнопки — используется и при первой отрисовке, и при живом обновлении.
  // Цвет (bz-cmp/bz-prog) по-прежнему различает «готово» (зелёный) и «в процессе» (обычный), текст теперь всегда цифры.
  var KEYOF = { 't-dry': 'сушяк', 't-cool': 'охлажденка', 't-frz': 'заморозка', 't-none': 'без типа' };
  function paintTypeState(a) {
    var href = a.getAttribute('href');
    var old = a.querySelector('.bz-cmp,.bz-prog'); if (old) { old.remove(); }
    var cls = ['t-dry', 't-cool', 't-frz', 't-none'].filter(function (c) { return a.classList.contains(c); })[0];
    var key = KEYOF[cls] || '';
    var cnt = typeCounts(href);
    // раздел без единой позиции (tot===0) — прогресс всегда «полный» (заливка на 100%), но это НЕ «готово»:
    // typeDone() для него остаётся false, бейдж — обычный «0 | 0» без зелёной галочки «выполнено»
    var tpv = (cnt && cnt.tot === 0) ? 1 : typeProg(href);
    if (tpv > 0) { a.style.setProperty('--f', FILLC[key] || '255,140,0'); a.style.setProperty('--p', Math.round(tpv * 100) + '%'); } else { a.style.setProperty('--p', '0%'); }
    if (cnt) {
      var pr = document.createElement('span'); pr.className = typeDone(href) ? 'bz-cmp' : 'bz-prog'; pr.textContent = cnt.tot + ' | ' + cnt.got; a.appendChild(pr);
    }
  }
  function repaintAllTypes() {
    var wrap = document.querySelector('.bz-docs'); if (!wrap) { return; }
    [].forEach.call(wrap.querySelectorAll('.bz-types a[href]'), paintTypeState);
  }
  var PROC = {};
  function apply() {
    PROC = onListPage() ? procGet(qp('doc_id')) : {};
    var rows = [].slice.call(document.querySelectorAll('tr'));
    if (onListPage()) {
      var missingRest = syncRestColumn(rows);
      if (!apply.__rf) {
        apply.__rf = 1;
        try { imgWarm(rows.filter(function (r) { return r.id && isProd(r); }).map(function (r) { return tx(r.children[1]); })); } catch (e) {}
        rows.forEach(function (r) { if (r.id && isProd(r)) { var c0 = tx(r.children[1]); if (RESTC[c0] && missingRest.indexOf(c0) < 0) { missingRest.push(c0); } } });
        restTickStart();
      }
      if (missingRest.length) { restSeq++; fetchRest(missingRest, restSeq); }
      if (!shipAskedOnce) { shipAskedOnce = true; ensureShip(function () { if (onListPage()) { apply(); } }); }
    }
    var us = [];
    rows.forEach(function (r) {
      if (!isProd(r)) { return; }
      var nx = r.nextElementSibling;
      var det = (nx && !isProd(nx) && nx.querySelector('table')) ? nx : null;
      var td = r.children;
      us.push({ row: r, det: det, n: +tx(td[0]), code: tx(td[1]), name: tx(td[2]), need: tx(td[3]), have: tx(td[4]), rest: td[5] ? tx(td[5]) : '', kd: hlKind(tx(td[2])), short: isShort(tx(td[3]), tx(td[4]), PROC[r.id]) });
    });
    hasTable = us.length > 0;
    layout();
    if (!hasTable) { markEmpty(); say('', false); return; }
    var parent = us[0].row.parentNode;
    if (us.some(function (u) { return u.row.parentNode !== parent; })) { say('Страница устроена иначе, сортировка здесь недоступна.', true); return; }
    var lastU = us[us.length - 1];
    var anchor = (lastU.det || lastU.row).nextSibling;
    us.slice().sort(cmp).forEach(function (u) {
      parent.insertBefore(u.row, anchor);
      if (u.det) { parent.insertBefore(u.det, anchor); }
    });
    var sum = 0;
    wcnt = 0; vcnt = 0;
    curUs = us;
    try { PROG = calcProg(us); } catch (e) { PROG = null; }
    // сначала читаем цвета строк (без записи между чтениями — не вызываем пересчёт стилей на каждой строке), потом пишем классы
    var hcs = us.map(function (u) { if (u.row.__bzs) { return ''; } u.row.__bzs = 1; return hueClass(getComputedStyle(u.row.children[0]).backgroundColor); });
    us.forEach(function (u, ui) {
      u.kd = hlKind(u.name); if (u.kd === 'bz-w') { wcnt++; } else if (u.kd === 'bz-v' || u.kd === 'bz-p') { vcnt++; }
      if (hcs[ui]) { u.row.classList.add(hcs[ui]); }
      u.row.classList.add('bz-r'); u.row.__bzu = u;
      if (u.det) {
        u.det.classList.add('bz-d'); u.det.classList.toggle('bz-e', !tx(u.det));
        // v3.106: у строки товара 6 колонок (добавлена «Ост.»), а строка мест хранения на сайте занимает только 5 —
        // растягиваем её на все колонки, иначе карточка мест не доходит до правого края
        var dtd = u.det.firstElementChild, ncol = u.row.children.length;
        if (dtd && dtd.tagName === 'TD' && ncol && dtd.colSpan !== ncol) { dtd.colSpan = ncol; }
        // новый формат раскладки по местам хранения: отдельная строка-заголовок «Пм./Ряд/...»,
        // а не «Пм.: 3» в одной ячейке — такую таблицу оформляем единой карточкой (см. CSS .bz-loc)
        var locT = u.det.querySelector('table');
        if (locT && locT.rows.length >= 2 && locT.rows[0].cells.length >= 5 && tx(locT.rows[0].cells[0]) === 'Пм.') { locT.classList.add('bz-loc'); }
      }
      var v = parseFloat(u.need.replace(',', '.')); if (v === v) { sum += v; }
    });
    var tbl = parent.closest('table');
    if (tbl) { tbl.classList.add('bz-tbl'); }
    sumTxt = tl('Позиций') + ' ' + us.length + ' · ' + tl('Надо') + ' ' + Math.round(sum * 1000) / 1000;
    tintRows();
    var map = ['n', 'code', 'name', 'need', 'have', 'rest'];
    for (var i = 0; i < rows.length; i++) {
      var c = rows[i].children;
      if ((c.length === 5 || c.length === 6) && tx(c[1]) === 'Код' && tx(c[3]) === 'Надо') {
        rows[i].classList.add('bz-h');
        [].forEach.call(c, function (cell, idx) {
          cell.style.cursor = 'pointer';
          var oa = cell.querySelector('.bz-arrow'); if (oa) { oa.remove(); }
          if (map[idx] === st.key) {
            var s = document.createElement('span');
            s.className = 'bz-arrow'; s.appendChild(ico(st.dir > 0 ? 'up' : 'down', '.9em')); s.firstChild.style.display = 'inline-block'; s.firstChild.style.verticalAlign = 'middle';
            cell.appendChild(s);
          }
          if (!cell.__bz) { cell.__bz = 1; cell.addEventListener('click', function () { setKey(map[idx]); }); }
        });
        break;
      }
    }
  }

  // ---------- Главное меню и список накладных ----------
  var FILLC = { 'сушяк': '255,140,82', 'охлажденка': '64,160,255', 'заморозка': '32,214,196', 'без типа': '255,140,0' };
  var TYPEC = { 'сушяк': '229,92,86', 'охлажденка': '64,160,255', 'заморозка': '32,214,196', 'без типа': '255,140,0' };
  function unbracket(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { n.nodeValue = n.nodeValue.replace(/[\[\]]/g, ''); }
  }
  function mkDiv(cls, text) { var d = document.createElement('div'); d.className = cls; if (text) { d.textContent = text; } return d; }
  // Порядок магазинов в сборке.
  var SHOPS = [
    function (n) { return /makarios/.test(n); },
    function (n) { return /germasogeia/.test(n); },
    function (n) { return /paphos/.test(n) && !/evagora/.test(n); },
    function (n) { return /evagora/.test(n); },
    function (n) { return /vironis/.test(n); },
    function (n) { return /meduz|medus/.test(n); },
    function (n) { return /kennedy/.test(n); },
    function (n) { return /omonia/.test(n); },
    function (n) { return /marina/.test(n); },
    function (n) { return /academ/.test(n); },
    function (n) { return /panteli/.test(n); },
    function (n) { return /4\s*seasons/.test(n); }
  ];
  function shopRank(name) {
    var n = String(name || '').toLowerCase();
    for (var i = 0; i < SHOPS.length; i++) { if (SHOPS[i](n)) { return i; } }
    return SHOPS.length;
  }
  // Строки «номер, дата, статус, магазин, ожидается» + ссылки типов превращаются в карточки.
  function buildDocs() {
    var DATE = /^\d{1,2}\.\d{1,2}\.\d{2,4}(\s+\d{1,2}:\d{2}(:\d{2})?)?$/;
    [].forEach.call(document.querySelectorAll('table'), function (T) {
      if (inBar(T) || T.querySelector('table') || T.closest('.bz-docs,tr.bz-d') || /\bbz-(rt|stat|skip|cols)\b/.test(T.className) || [].some.call(T.rows || [], function (r) { return r.cells.length > 7; })) { return; }
      var units = [], cur = null;
      [].forEach.call(T.rows || [], function (r) {
        var cells = [].slice.call(r.cells), di = -1;
        cells.forEach(function (c, i) { if (di < 0 && DATE.test(tx(c))) { di = i; } });
        if (di >= 0) { cur = { cells: cells, di: di, rows: [r] }; units.push(cur); } else if (cur) { cur.rows.push(r); }
      });
      if (!units.length || !units.every(function (u) { return u.rows.some(function (r) { return r.querySelector('a'); }); })) { return; }
      var wrap = mkDiv('bz-docs');
      var dayOf = function (str) { var m = /^(\d{1,2})\.(\d{1,2})\.(\d{2,4})/.exec(str); if (!m) { return NaN; } var y = +m[3]; if (y < 100) { y += 2000; } return y * 10000 + (+m[2]) * 100 + (+m[1]); };
      var maxDay = 0;
      units.forEach(function (u) { var dd = dayOf(tx(u.cells[u.di])); if (dd > maxDay) { maxDay = dd; } });
      // сначала актуальная дата, затем более старые; внутри дня магазины идут в заданном порядке
      units.forEach(function (u, i) { u.ix = i; u.day = dayOf(tx(u.cells[u.di])); u.rank = shopRank(tx(u.cells[u.di + 2] || u.cells[0])); });
      units.sort(function (a, b) {
        var da = a.day === a.day ? a.day : 0, db = b.day === b.day ? b.day : 0;
        return (db - da) || (a.rank - b.rank) || (a.ix - b.ix);
      });
      var actShops = {}, actDate = '';
      // магазин, у которого все виды сборки COMPLETED, в счётчик не входит, но его карточка остаётся в списке (пока документ не закрыт на сайте)
      units.forEach(function (u) {
        if (u.day !== maxDay) { return; }
        var shopK = tx(u.cells[u.di + 2] || u.cells[0]).toLowerCase(), numC = u.di > 0 ? u.cells[u.di - 1] : null, numLink = numC ? numC.querySelector('a') : null;
        var ls = []; u.rows.forEach(function (r) { [].forEach.call(r.querySelectorAll('a'), function (a) { if (a !== numLink) { ls.push(a); } }); });
        var allDone = ls.length > 0 && ls.every(function (a) { return typeDone(a.getAttribute('href')); });
        if (!allDone) { actShops[shopK] = 1; } else if (!actShops[shopK]) { actShops[shopK] = 0; }
        actDate = tx(u.cells[u.di]);
      });
      wrap.__act = Object.keys(actShops).filter(function (k) { return actShops[k]; }).length; wrap.__actDate = actDate.replace(/\s+\d{1,2}:\d{2}(:\d{2})?$/, '');
      units.forEach(function (u) {
        var c = u.cells, d = u.di;
        var txt = function (i) { return (i >= 0 && c[i]) ? tx(c[i]) : ''; };
        var num = txt(d - 1), status = txt(d + 1), shop = txt(d + 2), exp = txt(d + 3), date = txt(d);
        var numA = d > 0 && c[d - 1] ? c[d - 1].querySelector('a') : null;
        var links = [];
        u.rows.forEach(function (r) { [].forEach.call(r.querySelectorAll('a'), function (a) { if (a !== numA) { links.push(a); } }); });
        var code = status.toUpperCase();
        var dd = dayOf(date), oldNew = code === 'NEW' && dd === dd && dd < maxDay;
        var sc = oldNew ? '142,147,156' : code === 'NEW' ? '88,176,138' : /ACCEPT|PROGRESS|WORK|PICK/.test(code) ? '224,164,88' : '142,147,156';
        var card = mkDiv('bz-doc'); card.style.setProperty('--c', sc);
        var top = mkDiv('bz-dtop');
        top.appendChild(mkDiv('bz-dshop', shop || num));
        // Новая тема (v3.85+): текстовых плашек (ACCEPTING/NEW и т.п.) нет — у каждой карточки в правом верхнем углу
        // дата + стрелка (зелёная вверх — самая свежая дата в списке, оранжевая вниз — более старая или COMPLETED).
        // Старая тема (3.73, data-bz-skin=old): ровно как было на сайте изначально — текстовая плашка статуса и
        // дата внутри строки с номером/магазином; оба варианта строятся всегда, CSS показывает нужный по теме.
        if (status) { top.appendChild(mkDiv('bz-badge', status)); }
        if (date) {
          var sd = mkDiv('bz-ddate');
          var isOld = dd === dd && dd < maxDay;
          var arrDown = isOld || code === 'COMPLETED';
          var arr = mkDiv('bz-arr' + (arrDown ? ' bz-arr-down' : '')); arr.style.setProperty('--ac', arrDown ? '188,103,29' : '11,163,44');
          arr.appendChild(document.createElement('i'));
          sd.appendChild(arr);
          sd.appendChild(document.createTextNode(date));
          top.appendChild(sd);
        }
        card.appendChild(top);
        var meta = mkDiv('bz-dmeta');
        if (num && shop) {
          if (numA) { unbracket(numA); meta.appendChild(numA); } else { var b = document.createElement('b'); b.textContent = '№ ' + num; meta.appendChild(b); }
        }
        if (date) { var sdm = mkDiv('bz-mdate', date); meta.appendChild(sdm); }
        if (exp) { var se = document.createElement('span'); se.textContent = 'Ожидается ' + exp; meta.appendChild(se); }
        card.appendChild(meta);
        if (links.length) {
          var types = mkDiv('bz-types');
          links.forEach(function (a) {
            unbracket(a);
            var key = tx(a).toLowerCase();
            a.style.setProperty('--c', TYPEC[key] || '214,179,106');
            a.classList.add(/суш/.test(key) ? 't-dry' : /охл/.test(key) ? 't-cool' : /моро|замор/.test(key) ? 't-frz' : 't-none');
            paintTypeState(a);
            types.appendChild(a);
          });
          card.appendChild(types);
        }
        wrap.appendChild(card);
      });
      T.classList.add('bz-docsrc');
      T.parentNode.insertBefore(wrap, T);
    });
  }
  // ---------- Страница выбора заказа: тихое фоновое обновление «собрано / надо» по разделам каждые 10 с ----------
  var LIVE_MS = 2000, LIVE_PAR = 2, liveTm = 0, liveBusy = false;
  function onShopsPage() { return qp('page') === 'order_select'; }
  // v3.137: пока список листают (и ещё 1,2 с после), фоновый опрос разделов не идёт — телефон занят отрисовкой прокрутки
  if (!window.__bzScrollT) { window.__bzScrollT = 1; window.addEventListener('scroll', function () { window.__bzLastScroll = Date.now(); }, { passive: true }); }
  function liveGate() {
    if (document.hidden) { return false; }
    if (Date.now() - (window.__bzLastScroll || 0) < 1200) { return false; }
    if (document.querySelector('#bz-modal')) { return false; }
    var ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { return false; }
    return true;
  }
  function liveSchedule() {
    clearTimeout(liveTm);
    if (!onShopsPage()) { return; }
    liveTm = tmo(liveTick, LIVE_MS);
  }
  // Разбор строк чужой (не текущей) страницы раздела без навигации — тот же формат, что и apply()/calcProg().
  function liveFetchOne(href, cb) {
    fetch(href, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (html) {
      var m1 = /[?&]doc_id=([^&#]*)/.exec(href || ''), m2 = /[?&]storage_type=([^&#]*)/.exec(href || '');
      if (!m1) { cb(); return; }
      var doc;
      try { doc = new DOMParser().parseFromString(html, 'text/html'); } catch (e) { cb(); return; }
      var rows = [].filter.call(doc.querySelectorAll('tr'), isProd);
      var proc = procGet(m1[1]);
      var list = rows.map(function (tr) { return { id: tr.id, have: tx(tr.children[4]), proc: !!proc[tr.id] }; });
      progFromIds(m1[1] + '|' + (m2 ? m2[1] : '0'), list);
      cb();
    }).catch(function () { cb(); });
  }
  function liveTick() {
    if (!onShopsPage()) { return; }
    if (liveBusy || !liveGate()) { liveSchedule(); return; }
    var wrap = document.querySelector('.bz-docs');
    if (!wrap) { liveSchedule(); return; }
    var hrefs = [];
    // v3.137: опрашиваем только магазины на экране и рядом с ним (±1 экран) — остальные обновятся, когда до них долистают.
    // Раньше каждые 2 с загружались и разбирались страницы всех разделов всех магазинов — на хенди это тормозило прокрутку.
    var vh = window.innerHeight || 800;
    [].forEach.call(wrap.querySelectorAll('.bz-doc'), function (d) {
      var r = d.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) { return; }
      [].forEach.call(d.querySelectorAll('.bz-types a[href]'), function (a) { var h = a.getAttribute('href'); if (!typeDone(h)) { hrefs.push(h); } });
    });
    if (!hrefs.length) { liveSchedule(); return; }
    // v3.110: разделы опрашиваются параллельно (по LIVE_PAR запросов), каждая кнопка перерисовывается сразу по ответу
    liveBusy = true;
    var i = 0, run = 0, rp = 0;
    var paintSoon = function () { if (rp) { return; } rp = window.requestAnimationFrame(function () { rp = 0; if (!dead()) { repaintAllTypes(); } }); };
    var next = function () {
      if (dead() || !onShopsPage()) { liveBusy = false; return; }
      if (i >= hrefs.length) { if (!run) { liveBusy = false; repaintAllTypes(); liveSchedule(); } return; }
      run++;
      liveFetchOne(hrefs[i++], function () { run--; paintSoon(); next(); });
    };
    for (var k = 0; k < LIVE_PAR; k++) { next(); }
  }
  // Запускается один раз при построении страницы выбора заказа; таймер гасится на каждой новой сборке страницы (soft-nav сбрасывает build()).
  function liveStart() {
    clearTimeout(liveTm); liveBusy = false;
    if (!st.dark || !onShopsPage()) { return; }
    liveSchedule();
  }
  // ---------- Таблицы-списки, формы загрузки, ссылки-вкладки, главная ----------
  var EMPTYV = /^[\s \-–—]*$/;
  function lighten(rgb) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(rgb || '');
    if (!m) { return ''; }
    return [1, 2, 3].map(function (i) { return Math.round(+m[i] + (255 - m[i]) * 0.45); }).join(',');
  }
  var STC = { 'bz-s-red': '212,101,95', 'bz-s-amb': '224,164,88', 'bz-s-grn': '88,176,138', 'bz-s-blu': '108,155,216' };
  function isDash() { return !!document.querySelector('#myTab,.monthly-metric-summary'); }
  function confirmLink(a) {
    if (/удал|откат/i.test(tx(a)) && !a.getAttribute('onclick') && !a.__bzc) {
      a.__bzc = 1;
      a.addEventListener('click', function (e) { if (!window.confirm('Вы уверены?')) { e.preventDefault(); e.stopPropagation(); } });
    }
  }
  // Раздел «Хенди» (терминал, сборка и т.д.) оформляется отдельно и новыми правилами не затрагивается.
  function isHandy() {
    if (isHandy.c !== undefined) { return isHandy.c; }
    var r = false;
    [].forEach.call(document.querySelectorAll('ul.main-menu > li > a'), function (a) {
      if (/background/i.test(a.getAttribute('style') || '') && /хенди|handy/i.test(tx(a))) { r = true; }
    });
    if (!r) { var m = /[?&]page=([^&#]*)/.exec(location.search); r = !!(m && /^(terminal|order|order_select)$/.test(m[1])); }
    isHandy.c = r; return r;
  }
  // Голубые фоны блоков и строк убираются (графики-картинки остаются).
  function killBlue() {
    var probe = document.createElement('i');
    [].forEach.call(document.body.querySelectorAll('*'), function (el) {
      if (inBar(el) || /^(IMG|SCRIPT|STYLE|INPUT|SELECT|BUTTON|A)$/.test(el.tagName) || /(^|\s)bz-/.test(el.className || '')) { return; }
      var v = el.style.backgroundColor || el.getAttribute('bgcolor');
      if (!v) { return; }
      probe.style.color = ''; probe.style.color = v; if (!probe.style.color) { return; }
      document.body.appendChild(probe);
      var cc = getComputedStyle(probe).color; probe.remove();
      if (hueClass(cc) === 'bz-s-blu') { el.style.setProperty('background', 'none', 'important'); el.removeAttribute('bgcolor'); }
    });
  }
  // Страница входа: логотип, заголовок и карточка с полями логина и пароля (данные никуда не передаются и не сохраняются).
  function buildLogin() {
    var pw = document.querySelector('input[type=password]');
    if (!pw || inBar(pw) || pw.__bzl) { return; }
    pw.__bzl = 1;
    document.body.classList.add('bz-loginpg');
    var host = pw.form || pw.closest('form') || pw.closest('table');
    if (!host) { return; }
    host.classList.add('bz-login');
    [].forEach.call(host.querySelectorAll('table'), function (t) { t.classList.add('bz-lgt'); });
    var ui = host.querySelector('input[type=text],input[type=email],input:not([type])');
    if (ui) {
      if (!ui.getAttribute('autocomplete')) { ui.setAttribute('autocomplete', 'username'); }
      ui.setAttribute('autocapitalize', 'none'); ui.setAttribute('autocorrect', 'off'); ui.spellcheck = false;
      if (!ui.placeholder) { ui.placeholder = 'Логин'; }
    }
    if (!pw.getAttribute('autocomplete')) { pw.setAttribute('autocomplete', 'current-password'); }
    if (!pw.placeholder) { pw.placeholder = 'Пароль'; }
    // заголовок «Вход в аккаунт…» — где бы он ни лежал (над формой или внутри неё)
    var head = null, logo = document.body.querySelector('img');
    var wH = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), nH;
    while ((nH = wH.nextNode())) {
      if (!/Вход\s+в\s+аккаунт/i.test(nH.nodeValue) || inBar(nH.parentNode)) { continue; }
      var pH = nH.parentNode;
      if (pH !== document.body && pH !== host && !pH.querySelector('input,form,table,img,div,p') && tx(pH).length < 80) { head = pH; }
      else { var spH = document.createElement('span'); nH.parentNode.insertBefore(spH, nH); spH.appendChild(nH); head = spH; }
      break;
    }
    if (head) { head.classList.add('bz-lgh'); head.style.display = 'block'; head.textContent = tx(head).replace(/\s*:\s*$/, ''); }
    [].forEach.call(host.querySelectorAll('td,th'), function (c) {
      if (c.querySelector('input,select,textarea,button,table') || c.classList.contains('bz-lgh') || c.querySelector('.bz-lgh') || c.closest('.bz-lgh')) { return; }
      var t = tx(c);
      if (!t || EMPTYV.test(c.textContent)) { c.classList.add('bz-rx'); } else if (t.length < 40) { c.classList.add('bz-lab'); c.textContent = t.replace(/\s*:\s*$/, ''); }
    });
    [].forEach.call(host.querySelectorAll('tr'), function (r) { if (!r.querySelector('input:not([type=hidden]),select,textarea,button,td.bz-lab')) { r.classList.add('bz-rx'); } });
    [].forEach.call(host.querySelectorAll('input[type=submit],button[type=submit],button:not([type]),input[type=button],input[type=image]'), function (b) { b.classList.add('bz-lgo'); });
    // показать/скрыть пароль
    var box = mkDiv('bz-pw'); pw.parentNode.insertBefore(box, pw); box.appendChild(pw);
    var eye = document.createElement('button'); eye.type = 'button'; eye.className = 'bz bz-pwb'; eye.setAttribute('aria-label', 'Показать пароль');
    setIco(eye, 'eye', '1.2em');
    eye.addEventListener('click', function () {
      var show = pw.type === 'password';
      pw.type = show ? 'text' : 'password';
      setIco(eye, show ? 'eyeoff' : 'eye', '1.2em'); eye.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
    });
    box.appendChild(eye);
    // логотип
    if (logo && !inBar(logo) && !host.contains(logo)) { logo.classList.add('bz-lglogo'); }
  }
  // Ряд ссылок в квадратных скобках через « | » превращается в ряд кнопок-вкладок.
  function buildTabs() {
    [].forEach.call(document.querySelectorAll('div,p,center'), function (el) {
      if (inBar(el) || el.classList.contains('bz-tabs') || el.closest('.bz-topnav,.bz-docs,table.bz-rt') || el.querySelector('table,form,input,select,div,p,h1,h2,h3,h4')) { return; }
      var as = [].filter.call(el.children, function (c) { return c.tagName === 'A' && /^\[.+\]$/.test(tx(c)); });
      if (as.length < 2 || as.length !== el.querySelectorAll('a').length) { return; }
      if ([].some.call(el.childNodes, function (n) { return n.nodeType === 3 && /[\p{L}\d]/u.test(n.nodeValue); })) { return; }
      el.classList.add('bz-tabs');
      as.forEach(function (a) {
        var on = !!a.querySelector('b,strong');
        a.style.setProperty('--c', (a.style.color && lighten(getComputedStyle(a).color)) || '214,179,106');
        unbracket(a); a.classList.add('bz-tab'); if (on) { a.classList.add('on'); }
      });
      [].forEach.call(el.childNodes, function (n) { if (n.nodeType === 3) { n.nodeValue = ''; } });
    });
  }
  // Подпись над таблицей («Список накладных:») получает счётчик.
  function prevHead(el) {
    var p = el.previousSibling;
    while (p && ((p.nodeType === 3 && !p.nodeValue.trim()) || (p.nodeType === 1 && /^(BR|FORM)$/.test(p.tagName) && !tx(p)))) { p = p.previousSibling; }
    return (p && p.nodeType === 1 && /^(H[1-6]|B|STRONG)$/.test(p.tagName) && tx(p).length < 60) ? p : null;
  }
  function buildRecords() {
    var dash = isDash();
    [].forEach.call(document.querySelectorAll('table'), function (T) {
      if (inBar(T) || T.querySelector('table') || /\bbz-(rt|stat|docsrc|hdr)\b/.test(T.className) || T.closest('.bz-docs')) { return; }
      var rows = [].slice.call(T.rows || []);
      if (!rows.length) { return; }
      var hc = [].slice.call(rows[0].cells);
      if (hc.length < 5) { return; }
      if (rows.length < 2) {
        // таблица без строк: прячем одну шапку, подпись «нет данных» остаётся
        if (!dash && hc.every(function (c) { return tx(c) && !c.querySelector('img,input,select'); })) {
          var ne = T.nextElementSibling; while (ne && ne.tagName === 'BR') { ne = ne.nextElementSibling; }
          if (ne && /^(I|EM)$/.test(ne.tagName) && tx(ne) && tx(ne).length < 200) { T.classList.add('bz-emptytbl'); ne.classList.add('bz-empty'); }
        }
        return;
      }
      var labs = hc.map(function (c) { return c.innerHTML.indexOf('<br') >= 0 ? c.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : tx(c); });
      var named = labs.filter(Boolean).length;
      if (named < 4 || named < hc.length - 1 || hc.some(function (c) { return c.querySelector('img,input,select'); })) { return; }
      var data = rows.slice(1).filter(function (r) { return r.cells.length === hc.length && !r.querySelector('input:not([type=hidden]),select'); });
      var hasF = rows.slice(1).some(function (r) { return r.cells.length === hc.length && r.querySelector('input:not([type=hidden]),select'); });
      if (!data.length && !(hasF && !dash)) { return; }
      if (dash) {
        // статистика на главной: таблица со своей прокруткой и закреплённым первым столбцом
        T.classList.add('bz-stat');
        [].forEach.call(T.querySelectorAll('td,th'), function (c) {
          var t = tx(c);
          if (/^\+\s?\d/.test(t)) { c.classList.add('bz-pos'); } else if (/^[-−–]\s?\d/.test(t) && t.length > 1) { c.classList.add('bz-neg'); }
        });
        try { buildShopCards(T, labs, data); } catch (e) {}
        return;
      }
      T.classList.add('bz-rt');
      rows[0].classList.add('bz-rh');
      [].forEach.call(rows[0].cells, function (c) { c.setAttribute('data-h', '1'); });
      var filt = null;
      rows.slice(1).forEach(function (r) {
        if (r.cells.length === hc.length && r.querySelector('input:not([type=hidden]),select')) {
          filt = r; r.classList.add('bz-rf');
          [].forEach.call(r.cells, function (c, i) {
            if (c.querySelector('input:not([type=hidden]),select')) {
              var isSub = /submit|button/i.test((c.querySelector('input') || {}).type || '');
              c.classList.add(isSub ? 'bz-rfs' : 'bz-rfc');
              c.setAttribute('data-l', isSub ? '' : labs[i]);
            } else { c.classList.add('bz-rx'); }
          });
        } else if (r.cells.length === hc.length) {
          r.classList.add('bz-rr');
          var bg = r.cells[0].style.backgroundColor || '';
          var hue = hueClass(bg);
          r.style.setProperty('--c', (hue !== 'bz-s-blu' && STC[hue]) || '142,147,156');
          [].forEach.call(r.cells, function (c, i) {
            var t = tx(c), lab = labs[i], links = c.querySelectorAll('a');
            c.setAttribute('data-l', lab);
            if (!links.length && !c.querySelector('input,select,button') && EMPTYV.test(c.textContent)) { c.classList.add('bz-rx'); return; }
            if (i === 0) { c.classList.add('bz-rk'); if (/^[#№]$/.test(lab)) { c.setAttribute('data-l', ''); } return; }
            if (/статус|status/i.test(lab)) {
              c.classList.add('bz-rs'); c.setAttribute('data-l', '');
              var pill = document.createElement('span'); pill.className = 'bz-pill'; pill.textContent = t; c.textContent = ''; c.appendChild(pill); return;
            }
            if (links.length && !EMPTYV.test(t)) {
              var rest = t; [].forEach.call(links, function (a) { rest = rest.replace(tx(a), ''); });
              if (!/[\p{L}\d]/u.test(rest.replace(/[\[\]|]/g, ''))) {
                c.classList.add('bz-ra');
                var lk = tx(links[0]).toLowerCase();
                if (lk.indexOf(lab.toLowerCase().slice(0, 5)) >= 0) { c.setAttribute('data-l', ''); }
                [].forEach.call(links, function (a) {
                  a.style.setProperty('--c', (a.style.color && lighten(getComputedStyle(a).color)) || '214,179,106');
                  unbracket(a); a.classList.add('bz-ab'); confirmLink(a);
                });
                return;
              }
            }
            if (/склад|магазин|shop|warehouse/i.test(lab)) { c.classList.add('bz-rw'); return; }
            if (/коммент|comment/i.test(lab)) { c.classList.add('bz-rc'); }
          });
          // раскладка карточки: дата под номером, текстовые поля, плитки с числами, комментарий, кнопки внизу
          var stats = [], acts = [];
          [].forEach.call(r.cells, function (c, i) {
            if (/\bbz-(rk|rs|rx|rc)\b/.test(c.className)) { return; }
            if (c.classList.contains('bz-ra')) { acts.push(c); return; }
            var t = tx(c), lab = labs[i];
            if (/^(дата|date)$/i.test(lab)) { c.classList.add('bz-rdt'); c.setAttribute('data-l', ''); return; }
            if (/^-?[\d\s.,]+$/.test(t) && t.length <= 11 && !/^(id|№|#|номер|number)/i.test(lab)) {
              c.classList.add('bz-rn'); if (parseFloat(t.replace(/\s/g, '').replace(',', '.')) === 0) { c.classList.add('bz-rz'); }
              stats.push(c); return;
            }
            c.classList.add('bz-rm');
            if (t.length > 22) { c.classList.add('bz-rwide'); }
          });
          var sn = stats.length, sps = sn >= 5 ? 4 : sn ? 12 / sn : 12;
          stats.forEach(function (c) { c.style.gridColumn = 'span ' + sps; });
          if (acts.length) {
            var ab = document.createElement('td'); ab.className = 'bz-rab';
            acts.forEach(function (c) { [].slice.call(c.querySelectorAll('a')).forEach(function (a) { ab.appendChild(a); }); c.classList.add('bz-rx'); });
            r.appendChild(ab);
          }
        }
      });
      // «Товар не найден» / «Товар пропущен»: вся информация в одну строку (длинное название переносится внутри своей ячейки)
      if (/load_shipment_(not_found|sold_out)/.test(location.search) || labs.some(function (l) { return /товар проверен/i.test(l); })) {
        T.classList.add('bz-one'); T.classList.add(labs.some(function (l) { return /статус|status/i.test(l); }) ? 'bz-one-so' : 'bz-one-nf');
        var cw = function (l) {
          l = l.toLowerCase();
          return /^[#№]$/.test(l) ? '30px' : /дата|date/.test(l) ? '88px' : /накладн/.test(l) ? '136px' : /статус|status/.test(l) ? '58px' : /артикул/.test(l) ? '104px' : /назван/.test(l) ? 'minmax(0,1fr)' : /кол/.test(l) ? '54px' : /проверен|действ/.test(l) ? '118px' : 'auto';
        };
        T.style.setProperty('--bzc', labs.map(cw).join(' '));
      }
      // подпись со счётчиком, поиск и сворачиваемый фильтр
      var h = prevHead(T), n = data.length, host = T.parentNode;

      var cb = null;
      if (h) {
        h.classList.add('bz-listh'); h.classList.add('bz-listh1');
        h.textContent = h.textContent.replace(/\s*:\s*$/, '');
        if (!/^dash/.test(st.theme)) { h.appendChild(document.createTextNode(' · ')); } cb = document.createElement('b'); cb.textContent = n; h.appendChild(cb);
      }
      var lbar = null;
      if (n > 5 || filt) { lbar = mkDiv('bz-lbar'); host.insertBefore(lbar, T); }
      if (filt) {
        var fb = btn('Фильтр'); fb.className = 'bz bz-fbtn';
        fb.addEventListener('click', function () { var o = T.classList.toggle('bz-fopen'); fb.style.opacity = o ? '.65' : ''; });
        lbar.appendChild(fb);
      }
      if (n > 5) {
        var si = document.createElement('input');
        si.type = 'text'; si.className = 'bz-search'; si.placeholder = 'Поиск по списку'; si.setAttribute('autocomplete', 'off');
        var emp = mkDiv('bz-empty', 'Ничего не найдено'); emp.style.display = 'none';
        si.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); si.blur(); } });
        si.addEventListener('input', function () {
          var q = si.value.trim().toLowerCase(), k = 0;
          data.forEach(function (r) { var ok = !q || r.textContent.toLowerCase().replace(/\s+/g, ' ').indexOf(q) >= 0; r.style.display = ok ? '' : 'none'; if (ok) { k++; } });
          if (cb) { cb.textContent = q ? k + ' из ' + n : n; }
          emp.style.display = k ? 'none' : 'block';
        });
        lbar.insertBefore(si, lbar.firstChild); T.__emp = emp;
      }
      var tw = mkDiv('bz-tw'); host.insertBefore(tw, T); tw.appendChild(T);
      if (T.__emp) { host.insertBefore(T.__emp, tw.nextSibling); }
      if (!n) { host.insertBefore(mkDiv('bz-empty', 'Список пуст'), tw.nextSibling); }
    });
  }
  // Формы с загрузкой файла и блоки «две колонки» превращаются в карточки.
  function buildForms() {
    [].forEach.call(document.querySelectorAll('table'), function (T) {
      if (inBar(T) || T.querySelector('table') || /\bbz-/.test(T.className)) { return; }
      var tds = [].slice.call(T.querySelectorAll('td')).filter(function (c) { return c.querySelector('form'); });
      if (tds.length >= 2 && tds.every(function (c) { return c.closest('table') === T; })) {
        T.classList.add('bz-cols');
        tds.forEach(function (c) { c.classList.add('bz-colc'); });
        [].forEach.call(T.querySelectorAll('td'), function (c) { if (!c.querySelector('form') && EMPTYV.test(c.textContent) && !c.querySelector('input,select,img')) { c.classList.add('bz-rx'); } });
      }
    });
    // форма-запрос (выбор магазина, код товара и т.п.) оформляется той же карточкой
    var orderPg = !!document.querySelector('input[name=barcode],#editBtn,#commentInput,table.bz-item') || isHandy();
    var isQuery = function (f) {
      if (orderPg) { return false; }
      if (f.classList.contains('bz-dform') || f.classList.contains('bz-login') || f.classList.contains('bz-ordform') || f.closest('.bz-docs,table.bz-hdr,.bz-topnav,table.bz-rt,table.bz-item')) { return false; }
      if (f.querySelector('input[type=password],input[type=file]')) { return false; }
      return !!f.querySelector('select,input[type=text],input[type=number],input[type=search],input:not([type])') && !!f.querySelector('input[type=submit],button[type=submit]');
    };
    var unbox = function (el) {
      var d = el.parentElement ? el.parentElement.closest('div') : null;
      if (d && d.getAttribute('style') && !/width/i.test(d.getAttribute('style')) && !d.querySelector('ul.main-menu,h1,h2')) { d.classList.add('bz-unbox'); }
    };
    [].forEach.call(document.querySelectorAll('table.bz-cols'), unbox);
    [].forEach.call(document.querySelectorAll('form'), function (f) {
      if (inBar(f) || f.classList.contains('bz-up') || f.classList.contains('bz-ordform') || !(f.querySelector('input[type=file],input[type=date]') || isQuery(f))) { return; }
      f.classList.add('bz-up');
      if (!f.closest('table.bz-cols')) { unbox(f); }
      [].forEach.call(f.querySelectorAll('table'), function (t) { t.classList.add('bz-upt'); });
      var p = f.previousSibling;
      while (p && ((p.nodeType === 3 && !p.nodeValue.trim()) || (p.nodeType === 1 && p.tagName === 'BR'))) { if (p.nodeType === 1) { p.style.display = 'none'; } p = p.previousSibling; }
      if (p && p.nodeType === 1 && /^(B|STRONG|H[1-6])$/.test(p.tagName) && tx(p).length < 120) {
        p.classList.add('bz-uph'); p.textContent = tx(p).replace(/\s*:\s*$/, ''); f.insertBefore(p, f.firstChild);
      }
      // подписи полей: ячейки таблицы и голый текст
      [].forEach.call(f.querySelectorAll('td'), function (c) {
        if (c.querySelector('input,select,textarea,button,form')) { return; }
        var t = tx(c);
        if (EMPTYV.test(c.textContent)) { c.classList.add('bz-rx'); } else if (t.length < 40) { c.classList.add('bz-lab'); c.textContent = t.replace(/\s*:\s*$/, ''); }
      });
      [].slice.call(f.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && /[\p{L}]/u.test(n.nodeValue)) {
          var d = mkDiv('bz-lab', n.nodeValue.trim().replace(/\s*:\s*$/, '')); f.replaceChild(d, n);
        }
      });
    });
    // блок «Внимание»: карточка со списком накладных
    [].forEach.call(document.querySelectorAll('b,strong'), function (b) {
      var par = b.parentNode;
      if (inBar(b) || !/^ВНИМАНИЕ/i.test(tx(b)) || !par || par.tagName === 'BODY' || par.classList.contains('bz-alert') || par.querySelector('table,form,input,select')) { return; }
      par.classList.add('bz-alert'); b.classList.add('bz-alh');
      var kids = [].slice.call(par.childNodes), groups = [], cur = null, started = false;
      kids.forEach(function (n) {
        if (n === b) { started = true; return; }
        if (!started) { return; }
        if (n.nodeType === 3 && /Номер документа/i.test(n.nodeValue)) { cur = mkDiv('bz-ali'); groups.push(cur); }
        if (!cur) { if (n.nodeType === 1 && n.tagName === 'BR') { n.style.display = 'none'; } return; }
        cur.appendChild(n);
      });
      groups.forEach(function (g) {
        try {
          var raw = tx(g), hm = /Номер документа:\s*(\S+)\s*\(([^)]*)\)\s*(.*)$/i.exec(raw);
          if (hm && !g.querySelector('a,input,button,form')) {
            var rest = hm[3], kv = [], mm;
            var rx = /(Магазин в МИ|Магазин в Базе):\s*(.+?)\s*(?=Магазин в МИ:|Магазин в Базе:|Не совпадает|Накладной|Пожалуйста|$)/gi;
            while ((mm = rx.exec(rest))) { kv.push([mm[1], mm[2]]); }
            var err = rest.replace(rx, '').trim();
            g.textContent = '';
            var ht = mkDiv('bz-ah'), nb = document.createElement('b'); nb.textContent = '№ ' + hm[1]; ht.appendChild(nb); ht.appendChild(mkDiv('bz-ad', hm[2])); g.appendChild(ht);
            kv.forEach(function (p) { var row = mkDiv('bz-akv'); row.appendChild(mkDiv('bz-akl', p[0])); row.appendChild(mkDiv('bz-akt', p[1])); g.appendChild(row); });
            err.split(/(?<=!)\s+|(?<=\d\.)\s+(?=[А-ЯЁA-Z])/).forEach(function (line) { if (line.trim()) { g.appendChild(mkDiv('bz-ae', line.trim())); } });
          }
        } catch (e) {}
        while (g.firstChild && g.firstChild.nodeType === 1 && g.firstChild.tagName === 'BR') { g.removeChild(g.firstChild); }
        while (g.lastChild && ((g.lastChild.nodeType === 1 && g.lastChild.tagName === 'BR') || (g.lastChild.nodeType === 3 && !g.lastChild.nodeValue.trim()))) { g.removeChild(g.lastChild); }
        par.appendChild(g);
      });
      [].forEach.call(par.querySelectorAll(':scope > br'), function (x) { x.style.display = 'none'; });
    });
  }
  // Главная: вкладки, карточки блоков, полоски рейтингов.
  function buildDash() {
    if (!isDash()) { return; }
    document.body.classList.add('bz-dash');
    [].forEach.call(document.querySelectorAll('table'), function (T) {
      if (inBar(T) || /\bbz-(hdr|rt)\b/.test(T.className) || T.querySelector('ul.main-menu')) { return; }
      T.classList.add('bz-skip');
      if (T.querySelector('table')) { T.classList.add('bz-grid'); }
      var cells = T.rows && T.rows[0] ? T.rows[0].cells.length : 0;
      if (cells > 12) { T.classList.add('bz-chart'); }
    });
    [].forEach.call(document.querySelectorAll('table.bz-skip:not(.bz-grid) img'), function (im) {
      var c = lighten(im.style.backgroundColor ? getComputedStyle(im).backgroundColor : '');
      if (c) { im.style.backgroundColor = 'rgb(' + c + ')'; }
      im.classList.add('bz-bar');
    });
    var sel = document.querySelector('select[name=shop_id]');
    if (sel && sel.form) { sel.form.classList.add('bz-dform'); }
    try { buildTops(); } catch (e) {}
    try { buildCharts(); } catch (e) {}
  }
  // Рейтинги «Топ …»: карточка как у «Оборот за месяц» — заголовок, крупный итог и список с полосами (первые 5, остальное по кнопке).
  function buildTops() {
    var SHOW = 5;
    [].forEach.call(document.querySelectorAll('table.bz-skip:not(.bz-grid):not(.bz-chart)'), function (T) {
      if (T.__bzt || T.querySelector('table')) { return; }
      var rows = [].slice.call(T.rows || []);
      if (!rows.length || !rows.every(function (r) { return r.cells.length >= 2 && r.cells.length <= 3; })) { return; }
      var items = [], total = null, mx = 0, mxv = 0;
      rows.forEach(function (r) {
        var c = r.cells, first = tx(c[0]);
        if (/^итого/i.test(first)) { total = { l: first.replace(/\s*:\s*$/, ''), v: tx(c[1]) }; return; }
        var im = r.querySelector('img'), w = im ? (parseFloat(im.getAttribute('width')) || im.width || 0) : 0, it = { w: w, col: '' };
        if (c.length === 3 && !im) { it.code = first; it.name = tx(c[1]); it.val = tx(c[2]); }
        else { it.name = first; it.val = tx(c[1]); }
        it.num = parseFloat(String(it.val).replace(/\s/g, '').replace(',', '.'));
        if (im && im.style.backgroundColor) { var lc = lighten(im.style.backgroundColor); var m = /(\d+),\s*(\d+),\s*(\d+)/.exec(im.style.backgroundColor); if (m && !(m[1] === m[2] && m[2] === m[3])) { it.col = lc; } }
        items.push(it); if (w > mx) { mx = w; } if (it.num > mxv) { mxv = it.num; }
      });
      if (!items.length) { return; }
      T.__bzt = 1;
      var useW = mx > 0;
      // как «Оборот»: столбчатый график, значение и название выбранного столбца сверху, итог — строкой под графиком
      var box = mkDiv('bz-cbox bz-ctop'), val = mkDiv('bz-cval'), vb = document.createElement('b'), vs = document.createElement('span'), nmEl = mkDiv('bz-cname');
      val.appendChild(vb); val.appendChild(vs); box.appendChild(val); box.appendChild(nmEl);
      var sc = mkDiv('bz-cscroll'), plot = mkDiv('bz-cplot'), cols = [];
      var pick = function (i) {
        cols.forEach(function (c, k) { c.classList.toggle('on', k === i); });
        var it = items[i]; vb.textContent = it.val || '—'; vs.textContent = (i + 1) + ' из ' + items.length;
        nmEl.textContent = (it.code ? it.code + ' · ' : '') + it.name;
      };
      var shortL = function (it) { var t = it.code || it.name.replace(/\s+shop$/i, '').replace(/^shop\s+/i, ''); return t.length > 10 ? t.slice(0, 9) + '…' : t; };
      items.forEach(function (it, i) {
        var c = mkDiv('bz-cb'), bw = mkDiv('bz-cbar'), bi = document.createElement('i');
        var pct = useW ? (it.w / mx * 100) : (mxv > 0 && it.num === it.num ? it.num / mxv * 100 : 0);
        bi.style.setProperty('--h', Math.max(3, pct) + '%');
        if (it.col) { bi.style.setProperty('--bc', 'rgb(' + it.col + ')'); bi.className = 'bz-bc'; }
        bw.appendChild(bi); c.appendChild(bw); c.appendChild(mkDiv('bz-cl', shortL(it)));
        c.addEventListener('click', function () { pick(i); });
        plot.appendChild(c); cols.push(c);
      });
      sc.appendChild(plot); box.appendChild(sc);
      if (total) { box.appendChild(mkDiv('bz-csum', total.l + ': ' + total.v)); }
      pick(0);
      T.parentNode.insertBefore(box, T); T.classList.add('bz-hid');
      var hd = box.parentNode.querySelector('h2,h3'); if (hd && /:\s*$/.test(hd.textContent)) { hd.textContent = hd.textContent.replace(/\s*:\s*$/, ''); }
    });
  }
  // Столбчатый график из таблицы с картинками-столбцами: прокрутка вбок, касание столбца показывает значение.
  function buildCharts() {
    var cl = function (t) {
      var n = parseFloat(t.replace(/\s/g, '').replace(',', '.'));
      if (/^[\d\s.,]+$/.test(t) && n >= 1000) { return (n >= 10000 ? Math.round(n / 1000) : (n / 1000).toFixed(1).replace('.', ',')) + 'к'; }
      return t;
    };
    [].forEach.call(document.querySelectorAll('table.bz-chart'), function (T) {
      if (T.__bzc || T.rows.length < 2) { return; }
      var r0 = T.rows[0], r1 = T.rows[1], bars = [], mx = 0;
      for (var i = 1; i < r0.cells.length; i++) {
        var im = r0.cells[i].querySelector('img'), h = im ? (parseFloat(im.getAttribute('height')) || im.height || 0) : 0;
        bars.push({ h: h, col: im ? im.style.backgroundColor : '', t: r1.cells[i] ? tx(r1.cells[i]) : '' });
        if (h > mx) { mx = h; }
      }
      if (!bars.length || !mx) { return; }
      T.__bzc = 1;
      var same = bars.every(function (b) { return b.col === bars[0].col; });
      var box = mkDiv('bz-cbox'), val = mkDiv('bz-cval'), vb = document.createElement('b'), vs = document.createElement('span');
      val.appendChild(vb); val.appendChild(vs);
      var sc = mkDiv('bz-cscroll'), plot = mkDiv('bz-cplot'), cols = [];
      var pick = function (i) {
        cols.forEach(function (c, k) { c.classList.toggle('on', k === i); });
        vb.textContent = bars[i].t || '—'; vs.textContent = (i + 1) + ' из ' + bars.length;
      };
      bars.forEach(function (b, i) {
        var c = mkDiv('bz-cb'), bw = mkDiv('bz-cbar'), bi = document.createElement('i');
        bi.style.setProperty('--h', Math.max(3, b.h / mx * 100) + '%');
        if (!same && b.col) { bi.style.setProperty('background', b.col); }
        bw.appendChild(bi); c.appendChild(bw); c.appendChild(mkDiv('bz-cl', cl(b.t)));
        c.addEventListener('click', function () { pick(i); });
        plot.appendChild(c); cols.push(c);
      });
      sc.appendChild(plot); box.appendChild(val); box.appendChild(sc);
      T.parentNode.insertBefore(box, T); T.classList.add('bz-hid');
      pick(bars.length - 1);
      var toEnd = function () { sc.scrollLeft = sc.scrollWidth; };
      toEnd();
      if (window.IntersectionObserver) {
        var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { toEnd(); io.disconnect(); } });
        io.observe(sc);
      }
      wl('load', toEnd);
    });
  }
  // Сводная таблица по магазинам: на каждый магазин своя карточка (оригинальная таблица остаётся на странице скрытой).
  function buildShopCards(T, labs, data) {
    var list = mkDiv('bz-sc-list');
    data.forEach(function (r) {
      var card = mkDiv('bz-sc'), g = mkDiv('bz-scg');
      card.appendChild(mkDiv('bz-scn', tx(r.cells[0])));
      for (var i = 1; i < r.cells.length; i++) {
        var lab = labs[i], val = tx(r.cells[i]);
        if (/^%/.test(lab) && g.lastChild) {
          var d = document.createElement('span'); d.className = 'bz-scd' + (/^\+/.test(val) ? ' pos' : /^[-−–]/.test(val) ? ' neg' : ''); d.textContent = val;
          g.lastChild.lastChild.appendChild(d); continue;
        }
        var m = mkDiv('bz-scm'); m.appendChild(mkDiv('bz-sck', lab)); m.appendChild(mkDiv('bz-scv', val)); g.appendChild(m);
      }
      card.appendChild(g); list.appendChild(card);
    });
    T.parentNode.insertBefore(list, T); T.classList.add('bz-hid');
  }
  // Полоса разделов сверху (Главная, Склад, Кухня … Выход) превращается в ряд крупных кнопок.
  function buildMainMenu(ul) {
    ul.classList.add('bz-topnav');
    [].forEach.call(ul.children, function (li) {
      var a = li.querySelector(':scope > a');
      if (a && /background/i.test(a.getAttribute('style') || '')) { a.classList.add('bz-on'); }
    });
    var hdr = ul.closest('table');
    if (hdr) {
      hdr.classList.add('bz-hdr');
      // название склада: «Склад Кипр | Warehouse | Кипр»
      var cell = ul.parentNode;
      [].slice.call(cell.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && /warehouse/i.test(n.nodeValue)) {
          var parts = n.nodeValue.split('|').map(function (x) { return x.trim(); }).filter(Boolean);
          var br = document.createElement('div'); br.className = 'bz-brand';
          parts.forEach(function (x, i) {
            if (i) { br.appendChild(document.createElement('i')); }
            var sp = document.createElement('span'); sp.textContent = x; br.appendChild(sp);
          });
          cell.replaceChild(br, n);
        }
      });
    }
    tmo(function () { var on = ul.querySelector('.bz-on'); if (on) { ul.scrollLeft = Math.max(0, on.parentNode.offsetLeft - ul.clientWidth / 2 + on.offsetWidth / 2); } }, 80);
  }
  function buildTopNav() {
    var mm = document.querySelector('ul.main-menu');
    if (mm && !inBar(mm)) { buildMainMenu(mm); return; }
    var leaf = function (re) {
      var all = document.body.querySelectorAll('a,td,th,span,font,b,strong,div,p,li,u');
      for (var i = 0; i < all.length; i++) {
        var e = all[i];
        if (!inBar(e) && !e.querySelector('td,div,p,li,table') && re.test(tx(e))) { return e; }
      }
      return null;
    };
    var home = leaf(/^главная$/i), exit = leaf(/^выход$/i);
    if (!home || !exit) { return; }
    var c = home.parentNode;
    while (c && c !== document.body && !c.contains(exit)) { c = c.parentNode; }
    if (!c || c === document.body) { return; }
    var tb = c.closest('table');
    var target = (tb && (c.tagName === 'TR' || c.tagName === 'TBODY' || c.tagName === 'TABLE' || tb.rows.length === 1)) ? tb : c;
    if (target.querySelector('input,img,select,h1,h2,h3,table table') || tx(target).length > 160) { return; }
    target.classList.add('bz-topnav');
    var isOn = function (td) {
      return !td.querySelector('a') && !td.getAttribute('onclick') && !(td.querySelector('[onclick]'));
    };
    if (target.tagName === 'TABLE') {
      [].forEach.call(target.querySelectorAll('td,th'), function (td) {
        if (!tx(td)) { td.style.display = 'none'; return; }
        if (isOn(td) || td.getAttribute('bgcolor') || /background/i.test(td.getAttribute('style') || '')) { td.classList.add('bz-on'); }
      });
    } else {
      [].forEach.call(target.children, function (e) { if (e.tagName !== 'A' && e.tagName !== 'BR' && tx(e) && !e.querySelector('a') && !e.getAttribute('onclick')) { e.classList.add('bz-on'); } });
    }
    tmo(function () { var on = target.querySelector('.bz-on'); if (on) { target.scrollLeft = Math.max(0, on.offsetLeft - target.clientWidth / 2 + on.offsetWidth / 2); } }, 80);
  }
  // Красные заголовки превращаем в золотые, длинное главное меню — в тёмные карточки, форму выбора заказа растягиваем.
  function restylePages() {
    [].forEach.call(document.querySelectorAll('h1,h2,h3,h4,font,b,strong,span,center,div,p,td'), function (el) {
      if (inBar(el) || el.closest('a,.bz-topnav,.bz-docs,tr.bz-r,tr.bz-d,table.bz-item,.bz-card,.bz-t,.bz-note,.bz-prompt,#bz-modal')) { return; }
      if (el.children.length && !/^H\d$/.test(el.tagName)) { return; }
      var t = tx(el); if (!t || t.length > 40) { return; }
      var cs = getComputedStyle(el), m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(cs.color);
      if (m && +m[1] > 110 && +m[2] < 80 && +m[3] < 80 && parseFloat(cs.fontSize) >= 28) { el.classList.add('bz-h1'); }
    });
    if (!document.querySelector('input[type=text],input:not([type]),input[type=number],input[type=tel],select,textarea')) {
      var btns = [].filter.call(document.querySelectorAll('input[type=button],input[type=submit],button:not(.bz)'), function (b) {
        return !inBar(b) && !b.closest('#bz-modal') && !b.classList.contains('bz-nav') && !b.classList.contains('bz-sec');
      });
      if (btns.length >= 3) {
        var MI = [[/информац/i, 'info'], [/приемк|приёмк/i, 'inb'], [/shipment|kitchen/i, 'box'], [/привяз/i, 'link'], [/перемещ/i, 'move'], [/сборк/i, 'order'], [/инвентар/i, 'inv']];
        btns.forEach(function (b) {
          var bg = b.style.backgroundColor, lb = (b.value || b.textContent || '');
          if (bg) { b.style.setProperty('--c', bg); }
          b.classList.add('bz-menu');
          for (var i = 0; i < MI.length; i++) { if (MI[i][0].test(lb)) { b.classList.add('bz-i-' + MI[i][1]); break; } }
        });
      }
    }
    // «Список документов»: подпись со счётчиком и строка поиска
    var lh = [].filter.call(document.querySelectorAll('h1,h2,h3,h4,b,strong,p,div,font,span,center'), function (e) {
      return !inBar(e) && !e.querySelector('input,select,form,table,div,p') && /^Список документов/i.test(tx(e)) && tx(e).length < 40;
    })[0];
    var dw = document.querySelector('.bz-docs');
    if (lh && dw) {
      lh.classList.add('bz-listh');
      var ah = mkDiv('bz-listh bz-act');
      ah.appendChild(document.createTextNode('Собрать магазинов: '));
      var ab = document.createElement('b'); ab.textContent = dw.__act || 0; ah.appendChild(ab);
      lh.parentNode.insertBefore(ah, lh);
      lh.textContent = 'Всего магазинов в сборке: ';
      var cb = document.createElement('b'); cb.textContent = dw.children.length; lh.appendChild(cb);
      if (dw.children.length > 4) {
        var si = document.createElement('input');
        si.type = 'text'; si.className = 'bz-search'; si.placeholder = 'Поиск: магазин или номер'; si.setAttribute('autocomplete', 'off');
        var emp = mkDiv('bz-empty', 'Ничего не найдено'); emp.style.display = 'none';
        si.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); si.blur(); } });
        si.addEventListener('input', function () {
          var q = si.value.trim().toLowerCase(), n = 0;
          [].forEach.call(dw.children, function (c) { var ok = !q || c.textContent.toLowerCase().indexOf(q) >= 0; c.style.display = ok ? '' : 'none'; if (ok) { n++; } });
          cb.textContent = q ? n + ' из ' + dw.children.length : dw.children.length;
          emp.style.display = n ? 'none' : 'block';
        });
        dw.parentNode.insertBefore(si, dw);
        dw.parentNode.insertBefore(emp, dw.nextSibling);
      }
    }
  }

  // Форма «Введите номер заказа для сборки»: карточка с полем, выбором типа кнопками и крупной кнопкой.
  function orderForm() {
    var sel = document.querySelector('select');
    if (!sel || inBar(sel) || document.querySelector('table.bz-item,tr.bz-r,table.bz-rt,.bz-dash') || !/номер заказа/i.test(document.body.textContent || '')) { return; }
    var form = sel.form || sel.closest('form');
    var ti = [].filter.call(document.querySelectorAll('input[type=text],input:not([type]),input[type=number],input[type=tel]'), function (i) { return !inBar(i); })[0];
    var sb = form && form.querySelector('input[type=submit],button[type=submit],button:not([type])');
    if (form && ti && sb && form.contains(ti) && form.querySelectorAll('table').length <= 1 && tx(form).length < 220) {
      // Блок «Введите номер заказа для сборки» скрыт по просьбе пользователя (в обычном режиме сайт не меняется).
      form.classList.add('bz-gone');
      var hh = [].filter.call(document.querySelectorAll('h1,h2,h3,h4,b,strong,p,div,font,span,center'), function (e) {
        return !inBar(e) && !form.contains(e) && !e.querySelector('input,select,form,table,div,p') && /^Введите номер заказа/i.test(tx(e)) && tx(e).length < 80;
      })[0];
      if (hh) { hh.classList.add('bz-gone'); }
      [form, hh].forEach(function (el) {
        if (!el) { return; }
        ['previousSibling', 'nextSibling'].forEach(function (d) {
          var q = el[d];
          while (q && ((q.nodeType === 3 && !q.nodeValue.trim()) || (q.nodeType === 1 && /^(BR|HR)$/.test(q.tagName)))) { if (q.nodeType === 1) { q.style.display = 'none'; } q = q[d]; }
        });
      });
    } else {
      sel.classList.add('bz-ord');
      if (ti) { ti.classList.add('bz-ord'); }
      [sel, ti].forEach(function (el) {
        if (!el) { return; }
        ['previousSibling', 'nextSibling'].forEach(function (d) {
          var q = el[d];
          while (q && ((q.nodeType === 3 && !q.nodeValue.trim()) || (q.nodeType === 1 && q.tagName === 'BR'))) { if (q.nodeType === 1) { q.style.display = 'none'; } q = q[d]; }
        });
      });
    }
  }

  // ---------- Оформление блоков страницы ----------
  function inBar(el) { return !!(el.closest && el.closest('#bz-bar')); }
  var SCAN = /Отсканируйте\s+место\s+хранения\s*:?/i;
  function typeColor(t) {
    t = (t || '').toLowerCase();
    return /суш/.test(t) ? '229,92,86' : /охл/.test(t) ? '64,160,255' : /моро|замор/.test(t) ? '32,214,196' : /без/.test(t) ? '255,140,0' : '214,179,106';
  }
  // Заголовок заказа: магазин, ниже номер, ниже вид (сушняк, охлажденка, заморозка)
  function rebuildTitle(el) {
    if (el.__bzt) { return; }
    var m = /^Сборка заказа\s*№?\s*(\S+)\s*(?:\(([^)]*)\))?\s*\/?\s*(.*)$/.exec(tx(el));
    if (!m || !m[3]) { return; }
    el.__bzt = 1;
    el.textContent = '';
    var trow = mkDiv('bz-trow');
    trow.appendChild(mkDiv('bz-ts', m[3]));
    if (curUs.length && PROG) {
      var tc = mkDiv('bz-tc');
      [[tl('Позиций'), PROG.tot], [tl('Собрано'), PROG.got]].forEach(function (p2) {
        var ln = document.createElement('div'); ln.appendChild(document.createTextNode(p2[0] + ' ')); var bb = document.createElement('b'); bb.textContent = p2[1]; ln.appendChild(bb); tc.appendChild(ln);
      });
      trow.appendChild(tc);
    }
    el.appendChild(trow);
    var tilesAfter = null;
    if (/^dash/.test(st.theme) && curUs.length && PROG) {
      var tot = PROG.tot, gt = PROG.got, sh = PROG.short;
      tilesAfter = mkDiv('bz-tiles');
      [['dk', tl('Позиций'), tot], ['', tl('Собрано'), gt], ['', tl('Осталось'), tot - gt], ['', tl('Недобор'), sh]].forEach(function (d) {
        var t = mkDiv('bz-tile ' + d[0]); t.appendChild(mkDiv('k', d[1])); t.appendChild(mkDiv('v', String(d[2]))); tilesAfter.appendChild(t);
      });
      var pr = mkDiv('bz-prog'), pk = mkDiv('k'); pk.appendChild(document.createTextNode(tl('Прогресс сборки')));
      var pb = document.createElement('b'); pb.textContent = Math.round(gt * 100 / tot) + '%'; pk.appendChild(pb); pr.appendChild(pk);
      var ptr = mkDiv('tr'), pi = document.createElement('i'); pi.style.width = Math.round(gt * 100 / tot) + '%'; ptr.appendChild(pi); pr.appendChild(ptr); tilesAfter.appendChild(pr);
    }
    var nm = mkDiv('bz-tn'); nm.appendChild(document.createTextNode('Сборка заказа № '));
    var nb = document.createElement('b'); nb.textContent = m[1]; nm.appendChild(nb); el.appendChild(nm);
    if (m[2] && m[2].trim()) {
      var tp = document.createElement('span'); tp.className = 'bz-tp ' + (/суш/i.test(m[2]) ? 't-dry' : /охл/i.test(m[2]) ? 't-cool' : /моро|замор/i.test(m[2]) ? 't-frz' : 't-none'); tp.textContent = m[2].trim();
      tp.style.setProperty('--c', typeColor(m[2])); el.appendChild(tp);
    }
    if (tilesAfter) { el.appendChild(tilesAfter); }
  }
  function decorate() {
    var body = document.body;
    buildDocs();
    if (!isHandy()) { buildTabs(); killBlue(); }
    buildTopNav();
    // заголовок заказа
    [].forEach.call(body.querySelectorAll('div,h1,h2,h3,p,center,b'), function (el) {
      if (!inBar(el) && /^Сборка заказа/.test(tx(el)) && tx(el).length < 220 && !el.querySelector('input,table,form')) { el.classList.add('bz-t'); rebuildTitle(el); }
    });
    // блоки-подсказки с пунктирной рамкой
    [].forEach.call(body.querySelectorAll('div,p,center,td,span,font'), function (el) {
      if (inBar(el) || el.classList.contains('bz-t') || el.closest('tr.bz-r, tr.bz-d')) { return; }
      var bs = getComputedStyle(el).borderTopStyle;
      if (bs === 'dotted' && tx(el) && !el.querySelector('input,table,form,img,button')) {
        el.classList.add('bz-note');
        if (SCAN.test(tx(el)) && tx(el).length < 60) { el.classList.add('bz-gone'); }
      }
    });
    // «Отсканируйте место хранения:» не нужна, убираем
    var wS = document.createTreeWalker(body, NodeFilter.SHOW_TEXT), nS, hitS = null;
    while ((nS = wS.nextNode())) { if (SCAN.test(nS.nodeValue) && !inBar(nS.parentNode)) { hitS = nS; break; } }
    if (hitS) {
      var pS = hitS.parentNode;
      if (pS !== body && tx(pS).length < 60 && !pS.querySelector('input,table,form,img,button') && !pS.closest('.bz-t')) {
        pS.classList.add('bz-gone');
        var qS = pS.nextSibling;
        while (qS && ((qS.nodeType === 3 && !qS.nodeValue.trim()) || (qS.nodeType === 1 && qS.tagName === 'BR'))) { if (qS.nodeType === 1) { qS.style.display = 'none'; } qS = qS.nextSibling; }
      }
      else {
        var mS = SCAN.exec(hitS.nodeValue), restS = mS.index > 0 ? hitS.splitText(mS.index) : hitS;
        if (restS.nodeValue.length > mS[0].length) { restS.splitText(mS[0].length); }
        var spS = document.createElement('span'); spS.className = 'bz-gone';
        restS.parentNode.insertBefore(spS, restS); spS.appendChild(restS);
      }
    }
    // «Отсканируйте место хранения», если оно не внутри такого блока
    if (!body.querySelector('.bz-prompt')) {
      var w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT), n, hit = null;
      while ((n = w.nextNode())) {
        if (/Отсканируйте/i.test(n.nodeValue) && !SCAN.test(n.nodeValue) && !inBar(n.parentNode) && !(n.parentNode.closest && n.parentNode.closest('.bz-note,.bz-t'))) { hit = n; break; }
      }
      if (hit) {
        var i = hit.nodeValue.search(/Отсканируйте/i);
        var rest = i > 0 ? hit.splitText(i) : hit;
        var box = document.createElement('div');
        box.className = 'bz-prompt';
        rest.parentNode.insertBefore(box, rest);
        box.appendChild(rest);
      }
    }
    // окно сканирования
    var bc = document.querySelector('input[name=barcode]');
    var scanTable = null;
    if (bc) {
      scanTable = bc.closest('table');
      if (scanTable && !scanTable.querySelector('table') && !scanTable.querySelector('tr.bz-r')) { scanTable.classList.add('bz-scanbox'); } else { scanTable = null; }
      if (!bc.placeholder) { bc.placeholder = 'Сканируйте или введите код'; }
    }
    // «Добавить товар в заказ»
    var cnt = document.querySelector('input[name=count]');
    var addTable = cnt && cnt.closest('table');
    if (addTable && addTable !== scanTable && addTable.querySelector('input[name=code]') && !addTable.querySelector('table') && !addTable.querySelector('tr.bz-r')) {
      addTable.classList.add('bz-addbox');
      var w2 = document.createTreeWalker(body, NodeFilter.SHOW_TEXT), n2;
      while ((n2 = w2.nextNode())) {
        if (/Добавить товар в заказ/i.test(n2.nodeValue) && !inBar(n2.parentNode)) {
          var j = n2.nodeValue.search(/Добавить товар в заказ/i);
          var part = j > 0 ? n2.splitText(j) : n2;
          var hd = document.createElement('div'); hd.className = 'bz-sub';
          part.parentNode.insertBefore(hd, part); hd.appendChild(part);
          break;
        }
      }
    } else { addTable = null; }
    // ссылка «добавить товар» превращается в кнопку
    [].forEach.call(document.querySelectorAll('a'), function (a) {
      if (inBar(a) || a.closest('tr')) { return; }
      var t = tx(a);
      if (/^\[?\s*добавить товар\s*\]?$/i.test(t)) { a.classList.add('bz-addbtn'); if (t !== 'Добавить товар') { a.textContent = 'Добавить товар'; } }
    });
    // кнопки «Начало» и «Назад» (кнопки, ссылки и элементы с onclick)
    var NAVRE = /^\[?\s*(начало|назад|в начало|на главную|терминал)\s*\]?$/i;
    [].forEach.call(document.querySelectorAll('input[type=button],input[type=submit],button:not(.bz),a,[onclick]'), function (b) {
      if (inBar(b) || b.closest('tr.bz-r,tr.bz-d,.bz-docs,.bz-topnav,.bz-tabs,table.bz-rt,.bz-alert') || (b.children.length && b.tagName !== 'BUTTON' && b.tagName !== 'A' && b.tagName !== 'INPUT')) { return; }
      var v = (b.value || b.textContent || '').trim();
      if (NAVRE.test(v) || (b.tagName === 'A' && !b.closest('tr') && /^\[[^\]]{2,30}\]$/.test(v))) {
        b.classList.add('bz-nav');
        if (/^\[?\s*терминал\s*\]?$/i.test(v)) { b.classList.add('bz-term'); }
        // квадратные скобки вокруг названия кнопки убираем
        if (/[\[\]]/.test(v)) {
          if (b.tagName === 'INPUT') { b.value = v.replace(/[\[\]]/g, '').trim(); } else if (!b.children.length) { b.textContent = v.replace(/[\[\]]/g, '').trim(); }
        }
        var pv = b.previousSibling, nx = b.nextSibling;
        if (pv && pv.nodeType === 3) { pv.nodeValue = pv.nodeValue.replace(/\[\s*$/, ''); }
        if (nx && nx.nodeType === 3) { nx.nodeValue = nx.nodeValue.replace(/^\s*\]/, ''); }
      }
    });
    // подряд идущие кнопки собираем в одну строку на всю ширину
    var navSkip = function (n) { return (n.nodeType === 3 && !/[\p{L}\d]/u.test(n.nodeValue)) || (n.nodeType === 1 && n.tagName === 'BR'); };
    [].forEach.call(document.querySelectorAll('.bz-nav'), function (b) {
      var par = b.parentNode;
      if (!par || par.classList.contains('bz-navrow') || /^(TR|TBODY|THEAD|TABLE)$/.test(par.tagName)) { return; }
      var run = [b], n = b.nextSibling;
      while (n) {
        if (n.nodeType === 1 && n.classList.contains('bz-nav')) { run.push(n); } else if (!navSkip(n)) { break; }
        n = n.nextSibling;
      }
      var row = document.createElement('div');
      row.className = 'bz-navrow';
      par.insertBefore(row, b);
      var cur = row.nextSibling, end = run[run.length - 1];
      while (cur) {
        var nx2 = cur.nextSibling;
        if (cur.nodeType === 1 && cur.classList.contains('bz-nav')) { row.appendChild(cur); } else if (cur.nodeType === 3) { cur.nodeValue = ''; } else if (cur.tagName === 'BR') { cur.style.display = 'none'; }
        if (cur === end) { break; }
        cur = nx2;
      }
    });
    // между кнопками «В начало» и «Назад», стоящими в разных блоках: вместо пустой строки небольшой отступ
    [].forEach.call(document.querySelectorAll('.bz-navrow'), function (row) {
      var w = row.parentNode;
      if (!w || w.tagName !== 'DIV' || w.classList.contains('bz-navrow') || w.querySelectorAll('.bz-nav').length !== 1) { return; }
      var q = w.nextSibling, br = null;
      while (q && ((q.nodeType === 3 && !q.nodeValue.trim()) || (q.nodeType === 1 && q.tagName === 'BR'))) { if (q.nodeType === 1) { br = q; } q = q.nextSibling; }
      if (br && q && q.nodeType === 1 && q.querySelector('.bz-nav')) {
        var x = w.nextSibling; while (x && x !== q) { if (x.nodeType === 1) { x.style.display = 'none'; } x = x.nextSibling; }
        w.classList.add('bz-navw');
      }
    });
    // лишние переносы строк рядом с кнопками и под блоком «Добавить товар в заказ»
    var trimBr = function (el) {
      [['previousSibling'], ['nextSibling']].forEach(function (d) {
        var q = el[d[0]];
        while (q && ((q.nodeType === 3 && !q.nodeValue.trim()) || (q.nodeType === 1 && q.tagName === 'BR'))) { if (q.nodeType === 1) { q.style.display = 'none'; } q = q[d[0]]; }
      });
    };
    [].forEach.call(document.querySelectorAll('.bz-nav'), function (b) { trimBr(b.parentNode && /^(TD|TH|TR|TBODY)$/.test(b.parentNode.tagName) ? b.closest('table') || b : (b.parentNode.classList.contains('bz-navrow') ? b.parentNode : b)); });
    if (addTable) { trimBr(addTable); }
    // второстепенные кнопки
    [].forEach.call(document.querySelectorAll('input[type=button],input[type=submit],button:not(.bz)'), function (b) {
      if (b.classList.contains('bz-nav')) { return; }
      var v = (b.value || b.textContent || '').trim();
      if (/нет\s*в\s*наличии|нет\s*вналичии|пропустить|редактировать|отмена|назад/i.test(v)) { b.classList.add('bz-sec'); if (/пропустить/i.test(v)) { b.classList.add('bz-skipbtn'); } }
    });
    // остальные таблицы без вложенных таблиц
    var isCtl = function (e) { return e.matches && e.matches('input[type=text],input:not([type]),input[type=number],input[type=tel],input[type=button],input[type=submit],button'); };
    [].forEach.call(document.querySelectorAll('table'), function (t) {
      if (inBar(t) || /\bbz-(tbl|scanbox|addbox|navtbl|docsrc|topnav|hdr|ordtbl|rt|stat|skip|cols|grid|chart|upt|lgt|login)\b/.test(t.className)) { return; }
      if (t.querySelector('table') || t.querySelector('tr.bz-r') || t.closest('tr.bz-d')) { return; }
      var rowsT = [].slice.call(t.rows || []);
      var cellsT = t.querySelectorAll('td,th');
      if (cellsT.length && t.querySelector('.bz-nav') && [].every.call(cellsT, function (c) { return c.querySelector('.bz-nav'); })) { t.classList.add('bz-navtbl'); return; }
      var hasImg = !!t.querySelector('img'), hasCtl = !!t.querySelector('input[type=text],input:not([type]),input[type=number],input[type=tel],input[type=button],input[type=submit],button');
      if (hasImg || hasCtl) { itemTable(t, rowsT); return; }
      // таблица-сетка: одинаковое число ячеек в каждой строке, короткий текст
      var n0 = rowsT.length && rowsT[0].cells.length;
      if (rowsT.length >= 2 && n0 >= 2 && rowsT.every(function (r) { return r.cells.length === n0; }) && tx(t).length < 200) { t.classList.add('bz-data'); return; }
      t.classList.add('bz-flow');
    });
  }

  // Пустые элементы и переносы между блоком «Добавить товар в заказ» и кнопками «В начало» / «Назад» убираются, остаток зазора сжимается.
  function tightenGap() {
    var box = document.querySelector('table.bz-addbox');
    if (!box) { return; }
    var navs = [].filter.call(document.querySelectorAll('.bz-nav'), function (n) { return !inBar(n) && !box.contains(n) && (box.compareDocumentPosition(n) & 4); });
    if (!navs.length) { return; }
    var nb = navs[0].closest('.bz-navrow,table.bz-navtbl') || navs[0];
    nb.style.marginTop = '';
    // пустые элементы между блоком «Добавить» и кнопками: идём по документу только от box до nb (раньше просматривалась вся страница)
    var el = box;
    while (el && !el.nextElementSibling) { el = el.parentElement; }
    el = el && el.nextElementSibling;
    for (var guard = 0; el && el !== nb && guard < 5000; guard++) {
      var skip = el.contains(nb) || inBar(el) || /^(HR|SCRIPT|STYLE|INPUT|IMG|BUTTON|SELECT|TEXTAREA|LINK|META)$/.test(el.tagName);
      if (!skip && !tx(el) && !el.querySelector('input:not([type=hidden]),img,button,select,textarea,svg,canvas,iframe,video,hr')) {
        el.style.setProperty('display', 'none', 'important');
        // скрытый элемент пуст, его потомков можно не просматривать
        var nx2 = el; while (nx2 && !nx2.nextElementSibling) { nx2 = nx2.parentElement; }
        el = nx2 && nx2.nextElementSibling; continue;
      }
      el = el.firstElementChild || (function (n) { while (n && !n.nextElementSibling) { n = n.parentElement; } return n && n.nextElementSibling; })(el);
    }
    var gap = nb.getBoundingClientRect().top - box.getBoundingClientRect().bottom;
    if (gap > 100) { nb.style.marginTop = (-(gap - 52)) + 'px'; }
  }

  // Карточка товара: ячейки раскладываются на всю ширину в удобном порядке.
  function itemTable(t, rowsT) {
    t.classList.add('bz-item');
    var dataIdx = 0;
    rowsT.forEach(function (r) {
      var cells = [].slice.call(r.cells);
      var plain = cells.length >= 2 && cells.every(function (c) {
        return !c.querySelector('img,input,button') && tx(c).length > 0 && tx(c).length < 24 && !/Артикул|Доступно|Ед\.?\s*изм|Уже собрано/i.test(tx(c));
      });
      if (plain) { r.classList.add('bz-r-data', dataIdx === 0 ? 'bz-dh' : 'bz-dv'); dataIdx++; return; }
      cells.forEach(function (td) {
        var text = tx(td);
        var ctl = [].slice.call(td.querySelectorAll('input,button'));
        var inputs = ctl.filter(function (e) { return /^(text|number|tel|)$/.test((e.getAttribute('type') || '').toLowerCase()) && e.tagName === 'INPUT'; });
        var btns = ctl.filter(function (e) { return e.tagName === 'BUTTON' || /^(button|submit)$/i.test(e.getAttribute('type') || ''); });
        var btnLabel = btns.map(function (b) { return (b.value || b.textContent || '').trim(); }).join(' ');
        if (/Артикул/i.test(text) && inputs.length && btns.length && rebuildCard(td, t)) { td.classList.add('bz-c-card'); return; }
        if (td.querySelector('img')) { td.classList.add('bz-c-img'); return; }
        if (td.querySelector('.bz-nav') && !inputs.length && text.length < 20) { td.classList.add('bz-c-nav'); return; }
        if (!text && !ctl.length) { td.classList.add('bz-c-none'); return; }
        if (inputs.length && btns.length) { td.classList.add('bz-c-qty'); return; }
        if (btns.length && !inputs.length && text.replace(btnLabel, '').trim().length < 3) {
          td.classList.add(/редактировать/i.test(btnLabel) ? 'bz-c-edit' : (btns.some(function (b) { return b.classList.contains('bz-sec'); }) ? 'bz-c-sec' : 'bz-c-btn'));
          return;
        }
        if (/Доступно/i.test(text)) { td.classList.add('bz-c-avail'); return; }
        if (/Артикул|Ед\.?\s*изм|Уже собрано/i.test(text)) {
          td.classList.add('bz-c-meta');
          var firstLine = (td.innerText || td.textContent || '').split(/\n|Артикул/)[0];
          var k1 = hlKind(firstLine); if (k1) { td.classList.add(k1); td.__bzk = k1; }
          var mc = /Артикул\s*:?\s*([^\s<]+?)(?=Ед\.|Уже|Доступно|\s|$)/i.exec((td.textContent || '').replace(/\u00a0/g, ' '));
          if (mc) { t.setAttribute('data-bz-code', mc[1]); }
          metaRows(td); return;
        }
        td.classList.add(td === cells[0] || !t.querySelector('.bz-c-name') ? 'bz-c-name' : 'bz-c-txt');
        if (td.classList.contains('bz-c-name')) { var k2 = hlKind(text); if (k2) { td.classList.add(k2); td.__bzk = k2; } }
      });
    });
  }
  // Если название, данные, количество и кнопки лежат в одной ячейке, раскладываем их по отдельным блокам.
  function rebuildCard(td, t) {
    if (td.__bzc) { return true; }
    var pieces = [], nd;
    var w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return (n.parentNode.closest && n.parentNode.closest('input,button,select,textarea,script,style,#commentText')) ? 2 : 1; } });
    while ((nd = w.nextNode())) { var tv = nd.nodeValue.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); if (tv) { pieces.push(tv); } }
    var KV = /^(Артикул|Ед\.?\s*изм\.?|Уже собрано)\s*:?\s*(.*)$/i, LB = /^(Кол-?во|Доступно)/i;
    var name = [], kv = [], avail = '', label = 'Кол-во:', seen = false;
    for (var i = 0; i < pieces.length; i++) {
      var v = pieces[i], m = KV.exec(v);
      if (m) {
        seen = true; var val = m[2];
        if (!val && i + 1 < pieces.length && !KV.test(pieces[i + 1]) && !LB.test(pieces[i + 1])) { val = pieces[++i]; }
        var klab = m[1].replace(/\s+/g, ' ');
        if (/^Уже\s*собрано$/i.test(klab)) { klab = 'Собрано'; }
        kv.push([klab, val || '—']); continue;
      }
      if (/^Кол-?во/i.test(v)) { label = v; continue; }
      if (/^Доступно/i.test(v)) {
        avail = v;
        if (/:$/.test(avail) && i + 1 < pieces.length && pieces[i + 1].length < 20 && !KV.test(pieces[i + 1]) && !LB.test(pieces[i + 1])) { avail += ' ' + pieces[++i]; }
        continue;
      }
      if (!seen) { name.push(v); }
    }
    if (!name.length || !kv.length) { return false; }
    // «Остаток» (со склада) — вставляется между «Ед.изм» и «Уже собрано»; значение берётся из кэша REST или догружается.
    var acode = (kv.filter(function (p) { return /Артикул/i.test(p[0]); })[0] || [])[1];
    var eiIdx = -1;
    for (var ki = 0; ki < kv.length; ki++) { if (/Ед\.?\s*изм/i.test(kv[ki][0])) { eiIdx = ki; break; } }
    if (acode && eiIdx >= 0) { kv.splice(eiIdx + 1, 0, ['Остаток', (REST.hasOwnProperty(acode) && shipReady) ? liveRest(acode) : '…']); }
    var secRE = /нет\s*в\s*наличии|нет\s*вналичии|пропустить/i;
    var all0 = [].slice.call(td.querySelectorAll('input,button,select,textarea'));
    // скрытые на странице элементы (например, форма редактирования) остаются скрытыми и на своём месте
    var hiddenTop = function (e) {
      var top = null;
      for (var x = e; x && x !== td; x = x.parentNode) { if (x.nodeType === 1 && getComputedStyle(x).display === 'none') { top = x; } }
      return top;
    };
    var keep = [];
    all0.forEach(function (e) { var h = hiddenTop(e); if (h && keep.indexOf(h) < 0) { keep.push(h); } });
    var all = all0.filter(function (e) { return !hiddenTop(e); });
    var lab = function (e) { return (e.value || e.textContent || '').trim(); };
    var isBtn = function (e) { return e.tagName === 'BUTTON' || (e.tagName === 'INPUT' && /^(button|submit)$/i.test(e.type)); };
    var hid = all.filter(function (e) { return e.tagName === 'INPUT' && e.type === 'hidden'; });
    var qtyIn = all.filter(function (e) { return e.tagName === 'INPUT' && /^(text|number|tel)$/i.test(e.type); })[0];
    var editB = all.filter(function (e) { return isBtn(e) && /редактировать/i.test(lab(e)); })[0];
    var secB = all.filter(function (e) { return isBtn(e) && secRE.test(lab(e)); });
    var mainB = all.filter(function (e) { return isBtn(e) && e !== editB && secB.indexOf(e) < 0; });
    var others = all.filter(function (e) { return hid.indexOf(e) < 0 && e !== qtyIn && e !== editB && mainB.indexOf(e) < 0 && secB.indexOf(e) < 0; });
    var div = function (cls) { var d = document.createElement('div'); d.className = cls; return d; };
    var span = function (cls, text) { var d = document.createElement('span'); d.className = cls; d.textContent = text; return d; };
    var ct = td.querySelector('#commentText');
    var box = div('bz-card');
    // пока грузится картинка (своя или подмена на berezka.cy) — на её месте три прыгающих кружка,
    // чтобы не было «прыжка» разметки; done()/next() используются во всех трёх сценариях ниже
    var bzPicLoad = function (im, acodeDigits, origSrc, removeEl) {
      // important: a lazy-loaded <img> (our own «pim», or one inherited from the site's own markup)
      // never starts fetching while display:none — it has no layout box, so the browser's lazy-load
      // logic treats it as "nowhere near the viewport" and simply never issues the request. That means
      // load/error would never fire and the candidate fallback below would hang forever on candidate 1,
      // with the spinner stuck. We load every candidate ourselves on purpose, so native lazy loading
      // would only get in the way here — turn it off before hiding the element.
      im.loading = 'eager';
      var loader = div('bz-ldots');
      loader.appendChild(div('bz-ldot')); loader.appendChild(div('bz-ldot')); loader.appendChild(div('bz-ldot'));
      im.parentNode.insertBefore(loader, im);
      im.style.display = 'none';
      var done = function () { if (loader.parentNode) { loader.parentNode.removeChild(loader); } im.style.display = ''; };
      // кандидаты на src, перебираем по порядку, пока один не загрузится:
      // 1) точная ссылка из словаря PICMAP (настоящая картинка этого товара на сайте berezka.cy) —
      //    самый надёжный вариант, не зависит ни от каких предположений о формате кода картинки;
      // 2) старая формула «00+артикул» (.jpg, затем .png) — запасной вариант для товаров,
      //    которых ещё нет в словаре (подтверждена реальным примером: Артикул 67101 → SKU 0067101);
      // 3) исходная картинка со страницы (origSrc), если была.
      // v3.111: все кандидаты проверяются одновременно (imgResolve), найденная ссылка запоминается
      var fail = function () {
        if (origSrc && im.getAttribute('src') !== origSrc) { im.src = origSrc; return; }
        done(); if (removeEl && removeEl.parentNode) { removeEl.parentNode.removeChild(removeEl); }
      };
      imgResolve(acodeDigits, origSrc, function (u) {
        if (!u) { fail(); return; }
        im.addEventListener('load', done, { once: true });
        im.addEventListener('error', function () { var c = imgCache(); delete c[acodeDigits]; try { jset(IMGK, c); } catch (e) {} fail(); }, { once: true });
        im.src = u;
      });
    };
    // картинка товара: обычно лежит не в самой карточке, а в соседней ячейке той же строки
    // (там же, где и секундарные кнопки «НЕТ В НАЛИЧИИ»/«ПРОПУСТИТЬ») — её и используем как есть,
    // её место в разметке (.bz-c-img, выше карточки) не трогаем, только меняем src
    var img = td.querySelector('img') || (td.parentElement && td.parentElement.querySelector('img'));
    if (img && acode) {
      if (img.parentElement === td) { var pic = div('bz-pic'); pic.appendChild(img); box.appendChild(pic); }
      var acodeDigits = String(acode).replace(/\D/g, '');
      bzPicLoad(img, acodeDigits, img.src, null);
    } else if (img) {
      var pic0 = div('bz-pic'); pic0.appendChild(img); box.appendChild(pic0);
    } else if (acode) {
      // картинки на странице вообще нет — создаём свою, над названием, по тому же артикулу
      var pic2 = div('bz-pic');
      var pim = document.createElement('img'); pim.alt = ''; pim.loading = 'lazy';
      var acodeDigits2 = String(acode).replace(/\D/g, '');
      pic2.appendChild(pim); box.appendChild(pic2);
      bzPicLoad(pim, acodeDigits2, null, pic2);
    }
    var head = div('bz-head'), nm = div('bz-nm'), kvs = div('bz-kvs bz-kvs-1line');
    nm.textContent = name.join(' ');
    var restValSpan = null;
    kv.forEach(function (p) { var d = div('bz-kv bz-kv-c'); var vEl = span('v', p[1]); d.appendChild(span('k', p[0])); d.appendChild(vEl); kvs.appendChild(d); if (p[0] === 'Остаток') { restValSpan = vEl; } });
    if (acode && restValSpan) {
      // v3.112: под цифрой — расшифровка «склад X − в накладных Y»; по нажатию на плитку — какие накладные вычтены
      var restBox = restValSpan.parentNode, restSub = span('bz-rsub', ''), restDet = div('bz-rdet');
      restBox.appendChild(restSub); restBox.classList.add('bz-kv-rest');
      restBox.addEventListener('click', function () { restBox.classList.toggle('open'); });
      var finalizeRest = function () {
        if (!REST.hasOwnProperty(acode)) { restValSpan.textContent = '…'; restSub.textContent = ''; return; }
        if (!shipReady) { ensureShip(finalizeRest); return; }
        restValSpan.textContent = liveRest(acode);
        var sub = SHIP.hasOwnProperty(acode) ? Math.round(SHIP[acode] * 100) / 100 : 0;
        restSub.textContent = 'склад ' + REST[acode] + (sub ? ' − накл. ' + sub : '') + (RESTC[acode] ? ' ·кэш' : '');
        restBox.classList.toggle('bz-stale', !!RESTC[acode]);
        var dl = SHIPD[acode] || [];
        restDet.textContent = dl.length ? dl.map(function (x) { return (x[0] ? x[0] + ' ' : '') + '№' + x[1] + ': ' + x[2]; }).join('\n') : 'Открытых накладных с этим товаром нет';
        if (!restDet.parentNode && kvs.parentNode) { kvs.parentNode.insertBefore(restDet, kvs.nextSibling); }
      };
      if (!REST.hasOwnProperty(acode)) {
        if (!restWaiters[acode]) { restWaiters[acode] = []; }
        restWaiters[acode].push(finalizeRest);
        if (restWaiters[acode].length === 1) { fetchRest([acode], ++restSeq); }
      } else {
        if (!shipReady) { ensureShip(finalizeRest); }
        if (RESTC[acode]) {
          if (!restWaiters[acode]) { restWaiters[acode] = []; }
          restWaiters[acode].push(finalizeRest);
          if (restWaiters[acode].length === 1) { fetchRest([acode], ++restSeq); }
        }
      }
    }
    head.appendChild(nm); head.appendChild(kvs); box.appendChild(head);
    var kd = hlKind(nm.textContent); if (kd) { head.classList.add(kd); head.__bzk = kd; }
    var qBox = null;
    if (qtyIn || mainB.length) {
      var q = div('bz-qty'); qBox = q;
      if (qtyIn) { var qr = div('bz-qrow'); qr.appendChild(span('', label)); qr.appendChild(qtyIn); q.appendChild(qr); }
      mainB.concat(others).forEach(function (e) { q.appendChild(e); });
      box.appendChild(q);
    }
    // Ряд «Уп-вки»: сколько штук в упаковке (запоминается для товара), число упаковок с остатком, выбор «целыми упаковками» и «Редактировать»
    var pcode = (kv.filter(function (p) { return /Артикул/i.test(p[0]); })[0] || [])[1];
    var pk = document.createElement('input');
    pk.type = 'text'; pk.className = 'bz bz-pkin'; pk.placeholder = '—'; pk.autocomplete = 'off';
    pk.setAttribute('inputmode', 'decimal'); pk.setAttribute('enterkeyhint', 'done'); pk.setAttribute('aria-label', 'Количество в упаковке');
    pk.setAttribute('autocapitalize', 'none'); pk.spellcheck = false;
    if (pcode && MK.pk && MK.pk[pcode]) { pk.value = MK.pk[pcode]; }
    var savePk = function () {
      var v = pk.value.replace(/[^\d.,]/g, '').slice(0, 9);
      if (v !== pk.value) { pk.value = v; }
      if (!pcode) { return; }
      if (!MK.pk) { MK.pk = {}; }
      if (v) { MK.pk[pcode] = v; } else { delete MK.pk[pcode]; }
      saveMarks();
    };
    pk.addEventListener('input', savePk);
    pk.addEventListener('change', savePk);
    pk.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); pk.blur(); } });
    var prow = div('bz-pkrow'), pw = div('bz-pkw'), pcell = div('bz-pkc');
    pcell.appendChild(span('bz-pkl', 'Уп-вки:')); pcell.appendChild(pk);
    // «Уп-вки»: пока значение редактируется — ячейка с полем; после ввода становится кнопкой.
    // Нажали кнопку — в «Кол-во» встаёт количество одной упаковки, затем нажимается обычная «Собрать».
    var gb = document.createElement('button'); gb.type = 'button'; gb.className = 'bz bz-pkbtn';
    // v3.103: после ввода размера упаковки в этой же кнопке видно, сколько это упаковок (и остаток штуками)
    var gl = span('l', 'Уп-вки:'), gv = span('v', ''), gn = span('bz-pkn', ''), ge = span('bz-pke', '');
    ge.title = 'Изменить количество в упаковке'; setIco(ge, 'edit', '34px');
    gb.appendChild(gl); gb.appendChild(gv); gb.appendChild(gn); gb.appendChild(ge);
    pw.appendChild(pcell); pw.appendChild(gb); prow.appendChild(pw);
    var qOrig = qtyIn ? qtyIn.value : '', qBase = qtyIn ? parseFloat(String(qtyIn.value).replace(',', '.')) : NaN, sel = false;
    var fmt = function (n) { return String(Math.round(n * 1000) / 1000); };
    var pval = function () { var p = parseFloat(pk.value.replace(',', '.')); return p > 0 ? p : 0; };
    var setQ = function (v) {
      if (!qtyIn) { return; }
      qtyIn.value = v;
      try { qtyIn.dispatchEvent(new Event('input', { bubbles: true })); qtyIn.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
    };
    var setSel = function (on) { sel = on; gb.classList.toggle('bz-on', on); gb.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    // подсказка под «Кол-во»: сколько целых упаковок помещается и остаток
    var calc = function () {
      var p = pval();
      gv.textContent = p ? fmt(p) : '';
      if (p && qBase > 0) {
        var n = Math.floor(qBase / p + 1e-9), rem = Math.round((qBase - n * p) * 1000) / 1000;
        gn.textContent = n + ' уп.' + (rem ? ' + ' + fmt(rem) + ' шт.' : '');
      } else { gn.textContent = ''; }
      if (sel) { if (p) { setQ(fmt(p)); } else { setSel(false); setQ(qOrig); } }
    };
    var setMode = function (btn) {
      pw.classList.toggle('bz-m-btn', btn);
      if (!btn && sel) { setSel(false); setQ(qOrig); }
    };
    pk.addEventListener('input', calc);
    pk.addEventListener('change', calc);
    pk.addEventListener('blur', function () { if (pval()) { setMode(true); } });
    gb.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.bz-pke')) {
        setMode(false); try { pk.focus(); pk.select(); } catch (er) {}
        return;
      }
      if (!pval() || !qtyIn) { return; }
      if (sel) { setSel(false); setQ(qOrig); } else { setSel(true); setQ(fmt(pval())); }
    });
    if (qtyIn) {
      qtyIn.addEventListener('input', function (e) {
        if (!e.isTrusted) { return; }
        if (sel) { setSel(false); }
        qBase = parseFloat(String(qtyIn.value).replace(',', '.')); qOrig = qtyIn.value; calc();
      });
    }
    setMode(!!pval());
    calc();
    if (editB) { prow.appendChild(editB); }
    box.appendChild(prow);
    if (avail || ct) {
      // «Доступно на полке: …» — показываем, только если значение есть
      var av = div('bz-avail'), al = div('bz-avl'); al.appendChild(span('', avail)); if (ct) { al.appendChild(ct); } av.appendChild(al);
      if (!ct || !ct.textContent.trim()) { av.classList.add('bz-avail-e'); }
      box.insertBefore(av, prow);
    }
    // кнопки «Нет в наличии» и «Пропустить» собираем в один ряд под карточкой
    var acts = div('bz-acts'), pars = [];
    var hideHr = function (el) { ['previousSibling', 'nextSibling'].forEach(function (d) { var q2 = el[d]; while (q2 && ((q2.nodeType === 3 && !q2.nodeValue.trim()) || (q2.nodeType === 1 && /^(HR|BR)$/.test(q2.tagName)))) { if (q2.nodeType === 1) { q2.style.display = 'none'; } q2 = q2[d]; } }); };
    secB.concat([].filter.call(document.querySelectorAll('input.bz-sec,button.bz-sec'), function (b) {
      return secB.indexOf(b) < 0 && !td.contains(b) && !inBar(b) && !b.closest('tr.bz-r,tr.bz-d,#bz-modal') && isBtn(b) && secRE.test(lab(b));
    })).forEach(function (b) { hideHr(b); pars.push(b.parentNode); acts.appendChild(b); });
    var code = (kv.filter(function (p) { return /Артикул/i.test(p[0]); })[0] || [])[1];
    keep.forEach(function (h) { if (h.parentNode) { h.parentNode.removeChild(h); } });
    while (td.firstChild) { td.removeChild(td.firstChild); }
    td.appendChild(box);
    keep.forEach(function (h) { td.appendChild(h); });
    hid.forEach(function (h) { td.appendChild(h); });
    if (acts.children.length) { t.parentNode.insertBefore(acts, t.nextSibling); }
    pars.forEach(function (par) {
      if (par && par !== document.body && !tx(par) && !par.querySelector('input,button,img,select,textarea,table')) { par.style.display = 'none'; hideHr(par); }
    });
    if (code) { t.setAttribute('data-bz-code', code); }
    td.__bzc = 1;
    return true;
  }
  function metaRows(td) {
    if (td.__bzm) { return; }
    td.__bzm = 1;
    var ok = [].every.call(td.childNodes, function (n) { return n.nodeType === 3 || (n.nodeType === 1 && /^(BR|B|SPAN|STRONG|I|EM|FONT)$/.test(n.tagName)); });
    if (!ok) { return; }
    var lines = [], cur = '';
    [].forEach.call(td.childNodes, function (n) { if (n.nodeType === 1 && n.tagName === 'BR') { lines.push(cur); cur = ''; } else { cur += n.textContent; } });
    lines.push(cur);
    lines = lines.map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    if (!lines.length) { return; }
    td.textContent = '';
    lines.forEach(function (l) {
      var m = /^([^:]{1,40}):\s*(.*)$/.exec(l);
      var d = document.createElement('div');
      if (m) {
        d.className = 'bz-kv';
        var k = document.createElement('span'); k.className = 'k'; k.textContent = m[1];
        var v = document.createElement('span'); v.className = 'v'; v.textContent = m[2] || '—';
        d.appendChild(k); d.appendChild(v);
      } else { d.className = 'bz-kt'; d.textContent = l; }
      td.appendChild(d);
    });
  }

  // ---------- Сборка панели ----------
  // Режим «☾ выключен»: ничего не меняем на странице сайта (ни вид, ни порядок строк, ни переходы), только маленькая кнопка возврата.
  function offMode() {
    if (document.getElementById('bz-off') || !document.body) { return; }
    var b = document.createElement('button');
    b.id = 'bz-off'; b.type = 'button'; b.title = 'Включить оформление'; b.setAttribute('aria-label', b.title);
    var kk = calcK();   // форма и размер — как у кнопки ☾ в панели (2.6em × 2.4em, скругление .8em), но почти прозрачная (15 %)
    b.appendChild(ico('moon'));
    b.style.cssText = 'all:initial;position:fixed;right:10px;top:10px;z-index:2147483647;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-size:' + (15 * kk) + 'px;width:2.6em;height:2.4em;border-radius:.8em;border:1px solid #ff5a26;background:#272830;color:#f2f2f5;opacity:.15;cursor:pointer;-webkit-tap-highlight-color:transparent;';
    b.addEventListener('click', function () { st.dark = true; save(); location.reload(); });
    document.body.appendChild(b);
  }
  function build() {
    if (!st.dark) { offMode(); return; }
    if (document.getElementById('bz-bar') || !document.body) { return; }
    curType(); applyCustom();
    bar = mk('div', 'position:sticky;top:0;z-index:2147483647;background:' + P.bar + ';border-bottom:1px solid ' + P.line + ';box-shadow:0 .25em 1em rgba(0,0,0,.5);padding:.5em max(.7em,env(safe-area-inset-right)) .55em max(.7em,env(safe-area-inset-left));display:flex;flex-direction:column;gap:.45em;transition:transform .2s ease;will-change:transform;font:15px/1.35 "Segoe UI",Roboto,system-ui,-apple-system,Arial,sans-serif;color:' + P.tx + ';-webkit-text-size-adjust:100%;');
    bar.id = 'bz-bar';

    tools = mk('div', 'display:none;');
    var sh = mk('div', 'display:flex;align-items:center;gap:.55em;margin:.1em 0 .55em;');
    sh.appendChild(ico('sort', '1.3em'));
    sh.appendChild(mk('span', 'font-size:1.08em;font-weight:800;', 'Сортировка'));
    sortInfo = mk('span', 'margin-left:auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.84em;font-weight:600;color:' + P.mu + ';');
    sh.appendChild(sortInfo);
    tools.appendChild(sh);
    tools.appendChild(mk('div', 'margin:0 0 .4em;font-size:.76em;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:' + P.mu + ';', 'Сортировать по'));
    chips = mk('div', 'display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.45em;');
    var span = { color: '1 / -1', n: 'span 2', code: 'span 2', name: 'span 2', need: 'span 3', have: 'span 3' };
    skeys.forEach(function (k) {
      var b = btn(k[1]); b.style.borderRadius = '.8em'; b.style.justifyContent = 'flex-start'; b.style.padding = '0 .8em'; b.style.minHeight = '2.7em';
      if (k[0] === 'color') {
        b.title = 'Сортировка по цвету'; b.setAttribute('aria-label', b.title);
        b.textContent = '';
        b.appendChild(mk('span', 'display:block;width:1.05em;height:1.05em;border-radius:50%;margin-right:.5em;background:conic-gradient(rgb(255,140,0),rgb(64,160,255),rgb(150,225,60),rgb(168,98,255),rgb(255,64,64),rgb(32,214,196),rgb(255,140,0));'));
        b.appendChild(document.createTextNode(k[1]));
      }
      b.style.gridColumn = span[k[0]];
      b.__ar = mk('span', 'display:inline-flex;margin-left:auto;'); b.appendChild(b.__ar);
      b.addEventListener('click', function () { setKey(k[0]); });
      sbtn[k[0]] = b; chips.appendChild(b);
    });
    tools.appendChild(chips);
    tools.appendChild(mk('div', 'margin-top:.55em;font-size:.78em;color:' + P.mu + ';', 'Нажмите на выбранный пункт ещё раз, чтобы развернуть порядок (↑ / ↓). Панель закроется кнопкой сортировки.'));
    bSort = btn(''); bSort.style.minWidth = '2.6em'; bSort.style.minHeight = '2.4em'; bSort.style.padding = '0'; bSort.title = 'Сортировка'; bSort.setAttribute('aria-label', 'Сортировка'); setIco(bSort, 'sort');
    bSort.style.display = 'none';
    bSort.addEventListener('click', function () { sortOpen = !sortOpen; if (sortOpen && paintOn) { setPaint(false); } layout(); });

    var ib = function (label, title) { var b = btn(label); b.style.minWidth = '2.6em'; b.style.minHeight = '2.4em'; b.style.padding = '0'; b.title = title; b.setAttribute('aria-label', title); return b; };
    bCol = ib('', 'Свернуть');
    bDark = ib('', 'Оформление');
    bLang = ib('', 'Язык страницы');
    setLangBtn();
    bTheme = ib('', 'Светлая тема'); setIco(bTheme, 'sun');
    bSkin = ib('', 'Старая тема (3.73)'); setIco(bSkin, 'theme'); bSkin.classList.toggle('bz-on', st.skin === 'old'); bSkin.style.display = 'none';   // v3.124: новая тема убрана
    bRef = ib('', 'Обновить страницу'); setIco(bRef, 'refresh');
    bOrd = ib('', 'Порядок товаров в разделе (перетягивание)'); setIco(bOrd, 'drag'); bOrd.style.display = 'none';
    bPal = ib('', 'Цвета товаров'); setIco(bPal, 'brush');
    last = ib('', 'К списку'); setIco(last, 'back', '1.5em'); last.style.display = 'none';
    bHist = ib('', 'История'); setIco(bHist, 'clock'); bHist.style.display = 'none';
    bPub = ib('', 'Отправить на все хенди'); setIco(bPub, 'upload'); bPub.style.display = mkIsAdmin() ? 'inline-flex' : 'none';   // v3.134: inline-flex — иконка по центру, как у остальных кнопок
    stats = mk('div', 'font-size:.88em;color:' + P.mu + ';flex:1 1 0;min-width:0;');
    var icons = mk('div', 'display:flex;gap:.4em;margin-left:auto;flex:none;');
    icons.className = 'bz-icons';
    icons.appendChild(bPub); icons.appendChild(bHist); icons.appendChild(bSort); icons.appendChild(bOrd); icons.appendChild(bPal); icons.appendChild(bLang); icons.appendChild(bRef); icons.appendChild(bTheme); icons.appendChild(bSkin); icons.appendChild(bDark);
    statRow = mk('div', 'display:flex;gap:.45em;align-items:center;');
    statRow.appendChild(last); statRow.appendChild(stats); statRow.appendChild(icons);

    // палитра: 5 цветов с прозрачностью 20 %, ластик и копирование скрипта
    palRow = mk('div', 'display:none;flex-direction:column;gap:.45em;');
    var ph = mk('div', 'display:flex;align-items:center;gap:.55em;margin:.1em 0 .1em;');
    ph.appendChild(ico('brush', '1.3em'));
    ph.appendChild(mk('span', 'font-size:1.08em;font-weight:800;', 'Палитра'));
    var pv = mk('span', 'font-size:.78em;font-weight:700;color:' + P.mu + ';padding:.1em .5em;border-radius:99px;background:' + P.s2 + ';', 'v' + VER); pv.id = 'bz-ver'; ph.appendChild(pv);
    ph.appendChild(mk('span', 'margin-left:auto;font-size:.84em;font-weight:600;color:' + P.mu + ';', 'выберите цвет и касайтесь товаров'));
    palRow.appendChild(ph);
    var sw = mk('div', 'display:grid;grid-template-columns:1fr 1fr;gap:.35em;');
    PUI.concat(['x']).forEach(function (k) {
      var b = mk('button', 'align-items:center;justify-content:flex-start;gap:.5em;min-width:0;height:2.5em;padding:0 .6em;font:inherit;font-size:.9em;color:' + P.tx + ';white-space:nowrap;overflow:hidden;border-radius:.7em;cursor:pointer;border:2px ' + (k === 'x' ? 'dashed' : 'solid') + ' ' + P.line + ';background-color:' + P.s2 + ';-webkit-tap-highlight-color:transparent;transition:transform .12s ease;' + (k === 'x' ? 'color:' + P.mu + ';' : 'background-image:linear-gradient(rgba(' + (k === 'u' ? 'var(--bz-u)' : PAL[k].c) + ',' + AL + '),rgba(' + (k === 'u' ? 'var(--bz-u)' : PAL[k].c) + ',' + AL + '));'));
      b.type = 'button'; b.className = 'bz';
      b.title = k === 'x' ? 'Убрать цвет' : secName(k) + ' — ' + PAL[k].n; b.setAttribute('aria-label', b.title);
      if (k === 'x') { b.textContent = '✕ Убрать цвет'; } else { b.appendChild(mk('span', 'display:block;flex:none;width:.8em;height:.8em;border-radius:50%;background:rgb(' + (k === 'u' ? 'var(--bz-u)' : PAL[k].c) + ');')); b.__lb = mk('span', 'display:inline;overflow:hidden;text-overflow:ellipsis;', secName(k)); b.appendChild(b.__lb); }
      if (k === 'u') {
        var ed = mk('span', 'display:inline-flex;align-items:center;justify-content:center;flex:none;margin-left:auto;width:1.7em;height:1.7em;border-radius:50%;background:rgba(255,255,255,.14);font-size:.95em;', '✎');
        ed.title = 'Выбрать цвет и подписать'; ed.setAttribute('role', 'button');
        ed.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); openSections(curType()); });
        b.appendChild(ed);
      }
      b.addEventListener('click', function () { setTool(k); });
      swb[k] = b; sw.appendChild(b);
    });
    var l2 = mk('div', 'display:flex;align-items:center;gap:.5em;');
    hint = mk('div', 'flex:1 1 auto;min-width:0;font-size:.88em;color:' + P.gold2 + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;');
    var bNm = btn('✎ Разделы и цвета'); bNm.style.minHeight = '2.4em'; bNm.title = 'Названия разделов и свой цвет для каждого вида сборки';
    bNm.addEventListener('click', function () { openSections(curType()); });
    var bDl = btn('⬇ Скачать .txt'); bDl.style.minHeight = '2.4em'; bDl.title = 'Скачать скрипт со всеми цветами и порядком товаров текстовым файлом';
    bDl.addEventListener('click', function () { openPassGate(downloadSrc); });
    l2.style.flexWrap = 'wrap'; hint.style.flex = '1 1 100%';
    [bNm, bDl].forEach(function (b) { b.style.flex = '1 1 0'; b.style.padding = '0 .3em'; b.style.fontSize = '.86em'; });
    l2.appendChild(hint); l2.appendChild(bNm); l2.appendChild(bDl);
    palRow.appendChild(sw); palRow.appendChild(l2);

    bar.appendChild(statRow); bar.appendChild(tools); bar.appendChild(palRow);
    document.body.insertBefore(bar, document.body.firstChild);

    fab = mk('button', 'position:fixed;right:1em;bottom:1em;z-index:2147483646;width:3.2em;height:3.2em;border-radius:50%;align-items:center;justify-content:center;font:inherit;font-size:1.3em;font-weight:700;border:1px solid ' + P.gold + ';background:' + P.bar + ';color:' + P.gold2 + ';box-shadow:0 .2em .8em rgba(0,0,0,.6);cursor:pointer;opacity:.95;');
    setIco(fab, 'top', '1.4em');
    fab.type = 'button'; fab.className = 'bz'; fab.style.display = 'none'; fab.setAttribute('aria-label', 'Наверх');
    document.body.appendChild(fab);

    bHist.addEventListener('click', openHist);
    bPub.addEventListener('click', marksPublish);
    last.addEventListener('click', function () {
      var u = backTarget(); if (!u) { return; }
      // карточку открыли из этого же списка — шаг назад по истории: мгновенно и с прежней прокруткой
      var hs = history.state;
      if (hs && hs.bzList && pgKey(new URL(hs.bzList)) === pgKey(new URL(u))) { history.back(); return; }
      goTo(u, 'push');
    });
    bRef.addEventListener('click', function () { try { say('Обновляю…', false); goTo(clean(location.href).href, 'replace'); } catch (e) { location.reload(); } });
    // язык переключается на месте, без перезагрузки страницы
    bLang.addEventListener('click', function () { langSet(st.lang === '' ? 'ru' : st.lang === 'ru' ? 'en' : ''); });
    bTheme.addEventListener('click', function () { st.light = !st.light; save(); applyTheme(); });
    bSkin.addEventListener('click', function () { st.skin = 'old'; save(); applyTheme(); });
    bDark.addEventListener('click', function () { st.dark = !st.dark; save(); say('Обновляю…', false); location.reload(); });
    bPal.addEventListener('click', function () { if (!paintOn && ordOn) { setOrd(false); } if (!paintOn && sortOpen) { sortOpen = false; layout(); } setPaint(!paintOn); });
    bOrd.addEventListener('click', function () { setOrd(!ordOn); });
    // В режиме окраски касание товара красит его и не открывает ссылку.
    dl('click', function (e) {
      if (!paintOn || (e.target.closest && e.target.closest('#bz-bar,#bz-modal'))) { return; }
      var code = codeAt(e.target);
      if (code === null || code === '') { return; }
      e.preventDefault(); e.stopPropagation();
      paintTap(code);
    }, true);
    bCol.addEventListener('click', function () { st.col = !st.col; save(); layout(); });
    fab.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    var buzz = function (e) { var b = e.target.closest && e.target.closest('button'); if (b && navigator.vibrate) { try { navigator.vibrate(8); } catch (x) {} } };
    bar.addEventListener('click', buzz); fab.addEventListener('click', buzz);

    // При прокрутке вниз панель прячется, при прокрутке вверх возвращается.
    // window.scrollY читаем в следующем кадре: прочитанный прямо здесь, посреди перестройки страницы, он заставлял браузер лишний раз пересчитать раскладку
    var tick = 0, lastY = 0;
    try { window.requestAnimationFrame(function () { lastY = window.scrollY; }); } catch (e) {}
    wl('scroll', function () {
      var y = window.scrollY;
      if (sortOpen || paintOn || ordOn) { if (bar.style.transform) { bar.style.transform = 'none'; } lastY = y; }
      else if (y > lastY + 10 * K && y > 150 * K) { bar.style.transform = 'translateY(-110%)'; lastY = y; }
      else if (y < lastY - 10 * K || y < 40) { bar.style.transform = 'none'; lastY = y; }
      if (tick) { return; }
      tick = tmo(function () { tick = 0; fab.style.display = (window.scrollY > 400 * K) ? 'inline-flex' : 'none'; }, 120);
    }, { passive: true });
    var rt = 0;
    var refit = function () { clearTimeout(rt); rt = tmo(fit, 150); };
    wl('resize', refit);
    wl('orientationchange', refit);
    wl('load', fit);

    if (st.dark) { buildLogin(); if (!isHandy()) { buildDash(); buildRecords(); buildForms(); } buildDocs(); orderForm(); }
    applyTheme(); barSoon(true); paint(); apply();
    try { trackReturn(); } catch (e) {}
    try { trackDocsReturn(); } catch (e) {}
    if (st.dark) { decorate(); restylePages(); tightenGap(); wl('load', function () { tightenGap(); }); }
    // v3.124: «Допы» временно выключены целиком (кнопка, таблица и запросы к Google-таблице) — вернёмся к ним позже
    // v3.125: кнопка «Допы» в «Без типа» — снова есть (ссылка на таблицу); таблица «Допы» в Сушняке пока выключена
    if (st.dark) { try { dopyLink(); } catch (e) {} }
    // v3.140: «Товары с таблицы» внизу «Сушняка»
    if (st.dark) { try { tsStart(); } catch (e) {} }
    // v3.120: без приближения при вводе — и в режиме «☾ выключен» (вид сайта не меняется, только масштаб не прыгает)
    try { noZoom(); } catch (e) {}
    try { liveStart(); } catch (e) {}
    try { startLang(); } catch (e) {}
    setLangBtn();
    hasItem = !!document.querySelector('table.bz-item[data-bz-code]');
    if (hasItem) { try { histAdd(); } catch (e) {} }
    tintItems(); paintSw(); layout();
    if (hasTable) { try { setLast(clean(location.href).href); } catch (e) {} }
    // После «Добавить» из адреса убираем параметры действия, чтобы обновление страницы не добавило товар ещё раз.
    try {
      var u0 = new URL(location.href);
      if (u0.searchParams.get('action') === 'add_new_offer') {
        ['action', 'code', 'count'].forEach(function (k) { u0.searchParams.delete(k); });
        history.replaceState(null, '', u0.pathname + u0.search + u0.hash);
      }
    } catch (e) {}
  }

  var LANGD = [["Главная", "Main"], ["Склад", "Warehouse"], ["Кухня", "Kitchen"], ["Инвентаризация", "Inventory"], ["Инветаризация", "Inventory"], ["Инструменты", "Tools"], ["Хенди", "Handy"], ["Выход", "Logout"], ["Склад Кипр", "Cyprus warehouse"], ["Кипр", "Cyprus"], ["Информация о товаре", "Product information"], ["Приемка товара", "Goods receiving"], ["Отгрузка товаров с кухни", "Shipment of kitchen goods"], ["Привязка товара", "Product linking"], ["Перемещение товара", "Moving goods"], ["Сборка заказа", "Order picking"], ["Отгрузки (в магазины)", "Shipments (to stores)"], ["Заказ на склад", "Warehouse order"], ["Приемки (на склад)", "Receipts (to warehouse)"], ["Отгрузки (кухня)", "Shipments (kitchen)"], ["Закрытие дня", "Day closing"], ["Стат.инвент.", "Inventory stats"], ["Заказ на кухню", "Kitchen order"], ["Движение товара", "Goods movement"], ["Вход в аккаунт Берёзка онлайн", "Sign in to your Berezka Online account"], ["Логин", "Login"], ["Пароль", "Password"], ["Показать пароль", "Show password"], ["Скрыть пароль", "Hide password"], ["Кол-во", "Qty"], ["Код", "Code"], ["Название", "Name"], ["Надо", "Need"], ["Есть", "Have"], ["Добавить товар в заказ", "Add product to order"], ["добавить товар", "add product"], ["Доступно на полке", "Available on shelf"], ["Помещение", "Room"], ["Ряд", "Row"], ["Стелаж", "Rack"], ["Полка", "Shelf"], ["Ед.изм", "Unit"], ["Остаток", "Stock"], ["Ост.", "Stk."], ["Артикул", "Article"], ["Уже собрано", "Already picked"], ["Подтвердите количество подобранного с полки товара", "Confirm the quantity picked from the shelf"], ["Отсканируйте место хранения", "Scan the storage location"], ["Скан", "Scan"], ["Добавить", "Add"], ["НЕТ ВНАЛИЧИИ", "OUT OF STOCK"], ["ПРОПУСТИТЬ", "SKIP"], ["Собрать", "Pick"], ["Редактировать", "Edit"], ["Сохранить", "Save"], ["Отмена", "Cancel"], ["НАЧАЛО", "START"], ["НАЗАД", "BACK"], ["В НАЧАЛО", "TO START"], ["Начать", "Start"], ["Войти", "Log in"], ["← К списку", "← To list"], ["Сушняк", "Dry"], ["Сушяк", "Dry"], ["Охлажденка", "Chilled"], ["Заморозка", "Frozen"], ["Без типа", "No type"], ["Ожидается", "Expected"], ["Собрать магазинов", "Stores to pick"], ["Всего магазинов в сборке", "Total stores in picking"], ["Поиск: магазин или номер", "Search: store or number"], ["Поиск по списку", "Search the list"], ["Ничего не найдено", "Nothing found"], ["Список пуст", "The list is empty"], ["Заказ для магазина", "Order for store"], ["Инвентаризации магазинов и складов", "Store and warehouse inventories"], ["Список инвентризций", "Inventory list"], ["Список накладных", "Invoice list"], ["Отгрузки в магазины", "Shipments to stores"], ["Номер инвент.", "Inventory no."], ["Номер накладной", "Invoice number"], ["Номер документа", "Document number"], ["Дата", "Date"], ["Тип", "Type"], ["Статус", "Status"], ["Получено", "Received"], ["Скачать итоги", "Download totals"], ["От", "From"], ["До", "To"], ["Проверить", "Check"], ["Удалить", "Delete"], ["скачать", "download"], ["удалить", "delete"], ["печать", "print"], ["частичная", "partial"], ["полная", "full"], ["Склад отгрузки", "Shipping warehouse"], ["Склад приемки", "Receiving warehouse"], ["Собрано", "Collected"], ["С типом 0", "With type 0"], ["Документ", "Document"], ["Расхождения", "Discrepancies"], ["Коммент", "Comment"], ["Действия", "Actions"], ["Откатить", "Roll back"], ["ПРИНЯТЬ", "ACCEPT"], ["РЕД.", "EDIT"], ["РАЗДЕЛИТЬ", "SPLIT"], ["СПИСОК НАКЛАДНЫХ", "INVOICE LIST"], ["АРХИВ", "ARCHIVE"], ["ТЕРМИНАЛ", "TERMINAL"], ["ТОВАР ПРОПУЩЕН", "PRODUCT SKIPPED"], ["ТОВАР НЕ НАЙДЕН", "PRODUCT NOT FOUND"], ["Фильтр", "Filter"], ["Все", "All"], ["Формат", "Format"], ["Магазин", "Shop"], ["Загрузить", "Load"], ["Выберите файл полученный из МИ (перемещение товара)", "Select the file received from MI (goods transfer)"], ["Комментарии", "Comments"], ["Печать", "Print"], ["Отгрузки в магазины с кухни", "Shipments to stores from the kitchen"], ["Выберите файл, полученный из ABM", "Select the file received from ABM"], ["Создать новый документ", "Create new document"], ["Создать", "Create"], ["Дата документа", "Document date"], ["ВНИМАНИЕ! Имеются ошибки с накладным", "ATTENTION! There are errors with invoices"], ["Накладной вообще нет в МИ!", "The invoice is not in MI at all!"], ["Магазин в МИ", "Shop in MI"], ["Магазин в Базе", "Shop in the database"], ["vs Прошлый месяц", "vs Last month"], ["vs Прошлый год", "vs Last year"], ["Все магазины", "All shops"], ["Оборот за", "Turnover for"], ["Топ магазинов по продажам", "Top shops by sales"], ["Топ магазинов по валовому доходу", "Top shops by gross profit"], ["Средний чек", "Average receipt"], ["Сводная статистика по магазинам", "Summary statistics by shop"], ["оборот с начала месяца", "turnover since start of month"], ["% к прошлому месяцу", "% vs last month"], ["количество клиентов с начала месяца", "customers since start of month"], ["среднедневной оборот", "average daily turnover"], ["среднедневное количество клиентов", "average daily customers"], ["брак с начала месяца", "defects since start of month"], ["Прогноз по браку", "Defects forecast"], ["ИЗМЕНИТЬ", "CHANGE"], ["Итого за месяц", "Total for the month"], ["Сегодня", "Today"], ["В среднем в день", "Average per day"], ["Сегодняшний день ещё не завершён.", "Today is not over yet."], ["Позиций", "Items"], ["Недобор", "Short"], ["Осталось", "Left"], ["Прогресс сборки", "Picking progress"], ["Вес", "Weight"], ["Сканируйте или введите код", "Scan or enter the code"], ["Цвет", "Colour"], ["Напитки", "Drinks"], ["Обновляю…", "Refreshing…"], ["Уп-вка", "Pack"], ["Сортировка", "Sorting"], ["Сортировать по", "Sort by"], ["Палитра", "Palette"], ["Раздел", "Section"], ["Вход", "Log in"]];
  var LMAP = {};
  function lnorm(t) { return String(t).replace(/[\[\]]/g, '').replace(/\s+/g, ' ').replace(/[\s:]+$/, '').trim().toLowerCase(); }
  function lmap(mode) {
    if (LMAP[mode]) { return LMAP[mode]; }
    var m = {}, keys = [];
    LANGD.forEach(function (p) {
      var from = mode === 'en' ? p[0] : p[1], to = mode === 'en' ? p[1] : p[0], k = lnorm(from);
      if (!(k in m)) { m[k] = to; if (k.length >= 5) { keys.push(k); } }
    });
    keys.sort(function (a, b) { return b.length - a.length; });
    LMAP[mode] = { m: m, keys: keys };
    return LMAP[mode];
  }
  function lcase(src, out) {
    var letters = src.replace(/[^\p{L}]/gu, '');
    if (letters.length > 2 && letters === letters.toUpperCase()) { return out.toUpperCase(); }
    if (/^\p{Ll}/u.test(src.trim())) { return out.charAt(0).toLowerCase() + out.slice(1); }
    return out;
  }
  // Возвращает перевод строки или null, если ничего знакомого нет. Названия товаров и магазинов не трогаются.
  function ltr(text, L) {
    var core = text.trim();
    if (!core || core.length > 160) { return null; }
    var at = text.indexOf(core), lead = text.slice(0, at), trail = text.slice(at + core.length), m = L.m;
    var bare = core.replace(/[\[\]]/g, '').replace(/[\s:]+$/, ''), k = lnorm(core);
    var paren = function (s) { return s.replace(/\(([^()]+)\)/g, function (x, i) { var t = m[lnorm(i)]; return t ? '(' + lcase(i, t) + ')' : x; }); };
    if (m[k] !== undefined) {
      var o = lcase(bare, m[k]);
      if (/:\s*$/.test(core)) { o += ':'; }
      if (/^\[.*\]$/.test(core)) { o = '[' + o + ']'; }
      return lead + o + trail;
    }
    var mm = /^([^:]{2,60}):\s*(.+)$/.exec(core);
    if (mm && m[lnorm(mm[1])] !== undefined) { return lead + lcase(mm[1], m[lnorm(mm[1])]) + ': ' + paren(mm[2]) + trail; }
    var low = core.toLowerCase();
    for (var i = 0; i < L.keys.length; i++) {
      var key = L.keys[i];
      if (low.indexOf(key) === 0 && !/[\p{L}\d]/u.test(low.charAt(key.length) || ' ')) {
        return lead + lcase(core.slice(0, key.length), m[key]) + paren(core.slice(key.length)) + trail;
      }
    }
    return null;
  }
  var LANGN = [];   // что переведено: текстовые узлы, подписи кнопок, подсказки — чтобы вернуть исходный текст без перезагрузки
  function langWalk(root, L) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.nodeName) || !n.nodeValue.trim() || (p.closest && p.closest('.bz-brand'))) { continue; }
      list.push(n);
    }
    list.forEach(function (t) {
      var src = (t.__bzo !== undefined && t.nodeValue === t.__bzt) ? t.__bzo : t.nodeValue;
      var o = ltr(src, L);
      if (o === null) { if (t.__bzo !== undefined && t.nodeValue === t.__bzt) { t.nodeValue = src; t.__bzt = src; } return; }
      if (t.__bzo === undefined) { LANGN.push({ n: t }); }
      t.__bzo = src; t.__bzt = o;
      if (o !== t.nodeValue) { t.nodeValue = o; }
    });
    // подписи кнопок-не-отправителей, подсказки и placeholder (value у submit не трогаем: сервер может его читать)
    [].forEach.call(root.querySelectorAll('input[type=button],input[type=submit]:not([name])'), function (el) {
      var st0 = el.__bzv, src = (st0 && el.value === st0.t) ? st0.o : (el.value || '');
      var o = ltr(src, L);
      if (o === null) { return; }
      if (!st0) { LANGN.push({ el: el, v: 1 }); }
      el.__bzv = { o: src, t: o }; if (el.value !== o) { el.value = o; }
    });
    [].forEach.call(root.querySelectorAll('[placeholder],[title],[aria-label]'), function (el) {
      ['placeholder', 'title', 'aria-label'].forEach(function (a) {
        var v = el.getAttribute(a);
        if (!v) { return; }
        var rec = el.__bza && el.__bza[a], src = (rec && v === rec.t) ? rec.o : v;
        var o = ltr(src, L);
        if (o === null) { return; }
        if (!el.__bza) { el.__bza = {}; }
        if (!rec) { LANGN.push({ el: el, a: a }); }
        el.__bza[a] = { o: src, t: o };
        if (o !== v) { el.setAttribute(a, o); }
      });
    });
  }
  function langRestore() {
    LANGN.forEach(function (r) {
      try {
        if (r.n) { if (r.n.__bzo !== undefined && r.n.nodeValue === r.n.__bzt) { r.n.nodeValue = r.n.__bzo; } r.n.__bzo = undefined; r.n.__bzt = undefined; }
        else if (r.v) { var v = r.el.__bzv; if (v && r.el.value === v.t) { r.el.value = v.o; } r.el.__bzv = null; }
        else if (r.a) { var q = r.el.__bza && r.el.__bza[r.a]; if (q && r.el.getAttribute(r.a) === q.t) { r.el.setAttribute(r.a, q.o); } if (r.el.__bza) { delete r.el.__bza[r.a]; } }
      } catch (e) {}
    });
    LANGN = [];
    var brd = document.querySelector('.bz-brand');
    if (brd && brd.__bzorig !== undefined) { brd.textContent = brd.__bzorig; brd.__bzorig = undefined; }
  }
  var langMo = null, langTm = 0;
  function langRun() {
    if (!st.lang) { return; }
    var L = lmap(st.lang);
    if (langMo) { langMo.disconnect(); }
    try { langWalk(document.body, L); } catch (e) {}
    var brd = document.querySelector('.bz-brand');
    if (brd) { if (brd.__bzorig === undefined) { brd.__bzorig = brd.textContent; } brd.textContent = st.lang === 'ru' ? 'Склад Кипр' : 'Cyprus warehouse'; }
    if (langMo) { langMo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  }
  function startLang() {
    if (window.__bzLang) { return; }
    window.__bzLang = 1;
    langMo = new MutationObserver(function () { if (!st.lang) { return; } clearTimeout(langTm); langTm = tmo(langRun, 400); });
    langRun();
    wl('load', langRun);
  }
  // Смена языка на месте: сначала возвращаем исходный текст, потом переводим заново.
  function langSet(mode) {
    st.lang = mode; save();
    if (langMo) { langMo.disconnect(); }
    langRestore();
    if (mode) { langRun(); }
    else if (langMo) { langMo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
    setLangBtn();
  }
  function setLangBtn() {
    if (!bLang) { return; }
    bLang.textContent = '';
    if (st.lang) { bLang.textContent = st.lang.toUpperCase(); bLang.style.fontWeight = '800'; bLang.style.fontSize = '.8em'; }
    else { bLang.style.fontWeight = '600'; bLang.style.fontSize = 'inherit'; setIco(bLang, 'globe'); }
    bLang.title = st.lang === 'ru' ? 'Язык: русский (нажмите — English)' : st.lang === 'en' ? 'Language: English (tap — исходный)' : 'Перевод страницы: сейчас исходный (нажмите — русский)';
    bLang.setAttribute('aria-label', bLang.title);
  }
  // Светлая и тёмная расцветка переключаются на месте.
  function applyTheme() {
    st.theme = st.light ? 'dashlight' : 'dashdark';
    try { document.documentElement.setAttribute('data-bz', st.theme); } catch (e) {}
    try { document.documentElement.setAttribute('data-bz-skin', st.skin); } catch (e) {}
    themeColor();
    if (bTheme) { bTheme.classList.toggle('bz-on', !!st.light); bTheme.title = st.light ? 'Тёмная тема' : 'Светлая тема'; bTheme.setAttribute('aria-label', bTheme.title); }
    if (bSkin) { bSkin.classList.toggle('bz-on', st.skin === 'old'); bSkin.title = st.skin === 'old' ? 'Новый дизайн' : 'Старая тема (3.73)'; bSkin.setAttribute('aria-label', bSkin.title); }
  }
  // Без увеличения при вводе текста: пока открыто поле, масштаб страницы закреплён на текущем значении (мета-тег живёт только это время).
  // Обработчики вешаются на document один раз за всё время (document переживает переходы без перезагрузки, см. swapDoc),
  // а вот <head>/<meta> при каждом таком переходе пересоздаются заново — поэтому lock()/unlock() каждый раз ищут
  // актуальный мета-тег заново и хранят исходное содержимое в самом DOM (data-атрибут), а не в переменной замыкания:
  // иначе после перехода они бы тихо правили уже отсоединённый от страницы узел и защита переставала работать.
  var NOZOOM = true;
  var NZ_ORIG = 'data-bz-nz-orig', NZ_NEW = 'data-bz-nz-new';
  function noZoom() {
    var vv = window.visualViewport;
    if (!NOZOOM || !vv || window.__bzNZ) { return; }
    window.__bzNZ = 1;
    var tm = 0;
    var isField = function (e) { return !!(e && e.tagName && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && !/^(button|submit|checkbox|radio|hidden)$/i.test(e.type || '')); };
    // v3.118: Firefox успевает приблизить поле до нашей блокировки, и тогда vv.scale уже «приближенный».
    // Запоминаем масштаб, пока поле не в фокусе, и блокируем именно его — Firefox возвращает страницу назад.
    var base = vv.scale;
    vv.addEventListener('resize', function () { if (!isField(document.activeElement) && vv.scale > 0) { base = vv.scale; } });
    var lock = function () {
      clearTimeout(tm);
      var sc = (base > 0 && vv.scale > base * 1.02) ? base : vv.scale;
      if (!sc || sc <= 0) { return; }
      var v = sc.toFixed(4), add = 'minimum-scale=' + v + ',maximum-scale=' + v + ',user-scalable=no';
      var ex = document.querySelector('meta[name=viewport]');
      // Один и тот же тап по полю обычно вызывает lock() дважды подряд (pointerdown, затем focusin) —
      // если тег создан нами самими (NZ_NEW), просто переписываем его содержимое, а не достраиваем
      // поверх уже заблокированного значения как поверх «исходного» (иначе оно задваивалось бы).
      if (ex && ex.hasAttribute(NZ_NEW)) { ex.setAttribute('content', add); return; }
      if (ex) {
        if (!ex.hasAttribute(NZ_ORIG)) { ex.setAttribute(NZ_ORIG, ex.getAttribute('content') || ''); }
        ex.setAttribute('content', (ex.getAttribute(NZ_ORIG) ? ex.getAttribute(NZ_ORIG) + ',' : '') + add);
      } else {
        var vm = document.createElement('meta'); vm.name = 'viewport'; vm.setAttribute(NZ_NEW, '1'); vm.setAttribute('content', add);
        (document.head || document.documentElement).appendChild(vm);
      }
    };
    var unlock = function (delay) {
      clearTimeout(tm);
      tm = tmo(function () {
        if (isField(document.activeElement)) { return; }
        var ex = document.querySelector('meta[name=viewport][' + NZ_ORIG + ']');
        if (ex) { ex.setAttribute('content', ex.getAttribute(NZ_ORIG)); ex.removeAttribute(NZ_ORIG); return; }
        var vm = document.querySelector('meta[name=viewport][' + NZ_NEW + ']');
        if (vm) { vm.remove(); }
      }, delay || 700);
    };
    dl('focusin', function (e) { if (isField(e.target) && !inBar(e.target)) { lock(); tmo(lock, 120); tmo(lock, 400); } }, true);
    dl('touchstart', function (e) { var t = e.target; if (t && t.closest && !inBar(t) && isField(t.closest('input,textarea,select'))) { lock(); } }, true);
    dl('focusout', function (e) { if (isField(e.target)) { unlock(); } }, true);
    dl('pointerdown', function (e) {
      var t = e.target; if (!t || !t.closest || inBar(t)) { return; }
      var c = t.closest('input,textarea,select,button,#editBtn');
      if (!c) { return; }
      // Кнопка «Редактировать»/«Изменить» (чужая, сайтовая) часто открывает поле ввода не сразу
      // и без автофокуса — пользователю нужно время, чтобы коснуться его самому. Короткая пауза
      // здесь снимала защиту раньше, чем он успевал это сделать, и браузер успевал масштабировать
      // страницу при реальном фокусе. Поэтому тут пауза длиннее; если поле получит фокус раньше —
      // его собственный focusin снимет этот таймер (см. lock()) и ничего разблокировано не будет.
      if (isField(c)) { lock(); } else if (/редактир|изменит/i.test(c.value || c.textContent || '')) { lock(); unlock(3000); }
    }, true);
  }

  // ---------- Переходы без перезагрузки страницы: нет белой вспышки между страницами ----------
  // Страница запрашивается в фоне и подменяется на месте, а скрипт сразу оформляет её заново.
  var SOFT = true;
  var SOFT_RETRY_MS = 5 * 60 * 1000;   // один сбой не должен выключать мягкую навигацию навсегда — пробуем снова через 5 минут
  function softBroken() { try { localStorage.setItem('bz-softoff', String(Date.now())); } catch (e) {} }   // если подмена страницы не удалась, временно переходы обычные
  function softAllowed() {
    if (!SOFT) { return false; }
    try {
      var v = localStorage.getItem('bz-softoff');
      if (!v) { return true; }
      if (Date.now() - (parseInt(v, 10) || 0) > SOFT_RETRY_MS) { localStorage.removeItem('bz-softoff'); return true; }
      return false;
    } catch (e) { return SOFT; }
  }
  function pgKey(u) { return u.origin + u.pathname + u.search; }
  function softBar(on) {
    try {
      var p = document.getElementById('bz-nav');
      if (!on) { if (p) { p.remove(); } return; }
      if (!p) {
        p = document.createElement('div'); p.id = 'bz-nav';
        p.style.cssText = 'position:fixed;left:0;top:0;height:5px;width:0;z-index:2147483647;background:#ff5a26;box-shadow:0 0 10px #ff5a26;transition:width 6s cubic-bezier(.08,.8,.2,1);pointer-events:none';
        document.documentElement.appendChild(p);
        window.requestAnimationFrame(function () { p.style.width = '88%'; });
      }
    } catch (e) {}
  }
  function goTo(u, mode) {
    var ok = false;
    try { ok = softGo(u, mode || 'push'); } catch (e) { ok = false; }
    if (!ok) { if (mode === 'replace') { location.replace(u); } else { location.href = u; } }
  }
  function softGo(u, mode) {
    if (!softAllowed() || !st.dark || !window.fetch || !window.TextDecoder || !history.pushState) { return false; }
    var to = new URL(u, location.href);
    if (to.origin !== location.origin || !/^https?:$/.test(to.protocol)) { return false; }
    var my = window.__bzNav = (window.__bzNav || 0) + 1;
    softBar(true);
    var got = false;
    var pf = mode !== 'replace' && window.__bzPF && window.__bzPF[to.href];
    if (window.__bzPF) { delete window.__bzPF[to.href]; }
    (pf && Date.now() - pf.t < 4000 ? pf.p : softFetch(to.href, mode)).then(function (o) {
      if (my !== window.__bzNav) { return; }
      got = true;
      swapDoc(o.url, o.html, mode);
    }).catch(function () {
      if (my !== window.__bzNav) { return; }
      softBar(false);
      if (got) { softBroken(); location.reload(); }
      else if (mode === 'pop') { location.reload(); }
      else if (mode === 'replace') { location.replace(to.href); }
      else { location.href = to.href; }
    });
    return true;
  }
  function softFetch(href, mode) {
    return fetch(href, { credentials: 'same-origin', redirect: 'follow', cache: mode === 'replace' ? 'reload' : 'default' }).then(function (r) {
      var ct = r.headers.get('content-type') || '';
      if (!/html/i.test(ct)) { throw 0; }
      return r.arrayBuffer().then(function (buf) {
        var m = /charset=([^;\s]+)/i.exec(ct), enc = (m && m[1]) || document.characterSet || 'utf-8', txt;
        try { txt = new TextDecoder(enc).decode(buf); } catch (e) { txt = new TextDecoder('utf-8').decode(buf); }
        return { url: r.url || href, html: txt };
      });
    });
  }
  // v3.124: страница начинает грузиться уже в момент касания (палец ещё на экране), а не после отпускания —
  // только для ссылок без действия (action=…): списки разделов, главная, список заказов. Карточки товара и
  // любые действия так не загружаются, чтобы ничего не выполнить случайно.
  function softPre(e) {
    if (!st.dark || !softAllowed() || !window.fetch) { return; }
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) { return; }
    var t = a.getAttribute('target'); if (t && !/^_self$/i.test(t)) { return; }
    var to; try { to = new URL(a.getAttribute('href'), location.href); } catch (er) { return; }
    if (to.origin !== location.origin || !/^https?:$/.test(to.protocol) || to.searchParams.has('action') || to.searchParams.has('barcode')) { return; }
    var pgn = to.searchParams.get('page') || '';
    if (!(pgn === 'order' && to.searchParams.get('doc_id')) && ['order_select', 'terminal', 'main'].indexOf(pgn) < 0) { return; }   // только безопасные страницы-списки
    if (pgKey(to) === pgKey(location)) { return; }
    var m = window.__bzPF = window.__bzPF || {};
    if (m[to.href] && Date.now() - m[to.href].t < 4000) { return; }
    var p = softFetch(to.href, 'push'); p.catch(function () { delete m[to.href]; });
    m[to.href] = { t: Date.now(), p: p };
  }
  // Положение прокрутки запоминаем в записи истории: при «Назад» страница встаёт на то же место, как при обычной загрузке.
  function saveY() {
    try { var o = history.state; history.replaceState(Object.assign({}, (o && typeof o === 'object') ? o : {}, { bzY: Math.round(window.scrollY) }), ''); } catch (e) {}
  }
  var yTm = 0;
  function onScrollY() { if (!st.dark) { return; } window.clearTimeout(yTm); yTm = window.setTimeout(saveY, 160); }
  function restoreY(y) {
    if (!(y > 0)) { return; }
    var moved = false, stop = function () { moved = true; };
    ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, stop, { once: true, passive: true, capture: true }); });
    // v3.128: пока страница не дорисована, она короче сохранённой прокрутки — браузер упёрся бы в низ и прокрутка «прыгнула»;
    // временно даём странице нужную высоту
    try { if (document.body) { document.body.style.minHeight = (y + window.innerHeight + 50) + 'px'; window.setTimeout(function () { document.body.style.minHeight = ''; }, 2600); } } catch (e) {}
    // v3.128: если на странице уже работает точный возврат к строке/карточке (holdScroll) — не спорим с ним
    var go = function () { if (window.__bzHold && Date.now() - window.__bzHold < 3500) { return; } if (!moved && Math.abs(window.scrollY - y) > 2) { window.scrollTo(0, y); } };
    go();
    [100, 300, 700, 1300].forEach(function (d) { window.setTimeout(go, d); });
    window.addEventListener('load', function () { window.setTimeout(go, 50); }, { once: true });
    // v3.128: страница после возврата ещё дорастает (строки, остатки) — возвращаем прокрутку сразу при каждом изменении
    // размера, до отрисовки кадра; на это время отключаем «якорение» браузера, чтобы он не сдвигал список сам
    if (window.ResizeObserver && document.body) {
      var de = document.documentElement, t0 = Date.now();
      de.style.overflowAnchor = 'none';
      var ro = new ResizeObserver(function () { if (moved || Date.now() - t0 > 2500) { ro.disconnect(); de.style.overflowAnchor = ''; return; } go(); });
      ro.observe(document.body);
      window.setTimeout(function () { ro.disconnect(); de.style.overflowAnchor = ''; }, 2600);
    }
  }
  try { history.scrollRestoration = 'manual'; } catch (e) {}   // v3.128: прокрутку при «Назад» восстанавливает скрипт, браузер не вмешивается
  function swapDoc(u, html, mode) {
    var to = new URL(u);
    if (to.origin !== location.origin) { location.href = u; return; }
    var y = mode === 'pop' ? ((history.state && typeof history.state.bzY === 'number') ? history.state.bzY : 0) : mode === 'replace' ? window.scrollY : 0;
    if (mode === 'push') { saveY(); }
    // v3.124: запись истории помнит список, из которого открыта карточка (bzList); переходы карточка → карточка
    // заменяют запись, а не добавляют — так системная кнопка «Назад» из любой карточки ведёт в список раздела
    var fromList = !isCardUrl(location.href) && listUrlOf(location.href) ? location.href : '';
    var keepList = (history.state && history.state.bzList) || '';
    if (mode === 'push' && isCardUrl(location.href) && listUrlOf(location.href) && listUrlOf(location.href) === listUrlOf(to.href)) {
      // из карточки в ту же накладную/раздел: в другую карточку — заменяем запись; обратно в список — если список стоит прямо перед карточкой, просто возвращаемся к нему
      mode = 'replace'; y = 0;
      if (!isCardUrl(to.href) && keepList && pgKey(new URL(keepList)) === pgKey(to)) { window.__bzBackDup = 1; }
    }
    var nst = { bz: 1 };
    if (isCardUrl(to.href)) { var lu2 = mode === 'push' ? fromList : keepList; if (lu2 && listUrlOf(lu2) === listUrlOf(to.href)) { nst.bzList = listUrlOf(lu2); } }
    if (mode === 'push' && to.href !== location.href) { history.pushState(nst, '', to.href); }
    else if (mode === 'replace') { history.replaceState(nst, '', to.href); }
    window.__bzLoc = pgKey(to);
    // document.open() сбрасывает обработчики, навешанные на document (проверено), поэтому
    // __bzNZ (как и __bzSort/__bzLang) обязателен к сбросу — иначе после первого же перехода
    // без перезагрузки защита от масштабирования и прочее перестанут работать молча.
    window.__bzSort = 0; window.__bzNZ = 0; window.__bzLang = 0;
    document.open();
    var onErr = function (ev) { if (/already been declared|redeclaration/i.test(String(ev && ev.message))) { softBroken(); location.reload(); } };
    window.addEventListener('error', onErr);
    window.setTimeout(function () { window.removeEventListener('error', onErr); }, 5000);
    bzMain();
    document.write(html);
    document.close();
    try { window.scrollTo(0, 0); } catch (e) {}
    restoreY(y);
    // вернулись из карточки в тот же список, что лежит в истории прямо перед ней — встаём на ту запись (без лишнего шага «Назад»)
    if (window.__bzBackDup) { window.__bzBackDup = 0; window.setTimeout(function () { try { history.back(); } catch (e) {} }, 0); }
    // Если скрипт по какой-то причине не оформил новую страницу — загружаем её обычным способом.
    window.setTimeout(function () { if (st.dark && !document.getElementById('bz-bar')) { softBroken(); location.reload(); } }, 3500);
  }
  function softClick(e) {
    if (!st.dark || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) { return; }
    var t = a.getAttribute('target'); if (t && !/^_self$/i.test(t)) { return; }
    if (a.hasAttribute('download') || /^\s*(javascript|mailto|tel|data|blob|sms):/i.test(a.getAttribute('href') || '')) { return; }
    var to; try { to = new URL(a.getAttribute('href'), location.href); } catch (er) { return; }
    if (!/^https?:$/.test(to.protocol) || to.origin !== location.origin) { return; }
    if (to.hash && pgKey(to) === pgKey(location)) { return; }
    e.preventDefault();
    goTo(to.href, 'push');
  }
  function softSubmit(e) {
    if (!st.dark || e.defaultPrevented) { return; }
    var f = e.target; if (!f || f.tagName !== 'FORM') { return; }
    var sub = e.submitter;
    var meth = String((sub && sub.getAttribute('formmethod')) || f.getAttribute('method') || 'get').toLowerCase(); if (meth !== 'get') { return; }
    var tg = (sub && sub.getAttribute('formtarget')) || f.getAttribute('target'); if (tg && !/^_self$/i.test(tg)) { return; }
    if (!/^utf-?8$/i.test(document.characterSet) || f.querySelector('input[type=file]')) { return; }
    var to; try { to = new URL((sub && sub.getAttribute('formaction')) || f.getAttribute('action') || location.href, location.href); } catch (er) { return; }
    if (!/^https?:$/.test(to.protocol) || to.origin !== location.origin) { return; }
    var sp = new URLSearchParams();
    new FormData(f).forEach(function (v, k) { if (typeof v === 'string') { sp.append(k, v); } });
    if (sub && sub.name) { sp.append(sub.name, sub.value); }
    to.search = sp.toString(); to.hash = '';
    e.preventDefault();
    goTo(to.href, 'push');
  }
  function softPop() {
    if (!st.dark) { return; }
    var to = new URL(location.href);
    if (window.__bzLoc === pgKey(to)) { return; }
    if (!softGo(to.href, 'pop')) { location.reload(); }
  }
  if (window.__bzOff) { try { window.__bzOff(); } catch (e) {} }
  window.__bzLoc = pgKey(location);
  window.addEventListener('click', softClick);
  window.addEventListener('pointerdown', softPre, { passive: true });
  window.addEventListener('submit', softSubmit);
  window.addEventListener('popstate', softPop);
  window.addEventListener('scroll', onScrollY, { passive: true });
  window.__bzOff = function () { window.removeEventListener('pointerdown', softPre, { passive: true }); window.removeEventListener('scroll', onScrollY); window.removeEventListener('click', softClick); window.removeEventListener('submit', softSubmit); window.removeEventListener('popstate', softPop); };


  // ---------- v3.116: журнал действий для дашборда BEREZKA ----------
  // На карточке товара запоминается, что за товар (код, название, сколько уже собрано). Когда WMS открывает
  // следующую страницу с action=pick_offer / skip_item / item_not_available / add_new_offer, это действие
  // записывается в очередь и пачкой уходит на Worker (/ev) вместе с кодом доступа. Повтор той же ссылки
  // (обновление страницы) второй раз не считается.
  var EVQ = 'bz-evq-v1', EVCTX = 'bz-evctx-v1', EVSEEN = 'bz-evseen-v1';
  function evPush(e) {
    try {
      var q = jget(EVQ) || []; e.ts = e.ts || Date.now(); q.push(e); if (q.length > 500) { q = q.slice(-500); }
      jset(EVQ, q);
    } catch (x) {}
    clearTimeout(evPush.t); evPush.t = tmo(evFlush, 3000);
  }
  function evFlush() {
    var tok = getToken(), q = jget(EVQ) || [];
    if (!tok || !q.length || evFlush.busy) { return; }
    var part = q.slice(0, 200); evFlush.busy = true;
    try {
      fetch(AUTH_URL + 'ev', { method: 'POST', keepalive: true, headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ token: tok, dev: devId(), ev: part }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          evFlush.busy = false;
          if (j && j.ok) { var cur = jget(EVQ) || []; jset(EVQ, cur.slice(part.length)); if (cur.length > part.length) { tmo(evFlush, 500); } }
        })
        .catch(function () { evFlush.busy = false; tmo(evFlush, 30000); });
    } catch (x) { evFlush.busy = false; }
  }
  // v3.117: отметки «код → раздел» уходят на Worker (для разделов товаров в дашборде) — только если изменились, не чаще раза в 10 минут
  function marksSync() {
    try {
      var tok = getToken(); if (!tok || !MK || !MK.m) { return; }
      var txt = JSON.stringify([MK.m, MK.n || {}]), h = 0;
      for (var i = 0; i < txt.length; i++) { h = (h * 31 + txt.charCodeAt(i)) | 0; }
      var last = jget('bz-marks-sync-v1') || {};
      if (last.h === h && Date.now() - (last.t || 0) < 6 * 3600e3) { return; }
      if (Date.now() - (last.t || 0) < 10 * 60e3) { return; }
      jset('bz-marks-sync-v1', { h: last.h, t: Date.now() });
      // v3.130: сюда уходят только цвета для дашборда; на другие хенди настройки ADMIN отправляет кнопкой (marksPublish)
      fetch(AUTH_URL + 'marks', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ token: tok, dev: devId(), ts: MK.ts || 0, m: MK.m, n: MK.n || {} }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.ok) { jset('bz-marks-sync-v1', { h: h, t: Date.now() }); } })
        .catch(function () {});
    } catch (e) {}
  }
  // v3.129/3.130: общие настройки с хенди ADMIN — цвета товаров, разделы и их порядок, свои цвета, количество в пачке.
  // ADMIN отправляет их кнопкой «Отправить на все хенди» (только по нажатию), остальные хенди при каждом новом
  // выпуске забирают их целиком (проверка не чаще раза в минуту).
  function marksPublish() {
    var tok = getToken(); if (!tok || !mkIsAdmin()) { return; }
    if (!window.confirm('Отправить цвета товаров, разделы, порядок и количество в пачке с этого хенди на все хенди?\nУ остальных их настройки будут заменены этими.')) { return; }
    var full = { ts: Date.now(), m: MK.m, o: MK.o || {}, n: MK.n || {}, cu: MK.cu || {}, pk: MK.pk || {} };
    flash('Отправляю…');
    fetch(AUTH_URL + 'marks', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ token: tok, dev: devId(), ts: MK.ts || 0, m: MK.m, n: MK.n || {}, full: full }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.ok) { try { localStorage.setItem('bz-marks-master-ts', String(full.ts)); } catch (e) {} flash('Отправлено — на других хенди появится в течение минуты'); }
        else { flash('Не отправилось: сервер не принял (вход под ADMIN?)'); }
      })
      .catch(function () { flash('Не отправилось: нет связи с сервером'); });
  }
  function mkIsAdmin() { try { return localStorage.getItem('bz-user-v1') === 'ADMIN'; } catch (e) { return false; } }
  function marksPull() {
    try {
      var tok = getToken(); if (!tok || !window.fetch) { return; }
      var lp = +(localStorage.getItem('bz-marks-pull-t') || 0); if (Date.now() - lp < 60e3) { return; }
      localStorage.setItem('bz-marks-pull-t', String(Date.now()));
      fetch(AUTH_URL + 'marks', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ token: tok, op: 'get' }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var f = j && j.ok && j.full; if (!f || !f.m || typeof f.m !== 'object') { return; }
          var seen = +(localStorage.getItem('bz-marks-master-ts') || 0), ts = +f.ts || 0;
          if (!(ts > seen)) { return; }   // этот выпуск уже применён
          if (mkIsAdmin() && (MK.ts || 0) >= ts) { localStorage.setItem('bz-marks-master-ts', String(ts)); return; }   // у ADMIN свои новее
          MK = { ts: ts, m: f.m, o: f.o || {}, n: f.n || {}, cu: f.cu || {}, pk: f.pk || {} };
          writeMarks();
          localStorage.setItem('bz-marks-master-ts', String(ts));
          if (!dead()) { try { if (onListPage()) { apply(); } tintItems(); } catch (e) {} }
        })
        .catch(function () {});
    } catch (e) {}
  }

  function evHead() {
    var h1 = document.querySelector('h1'), t = h1 ? tx(h1) : '', i = h1 && h1.querySelector('i');
    var m = /\(([^)]+)\)/.exec(t);
    return { shop: i ? tx(i) : ((/\/\s*([^\/]+)$/.exec(t) || [])[1] || '').trim(), st: m ? m[1] : '' };
  }
  function evCapture() {
    var q = new URLSearchParams(location.search), act = q.get('action'), doc = q.get('doc_id') || '', hd = evHead();
    // контекст карточки товара
    var pc = document.querySelector('input[name=picked_count]');
    if (pc && pc.form) {
      var info = pc.closest('td'), txt = info ? (info.innerText || info.textContent) : '', code = (pc.form.querySelector('input[name=offer_code]') || {}).value || q.get('barcode') || '';
      var have = /Уже собрано:\s*([\d.,]+)/.exec(txt), nm = info && info.querySelector('b');
      try { var cx = jget(EVCTX) || {}; cx[doc + '|' + code] = { item: nm ? tx(nm) : '', prev: have ? parseFloat(have[1].replace(',', '.')) : 0, shop: hd.shop, st: hd.st, ts: Date.now() }; var ks = Object.keys(cx); if (ks.length > 60) { delete cx[ks[0]]; } jset(EVCTX, cx); } catch (x) {}
    }
    if (!/^(pick_offer|skip_item|item_not_available|add_new_offer)$/.test(act || '')) { evFlush(); return; }
    var key = location.search;
    try { var seen = JSON.parse(sessionStorage.getItem(EVSEEN) || '[]'); if (seen.indexOf(key) >= 0) { evFlush(); return; } seen.push(key); sessionStorage.setItem(EVSEEN, JSON.stringify(seen.slice(-80))); } catch (x) {}
    var c = act === 'pick_offer' ? q.get('offer_code') : act === 'add_new_offer' ? q.get('code') : q.get('barcode');
    var ctx = (jget(EVCTX) || {})[doc + '|' + c] || {};
    var e = { t: act === 'pick_offer' ? (ctx.prev > 0 ? 'edit' : 'pick') : act === 'skip_item' ? 'skip' : act === 'item_not_available' ? 'na' : 'add',
      doc: doc, code: c || '', item: ctx.item || '', shop: hd.shop || ctx.shop || '', st: hd.st || ctx.st || ({ '3': 'Сушняк', '2': 'Охлажденка', '1': 'Заморозка', '0': 'Без типа' })[q.get('storage_type')] || '' };
    if (!e.item && e.code) { [].some.call(document.querySelectorAll('tr'), function (r) { var td = r.children; if (td.length >= 5 && tx(td[1]) === e.code) { e.item = tx(td[2]); return true; } return false; }); }
    if (act === 'pick_offer') { e.qty = parseFloat(String(q.get('picked_count') || '').replace(',', '.')); if (ctx.prev > 0) { e.prev = ctx.prev; } }
    if (act === 'add_new_offer') { e.qty = parseFloat(String(q.get('count') || '').replace(',', '.')); }
    evPush(e);
  }

  // v3.131: запуск из закладки в Google Chrome (window.__bzBM). Там нет Tampermonkey, и скрипт живёт, пока страница
  // не перезагрузится целиком. Кнопки WMS с onClick="window.location.href='…'" (Пропустить, Нет в наличии и т.п.)
  // переводим на переход без перезагрузки — иначе после такой кнопки скрипт пропал бы до следующего нажатия закладки.
  function bmPatch() {
    if (!window.__bzBM || !softAllowed()) { return; }
    var re = /^\s*(?:window\.)?(?:document\.)?location(?:\.href)?\s*=\s*(['"])([^'"]+)\1\s*;?\s*(?:return\s+false\s*;?)?\s*$/i;
    [].forEach.call(document.querySelectorAll('[onclick]'), function (el) {
      var m = re.exec(el.getAttribute('onclick') || ''); if (!m) { return; }
      var u; try { u = new URL(m[2], location.href); } catch (e) { return; }
      if (u.origin !== location.origin) { return; }
      el.removeAttribute('onclick'); el.onclick = null;
      el.addEventListener('click', function (e) { if (e.defaultPrevented) { return; } e.preventDefault(); goTo(u.href, 'push'); });
    });
  }
  function start() { try { evCapture(); } catch (e) {} tmo(function () { try { marksSync(); } catch (e) {} }, 4000); tmo(function () { try { marksPull(); } catch (e) {} }, 1500); tmo(progLoop, 3000); try { build(); } finally { unhold(); } try { noZoom(); } catch (e) {} try { bmPatch(); } catch (e) {} }

  // ---------- Проверка доступа (код хранится на устройстве, сверяется с сервером) ----------
  var AUTH_URL = 'https://dawn-unit-b98a.alexandr9x9.workers.dev/';
  var AUTH_KEY = 'bz-auth-v1';
  function getToken() { try { return localStorage.getItem(AUTH_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { if (t) { localStorage.setItem(AUTH_KEY, t); } else { localStorage.removeItem(AUTH_KEY); } } catch (e) {} }
  // v3.115: вместе с кодом уходит случайный ID устройства и версия скрипта — по ним в сводке /admin видно,
  // кто, с какого телефона и какой версией пользуется. Имя сотрудника возвращает сервер.
  function devId() {
    try {
      var d = localStorage.getItem('bz-dev-v1');
      if (!d) { d = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); localStorage.setItem('bz-dev-v1', d); }
      return d;
    } catch (e) { return ''; }
  }
  function verifyToken(tok) {
    try {
      return fetch(AUTH_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: tok, dev: devId(), ver: VER }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j && j.ok && j.name) { try { localStorage.setItem('bz-user-v1', String(j.name)); } catch (e) {} } return !!(j && j.ok); })
        .catch(function () { return null; }); // null — сервер недоступен (не значит «отказано»)
    } catch (e) { return Promise.resolve(null); }
  }
  function showAuthPrompt(onOk) {
    if (document.getElementById('bz-auth')) { return; }
    var FONT = '15px/1.5 "Segoe UI",Roboto,Arial,sans-serif';
    var ov = document.createElement('div');
    ov.id = 'bz-auth';
    ov.style.cssText = 'all:initial;position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:1.2em;box-sizing:border-box;background:rgba(0,0,0,.78);font:' + FONT + ';';
    var card = document.createElement('div');
    card.style.cssText = 'all:initial;display:flex;flex-direction:column;gap:.9em;box-sizing:border-box;width:100%;max-width:21em;background:#181b20;color:#eceae4;border:1px solid #343a44;border-radius:1.3em;padding:1.6em 1.4em;font:' + FONT + ';box-shadow:0 16px 48px rgba(0,0,0,.55);text-align:center;';
    var lock = document.createElement('div'); lock.style.cssText = 'all:initial;display:block;font-size:2em;line-height:1;'; lock.textContent = '🔒';
    var title = document.createElement('div'); title.style.cssText = 'all:initial;display:block;font:inherit;font-size:1.25em;font-weight:800;color:#e8cd92;'; title.textContent = 'Сортировка заказа';
    var sub = document.createElement('div'); sub.style.cssText = 'all:initial;display:block;font-size:.95em;color:#9aa0aa;'; sub.textContent = 'Введите код доступа, чтобы включить сортировку';
    var inp = document.createElement('input');
    inp.type = 'password'; inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false'); inp.placeholder = 'Код доступа';
    inp.style.cssText = 'all:initial;display:block;box-sizing:border-box;width:100%;height:3em;padding:0 1em;border-radius:.8em;border:2px solid #343a44;background:#0f1216;color:#eceae4;font:1.05em/1.4 "Segoe UI",Roboto,Arial,sans-serif;text-align:center;letter-spacing:.02em;';
    var err = document.createElement('div'); err.style.cssText = 'all:initial;display:block;font-size:.9em;color:#e58a84;min-height:1.3em;';
    var go = document.createElement('button'); go.type = 'button'; go.textContent = 'Войти';
    go.style.cssText = 'all:initial;display:block;box-sizing:border-box;width:100%;height:3em;border-radius:.8em;border:0;background:linear-gradient(180deg,#e8cd92,#d6b36a 55%,#c29d54);color:#1a1406;font:1.08em/1.4 "Segoe UI",Roboto,Arial,sans-serif;font-weight:800;text-align:center;cursor:pointer;';
    card.appendChild(lock); card.appendChild(title); card.appendChild(sub); card.appendChild(inp); card.appendChild(err); card.appendChild(go);
    ov.appendChild(card);
    (document.body || document.documentElement).appendChild(ov);
    tmo(function () { try { inp.focus(); } catch (e) {} }, 50);
    var busy = false;
    function submit() {
      if (busy || !inp.value) { return; }
      busy = true; go.textContent = 'Проверка…'; err.textContent = '';
      verifyToken(inp.value).then(function (ok) {
        busy = false; go.textContent = 'Войти';
        if (ok === true) { setToken(inp.value); ov.remove(); onOk(); }
        else if (ok === false) { err.textContent = 'Неверный код'; inp.value = ''; try { inp.focus(); } catch (e) {} }
        else { err.textContent = 'Нет связи с сервером проверки'; }
      });
    }
    go.addEventListener('click', submit);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
  }
  var AUTH_RECHECK_MS = 10 * 60 * 1000; // не чаще раза в 10 минут — иначе лишний запрос на каждый переход тормозит мягкую навигацию
  function bootAuth() {
    var tok = getToken();
    if (tok) {
      // код уже вводили на этом устройстве — запускаемся сразу, не ждём сеть
      start();
      var last = window.__bzAuthChecked || 0;
      if (Date.now() - last > AUTH_RECHECK_MS) {
        window.__bzAuthChecked = Date.now();
        verifyToken(tok).then(function (ok) { if (ok === false) { setToken(''); } });
      }
    } else {
      showAuthPrompt(start);
    }
  }
  if (document.readyState === 'loading') { dl('DOMContentLoaded', bootAuth); } else { bootAuth(); }
})();
