(function(){
  const RAW = [];
  if (Array.isArray(window.EXTRA_CHAPTERS)) RAW.push(...window.EXTRA_CHAPTERS);
  window.CC_CHAPTERS = RAW.map(c => ({ ...c, questions: c.items.map((it, i) => ({ id:`${c.id}-${i}`, q:it[0], opts:it[1], ans:it[2], exp:it[3], diff:it[4] })) }));
  window.CC_GET_CH = id => window.CC_CHAPTERS.find(c => c.id === id) || window.CC_CHAPTERS[0];
})();
// END OF QUESTIONS