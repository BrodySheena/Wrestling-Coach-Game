// Names, wrestling styles, practice categories and college programs.
const FIRST='Aiden,Alex,Andre,Anthony,Asher,Austin,Beau,Ben,Blake,Bo,Brady,Brandon,Braxton,Brayden,Brock,Brody,Bryce,Caden,Caleb,Cam,Carson,Carter,Chase,Christian,Cody,Colby,Cole,Colin,Colton,Connor,Cooper,Cruz,Dakota,Dalton,Damian,Daniel,Darius,David,Dean,Declan,Derek,Devin,Diego,Dillon,Dominic,Drew,Dylan,Easton,Eli,Elijah,Emmanuel,Eric,Ethan,Evan,Finn,Gabe,Garrett,Gavin,George,Grady,Grant,Grayson,Griffin,Gunnar,Hank,Hayden,Henry,Hudson,Hunter,Ian,Isaac,Isaiah,Ivan,Jace,Jack,Jackson,Jacob,Jake,Jalen,James,Jason,Javier,Jaxon,Jesse,Joe,Joel,John,Jonah,Jordan,Jose,Josh,Josiah,Juan,Julian,Justin,Kade,Kaleb,Keegan,Kevin,Kyle,Landon,Leo,Levi,Liam,Logan,Lucas,Luis,Luke,Malachi,Marcus,Mark,Mason,Mateo,Matt,Max,Micah,Miles,Mitch,Nate,Nick,Noah,Nolan,Oliver,Omar,Owen,Parker,Patrick,Paul,Peyton,Preston,Quinn,Rafael,Reid,Rhett,Riley,Robert,Roman,Rowan,Ryan,Ryder,Sam,Sean,Seth,Shane,Silas,Simon,Spencer,Tanner,Teddy,Thomas,Tim,Titus,Trent,Trevor,Trey,Ty,Tyler,Victor,Vince,Wade,Walker,Wes,Will,Wyatt,Xavier,Zach,Zane'.split(',');
const LAST='Abbott,Adams,Aguilar,Allen,Alvarez,Anderson,Archer,Armstrong,Baker,Baldwin,Ballard,Barnes,Barrett,Bauer,Beck,Becker,Bell,Bennett,Berger,Bishop,Black,Blair,Bowen,Boyd,Bradley,Brandt,Brennan,Brooks,Brown,Bryant,Burke,Burns,Bush,Byrne,Caldwell,Campbell,Cannon,Carlson,Carpenter,Carr,Carroll,Castillo,Chavez,Christensen,Clark,Cole,Coleman,Collins,Conley,Conner,Cook,Cooper,Cortez,Cox,Craig,Crawford,Cruz,Cunningham,Curtis,Dalton,Davis,Dawson,Delgado,Diaz,Dixon,Donovan,Dougherty,Doyle,Duncan,Dunn,Edwards,Elliott,Ellis,Erickson,Espinoza,Evans,Farrell,Ferguson,Fields,Fischer,Fisher,Fitzgerald,Fletcher,Flores,Ford,Foster,Fox,Francis,Franklin,Freeman,Fuller,Gallagher,Garcia,Gardner,Gibson,Gilbert,Glover,Gomez,Gonzalez,Graham,Grant,Gray,Greene,Griffin,Gross,Gutierrez,Hahn,Hale,Hall,Hamilton,Hansen,Harper,Harris,Hart,Hayes,Henderson,Hernandez,Herrera,Hess,Hicks,Hill,Hoffman,Holland,Holmes,Hoover,Horton,Howard,Hudson,Huffman,Hughes,Hunt,Ingram,Jackson,Jacobs,Jennings,Jensen,Johnson,Jones,Jordan,Kane,Keller,Kelly,Kennedy,Kim,King,Klein,Knight,Koch,Kowalski,Kramer,Krueger,Lambert,Lane,Larson,Lawson,Le,Lee,Leonard,Lewis,Lindsey,Logan,Long,Lopez,Lowe,Lucas,Lynch,Maddox,Malone,Marshall,Martin,Martinez,Mason,Maxwell,May,McCarthy,McCormick,McCoy,McDaniel,McGee,McGuire,McKenna,Medina,Mendoza,Meyer,Miller,Mills,Mitchell,Monroe,Montgomery,Moore,Morales,Moreno,Morgan,Morris,Morrison,Mueller,Murphy,Murray,Myers,Nash,Nelson,Newman,Nguyen,Nichols,Nolan,Novak,O\'Brien,O\'Connor,O\'Neal,Olson,Ortiz,Osborne,Owens,Palmer,Park,Parsons,Patterson,Payne,Perez,Perry,Peters,Peterson,Phillips,Pierce,Porter,Powell,Price,Quinn,Ramirez,Ramos,Reed,Reese,Reyes,Reynolds,Rice,Richards,Riley,Rivera,Roberts,Robinson,Rodriguez,Rogers,Rosen,Ross,Rossi,Rowe,Ruiz,Russell,Russo,Ryan,Salazar,Sanchez,Sanders,Santos,Schaefer,Schmidt,Schneider,Schultz,Schwartz,Scott,Shaw,Sheehan,Sherman,Simmons,Simpson,Sims,Smith,Snyder,Soto,Spencer,Stafford,Stanley,Steele,Stephens,Stevens,Stewart,Stone,Strickland,Sullivan,Sutton,Swanson,Taylor,Thomas,Thompson,Torres,Tran,Tucker,Turner,Tyler,Valdez,Vargas,Vasquez,Vaughn,Vega,Wagner,Walker,Wallace,Walsh,Walters,Ward,Warren,Washington,Watkins,Watson,Weaver,Webb,Weber,Welch,Wells,West,Wheeler,White,Whitaker,Williams,Willis,Wilson,Wolfe,Wood,Woods,Wright,Yates,York,Young,Zimmerman'.split(',');

// attribute key: [label, share of overall]
const ATTR={td:['Takedowns',.09],sl:['Single legs',.05],dl:['Double legs',.05],fin:['Finishing',.08],def:['Defense',.10],esc:['Escapes',.07],rev:['Reversals',.04],top:['Top control',.08],bot:['Bottom wrestling',.06],pin:['Pinning',.05],con:['Conditioning',.08],str:['Strength',.06],spd:['Speed',.06],tec:['Technique',.07],iq:['Wrestling IQ',.04],men:['Mental toughness',.02]};
const AK=Object.keys(ATTR);
const STYLES=[
  ['Shooter',{sl:7,dl:5,spd:5,td:4,top:-5,pin:-5,str:-3}],
  ['Grinder',{con:9,men:6,def:4,spd:-6,pin:-3,rev:-3}],
  ['Rider',{top:10,pin:3,bot:-2,td:-4,sl:-3,dl:-3}],
  ['Scrambler',{rev:9,esc:5,iq:4,def:-5,str:-4}],
  ['Counter wrestler',{def:9,iq:5,td:-5,sl:-4,dl:-4}],
  ['Pinner',{pin:12,top:4,con:-5,tec:-3,esc:-2}],
  ['Power wrestler',{str:10,dl:5,fin:3,spd:-6,con:-4,tec:-3}],
  ['Technician',{tec:8,iq:6,fin:4,str:-8,men:-2}]
];

// practice category: [label, what each hour builds, fatigue per hour, injury risk per hour]
const PRAC={
  live:['Live wrestling',{men:.25,con:.2,def:.15,td:.15,esc:.1,top:.1,iq:.1},9,1.6],
  cond:['Conditioning',{con:.85,men:.25},11,.8],
  lift:['Strength training',{str:.85,fin:.1,spd:.1},8,.9],
  drill:['Technique drilling',{tec:.6,fin:.2,sl:.12,dl:.12,iq:.1},4,.3],
  tdn:['Takedown training',{td:.35,sl:.25,dl:.25,fin:.2,spd:.1},6,.7],
  topw:['Top wrestling',{top:.55,pin:.45},6,.6],
  botw:['Bottom wrestling',{bot:.35,esc:.45,rev:.25},6,.6],
  defn:['Defensive wrestling',{def:.75,iq:.15,spd:.1},6,.6],
  situ:['Situational wrestling',{iq:.35,men:.25,esc:.15,def:.15,top:.1},6,.7],
  film:['Film study',{iq:.8,tec:.15},-2,0],
  rec:['Recovery',{},-11,-.4],
  wtm:['Weight management',{},-1,0]
};
const FOCUS={none:'No focus',shots:'Leg attacks',fin:'Finishing',def:'Defense',top:'Top and turns',bot:'Bottom',con:'Conditioning',str:'Strength',iq:'Mat IQ'};
const FOCUSK={shots:['td','sl','dl','spd'],fin:['fin','tec'],def:['def'],top:['top','pin'],bot:['bot','esc','rev'],con:['con','men'],str:['str'],iq:['iq','tec']};
const SPEC=['Technique','Conditioning','Recruiting','Defensive wrestling','Upper weights','Lower weights'];
const COLORS=[['Navy','#17335c','#e9b13b'],['Scarlet','#a11b26','#e8e8e8'],['Royal','#1d4fa8','#f2c230'],['Maroon','#6b1a2c','#e2b04a'],['Forest','#1c5237','#ecc94b'],['Purple','#4b2a86','#e8c14d'],['Black','#23262b','#f0a22e'],['Orange','#c0480f','#1b2a41'],['Kelly','#14703d','#f4f4f4'],['Columbia','#2f6f9f','#f4f4f4'],['Brown','#573a24','#f0b63a'],['Teal','#116466','#f0f0f0']];

// name|location|conference|prestige. Conferences as of about 2025-26.
const COL={
D1:`Penn State|State College, PA|Big Ten|99
Iowa|Iowa City, IA|Big Ten|96
Oklahoma State|Stillwater, OK|Big 12|96
Ohio State|Columbus, OH|Big Ten|94
Nebraska|Lincoln, NE|Big Ten|92
Iowa State|Ames, IA|Big 12|91
Cornell|Ithaca, NY|Ivy League|91
Virginia Tech|Blacksburg, VA|ACC|89
NC State|Raleigh, NC|ACC|89
Michigan|Ann Arbor, MI|Big Ten|89
Minnesota|Minneapolis, MN|Big Ten|88
Missouri|Columbia, MO|Big 12|88
Lehigh|Bethlehem, PA|EIWA|84
Northern Iowa|Cedar Falls, IA|Big 12|83
Illinois|Champaign, IL|Big Ten|83
Rutgers|Piscataway, NJ|Big Ten|82
Stanford|Stanford, CA|ACC|82
Pittsburgh|Pittsburgh, PA|ACC|81
Oklahoma|Norman, OK|Big 12|81
Wisconsin|Madison, WI|Big Ten|80
Arizona State|Tempe, AZ|Big 12|80
South Dakota State|Brookings, SD|Big 12|80
Indiana|Bloomington, IN|Big Ten|78
West Virginia|Morgantown, WV|Big 12|78
Little Rock|Little Rock, AR|Pac-12|78
Purdue|West Lafayette, IN|Big Ten|77
Maryland|College Park, MD|Big Ten|77
Penn|Philadelphia, PA|Ivy League|77
Princeton|Princeton, NJ|Ivy League|77
North Carolina|Chapel Hill, NC|ACC|77
Virginia|Charlottesville, VA|ACC|76
Northwestern|Evanston, IL|Big Ten|75
Michigan State|East Lansing, MI|Big Ten|75
North Dakota State|Fargo, ND|Big 12|75
Oregon State|Corvallis, OR|Pac-12|75
Navy|Annapolis, MD|EIWA|75
Army West Point|West Point, NY|EIWA|75
Wyoming|Laramie, WY|Big 12|74
Utah Valley|Orem, UT|Big 12|72
Air Force|Colorado Springs, CO|Big 12|72
Lock Haven|Lock Haven, PA|MAC|71
Rider|Lawrenceville, NJ|MAC|71
Central Michigan|Mount Pleasant, MI|MAC|70
Northern Colorado|Greeley, CO|Big 12|70
Appalachian State|Boone, NC|SoCon|70
Cal Poly|San Luis Obispo, CA|Pac-12|70
Columbia|New York, NY|Ivy League|69
Ohio|Athens, OH|MAC|69
Buffalo|Buffalo, NY|MAC|68
Binghamton|Vestal, NY|EIWA|68
Hofstra|Hempstead, NY|EIWA|67
Campbell|Buies Creek, NC|SoCon|69
Harvard|Cambridge, MA|Ivy League|67
Chattanooga|Chattanooga, TN|SoCon|67
Kent State|Kent, OH|MAC|67
Edinboro|Edinboro, PA|MAC|67
George Mason|Fairfax, VA|MAC|66
Drexel|Philadelphia, PA|EIWA|66
American|Washington, DC|EIWA|65
Bucknell|Lewisburg, PA|EIWA|66
Brown|Providence, RI|Ivy League|65
California Baptist|Riverside, CA|Big 12|66
CSU Bakersfield|Bakersfield, CA|Pac-12|65
Northern Illinois|DeKalb, IL|MAC|65
Clarion|Clarion, PA|MAC|64
Bloomsburg|Bloomsburg, PA|MAC|63
SIU Edwardsville|Edwardsville, IL|MAC|63
Gardner-Webb|Boiling Springs, NC|SoCon|62
Bellarmine|Louisville, KY|SoCon|60
The Citadel|Charleston, SC|SoCon|61
Davidson|Davidson, NC|SoCon|60
Franklin & Marshall|Lancaster, PA|EIWA|60
VMI|Lexington, VA|SoCon|58
Presbyterian|Clinton, SC|SoCon|57
Sacred Heart|Fairfield, CT|EIWA|58
Long Island|Brookville, NY|EIWA|59
Morgan State|Baltimore, MD|EIWA|59`,
D2:`Central Oklahoma|Edmond, OK|MIAA|78
Lander|Greenwood, SC|Carolinas|75
Nebraska-Kearney|Kearney, NE|MIAA|76
Pitt-Johnstown|Johnstown, PA|PSAC|74
St. Cloud State|St. Cloud, MN|NSIC|76
Augustana (SD)|Sioux Falls, SD|NSIC|73
Mary|Bismarck, ND|NSIC|71
West Liberty|West Liberty, WV|Mountain East|71
Gannon|Erie, PA|PSAC|71
Mercyhurst|Erie, PA|Independent|70
McKendree|Lebanon, IL|GLVC|72
Indianapolis|Indianapolis, IN|GLVC|72
Colorado Mesa|Grand Junction, CO|RMAC|71
Western Colorado|Gunnison, CO|RMAC|71
Adams State|Alamosa, CO|RMAC|69
Colorado School of Mines|Golden, CO|RMAC|69
Tiffin|Tiffin, OH|G-MAC|70
Ashland|Ashland, OH|G-MAC|69
Lake Erie|Painesville, OH|G-MAC|67
Findlay|Findlay, OH|G-MAC|66
Davenport|Grand Rapids, MI|GLIAC|69
Wisconsin-Parkside|Kenosha, WI|GLIAC|69
Northern State|Aberdeen, SD|NSIC|68
Minnesota State|Mankato, MN|NSIC|71
MSU Moorhead|Moorhead, MN|NSIC|66
Upper Iowa|Fayette, IA|GLVC|66
Fort Hays State|Hays, KS|MIAA|69
Newman|Wichita, KS|MIAA|66
Central Missouri|Warrensburg, MO|MIAA|68
Drury|Springfield, MO|GLVC|66
Lindenwood|St. Charles, MO|Independent|68
Ouachita Baptist|Arkadelphia, AR|GAC|65
UNC Pembroke|Pembroke, NC|Carolinas|70
Belmont Abbey|Belmont, NC|Carolinas|66
Mount Olive|Mount Olive, NC|Carolinas|64
Newberry|Newberry, SC|SAC|69
Limestone|Gaffney, SC|SAC|63
Coker|Hartsville, SC|SAC|62
King|Bristol, TN|Carolinas|64
Glenville State|Glenville, WV|Mountain East|66
Fairmont State|Fairmont, WV|Mountain East|65
Shippensburg|Shippensburg, PA|PSAC|67
Millersville|Millersville, PA|PSAC|65
East Stroudsburg|East Stroudsburg, PA|PSAC|65
Kutztown|Kutztown, PA|PSAC|66
Seton Hill|Greensburg, PA|PSAC|65
American International|Springfield, MA|NE10|66
Simon Fraser|Burnaby, BC|RMAC|65
San Francisco State|San Francisco, CA|RMAC|65
Chadron State|Chadron, NE|RMAC|67
CSU Pueblo|Pueblo, CO|RMAC|66
New Mexico Highlands|Las Vegas, NM|RMAC|64
Emmanuel|Franklin Springs, GA|Carolinas|64
Roanoke|Salem, VA|Independent|60`,
D3:`Wartburg|Waverly, IA|American Rivers|78
Augsburg|Minneapolis, MN|MIAC|77
Johns Hopkins|Baltimore, MD|Centennial|74
North Central (IL)|Naperville, IL|CCIW|73
Wisconsin-La Crosse|La Crosse, WI|WIAC|74
Wisconsin-Eau Claire|Eau Claire, WI|WIAC|71
Wisconsin-Whitewater|Whitewater, WI|WIAC|70
Baldwin Wallace|Berea, OH|OAC|70
John Carroll|University Heights, OH|OAC|68
Mount Union|Alliance, OH|OAC|68
Coe|Cedar Rapids, IA|American Rivers|69
Loras|Dubuque, IA|American Rivers|68
Luther|Decorah, IA|American Rivers|63
Simpson|Indianola, IA|American Rivers|62
Central|Pella, IA|American Rivers|63
Cornell College|Mount Vernon, IA|Midwest|64
Millikin|Decatur, IL|CCIW|65
Augustana (IL)|Rock Island, IL|CCIW|65
Wabash|Crawfordsville, IN|Independent|68
Rose-Hulman|Terre Haute, IN|Independent|60
Olivet|Olivet, MI|MIAA (MI)|64
Alma|Alma, MI|MIAA (MI)|61
Adrian|Adrian, MI|MIAA (MI)|62
Castleton|Castleton, VT|Independent|65
Stevens|Hoboken, NJ|MAC (D3)|69
TCNJ|Ewing, NJ|Independent|66
Ithaca|Ithaca, NY|Independent|67
Cortland|Cortland, NY|Independent|66
Brockport|Brockport, NY|Independent|66
Oswego State|Oswego, NY|Independent|61
RIT|Rochester, NY|Independent|64
NYU|New York, NY|Independent|64
Ursinus|Collegeville, PA|Centennial|64
Messiah|Mechanicsburg, PA|MAC (D3)|66
Lycoming|Williamsport, PA|MAC (D3)|65
Washington & Jefferson|Washington, PA|PAC|62
Waynesburg|Waynesburg, PA|PAC|61
Averett|Danville, VA|Independent|65
Ferrum|Ferrum, VA|Independent|61
Washington & Lee|Lexington, VA|Independent|62
Springfield|Springfield, MA|NEWA|66
WPI|Worcester, MA|NEWA|65
Williams|Williamstown, MA|NEWA|65
Coast Guard|New London, CT|NEWA|62
Wesleyan|Middletown, CT|NEWA|63
Southern Maine|Gorham, ME|NEWA|61
Rhode Island College|Providence, RI|NEWA|62
Pacific (OR)|Forest Grove, OR|Independent|60
Chicago|Chicago, IL|UAA|65
Concordia-Moorhead|Moorhead, MN|MIAC|62`,
NAIA:`Grand View|Des Moines, IA|Heart|80
Life|Marietta, GA|Mid-South|74
Southeastern|Lakeland, FL|Mid-South|71
Indiana Tech|Fort Wayne, IN|WHAC|69
Doane|Crete, NE|GPAC|68
Menlo|Atherton, CA|Cascade|66
Providence (MT)|Great Falls, MT|Cascade|66
Montana State-Northern|Havre, MT|Cascade|66
Embry-Riddle (AZ)|Prescott, AZ|Cal Pac|63
Oklahoma City|Oklahoma City, OK|Sooner|63
Wayland Baptist|Plainview, TX|Sooner|61
Texas Wesleyan|Fort Worth, TX|Sooner|60
Campbellsville|Campbellsville, KY|Mid-South|66
Lindsey Wilson|Columbia, KY|Mid-South|66
Cumberlands|Williamsburg, KY|Mid-South|68
Cumberland (TN)|Lebanon, TN|Mid-South|61
Reinhardt|Waleska, GA|Appalachian|66
Marian (IN)|Indianapolis, IN|Crossroads|66
Baker|Baldwin City, KS|Heart|64
Missouri Valley|Marshall, MO|Heart|64
William Penn|Oskaloosa, IA|Heart|63
Morningside|Sioux City, IA|GPAC|63
Northwestern (IA)|Orange City, IA|GPAC|63
Midland|Fremont, NE|GPAC|63
Hastings|Hastings, NE|GPAC|61
Concordia (NE)|Seward, NE|GPAC|61
Dakota Wesleyan|Mitchell, SD|GPAC|60
Jamestown|Jamestown, ND|GPAC|64
Corban|Salem, OR|Cascade|60
Southern Oregon|Ashland, OR|Cascade|66
Eastern Oregon|La Grande, OR|Cascade|62
Siena Heights|Adrian, MI|WHAC|61
Rochester Christian|Rochester Hills, MI|WHAC|59`,
JUCO:`Iowa Central|Fort Dodge, IA|NJCAA|74
Western Wyoming|Rock Springs, WY|NJCAA|72
Clackamas|Oregon City, OR|NJCAA|72
Indian Hills|Ottumwa, IA|NJCAA|69
Northeastern Oklahoma A&M|Miami, OK|NJCAA|71
Iowa Western|Council Bluffs, IA|NJCAA|70
Iowa Lakes|Estherville, IA|NJCAA|64
Ellsworth|Iowa Falls, IA|NJCAA|64
NIACC|Mason City, IA|NJCAA|65
Northwest Kansas Tech|Goodland, KS|NJCAA|66
Pratt|Pratt, KS|NJCAA|67
Barton|Great Bend, KS|NJCAA|65
Colby|Colby, KS|NJCAA|64
Cloud County|Concordia, KS|NJCAA|62
Labette|Parsons, KS|NJCAA|62
Northwest (WY)|Powell, WY|NJCAA|66
Northeastern (CO)|Sterling, CO|NJCAA|65
Otero|La Junta, CO|NJCAA|62
Trinidad State|Trinidad, CO|NJCAA|60
Rochester (MN)|Rochester, MN|NJCAA|62
Itasca|Grand Rapids, MN|NJCAA|60
Ridgewater|Willmar, MN|NJCAA|61
Harper|Palatine, IL|NJCAA|62
Joliet|Joliet, IL|NJCAA|61
Triton|River Grove, IL|NJCAA|62
Muskegon|Muskegon, MI|NJCAA|62
Jackson|Jackson, MI|NJCAA|60
Mott|Flint, MI|NJCAA|58
Nassau|Garden City, NY|NJCAA|62
Niagara County|Sanborn, NY|NJCAA|61
Jamestown (NY)|Jamestown, NY|NJCAA|60
Camden County|Blackwood, NJ|NJCAA|62
Umpqua|Roseburg, OR|NJCAA|63
Southwestern Oregon|Coos Bay, OR|NJCAA|62
Hill|Hillsboro, TX|NJCAA|57
Snow|Ephraim, UT|NJCAA|61`};
const COLLEGES=[];
for(const d of Object.keys(COL)) for(const l of COL[d].split('\n')){const [n,loc,conf,p]=l.split('|');COLLEGES.push({id:COLLEGES.length,n,loc,conf,p:+p,d,st:loc.slice(-2)});}
const DIVN={D1:'NCAA Division I',D2:'NCAA Division II',D3:'NCAA Division III',NAIA:'NAIA',JUCO:'NJCAA'};
const SERVICE=['Army West Point','Navy','Air Force','Coast Guard'];
// Scholarship rules by division. y = the fall the recruit enrolls.
const aidRule=(c,y)=>{
  if(SERVICE.includes(c.n)) return {ath:0,txt:'Service academy: no athletic scholarships. Admitted cadets and midshipmen receive an appointment that covers tuition.'};
  if(c.conf==='Ivy League') return {ath:0,txt:'Ivy League: no athletic scholarships, need-based aid only.'};
  return {D1:{ath:1,max:100,txt:y>=2025?'Division I: no scholarship cap for schools in the House settlement, with a 30-man roster limit.':'Division I: 9.9 scholarships split across the whole team.'},
    D2:{ath:1,max:60,txt:'Division II: 9 scholarships split across the whole team, so most offers are partial.'},
    D3:{ath:0,txt:'Division III: no athletic scholarships. Aid is academic or need-based.'},
    NAIA:{ath:1,max:70,txt:'NAIA: a limited pool split across the team, so most offers are partial.'},
    JUCO:{ath:1,max:100,txt:'NJCAA: two-year programs that can offer full or partial aid.'}}[c.d];
};
