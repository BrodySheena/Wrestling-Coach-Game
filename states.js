// State association rules. Edit this file to change a state's classes, weights or postseason without touching the game code.
// cl  classes, largest schools first        cut  share of schools in each class (equal split if missing)
// st  qualifying stages: [name, sites per class, wrestlers who advance per weight]
// open  one state bracket for everybody: 'geo' = qualify by area, 'class' = qualify through your class meet first
// np  the last class is private schools     sd  has a team dual state tournament     pg  about how many programs are simulated
// str  strength of the state (game rating)  ok  1 = the format was checked against a published source, 0 = approximation
const WEIGHTS={
  n14:[106,113,120,126,132,138,144,150,157,165,175,190,215,285],
  n13:[107,114,121,127,133,139,145,152,160,172,189,215,285],
  n12:[108,116,124,131,138,145,152,160,170,190,215,285],
  o14:[106,113,120,126,132,138,145,152,160,170,182,195,220,285],
  o13:[106,113,120,126,132,138,145,152,160,172,189,215,285],
  ny:[101,108,116,124,131,138,145,152,160,170,190,215,285],
  id:[98,106,113,120,126,132,138,144,150,157,165,175,190,215,285]
};
// National scoring rules by season (the year the season starts in)
const RULES=y=>y>=2024
  ?{td:3,nf:[2,3,4],esc:1,rev:2,tech:15,txt:'Takedown 3, near fall 2/3/4, reversal 2, escape 1'}
  :{td:2,nf:[2,2,3],esc:1,rev:2,tech:15,txt:'Takedown 2, near fall 2/3, reversal 2, escape 1'};
const D4=[['District',16,4],['Regional',4,4]], R4=[['Regional',4,4]], R8=[['Regional',2,8]];
const STATES={
AL:{n:'Alabama',a:'AHSAA',cl:['Class 6A','Class 5A','Class 4A','Class 1A-3A','Private'],np:1,st:[['Super Section',2,6]],sd:1,pg:120,str:52,ok:1},
AK:{n:'Alaska',a:'ASAA',cl:['Division I','Division II'],st:[['Region',4,4]],pg:60,str:40},
AZ:{n:'Arizona',a:'AIA',cl:['Division I','Division II','Division III','Division IV'],st:[['Sectional',4,4]],sd:1,pg:200,str:66},
AR:{n:'Arkansas',a:'AAA',cl:['Class 6A','Class 5A','Class 1A-4A'],st:[['Conference Meet',4,4]],pg:75,str:42},
CA:{n:'California',a:'CIF',cl:['CIF'],st:[['Division Championship',32,4],['Section Masters',8,4]],pg:700,str:92,ok:1},
CO:{n:'Colorado',a:'CHSAA',cl:['Class 5A','Class 4A','Class 3A','Class 2A'],st:R4,pg:230,str:76},
CT:{n:'Connecticut',a:'CIAC',cl:['Class LL','Class L','Class M','Class S'],open:'class',st:[['Class Championship',4,4]],pg:100,str:60},
DE:{n:'Delaware',a:'DIAA',cl:['Division I','Division II'],open:'class',st:[['Conference Championship',2,8]],sd:1,pg:40,str:58},
DC:{n:'Washington, D.C.',a:'DCSAA',cl:['DCSAA'],st:[],pg:20,str:48},
FL:{n:'Florida',a:'FHSAA',cl:['Class 3A','Class 2A','Class 1A'],st:D4,sd:1,pg:380,str:76},
GA:{n:'Georgia',a:'GHSA',cl:['Class 6A','Class 5A','Class 4A','Class 3A','Class 2A','Class A'],st:[['Area Tournament',8,4],['Sectional',2,8]],sd:1,pg:330,str:74},
HI:{n:'Hawaii',a:'HHSAA',cl:['HHSAA'],st:[['League Championship',4,4]],pg:45,str:44},
ID:{n:'Idaho',a:'IHSAA',cl:['Class 6A','Class 5A','Class 4A','Class 3A','Class 2A'],w:'id',st:[['District',4,4]],sd:1,pg:110,str:70},
IL:{n:'Illinois',a:'IHSA',cl:['Class 3A','Class 2A','Class 1A'],st:[['Regional',16,4],['Sectional',4,4]],sd:1,pg:360,str:90},
IN:{n:'Indiana',a:'IHSAA',cl:['IHSAA'],st:[['Sectional',32,4],['Regional',16,4],['Semi-State',4,4]],sd:1,pg:310,str:84},
IA:{n:'Iowa',a:'IHSAA',cl:['Class 3A','Class 2A','Class 1A'],cut:[.22,.33,.45],st:[['District',12,2]],sd:1,pg:290,str:91,ok:1},
KS:{n:'Kansas',a:'KSHSAA',cl:['Class 6A','Class 5A','Class 4A','Class 3-2-1A'],cut:[.15,.15,.25,.45],st:[['Regional',4,4]],sd:1,pg:225,str:72,ok:1},
KY:{n:'Kentucky',a:'KHSAA',cl:['KHSAA'],st:[['Region',8,4]],pg:125,str:58},
LA:{n:'Louisiana',a:'LHSAA',cl:['Division I','Division II','Division III'],st:[],pg:75,str:56},
ME:{n:'Maine',a:'MPA',cl:['Class A','Class B'],st:[['Regional',2,4]],pg:62,str:42},
MD:{n:'Maryland',a:'MPSSAA',cl:['Class 4A-3A','Class 2A-1A','Private (MIAA)'],np:1,st:[['District',8,4],['Region',4,4]],sd:1,pg:210,str:74},
MA:{n:'Massachusetts',a:'MIAA',cl:['Division 1','Division 2','Division 3'],open:'class',st:[['Sectional',12,4],['Divisional State',3,5]],sd:1,pg:200,str:66,ok:1},
MI:{n:'Michigan',a:'MHSAA',cl:['Division 1','Division 2','Division 3','Division 4'],st:[['District',8,4],['Regional',4,4]],sd:1,pg:420,str:88,ok:1},
MN:{n:'Minnesota',a:'MSHSL',cl:['Class AAA','Class AA','Class A'],w:'n13',st:[['Section',8,2]],sd:1,pg:240,str:89},
MS:{n:'Mississippi',a:'MHSAA',cl:['Class II','Class I'],st:[],pg:30,str:36},
MO:{n:'Missouri',a:'MSHSAA',cl:['Class 4','Class 3','Class 2','Class 1'],st:[['District',4,4]],pg:260,str:85,ok:1},
MT:{n:'Montana',a:'MHSA',cl:['Class AA','Class A','Class B-C'],cut:[.18,.3,.52],st:[['Divisional',2,8]],pg:88,str:64},
NE:{n:'Nebraska',a:'NSAA',cl:['Class A','Class B','Class C','Class D'],cut:[.15,.2,.3,.35],st:[['District',4,4]],sd:1,pg:200,str:79,ok:1},
NV:{n:'Nevada',a:'NIAA',cl:['Class 5A','Class 4A','Class 3A','Class 2A'],st:[['Regional',2,4]],pg:72,str:60},
NH:{n:'New Hampshire',a:'NHIAA',cl:['Division I','Division II','Division III'],open:'class',st:[['Division Championship',3,5]],pg:46,str:48},
NJ:{n:'New Jersey',a:'NJSIAA',cl:['Group 4','Group 3','Group 2','Group 1','Non-Public'],np:1,open:'geo',st:[['District',32,4],['Region',8,4]],sd:1,pg:330,str:95},
NM:{n:'New Mexico',a:'NMAA',cl:['Class 5A','Class 4A','Class 1A-3A'],st:[['District',4,4]],pg:75,str:58},
NY:{n:'New York',a:'NYSPHSAA',cl:['Division 1','Division 2'],w:'ny',st:[['Section Qualifier',32,4],['Section Championship',8,2]],sd:1,pg:460,str:85},
NC:{n:'North Carolina',a:'NCHSAA',cl:['Class 8A','Class 7A','Class 6A','Class 5A','Class 4A','Class 3A','Class 1A-2A'],st:R4,sd:1,pg:350,str:72},
ND:{n:'North Dakota',a:'NDHSAA',cl:['Class A','Class B'],w:'n13',st:[['Region',4,4]],sd:1,pg:58,str:62},
OH:{n:'Ohio',a:'OHSAA',cl:['Division I','Division II','Division III'],st:[['Sectional',16,4],['District',4,4]],pg:560,str:94,ok:1},
OK:{n:'Oklahoma',a:'OSSAA',cl:['Class 6A','Class 5A','Class 4A','Class 3A'],st:R4,sd:1,pg:150,str:88},
OR:{n:'Oregon',a:'OSAA',cl:['Class 6A','Class 5A','Class 4A','Class 3A','Class 2A-1A'],st:[['District',4,4]],pg:200,str:75,ok:1},
PA:{n:'Pennsylvania',a:'PIAA',cl:['Class 3A','Class 2A'],w:'n13',st:[['District',16,4],['Regional',4,5]],sd:1,pg:460,str:97,ok:1},
RI:{n:'Rhode Island',a:'RIIL',cl:['RIIL'],st:[],pg:34,str:50},
SC:{n:'South Carolina',a:'SCHSL',cl:['Class 5A','Class 4A','Class 3A','Class 2A-1A'],st:R8,sd:1,pg:165,str:58},
SD:{n:'South Dakota',a:'SDHSAA',cl:['Class A','Class B'],cut:[.3,.7],st:R4,sd:1,pg:82,str:67},
TN:{n:'Tennessee',a:'TSSAA',cl:['Class AA','Class A','Division II'],np:1,st:[['Sectional',4,4]],sd:1,pg:200,str:67},
TX:{n:'Texas',a:'UIL',cl:['Class 6A','Class 5A'],st:[['District',16,4],['Regional',4,4]],pg:400,str:74},
UT:{n:'Utah',a:'UHSAA',cl:['Class 6A','Class 5A','Class 4A','Class 3A','Class 2A-1A'],st:[['Divisional',2,8]],pg:125,str:75},
VT:{n:'Vermont',a:'VPA',cl:['VPA'],st:[],pg:20,str:36},
VA:{n:'Virginia',a:'VHSL',cl:['Class 6','Class 5','Class 4','Class 3','Class 2','Class 1'],st:[['Region',4,4]],sd:1,pg:290,str:78},
WA:{n:'Washington',a:'WIAA',cl:['Class 4A','Class 3A','Class 2A','Class 1A','Class 2B-1B'],st:R4,pg:270,str:76},
WV:{n:'West Virginia',a:'WVSSAC',cl:['Class AAA','Class AA-A'],st:R4,sd:1,pg:92,str:66},
WI:{n:'Wisconsin',a:'WIAA',cl:['Division 1','Division 2','Division 3'],st:[['Regional',28,4],['Sectional',7,2]],sd:1,pg:330,str:83,ok:1},
WY:{n:'Wyoming',a:'WHSAA',cl:['Class 4A','Class 3A','Class 2A'],st:[['Regional',2,8]],pg:55,str:66}
};
const weightsFor=(st,y)=>{const k=STATES[st].w; if(y>=2023) return WEIGHTS[k||'n14']; return k==='n13'?WEIGHTS.o13:k==='ny'||k==='id'?WEIGHTS[k]:WEIGHTS.o14;};
