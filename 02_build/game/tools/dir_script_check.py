# 대본 키 대조: 현실 장면 묶음·게임 쪽 키의 줄이 연출 장면 대사에 있는지(빠짐 = 연출이 그림으로 대신했거나 게임 쪽에 남은 줄). 먼저: for w in A B C; do node tools/dir_script_text.js $w; done; node tools/dir_script_text.js A adult
import json,re,difflib,sys
S=json.load(open('/home/claude/pipeline/moral-dilemma/02_build/text/ch1_v4.json'))
DT={w:json.load(open('/tmp/dirtext_%s.json'%w)) for w in 'ABC'}
def norm(t): t=t.replace('{별명}','별명').replace('주인공','별명'); t=re.sub(r'\(속\)','',t); return re.sub(r'[\s"“”‘’\'.,!?…·~\-—()（）\[\]*`]','',t)
MAP={ # 묶음 → 연출 장면들(w1-1 갈래 따라)
 'ch1.pre':['dir.class_conflict','dir.walk_home','dir.shop_enter','dir.shop_buy','dir.dinner_night','dir.computer_on','dir.cut1'],
 'ch1.post':['dir.b12_end','dir.b12_morning','dir.cut2','dir.b12_school','dir.b12_night'],
 'ch2.post':['dir.b23_end','dir.b23_school','dir.b23_night','dir.cut3'],
 'ch3.post':['dir.b34_seal','dir.b34_school','dir.b34_kitchen','dir.b34_unseal','dir.cut4'],
 'ch4.post':['dir.b45_end','dir.b45_school','dir.cut5','dir.b45_alley_mom','dir.b45_night'],
 'end':['dir.cut6','dir.end_1','dir.end_2','dir.end_3','dir.end_4_star','dir.end_4_moon','dir.end_4_lamp','dir.end_4_rest'],
 'G:ch1.open.v5':['dir.ch1_open'],'G:open.ch2':['dir.ch2_open'],'G:open.ch3':['dir.ch3_open'],'G:open.ch4':['dir.ch4_open'],
 'G:ch1.station.exit':['dir.b12_end'],'G:ch2.station.exit':['dir.b23_end'],'G:ch3.station.exit':['dir.b34_seal'],'G:ch4.station.exit':['dir.b45_end'],'G:cut.6.script':['dir.cut6'],
}
PRO_ADULT={'dir.class_conflict':'dir.a_meeting','dir.walk_home':'dir.a_commute','dir.dinner_night':'dir.a_dinner','dir.computer_on':'dir.a_laptop'}
rows=[];tot={}
for mode in ['kid','adult']:
  for b,ids in MAP.items():
    if b.startswith('G:'): scenes=[{'id':b[2:],'pages':S[mode].get(b[2:],[])}]
    else: scenes=S['real'][mode][b]
    for sc in scenes:
      if sc.get('cut'): continue
      w='A'
      m=re.search(r'morning\.([ABC])',sc['id']); 
      if m: w=m.group(1)
      dl=[]
      for i in ids:
        i2=PRO_ADULT.get(i,i) if mode=='adult' else i
        k=i2+'@adult' if mode=='adult' and (i2+'@adult') in DT[w] else i2
        dl+= [norm(x) for x in DT[w].get(k,[])]
      big=''.join(dl)
      lines=[l for e in sc.get('pages',[]) if e.get('lines') for l in e['lines']]
      miss=[]
      for l in lines:
        n=norm(l)
        if not n: continue
        if n[:12] in big or n[-10:] in big: continue
        best=max([difflib.SequenceMatcher(None,n,x).ratio() for x in dl]+[0])
        if best<0.6: miss.append((round(best,2),l))
      rows.append((mode,b,sc['id'],len(lines),miss))
for r in rows:
  print(r[0],r[1],r[2],'줄',r[3],'빠짐',len(r[4]))
  for m in r[4][:6]: print('    ',m)
