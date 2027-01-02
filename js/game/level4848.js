// ---------- Level 4848（伝統的な村） ----------
// ・山と海に囲まれた村。神社で作法どおりに鐘を鳴らすと、行き先を選べる
// ・入口：Level 6.1η・178η ほか ／ 出口：鐘（11・Fantasy・178η、作法を飛ばすと 3 か !）・海（7）
let level4848 = null;

function enterLevel4848(how) {
  const w = level4848 = buildLevel4848(levelSeed()); w.seed = lastSeed;
  bkEnter('level4848', w, 'LEVEL 4848', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '山と海の匂い。瓦屋根の村に、昼の日が当たっている。' });
  bkL.washed = 0;
}
function updateLevel4848(dt) {
  const s = bkTick('level4848', dt); if (!s) return; const { L, y } = s, sea = y >= 28;
  moveMul = sea ? .55 : 1; if (sea) bkSay('sea', '波が高い。泳いで出られる海ではなさそうだ。');
  if ((L.drip -= dt) < 0) { L.drip = 5 + Math.random() * 4; noiseHit(1.6, 'lowpass', y > 20 ? 500 : 260, 1, y > 20 ? .09 : .03, .5); }
  setPrompt(useLabel());
}
bkUses('level4848', {
  food: bkTake('奥の部屋の食事をいただく', ['炊きたてのご飯', '温かい煮物', '焼き魚'], i => `${i}。家の味がした。気持ちが、しっかり戻ってくる。`, 60),
  sake: bkNote('「伝統酒」の瓶を見る', '飲んだ覚えのある銘柄だ。ここへ来たのは、たぶんこれのせいだ。'),
  talk: bkTalk(['「帰るなら、神社で手と口を清めてから、鐘をね」', '「山は滑るから、登れるのは神社のほうだけだよ」', '「海には入らんほうがいい」']),
  spa: bkDoor('「Backrooms版のあの宿」に入る', 'Level 178.1 η', '湯の匂いがして、引き出しの壁が現れた。'),
  shrine: bkNote('社に手を合わせる', 'しんと静かになった。'),
  chozuya: ['手水舎で身を清める', () => { bkL.washed = 1; noiseHit(.5, 'bandpass', 1300, 2, .09, .04); toast('左手、右手、口の順に清めた。', 4); }],
  bell: ['鐘を鳴らす', () => {
    blip(196, 2.5, 'sine', .16); blip(294, 1.8, 'sine', .05);
    if (!bkL.washed) { const bad = Math.random() < .2 && l20Has('Level !'); return bkGo(bad ? 'Level !' : 'Level 3', bad ? '鐘の音が、けたたましい警報に変わった。' : '清めずに鳴らした。音が、機械の唸りに変わった。'); }
    const list = [['都市を思い浮かべる', 'Level 11'], ['お伽の国を思い浮かべる', 'Level Fantasy'], ['宿を思い浮かべる', 'Level 178 η'], ['茶屋を思い浮かべる', 'Level 41 η']].filter(a => l20Has(a[1]));
    ask({ name: '鐘の音', text: '音が消えないうちに、行きたい場所を思い浮かべる。', choices: [...list.map(a => a[0]), 'ここに残る'] }).then(i => { if (list[i]) bkGo(list[i][1], '鐘の余韻に、体ごと運ばれた。'); });
  }],
  sea: ['沖へ泳ぎだす', () => ask({ name: '海', text: '波が高い。溺れるかもしれない。', choices: ['浜に戻る', '泳ぐ'] }).then(i => { if (i === 1) bkGo('Level 7', '波に呑まれた。息が続かない。……暗い水の上で、目を開けた。'); })],
});
