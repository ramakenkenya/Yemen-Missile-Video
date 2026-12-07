// Seconds are relative to the first frame. Captions can be replaced by the final voice take.
export const scenes=[
 ['opening','The investigation',0,10.5,[[0,'A weapons team in Yemen'],[2.62,'made Claude their software engineer,'],[6.05,'according to an investigation by Anthropic.']]],
 ['programs','Three programs',10.5,23,[[0,'Anthropic described three programs. First, a guided rocket.'],[3.9,'Second, a ballistic missile with a stated range goal above 2,000 km.'],[8.2,'And advanced variants, including a proposed hypersonic glide vehicle.']]],
 ['software','At the keyboard',23,29.8,[[0,'They used Claude Code to do work normally handled by software engineers.']]],
 ['field','From simulation to field test',29.8,38.7,[[0,'The group ran simulations to examine the software.'],[4.35,'Then they conducted a real-world guided rocket test.']]],
 ['return','Within hours',38.7,48.4,[[0,'According to Anthropic, the test appears to have failed.'],[4.55,'Within hours, the group went back to Claude to investigate what went wrong.']]],
 ['safety','What got through',48.4,55,[[0,'Anthropic says its safety systems blocked many requests,'],[4.15,'but not all.']]],
 ['response','The investigation widens',55,63.9,[[0,'Investigators identified the activity,'],[2.85,'banned the associated accounts,'],[5.55,'and shared information with partners.']]],
 ['archive','Already offline',63.9,70.1,[[0,'By that time, the group had already created an offline simulation toolkit.']]],
 ['toolkit','Inside the toolkit',70.1,79.3,[[0,'The toolkit could model flights,'],[3.05,'test the software,'],[5.95,'and compare results.']]],
 ['end','The limit of the evidence',79.3,86.5,[[0,'Anthropic found no evidence they deployed a working weapon.']]]
].map(([id,title,start,end,cues])=>({id,title,start,end,cues}));
export const duration=scenes.at(-1).end;
export function frameAt(t){let s=scenes.findLast(v=>v.start<=t)||scenes[0];return {s,i:scenes.indexOf(s),q:Math.min(s.end-s.start,Math.max(0,t-s.start)),caption:s.cues.findLast(c=>c[0]<=Math.max(0,t-s.start))[1]}}
