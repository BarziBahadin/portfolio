/** Browser script (as text, to run before the page paints): the remembered language, else the browser's, else English. */
export const pickLang = `(function () {
  try { var kept = localStorage.getItem('lang'); } catch (e) {}
  if (/^(en|ar|ku)$/.test(kept || '')) return kept;
  var list = navigator.languages || [navigator.language || ''];
  for (var i = 0; i < list.length; i++) {
    var code = list[i].toLowerCase().split('-')[0];
    if (code === 'ckb' || code === 'ku') return 'ku';
    if (code === 'ar' || code === 'en') return code;
  }
  return 'en';
})()`;
