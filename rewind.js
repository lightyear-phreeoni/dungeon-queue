// Pictures for the New Year memory rewind. The button stays hidden while the list is empty.
// Each [ ... ] is one slide and holds 1 to 3 pictures that are shown together.
// Put the files in img/rewind/ and add one line each:
// {src:"img/rewind/1.webp",th:"คำบรรยายภาษาไทย",en:"English caption"},
// The four frames take turns; add f:0 (party), f:1 (beach), f:2 (slimes) or f:3 (forest) to choose one.
// z:[x,y,size] moves in on one spot of the picture: percent from the left, percent from the top, how many times larger.
window.REWIND=[
[
{src:"img/rewind/1.webp",th:"กิลด์วอร์ครั้งแรกของพวกเรา",en:"Our very first guild war"},
{src:"img/rewind/6.webp",th:"มองบ้านโดนตี",en:"Watching our base get hit"},
],
[
{src:"img/rewind/7.webp",th:"ยืนกิลด์กันทั้งวัน",en:"Hanging out in the guild all day"},
{src:"img/rewind/8.webp",th:"ว่างจัดจนเล่นเปียโน",en:"So free we played piano"},
],
[
{src:"img/rewind/2.webp",th:"รวมแก๊งถ่ายรูปกันหน่อย",en:"Squad photo time"},
{src:"img/rewind/3.webp",th:"ซ้อนท้ายไปด้วยกันนะ",en:"Hop on, let's ride together"},
{src:"img/rewind/4.webp",th:"นั่งพักข้างๆ กัน ก่อนลุยต่อ",en:"A little rest, side by side"},
],
[
{src:"img/rewind/5.webp",th:"ขึ้นแท่นเท่ๆ ทั้งทีม",en:"Cool up on the podium"},
{src:"img/rewind/11.webp",th:"สายซิ่งประจำกิลด์",en:"The guild's speed riders"},
],
[
{src:"img/rewind/13.webp",th:"แต่งตัวเข้าคู่กัน",en:"Matching outfits"},
{src:"img/rewind/14.webp",th:"มากันครบ หมีก็มา",en:"Everyone came, even the bears"},
{src:"img/rewind/15.webp",th:"คู่หูคู่นก",en:"Two pals, two birds"},
],
[
{src:"img/rewind/16.webp",z:[51,40,2.1],th:"Gonlod เป็นของเราแล้ว!",en:"Gonlod is ours!"},
{src:"img/rewind/9.webp",th:"มีบ้านครั้งแรก",en:"Our first home"},
{src:"img/rewind/10.webp",th:"แน่นบ้านเลย",en:"A full house"},
],
[
{src:"img/rewind/12.webp",f:0,th:"คืนที่ทุกคนมารวมตัวกัน",en:"The night we all came together"},
],
];

// Names for the end credits, in the order they roll: leader, deputies, วลาด, then everyone by alphabet. Empty list = no credits.
window.REWIND_NAMES=["Buzzlightyear","M-IY-a","oORirinOo","วลาด","E-rik","2B1","3REX","3utterfly","7-day","Acec",
"AceQueen","Aeloria","ALTar","Aomzazaa2","Aomzazaaa","BabuMu","BeeR_","Blaspheemy",
"BlueSKY","Boon-","BoyZa90","CAomzaza","Cobayachi","Daisyluv","Dare","DarkSusuka",
"Denise","Dopamin","EverythingNice","FantasticZ","FEDFE","FINALXGPRO","Game80",
"GGFS","GhostSuen","Golffyzuza","HakuRai","Halfa","Haritsu","Harv3y","Hatsui",
"-Hikari-","HodeGarang","Horatio","_I2unToD_","Iสก-L0wRider","Ikkewzzz","JaneNim","Jarvis-",
"JedR","Jenniferlll","JubirDukun","Judith","-JustRunBro-","KangTempa","Kaopun","KaToon",
"KaTsukiKun","kisamEe","Kiyola","L-leone","LuckyBoyชานม","MeewmeeW","-MireiKi-","Miyora",
"ModChan","Moik","Naevis","-NAn-","NeMoo","nips","NovackGyven","NuJai",
"oฝันหวานo","oDark","o้oน๓ีu-OG","oOmEGaSo","oOmEGaVo","oOmEGaXo","oStellar","oYEo",
"P77","Peachii","PiXXiE","Puhew","Quirky","R2B2","RachaRoblox","RagNano",
"REDRANGER","rew_rew_rew","Rinako","RoronoaAce","Samo","Sarumi","SATAZE","ScreWDarK",
"Se-ilee","Shinemonsan","ShiNouz","ShunRiku","SicMunDus","SNiPeR2","SupportSNP","Syfra",
"Tavis","TERMOS","TimeTank","Tintinz","Ukunimiya","-Vanguard-","XのつもX","Yua",
"ねぼうすけて","แก้วใส","คนขอทาน","จอสีแสบ","จ่าบ๊อบลีสแวกเกอร์","เด็กวัด","เดี๋ยวรู้เลย","ทามาก๊อตจิ",
"เทเรทอปบี้","น้องแก้มแดง","พระเก๊","พระไม่มีฮิลๆ","พระโหดกระโดดฮิว","ภีญญ์น้อย","แมลงปอทอดEสาน","ยิ้มกรุ้มกริ่ม",
"รูเดียสเกรย์แรท","ลุงเอ็กซ์","วูฟวารีน1988","ไวยากรณ์คนอีสาน","สมไม่ยอม","สัปเหร่ออ","สาดไปสมาชิก",
"หวังปี้เจ้าา","อโมริกาเน่","อ๊อก","อาทเอง","อู๋","เอ็นเทน","เอาบ่","เฮียหยอง",
"めพยัคฆ์อัสนี"];

// Song that plays softly during the rewind: the id of a YouTube video that allows embedding. "" = no music.
window.REWIND_SONG="BqijsweJzFQ"; // Ragnarok Prontera Theme

// The whole show as a film for Instagram (silent, 9:16), offered on the last page. Empty = no button.
window.REWIND_CLIP="img/rewind/lightyear-rewind-2026.mp4";
