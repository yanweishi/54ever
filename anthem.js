// +54ever · 校园里有一排年轻的白杨 · 叶延滨词，刘天礼曲
// E-flat, 3/4. Both halves are 16 bars, with a short music-box close.
(() => {
  'use strict';
  // Six eighth-note positions per bar. Lower sol and la are s and l.
  // A dot leaves the previous tine ringing, including across barlines.
  const pitch = {s:70, l:72, 1:75, 2:77, 3:79, 5:82, 6:84, '.':0};
  const bars = [
    's.l.1.', '2..1l.', 's.....', '......',
    's.l.1.', '2.212.', '5.....', '......',
    '3.6.6.', '3..21.', 'l.....', '......',
    'l.3.3.', '2..1l.', '2.....', '......',
    // The shutter interlude falls here. Resume on the first sung vowel.
    '3.5.3.', '2.2.1.', 'l...s.', 'l.....',
    'l.3.3.', '2.2.1.', 'l...s.', 's.....',
    's.5.3.', '2.21l.', '1.....', '......',
    // Return to the opening figure, ending on the tonic.
    's.l.1.', '2..1l.', '1.....', '......'
  ];
  // Quiet arpeggios keep the mechanism audible under tied vocal notes.
  const harmony = [
    [51,58,63, 0,67, 0], [53,60,68, 0,63,60],
    [51,58,63,67,63,58], [55,58,63,67,65,62],
    [51,58,63, 0,67,63], [58,65,62, 0,68,65],
    [55,58,63,67,70,67], [51,58,63,67,70,63],
    [56,63,68, 0,72,68], [55,62,70, 0,67,62],
    [56,63,68,72,68,63], [53,60,65,68,65,60],
    [60,63,67, 0,70,67], [53,60,68, 0,63,60],
    [58,65,70,74,72,68], [58,62,65,68,65, 0],

    [51,58,67, 0,63,58], [55,62,70, 0,67,62],
    [56,63,68,63,67, 0], [53,60,65,68,65,60],
    [60,63,67, 0,70,67], [55,62,70, 0,67,62],
    [53,60,65,68,62, 0], [58,62,65,68,65,62],
    [55,58,63,67,70,67], [53,60,68, 0,58,65],
    [51,58,63,67,70,67], [56,63,68,72,68,63],
    [55,58,63, 0,67,63], [53,60,68, 0,58,62],
    [51,58,63,67,70,67], [51,58,63,67,75, 0]
  ].flat();
  const melody = Array.from(bars.join(''), n => pitch[n]);
  window.PoplarScore = {beats: bars.length * 3, melody, harmony};
})();
