// Positions are model-space camera marks, not geographic locations.
export const details=[
 ['sandstone','Wajid sandstone',[-4.35,.85,1.09],[-5.49,.65,-1.10],'Saʿdah basin · inclined beds in the yellow-brown outcrops.'],
 ['road','Limestone and volcanic stones',[-5.97,1.04,4.32],[-5.98,.20,3.56],'Huth–Al-Harf · a separate road study on a pale limestone base.'],
 ['thorn','Thorn tree',[5.31,1.12,1.98],[6.02,.98,-.47],'Saʿdah · Vachellia gerrardii study with paired spines and compound leaves.'],
 ['juniper','Mountain juniper',[6.45,1.16,4.34],[6.02,.55,3.21],'Ket Fah · mountain vegetation study based on a regional record.'],
 ['verbascum','Verbascum yemense',[-.82,.78,4.31],[-.87,.61,3.52],'Yemen highlands · botanical study of the rosette and upright flowering stem.'],
 ['orchard','Pomegranate orchard',[.53,.91,.94],[-1.40,.98,-1.40],'Saʿdah orchards · ripe crowned fruit under a leafy canopy.'],
 ['grapes','Black grapes',[-6.45,.71,3.48],[-6.40,.45,2.39],'Saʿdah plateau · dark bunches under a low vine. Supports are illustrative.'],
 ['terraces','Mountain terraces',[-1.68,1.28,4.33],[-1.41,.39,3.35],'Western highlands · irregular retaining walls turn with the hillside.'],
 ['wadi','Alluvial wadi',[.64,.60,1.21],[.15,.10,-.44],'Saʿdah basin · gravel bars, silty banks and a dry runoff channel.'],
 ['courtyard','Earthen towers and courtyard',[2.06,1.53,.59],[3.73,.97,-2.13],'Saʿdah · low courtyard walls meet banded earthen towers.']
].map(([id,name,eye,aim,note])=>({id,name,eye,aim,note}));
export function stopFor(d){let [x,h,z]=d.eye,[a,b,c]=d.aim;return {id:d.id,name:d.name,note:d.note,x,h,z,yaw:Math.atan2(x-a,z-c),pitch:Math.atan2(b-h,Math.hypot(x-a,z-c))}}
